/* Deuxième lecture par l'IA : masque le texte, appelle le service, vérifie chaque citation, puis fusionne.
   L'IA peut ajouter une alerte. Elle ne peut jamais en retirer une. */
(function (root) {
  // Même longueur que l'original, pour retrouver les citations au bon endroit
  function mask(t) {
    return t.replace(/[\w.%+-]+(?=@[\w.-]+\.[a-z]{2,})/gi, m => 'x'.repeat(m.length))
      .replace(/\+?\d(?:[ .\-()]?\d){7,}/g, m => /^(?:\d{1,3}[ .]){1,3}\d{3}$/.test(m) || /(?:19|20)\d\d/.test(m) && /[./-]/.test(m) ? m : m.replace(/\d/g, '0'));
  }
  const flatText = s => { let o = '', map = []; for (let i = 0; i < s.length; i++) { let c = s[i].normalize('NFD')[0].toLowerCase(); if (/[’‘]/.test(s[i])) c = "'"; if (/[«»“”"]/.test(s[i])) c = '"'; if (/\s/.test(s[i])) { if (o.endsWith(' ')) continue; c = ' '; } if (c.length !== 1) c = '?'; o += c; map.push(i); } return { o, map }; };
  const words = s => s.match(/[\p{L}\p{N}]{2,}/gu) || [];
  function locate(hay, q) {
    const n = flatText(q).o.trim().replace(/^["'.… ]+|["'.… ]+$/g, '');
    if (n.length < 6) return null;
    const at = (i, l) => ({ a: hay.map[i], b: hay.map[i + l - 1] + 1 });
    const i = hay.o.indexOf(n); if (i >= 0) return at(i, n.length);
    // Citation presque exacte : on garde la phrase du texte qui contient au moins 80 % des mots, dans l'ordre
    const w = words(n); if (w.length < 4) return null;
    let best = null;
    for (const m of hay.o.matchAll(/[^.!?\n]+[.!?]*/g)) {
      const p = words(m[0]); let k = 0, hit = 0;
      for (const x of w) { const f = p.indexOf(x, k); if (f >= 0) { hit++; k = f + 1; } }
      if (hit / w.length >= 0.8 && (!best || hit > best.hit)) { const lead = m[0].length - m[0].trimStart().length; best = { hit, i: m.index + lead, l: m[0].trim().length }; }
    }
    return best && at(best.i, best.l);
  }
  // « sûr » avec accent seulement : sans accent, c'est la préposition « sur »
  const isSafe = t => /\b(?:fiables?|authentiques?|legitimes?|sans (?:danger|risque)|vraie offre|serieu(?:x|se)|officiellement verifiee?)\b/.test(flatText(t).o) || /(?<![\p{L}])s[ûÛ]re?s?(?![\p{L}])/iu.test(t);

  function merge(r, d) {
    const hay = flatText(mask(r.text)), used = [], keep = x => { const p = locate(hay, x.citation); if (!p) return null; const quote = r.text.slice(p.a, p.b); return { label: x.titre, advice: x.explication, quote, pos: p, high: x.gravite === 'haute' }; };
    const same = (x, l) => l.some(y => y.quote && x.quote && (y.quote.includes(x.quote) || x.quote.includes(y.quote)));
    const found = d.signes.map(keep).filter(Boolean), conds = d.conditions.map(keep).filter(Boolean);
    // Un coût laissé au candidat est une condition, pas un signe d'arnaque
    const cost = x => !x.high && /a (?:la|votre|sa|leur) charge|a (?:vos|ses|leurs) frais|not covered|not included|non (?:pris|couvert)|own expense/.test(flatText(x.label + ' ' + x.quote).o);
    // Un simple bouton (« Apply now ») n'est pas une pression
    const button = x => /^\W*(?:(?:apply|register|enroll?|sign up|join|start)(?: (?:now|here|today|online))?|learn more|click here|postulez?(?: (?:maintenant|ici|en ligne|vite))?|(?:inscrivez-vous|je m'inscris|s'inscrire|candidatez)(?: (?:maintenant|ici|en ligne))?|cliquez ici|en savoir plus)\W*$/.test(flatText(x.quote).o);
    const signs = found.filter(x => !cost(x) && !button(x)); conds.push(...found.filter(x => cost(x) && !conds.some(c => c.quote === x.quote)));
    const doubt = d.avis === 'suspect' && !found.length;
    const out = { ...r, flags: [...r.flags], traps: [...r.traps], facts: r.facts.map(f => ({ ...f })) };
    const extra = [];
    for (const s of signs) if (!same(s, r.flags)) { extra.push(s); }
    for (const c of conds) if (!same(c, [...r.traps, ...r.flags]) && !same(c, extra)) used.push(c);
    const rank = { short: 0, none: 0, care: 1, stop: 2 }, highs = extra.filter(x => x.high).length;
    const ai = highs >= 2 ? 'stop' : extra.length || doubt ? 'care' : 'none';
    if (rank[ai] > rank[r.level]) { out.level = ai; [out.title, out.advice] = root.Checker.VERDICTS[ai]; }
    // La date de l'IA ne sert que si les règles n'ont rien trouvé, et si le passage la contient
    const f = out.facts.find(x => x.key === 'deadline'), p = d.date_limite.valeur && locate(hay, d.date_limite.citation);
    if (f && !f.value && p) { const q = r.text.slice(p.a, p.b), num = d.date_limite.valeur.match(/\d{1,2}/); if (num && new RegExp('(?<!\\d)0?' + (+num[0]) + '(?!\\d)').test(q)) { f.value = d.date_limite.valeur; f.note = "trouvée par l'IA, à confirmer"; f.quote = q; } }
    const bad = isSafe(d.resume);
    out.ai = { resume: bad ? '' : d.resume, signs: extra, conds: used, todo: d.a_verifier.filter(t => !isSafe(t) || /verifi/.test(flatText(t).o)), dropped: Math.max(0, d.signes.length - found.length), agrees: signs.length > extra.length, doubt };
    if (out.level === 'stop' && r.level !== 'stop') out.share = `Attention à cette offre.\n\nSignes d'alerte :\n${extra.map(x => '- ' + x.label).join('\n')}\n\nN'envoyez ni argent ni documents. Vérifiez sur le site officiel et prévenez vos proches.`;
    else if (extra.length && r.level !== 'stop') out.share = r.share.replace(/\n\nVérifiez toujours/, `\n\nÀ vérifier aussi :\n${extra.map(x => '- ' + x.label).join('\n')}\n\nVérifiez toujours`);
    return out;
  }

  const MSG = { limite: "Trop de demandes en ce moment. Réessayez dans une minute.", quota: "L'IA gratuite a atteint sa limite du jour. Le résultat des règles reste valable.", court: "Le texte est trop court pour l'IA. Collez l'offre complète." };
  async function ask(r, url) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 45000);
    try {
      let site = ''; try { site = new URL(r.url).hostname; } catch (e) { }
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: mask(r.text).slice(0, 9000), site }), signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(MSG[d.erreur] || '');
      if (!Array.isArray(d.signes) || !Array.isArray(d.conditions) || !Array.isArray(d.a_verifier) || !d.date_limite || typeof d.resume !== 'string') throw new Error('');
      return merge(r, d);
    } catch (e) { throw new Error(Object.values(MSG).includes(e.message) ? e.message : "L'IA ne répond pas. Le résultat des règles reste valable."); }
    finally { clearTimeout(t); }
  }
  const api = { mask, merge, ask };
  if (typeof module !== 'undefined' && module.exports) { root.Checker = root.Checker || require('./engine.js'); module.exports = api; } else root.AI = api;
})(typeof self !== 'undefined' ? self : globalThis);
