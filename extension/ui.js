/* Le résultat, partagé par la page et l'extension. Tout passe par textContent. */
(function (root) {
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null && k !== '' && k !== false)); return e; };
  const btn = (cls, text, fn) => { const b = el('button', 'btn ' + cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const plural = (n, a, b) => n + ' ' + (n > 1 ? b : a);

  // Réunit alertes et conditions, et les accroche à leur phrase
  function groups(r) {
    const ai = r.ai || { signs: [], conds: [] };
    const all = [...r.flags.map(x => ({ x, k: 'flag' })), ...ai.signs.map(x => ({ x, k: 'flag', ia: 1 })), ...r.traps.map(x => ({ x, k: 'trap' })), ...ai.conds.map(x => ({ x, k: 'trap', ia: 1 }))];
    const loose = [], out = [];
    for (const it of all) {
      const a = it.x.pos ? it.x.pos.a : it.x.quote ? r.text.indexOf(it.x.quote) : -1;
      if (a < 0) { loose.push(it); continue; }
      let p = a, q = it.x.pos ? it.x.pos.b : a + it.x.quote.length;
      if (it.ia) { // l'IA cite parfois un bout de phrase : on surligne la phrase entière
        const stop = k => /\n/.test(r.text[k]) || /[.!?]/.test(r.text[k]) && /\s|$/.test(r.text[k + 1] || '');
        while (p > 0 && a - p < 200 && !stop(p - 1)) p--; while (/\s/.test(r.text[p])) p++;
        while (q < r.text.length && q - a < 300 && !stop(q - 1)) q++;
      }
      out.push({ a: p, b: q, its: [it] });
    }
    out.sort((p, q) => p.a - q.a || p.b - q.b);
    const g = []; for (const o of out) { const l = g[g.length - 1]; if (l && o.a < l.b) { l.b = Math.max(l.b, o.b); l.its.push(...o.its); } else g.push(o); }
    return { g, loose, all };
  }
  const note = its => {
    const k = its.some(i => i.k === 'flag') ? 'flag' : 'trap';
    return el('span', 'note ' + k, ...its.map(i => el('div', '', el('b', '', i.x.label, i.ia ? el('i', '', "vu par l'IA") : null), el('p', '', i.x.advice))));
  };

  function message(r) {
    const { g, loose } = groups(r), box = el('div', 'msg'), facts = r.marks.filter(m => m.t === 'fact');
    let n = 0;
    const plain = (a, b) => { // texte entre deux notes, avec les informations en bleu
      const f = document.createDocumentFragment(); let i = a;
      for (const m of facts) { const x = Math.max(m.a, a), y = Math.min(m.b, b); if (x >= y) continue; f.append(r.text.slice(i, x)); f.append(mark('fact', r.text.slice(x, y))); i = y; }
      f.append(r.text.slice(i, b)); return f;
    };
    const mark = (k, t) => { const m = el('mark', k, t); m.style.setProperty('--i', Math.min(n++, 9)); return m; };
    const run = (a, b, first, last) => { // les longs passages sans remarque sont repliés
      while (!first && a < b && /\s/.test(r.text[a])) a++;
      if (b - a < 420) return box.append(plain(a, b));
      const head = first && !last ? 0 : 170, tail = last ? 0 : 170, p = a + head, q = b - tail;
      if (last && first) return fold(a, a + 700 < b ? a + 700 : b, b);
      box.append(plain(a, p)); const m = el('button', 'more', `… voir ${(q - p).toLocaleString('fr')} caractères …`); m.type = 'button'; m.onclick = () => m.replaceWith(plain(p, q)); box.append(m, plain(q, b));
    };
    const fold = (a, p, b) => { box.append(plain(a, p)); if (p < b) { const m = el('button', 'more', '… voir la suite'); m.type = 'button'; m.onclick = () => m.replaceWith(plain(p, b)); box.append(m); } };
    let i = 0; g.forEach((o, k) => { run(i, o.a, k === 0, false); box.append(mark(o.its.some(x => x.k === 'flag') ? 'flag' : 'trap', r.text.slice(o.a, o.b).trimEnd()), note(o.its)); i = o.b; });
    if (i < r.text.trimEnd().length) run(i, r.text.trimEnd().length, g.length === 0, true);
    return { box, loose: loose.length ? el('div', 'loose', ...loose.map(l => note([l]))) : null };
  }

  function aiBox(box, r, opt, msg) {
    const url = (root.CONFIG || {}).AI_URL; if (!url || !root.AI || r.text.trim().length < 60) return null;
    if (r.ai) {
      const a = r.ai, k = a.signs.length + a.conds.length;
      return el('section', 'ia', el('h3', '', "L'avis de l'IA"), a.resume ? el('p', '', a.resume) : null,
        el('p', 'fine', a.doubt ? "L'IA trouve cette offre suspecte, sans phrase précise à montrer. Vérifiez avant de répondre." : k ? `${plural(k, 'remarque ajoutée', 'remarques ajoutées')} dans le message.` : a.agrees ? "L'IA voit les mêmes signes et n'en ajoute pas." : "L'IA n'ajoute aucun signe. Cela ne prouve pas que l'offre est vraie."),
        a.todo.length ? el('h4', '', 'Avant de répondre') : null, a.todo.length ? el('ul', '', ...a.todo.map(t => el('li', '', t))) : null,
        el('p', 'fine', "L'IA peut se tromper."));
    }
    const fine = el('p', 'fine', "Le texte part vers un service hébergé par Cloudflare. Les numéros et les noms d'adresses e-mail sont masqués avant."); fine.setAttribute('role', 'status');
    const b = btn('white', "Demander à l'IA", async () => {
      b.disabled = true; b.textContent = 'Lecture du message…'; msg.style.setProperty('--h', msg.offsetHeight + 'px'); msg.classList.add('read');
      try { const next = await root.AI.ask(r, url); if (msg.isConnected) go(box, next, opt); }
      catch (e) { msg.classList.remove('read'); fine.textContent = e.message; b.disabled = false; b.textContent = 'Réessayer'; }
    });
    return el('section', 'ia', el('h3', '', 'Un doute ?'), el('p', '', "L'IA relit le message et cherche ce que les règles ne connaissent pas. Elle peut ajouter une alerte, jamais en retirer une."), b, fine);
  }

  function render(box, r, opt = {}) {
    const { all } = groups(r), nf = all.filter(x => x.k === 'flag').length, nt = all.length - nf;
    const count = [nf && plural(nf, "signe d'alerte", "signes d'alerte"), nt && plural(nt, 'condition à lire', 'conditions à lire')].filter(Boolean).join(' et ');
    const m = message(r), title = el('h2', '', r.title); title.tabIndex = -1; title.style.outline = 'none';
    const wa = el('a', 'btn ' + (r.level === 'stop' ? 'white' : 'blue'), r.level === 'stop' ? 'Prévenir sur WhatsApp' : 'Partager sur WhatsApp'); wa.target = '_blank'; wa.rel = 'noopener';
    const link = t => wa.href = 'https://wa.me/?text=' + encodeURIComponent(t); link(r.share);
    const verdict = el('div', 'verdict ' + r.level, el('div', 'in', title, el('p', 'say', r.advice + (count ? ` ${count[0].toUpperCase() + count.slice(1)} dans ${r.page && r.page.only ? 'la page' : 'le message'}.` : '')),
      el('div', 'acts', r.level === 'stop' ? wa : null, opt.reset ? btn(r.level === 'stop' ? 'line' : '', 'Vérifier une autre offre', opt.reset) : null)));

    const due = r.facts[0], days = due.value && /dans (\d+) jours/.exec(due.note || ''), side = el('div', 'side');
    if (opt.openLink && !r.page) {
      const fine = el('p', 'fine', 'La page est ouverte par notre service, pas par votre appareil.'); fine.setAttribute('role', 'status');
      const b = btn('blue', 'Lire la page du lien', async () => { b.disabled = true; b.textContent = 'Ouverture du lien…'; try { await opt.openLink(); } catch (e) { fine.textContent = e.message; b.disabled = false; b.textContent = 'Réessayer'; } });
      side.append(el('section', 'lien', el('h3', '', 'Ce message contient un lien'), el('p', '', `L'outil peut ouvrir ${opt.link.host} et lire l'offre complète.`), b, fine));
    }
    const ia = aiBox(box, r, opt, m.box); if (ia) side.append(ia);
    side.append(el('section', '', days ? el('div', 'due', el('strong', '', days[1] + ' jours'), el('span', '', `pour postuler, jusqu'au ${due.value}`)) : el('h3', '', "L'essentiel"),
      (() => { const d = el('dl'); if (days) d.style.marginTop = '20px'; for (const f of days ? r.facts.slice(1) : r.facts) d.append(el('div', '', el('dt', '', f.label), el('dd', f.value ? '' : 'no', f.value || f.note, f.value && f.note ? el('small', '', f.note) : null))); 
        if (days) { const extra = due.note.split(' · ').slice(1).join(' · '); if (extra) d.prepend(el('div', '', el('dt', '', 'Attention'), el('dd', 'no', extra))); }
        for (const l of r.links) { const a = el('a', '', l.text); a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; d.append(el('div', '', el('dt', '', l.label), el('dd', '', a))); } return d; })()));
    if (r.level !== 'short') {
      const ta = el('textarea'); ta.id = 'partage'; ta.rows = 8; ta.value = r.share; ta.setAttribute('aria-label', 'Message à envoyer'); ta.oninput = () => link(ta.value);
      const c = btn('line', 'Copier', async () => {
        let ok = true; try { await navigator.clipboard.writeText(ta.value); } catch (e) { ta.select(); try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } }
        c.textContent = ok ? 'Copié' : 'Sélectionné'; setTimeout(() => c.textContent = 'Copier', 2000);
      });
      side.append(el('section', 'share', el('h3', '', r.level === 'stop' ? 'Prévenez les autres' : 'À envoyer à un ami'), ta, el('div', 'acts', r.level === 'stop' ? null : wa, c)));
    }
    const w = el('button', '', 'Signalez-le'); w.type = 'button'; w.onclick = () => report(r);
    side.append(el('p', 'wrong', "L'outil s'est trompé ? ", w));
    box.replaceChildren(verdict, el('div', 'in result', el('section', '', el('h3', '', r.page && r.page.only ? 'La page, phrase par phrase' : 'Le message, phrase par phrase'), r.page ? el('p', 'lu', `Page lue : ${r.page.host}`) : null, m.loose, m.box), side));
    if (opt.focus) title.focus({ preventScroll: true });
  }
  // Passage animé d'un écran à l'autre, quand le navigateur le permet
  function go(box, r, opt) {
    const f = () => { render(box, r, opt); opt && opt.after && opt.after(r); };
    document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches ? document.startViewTransition(f) : f();
  }
  // Signalement : la personne relit et copie le rapport, puis l'envoie elle-même
  function report(r) {
    const C = root.CONFIG || {}, d = el('dialog'), f = el('form'), ta = el('textarea'), kinds = r ? ["Une arnaque que l'outil a ratée", 'Une vraie offre signalée à tort', 'Un autre problème'] : ['Une arnaque à faire connaître', 'Un problème sur le site'];
    const build = k => ta.value = `Bourse ou piège, signalement (${C.VERSION || 'bêta'})\n${k}\n` + (r ? `\nRésultat affiché : ${r.title}\nAlertes : ${[...r.flags, ...(r.ai ? r.ai.signs : [])].map(x => x.label).join(' ; ') || 'aucune'}\n\nMessage vérifié :\n${root.AI ? root.AI.mask(r.text).slice(0, 2500) : ''}` : '\nExpliquez ici :\n');
    const picks = kinds.map((k, i) => { const n = el('input'); n.type = 'radio'; n.name = 'type'; n.checked = !i; n.onchange = () => build(k); return el('label', '', n, k); });
    ta.setAttribute('aria-label', 'Rapport à envoyer'); build(kinds[0]);
    const open = el('a', 'btn blue', 'Ouvrir Messenger'); open.href = C.CONTACT || 'https://github.com/Toadoum/bourse-ou-piege/issues'; open.target = '_blank'; open.rel = 'noopener'; open.hidden = true; open.style.display = 'none';
    const msg = el('small', '', r ? "Les numéros et les noms d'adresses e-mail sont déjà masqués. Effacez aussi les noms de personnes." : "N'écrivez pas de données personnelles."); msg.setAttribute('role', 'status');
    const copy = btn('blue', 'Copier le rapport', async () => {
      let ok = true; try { await navigator.clipboard.writeText(ta.value); } catch (e) { ta.select(); try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } }
      msg.textContent = ok ? 'Rapport copié. Ouvrez Messenger, collez-le et envoyez.' : 'Sélectionnez le texte et copiez-le, puis ouvrez Messenger.'; copy.className = 'btn line'; copy.textContent = ok ? 'Copié' : 'Copier'; open.hidden = false; open.style.display = ''; open.focus();
    });
    f.append(el('h3', '', 'Signaler'), ...picks, ta, msg, el('div', 'acts', copy, open, btn('line', 'Fermer', () => d.close()))); f.onsubmit = e => e.preventDefault();
    d.setAttribute('aria-label', 'Signaler une erreur'); d.append(f); d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d) d.close(); };
    document.body.append(d); d.showModal();
  }
  root.UI = { render, go, message, report };
})(self);
