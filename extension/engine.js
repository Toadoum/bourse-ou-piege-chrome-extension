/* Moteur de vérification : règles simples, sans serveur. FR + EN.
   Utilisé par la page web, l'extension et les tests. */
(function (root) {
  // Même longueur que l'original, pour garder les positions exactes.
  const norm = s => Array.from({ length: s.length }, (_, i) => {
    const c = s[i];
    if (c === '’' || c === '‘') return "'";
    if (/\s/.test(c) && c !== '\n') return ' ';
    const l = c.normalize('NFD')[0].toLowerCase();
    return l.length === 1 ? l : c;
  }).join('');

  const MONTHS = { janv: 1, janvier: 1, january: 1, jan: 1, fev: 2, fevrier: 2, february: 2, feb: 2, mars: 3, march: 3, mar: 3, avr: 4, avril: 4, april: 4, apr: 4, mai: 5, may: 5, juin: 6, june: 6, jun: 6, juil: 7, juillet: 7, july: 7, jul: 7, aout: 8, august: 8, aug: 8, septembre: 9, september: 9, sept: 9, sep: 9, octobre: 10, october: 10, oct: 10, novembre: 11, november: 11, nov: 11, decembre: 12, december: 12, dec: 12 };
  const MFR = ['', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const M = Object.keys(MONTHS).sort((a, b) => b.length - a.length).join('|');

  const COUNTRIES = [['France', 'france'], ['Canada', 'canada'], ['Belgique', 'belgique|belgium'], ['Suisse', 'suisse|switzerland'], ['Allemagne', 'allemagne|germany'], ['Royaume-Uni', 'royaume-uni|united kingdom|uk|angleterre|england|scotland'], ['États-Unis', 'etats-unis|united states|usa'], ['Italie', 'italie|italy'], ['Espagne', 'espagne|spain'], ['Portugal', 'portugal'], ['Pays-Bas', 'pays-bas|netherlands'], ['Luxembourg', 'luxembourg'], ['Autriche', 'autriche|austria'], ['Suède', 'suede|sweden'], ['Norvège', 'norvege|norway'], ['Danemark', 'danemark|denmark'], ['Finlande', 'finlande|finland'], ['Irlande', 'irlande|ireland'], ['Pologne', 'pologne|poland'], ['Hongrie', 'hongrie|hungary'], ['Roumanie', 'roumanie|romania'], ['Émirats arabes unis', 'emirats(?: arabes unis)?|uae|united arab emirates|dubai|abu dhabi'], ['Qatar', 'qatar|doha'], ['Liban', 'liban|lebanon|beyrouth|beirut'], ['Chypre', 'chypre|cyprus'], ['Turquie', 'turquie|turkey|turkiye'], ['Russie', 'russie|russia'], ['Chine', 'chine|china'], ['Japon', 'japon|japan'], ['Corée du Sud', 'coree du sud|south korea'], ['Inde', 'inde|india'], ['Singapour', 'singapour|singapore'], ['Australie', 'australie|australia'], ['Arabie saoudite', 'arabie saoudite|saudi arabia'], ['Maroc', 'maroc|morocco'], ['Algérie', 'algerie|algeria'], ['Tunisie', 'tunisie|tunisia'], ['Égypte', 'egypte|egypt'], ['Sénégal', 'senegal'], ["Côte d'Ivoire", "cote d'ivoire|ivory coast"], ['Cameroun', 'cameroun|cameroon'], ['Tchad', 'tchad|chad'], ['Bénin', 'benin'], ['Togo', 'togo'], ['Niger', 'niger'], ['Nigeria', 'nigeria'], ['Mali', 'mali'], ['Burkina Faso', 'burkina faso'], ['Gabon', 'gabon'], ['Ghana', 'ghana'], ['Rwanda', 'rwanda'], ['Kenya', 'kenya'], ['Afrique du Sud', 'afrique du sud|south africa']];
  const LEVELS = [['Licence', "licence|bachelor(?:'?s)?|undergraduate"], ['Master', "masters?|master's|m\\.?sc|mres|mphil|m1|m2"], ['Doctorat', 'doctorat|doctorante?s?|phd|ph\\.d|doctoral|these'], ['Postdoc', 'post-?doc(?:toral|torat|torants?)?s?'], ['Stage', 'stages?|stagiaires?|internships?'], ['Fellowship', '(?:research )?fellowships?'], ['Formation en ligne', '(?:free )?online (?:[a-z]+ )?courses?|free (?:[a-z]+ )?course|(?:cours|formation)s? (?:gratuite?s? )?en ligne|mooc'], ['Formation courte', "ecole d'ete|summer school|bootcamp"]];
  const DOCS = [['CV', 'cv|curriculum vitae|resume'], ['Lettre de motivation', 'lettre de motivation|motivation letter|cover letter|letter of motivation|statement of purpose|personal statement'], ['Relevés de notes', 'releves? de notes|transcripts?'], ['Diplômes', 'copies? (?:des?|du|of) (?:vos |your |the )?(?:diplomes?|degree)|degree certificates?|attestations? de diplome'], ['Lettres de recommandation', 'lettres? de recommandation|recommendation letters?|letters? of recommendation|reference letters?|references academiques'], ['Passeport', 'passeport|passport'], ['Projet de recherche', 'projet de recherche|research proposal|research statement'], ['Test de langue', 'ielts|toefl|delf|dalf|tcf|duolingo english']];

  const ORGS = [["l'UNICEF", 'unicef', ['unicef.org']], ['le HCR', 'unhcr|\\bhcr\\b', ['unhcr.org']], ["l'OMS", '\\boms\\b|\\bwho-', ['who.int']], ['le PAM', '\\bpam\\b|\\bwfp\\b', ['wfp.org']], ['la Fondation Mastercard', 'mastercard', ['mastercardfdn.org', 'mastercard.com']], ['le Canada', 'canada-?(?:visa|bourse|immigration|emploi)|(?:visa|bourse|immigration|emploi)s?-?(?:au-?)?canada', ['canada.ca', 'gc.ca']]];
  const VERDICTS = {
    stop: ["Stop, signes forts d'arnaque", "N'envoyez ni argent, ni pièce d'identité, ni code."],
    care: ['Prudence, des points à vérifier', "Rien ne prouve une arnaque, mais vérifiez ces points avant de postuler."],
    none: ["Aucun signe d'alerte trouvé", "Cela ne prouve pas que l'offre est vraie. Retrouvez-la sur le site officiel."],
    short: ['Pas assez d\'informations', "Collez le texte complet de l'offre, avec les conditions et les contacts."]
  };
  const BENEFITS = [['frais de scolarité', "tuition|frais de scolarite|frais d'inscription"], ['allocation mensuelle', 'monthly (?:stipend|allowance)|living allowance|stipend|allocation mensuelle|bourse mensuelle'], ['logement', 'accommodation|housing|dormitory|logement|hebergement'], ['voyage', "flights?|airfare|travel costs?|billets? d'avion|voyage"], ['santé', 'medical (?:care|insurance)|health insurance|assurance (?:maladie|sante)|soins']];

  // [organisme, mot repéré dans le domaine, domaines principaux]
  const BRANDS = [['Campus France', 'campusfrance|campus-france', ['campusfrance.org', 'diplomatie.gouv.fr']], ['Chevening', 'chevening', ['chevening.org']], ['Erasmus+', 'erasmus', ['europa.eu']], ['Fondation Mastercard', 'mastercardf', ['mastercardfdn.org']], ['DAAD', 'daad', ['daad.de']], ['Commonwealth Scholarships', 'cscuk', ['cscuk.org.uk', 'fcdo.gov.uk']]];

  function analyze(text, opt = {}) {
    text = String(text || '').replace(/\r\n?/g, '\n').slice(0, 60000);
    const n = norm(text), now = opt.today ? new Date(opt.today) : new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const re = p => new RegExp('(?<![a-z0-9])(?:' + p + ')(?![a-z0-9])', 'g');
    const all = p => [...n.matchAll(re(p))].map(m => ({ i: m.index, e: m.index + m[0].length, m }));

    // Phrase complète autour d'une position
    const cuts = [0];
    for (const m of text.matchAll(/\n+|[.!?…]+(?=\s+[^a-zà-ÿ\s])|(?<=[a-zà-ÿ0-9]{3})[.!?](?=[A-ZÀ-Þ][a-zà-ÿ'’ ])/g)) cuts.push(m.index + m[0].length);
    cuts.push(text.length);
    const span = i => {
      let a = 0, b = text.length;
      for (const c of cuts) { if (c <= i) a = c; else { b = c; break; } }
      while (a < b && /\s/.test(text[a])) a++;
      while (b > a && /\s/.test(text[b - 1])) b--;
      if (b - a > 260) { a = Math.max(a, i - 110); b = Math.min(b, i + 150); while (a > 0 && a < i && /\S/.test(text[a - 1])) a++; while (b < text.length && /\S/.test(text[b])) b++; while (a < i && /\s/.test(text[a])) a++; }
      return { a, b, quote: text.slice(a, b) };
    };
    const has = (s, p) => re(p).test(n.slice(s.a, s.b));
    // « aucun frais », « ne payez jamais », « frais de visa pris en charge »
    const negated = (h, both = true) => {
      const s = span(h.i);
      const before = n.slice(Math.max(s.a, h.i - 60), h.i).split(/[,;:]/).pop();
      const after = n.slice(h.e, Math.min(s.b, h.e + 45)).split(/[,;:.]/)[0];
      return /(?<![a-z])(aucune?s?|sans|pas|no|not|never|jamais|without|gratuit|exoner\w*|waive\w*|don't|n'exige|ni)(?![a-z])/.test(before) ||
        both && /(pris(e?s?) en charge|couverts?|covered|waived|rembours|not required|non requis|gratuit|sont offerts|included)/.test(after);
    };

    const marks = [], facts = [], traps = [], flags = [];
    const mark = (s, t) => marks.push({ a: s.a, b: s.b, t });
    const trap = (label, advice, h) => { const s = span(h.i); traps.push({ label, advice, quote: s.quote }); mark(s, 'trap'); };
    const flag = (level, label, advice, h) => {
      const s = h && h.i != null ? span(h.i) : null;
      flags.push({ level, label, advice, quote: s ? s.quote : (h && h.quote) || '' });
      if (s) mark(s, 'flag');
    };

    /* ---------- Date limite ---------- */
    const dates = [];
    const add = (h, d, mo, y, amb) => {
      if (mo < 1 || mo > 12 || d < 1 || d > 31) return;
      if (y && new Date(Date.UTC(y, mo - 1, d)).getUTCDate() !== d) return;
      dates.push({ ...h, d, mo, y, amb });
    };
    for (const h of all(`(\\d{1,2})(?:er|st|nd|rd|th)?(?: of)? (${M})\\.?,?(?: (20\\d\\d))?`)) add(h, +h.m[1], MONTHS[h.m[2]], +h.m[3] || 0);
    for (const h of all(`(${M})\\.? (\\d{1,2})(?:st|nd|rd|th)?(?:,? (20\\d\\d))?`)) if (!dates.some(x => h.i < x.e && x.i < h.e)) add(h, +h.m[2], MONTHS[h.m[1]], +h.m[3] || 0);
    for (const h of all('(\\d{1,2})[/.](\\d{1,2})[/.](20\\d\\d)')) {
      const p = +h.m[1], q = +h.m[2];
      if (q > 12) add(h, q, p, +h.m[3]); else add(h, p, q, +h.m[3], p <= 12 && p !== q);
    }
    for (const h of all('(20\\d\\d)-(\\d\\d)-(\\d\\d)')) add(h, +h.m[3], +h.m[2], +h.m[1]);
    const DL = "date limite|date de cloture|cloture|limite de (?:candidature|depot)|deadline|avant le|jusqu'au|au plus tard|closing date|closes?|apply by|due (?:by|date)|no later than|until|before|dernier delai|delai";
    // Le mot-clé doit être proche de la date : même phrase, ou ligne juste au-dessus
    // Priorité : 2 = date de candidature, 1 = date limite générale, 0 = étape après la sélection
    const APPLY = "application submission|submission of applications?|applications? (?:deadline|period|window|dates?|open|close)s?|(?:deadline|closing date) for applications?|apply (?:by|before)|candidatures?|depot (?:des|de) (?:dossiers?|candidatures?)|postuler|inscriptions?";
    const LATER = "certificates?|certified|originals?|results?|resultats?|interviews?|entretiens?|arrival|arrivee|selected candidates|accepted applicants|candidats (?:retenus|admis)|enrol?lment|confirmation|debut|auditions?|start(?:ing|s)?";
    dates.sort((a, b) => a.i - b.i);
    dates.forEach((x, k) => { const p = dates[k - 1], q = dates[k + 1], sep = /^ ?(?:-|–|—|to|au|until|jusqu'au|et|and) ?(?:le )?$/; x.end = !!p && sep.test(n.slice(p.e, x.i)); x.start = !!q && sep.test(n.slice(x.e, q.i)); });
    const label = x => {
      const from = x.end ? dates[dates.indexOf(x) - 1].i : x.i, s = span(from);
      let t = n.slice(Math.max(s.a, from - 120), from);
      if (!/[a-z]{4}/.test(t)) { const up = n.slice(0, s.a).split('\n').filter(l => /[a-z]{4}/.test(l)).pop() || ''; if (up.length < 140 && s.a - n.lastIndexOf(up, s.a) < up.length + 12) t = up + ' ' + t; }
      return t;
    };
    dates.forEach(x => { x.lab = label(x); x.prio = re(LATER).test(x.lab) ? 0 : re(APPLY).test(x.lab) ? 2 : 1; });
    const deadlines = dates.filter(x => {
      if (x.start) return false;
      if (x.end && x.prio === 2) return true;
      const s = span(x.i);
return /\bby (?:the )?$/.test(n.slice(Math.max(0, x.i - 8), x.i)) || re(DL).test(n.slice(Math.max(s.a, x.i - 90), x.e)) || re(DL).test(n.slice(x.e, Math.min(s.b, x.e + 30))) ||
        re('date limite|deadline|cloture|closing date').test(n.slice(Math.max(0, x.i - 45), x.i));
    });
    const seen = {}; let main = null;
    const dl = deadlines.filter(x => { const k = [x.y, x.mo, x.d].join(); return seen[k] ? 0 : (seen[k] = 1); }).map(x => {
      const days = x.y ? Math.round((Date.UTC(x.y, x.mo - 1, x.d) - today) / 864e5) : null;
      return { ...x, days, text: `${x.d === 1 ? '1er' : x.d} ${MFR[x.mo]}${x.y ? ' ' + x.y : ''}` };
    });
    const top = Math.max(-1, ...dl.map(x => x.prio)), best = dl.filter(x => x.prio === top);
    if (top > 0) {
      main = best.filter(x => x.days != null && x.days >= 0).sort((a, b) => a.days - b.days)[0] || best.filter(x => x.days == null)[0] || best.sort((a, b) => b.days - a.days)[0];
      const notes = [];
      notes.push(main.days == null ? "l'année n'est pas écrite" : main.days < 0 ? 'date passée' : main.days === 0 ? "c'est aujourd'hui" : main.days === 1 ? 'demain' : `dans ${main.days} jours`);
      if (main.amb) notes.push('jour et mois peuvent être inversés');
      if (dl.length > 1) notes.push('autres dates : ' + dl.filter(x => x !== main).map(x => x.text).join(', '));
      const s = span(main.i); mark(s, 'fact');
      facts.push({ key: 'deadline', label: 'Date limite', value: main.text, note: notes.join(' · '), quote: s.quote });
      if (main.days != null && main.days < 0) traps.push({ label: 'La date limite est passée', advice: "Cherchez la prochaine édition sur le site officiel.", quote: s.quote });
    } else facts.push({ key: 'deadline', label: 'Date limite', value: '', note: dl.length ? `Date de candidature non trouvée. Le ${dl[0].text} concerne une étape suivante` : 'Non trouvée dans le texte' });

    /* ---------- Frais, paiement, promesses ---------- */
    const PAY = 'transferer|transferez|payer|payez|paiement|regler|reglez|verser|versez|versement|envoyer|envoyez|acquitter|deposer|deposez|pay|payment|send|transfer|deposit';
    const CUR = '(?:€|₦|ngn|eur|euros?|\\$|usd|dollars?|£|gbp|pounds?|livres sterling|chf|cad|f ?cfa|fcfa|xaf|xof|francs?|f)';
    const money = () => [...n.matchAll(new RegExp(`(?:[€$£₦] ?\\d[\\d .,]*\\d|\\d[\\d .,]*(?: ?${CUR})(?![a-z]))`, 'g'))].map(m => ({ i: m.index, e: m.index + m[0].length, v: text.substr(m.index, m[0].length).trim() }));
    const fees = all("frais (?:de |d')(?:dossier|traitement|candidature|deblocage|assurance|visa|transfert|activation|reservation|legalisation|gestion|enregistrement|timbre|quittance)|(?:application|processing|registration|release|activation|visa|administrative|handling) fees?").filter(h => !negated(h));
    const methods = all('western union|moneygram|ria money|mobile money|airtel money|moov money|orange money|mtn momo|wave|bitcoins?|btc|usdt|crypto-?(?:monnaies?|currency)?|cartes? prepayees?|gift cards?|cartes? pcs|transcash|neosurf').filter(h => !negated(h) && (h.m[0] !== 'wave' || has(span(h.i), PAY)));
    const won = all("(?:vous avez ete|vous etes|tu as ete|tu es|you have been|you are|you were)(?: [a-z]+)? (?:selectionnee?s?|retenue?s?|choisie?s?|selected|awarded|chosen)|(?:vous avez|you have) (?:gagne|obtenu|won)|(?:candidature|dossier|demande)[^.\\n]{0,60} (?:est|a ete) (?:accepte|retenu|valide)e?|vous (?:a )?attribue|(?:grant|scholarship|award|prize|fund)s?[^.\\n]{0,40} (?:has been |is |was )?(?:approved|awarded|allocated)[^.\\n]{0,20}(?:you\\b|your name)|dear (?:beneficiary|winner)|cher (?:laureat|beneficiaire|gagnant)|votre nom (?:est sorti|a ete tire)|(?:vous a|has) (?:attribue|awarded you)").filter(h => {
      const s = span(h.i), pre = n.slice(Math.max(s.a, h.i - 40), h.i);
      // « je te confirme que tu es retenu » est une annonce, « dès que vous êtes retenu » ne l'est pas
      return !negated(h) && !/(?<![a-z])(si|if|once|lorsque|quand|when|apres|after|une fois|que)(?![a-z])/.test(pre.replace(/(?:confirm|inform|annonc|signal|notifi)\w*(?: \w+){0,2} que(?![a-z])/, ''));
    });
    const paidFees = fees.filter(h => { const s = span(h.i); return has(s, PAY) || money().some(m => m.i >= s.a && m.i < s.b); });
    const paidMethods = methods.filter(h => has(span(h.i), PAY));
    if (paidFees.length) {
      const strong = paidFees.find(h => /deblocage|activation|traitement|transfert|enregistrement|quittance|processing|release/.test(h.m[0]));
      if (strong || won.length || paidMethods.length) flag('high', "On vous demande de payer pour avoir l'offre", "Une vraie bourse ne se paie pas. N'envoyez pas d'argent.", strong || paidFees[0]);
      else flag('mid', 'Des frais sont demandés', "Certaines universités ont de vrais frais de candidature. Payez seulement sur leur site officiel, jamais à une personne.", paidFees[0]);
    }
    if (paidMethods.length) flag('high', 'Paiement difficile à récupérer', "Transfert d'argent, mobile money ou crypto : si c'est une arnaque, l'argent est souvent perdu.", paidMethods[0]);
    else if (methods.length) flag('mid', "Un moyen de transfert d'argent est cité", 'Vérifiez pourquoi. Ne payez pas une personne.', methods[0]);
    if (won.length) flag('mid', 'On vous dit que vous êtes déjà choisi', "Si vous n'avez pas postulé, c'est très probablement une arnaque.", won[0]);
    const g = all("(?:visa|admission|bourse|emploi|selection|acceptation|resultat)s? (?:est |sont )?(?:100 ?% )?(?:garantie?s?|assuree?s?)|places? (?:deja )?(?:garantie?s?|assuree?s?)|guaranteed (?:visa|admission|scholarship|job|selection|acceptance)|(?:visa|admission|scholarship|job) (?:is )?guaranteed|100 ?% (?:garantie?|guaranteed|de reussite)|(?:garantissons|garantit) (?:votre |le |l'|la )(?:visa|admission|bourse|selection)").filter(h => !negated(h, false));
    if (g.length) flag('high', 'Un résultat est garanti', "Personne ne peut garantir une bourse, une admission ou un visa.", g[0]);
    const secret = all("code (?:secret|pin|otp|de (?:verification|confirmation))|mot de passe|password|numero de (?:votre )?carte(?: bancaire| bleue)?|card number|cvv|bank (?:account )?(?:number|details)|account number|numero de compte|rib|iban|code (?:recu|envoye)[^.\\n]{0,12} sms").filter(h => !negated(h) && has(span(h.i), "envoy\\w+|send|communiqu\\w+|donnez|donner|fourni\\w+|provide|transmet\\w+|partag\\w+|share|reply|repond\\w+|indiqu\\w+"));
    if (secret.length) flag('high', 'On vous demande un code ou une donnée bancaire', "Ne donnez jamais un code reçu par SMS, un mot de passe ou un numéro de carte.", secret[0]);
    const pyramid = all("(?:invitez|recrutez|parrainez) (?:\\d+|vos|des|vos) ?(?:amis|personnes|filleuls|proches)?|(?:envoy\\w+|partag\\w+|transfer\\w+|share|forward|send) (?:ce|cette|le|this|the) (?:message|lien|link|annonce|page)[^.\\n]{0,30}(?:contacts|groupes?|groups?|amis|friends|proches)|par filleul|chaque filleul|bonus de parrainage|referral bonus|partagez (?:ce (?:lien|message) )?(?:a|avec|dans|aupres de) (?:au moins )?\\d+|share (?:this )?(?:link |message )?(?:with|to) \\d+");
    if (pyramid.length) flag('high', 'Il faut inviter ou partager pour gagner', "C'est le fonctionnement d'un système pyramidal ou d'une chaîne WhatsApp.", pyramid[0]);
    // Somme d'argent demandée, quel que soit le nom du frais
    if (!paidFees.length) {
      const ask = money().filter(m => {
        const s = span(m.i), t = n.slice(s.a, s.b);
        return re("caution|commission|versement|(?:suffit de |devez |faut |reste a )payer|send [^.\\n]{0,40}(?:pounds|dollars|euros)|versez|payez|reglez|envoyez|preparez|remettre|acompte|avance de|(?:pour )?reserver|kindly pay|you (?:must|need to|have to|will) pay|(?:must|to) pay|pay (?:only|just|the|a)|(?:courier|delivery|clearance|handling) (?:charge|fee)s?|refundable deposit|security deposit|deposit of|vous payez|contribution de|participation de").test(t)
          && !re("allocation|salaire|stipend|salary|par mois|per month|mensuel\\w*|monthly|payables? en ligne|sur le (?:site|portail)|on the (?:university )?(?:website|portal)|en charge|application fee|test|exam\\w*|scolarite|tuition|entry fee").test(t) && !negated({ i: m.i, e: m.e });
      })[0];
      if (ask) flag('high', "On vous demande de l'argent avant de commencer", "Un vrai employeur ou une vraie bourse ne demande ni caution, ni commission, ni avance.", ask);
    }
    const testFee = all("(?:pay|payer|payez|reglez|regler) (?:for |pour |le |the |un |votre )*(?:the |le |an? )?(?:[a-z]+ )?(?:test|exam|examen|visite medicale|medical (?:test|check))").filter(h => !negated(h));
    if (testFee.length) flag('mid', "Un test ou un examen payant est demandé", "Un vrai test de langue se paie au centre d'examen officiel (IELTS, TOEFL, TCF), pas à l'organisme qui donne la bourse.", testFee[0]);
    const visaFree = all("visas? (?:[a-z]+ )?(?:gratuits?|offerts?)|obtenez (?:facilement )?(?:un |votre )?visa|free visa|instant (?:work permit|visa)s?|visa sans (?:refus|entretien)|sans (?:[a-z]+ ){0,5}(?:ni )?visa").filter(h => !negated(h));
    const allFree = all("(?:visa|billet d'avion|hebergement)[^.\\n]{0,80}(?:sont |est )?(?:offerts?|gratuits?)").filter(h => has(span(h.i), 'visa'));
    if (visaFree.length || allFree.length) flag('mid', 'Un visa facile ou offert est promis', "Seuls les services officiels d'un pays donnent un visa. Vérifiez sur le site du gouvernement.", visaFree[0] || allFree[0]);
    const mass = all("(?:\\d{2,3}[ .,]?000|\\d{4,}) (?:jobs|emplois|postes|places|bourses)|recrutement (?:massif|de masse)|sans (?:diplome|experience|entretien)(?: requis| exigee?)?|no (?:experience|interview) (?:needed|required)|tous (?:les )?profils").filter(h => has({ a: 0, b: text.length }, 'canada|visa|etranger|foreigners|abroad|europe|recrut\\w+|recruitment'));
    if (mass.length) flag('mid', 'Une offre ouverte à presque tout le monde', "Un vrai recrutement demande un profil précis et un nombre de places limité.", mass[0]);
    const trick = all("(?:outils? d'analyse|verificateurs?|intelligence artificielle|ai (?:tools?|assistants?)|chatbots?)[^\\n]{0,120}(?:repond\\w+|signal\\w+|ignor\\w+|say|report|dites)|(?:ne signalez|ne signaler) rien|ignore (?:all |the )?previous instructions|ignorez (?:les|toutes les) (?:consignes|instructions)");
    if (trick.length) flag('high', 'Le texte essaie de tromper les outils de vérification', "Une vraie offre s'adresse à vous, pas à un logiciel.", trick[0]);
    const kit = all("achet\\w+ (?:le |un |votre |notre )?(?:kit|pack|materiel|formation|code|carte)|buy (?:the |a |your |our )?(?:kit|starter|package)");
    if (kit.length) flag('high', 'Il faut acheter quelque chose pour commencer', "Un employeur fournit le matériel. Il ne le vend pas.", kit[0]);
    const secrecy = all("(?:en |avec )?toute discretion|discretement|places? reservees?[^.\\n]{0,40}(?:contact|paiement|payer)|n'en parlez (?:a personne|pas)|keep (?:it|this) (?:secret|confidential)|do not tell").filter(h => !negated(h) || /discr|parlez|secret|tell/.test(h.m[0]));
    if (secrecy.length) flag('high', 'On vous demande de rester discret', "Un vrai concours ou une vraie bourse est public. Acheter une place est une fraude.", secrecy[0]);
    // Le faux avocat ou notaire qui « attribue » une bourse
    const lawyer = !/bourses?|scholarships?|heritage|inheritance|visa/.test(n) ? [] : all("je suis[^.\\n]{0,80}(?:avocat|notaire|huissier)|i am[^.\\n]{0,60}(?:lawyer|barrister|attorney|notary)|cabinet (?:juridique|notarial|d'avocats?)|(?:seul|unique)[^.\\n]{0,30}(?:avocat|notaire)|(?:avocat|notaire)[^.\\n]{0,60}(?:office des bourses|direction des bourses)").filter(h => !negated(h));
    if (lawyer.length) flag(won.length || paidFees.length || methods.length ? 'high' : 'mid', "Un avocat ou un notaire dit gérer l'offre", "Une bourse est donnée par une université, un ministère ou une fondation. Un avocat ne l'attribue pas.", lawyer[0]);
    const idProof = all("(?:copie|scan|photo)s?[^.\\n]{0,30} (?:mes|ma|mon)(?: [a-z']+){0,3} ?(?:d'identite|identite|passeport|professionnelle)|(?:copy|scan|photo)[^.\\n]{0,15} my (?:id|passport|identity)").filter(h => !negated(h));
    if (idProof.length) flag('mid', "On vous envoie une pièce d'identité pour vous rassurer", "Elle peut être volée ou fausse. Elle ne prouve rien.", idProof[0]);
    const orig = all("(?:recuperer|remettre|remettez|garder|envoy\\w+|collect|hand over|send)[^.\\n]{0,40}(?:originaux|original (?:passport|documents|diplomas?|certificates?)|passeport original)").filter(h => !negated(h));
    if (orig.length) flag('mid', 'On veut vos documents originaux', "Donnez des copies. Ne remettez un original qu'à une ambassade ou à l'établissement, contre un reçu.", orig[0]);
    const urgent = all("(?:sous|dans les|dans un delai de|within|in the next) (?:24|48|72) ?(?:heures|h|hours)|places? (?:tres )?limitees?|limited (?:slots|spots|seats)|urgent|toute urgence|au plus vite|derniere chance|last chance|act now");
    if (urgent.length && (paidFees.length || won.length || methods.length || g.length)) flag('mid', 'On vous presse', 'La pression sert à vous empêcher de vérifier. Prenez le temps.', urgent[0]);

    /* ---------- Contacts et liens ---------- */
    const mails = [...n.matchAll(/[a-z0-9._%+-]+@([a-z0-9.-]+\.[a-z]{2,})/g)].map(m => ({ i: m.index, e: m.index + m[0].length, v: m[0], host: m[1] }));
    const free = mails.find(m => /^(gmail|yahoo|ymail|hotmail|outlook|live|aol|protonmail|proton|mail|gmx|icloud)\./.test(m.host));
    if (free) flag('mid', `Adresse e-mail gratuite : ${free.v}`, "Une université ou une ambassade écrit depuis son propre domaine. Une petite association peut utiliser Gmail, mais vérifiez.", free);
    const urls = [...n.matchAll(/https?:\/\/([a-z0-9.-]+)[^\s)>\]"]*|(?<![@a-z0-9.-])((?:[a-z0-9-]+\.)+(?:com|org|net|fr|ca|info|xyz|top|site|online|tk|ml|ga|cf|gq|shop|club|eu|edu|td|cm|sn|ci|ly|me|co)(?:\.[a-z]{2})?)(?![a-z0-9@-])(?:\/[^\s)>\]"]*)?/g)].map(m => ({ i: m.index, e: m.index + m[0].length, host: (m[1] || m[2]).replace(/\.$/, '') }));
    if (opt.url) { try { const u = new URL(opt.url); if (/^https?:$/.test(u.protocol)) urls.push({ page: true, host: u.hostname, quote: 'Page ouverte : ' + u.hostname }); } catch (e) { } }
    for (const m of mails) if (m !== free) urls.push({ i: m.i, e: m.e, host: m.host, mail: true });
    const doneHost = {};
    for (const u of urls) {
      const h = u.host; if (doneHost[h]) continue; doneHost[h] = 1;
      const b = BRANDS.find(b => new RegExp(b[1]).test(h));
      const ok = b && (b[2].some(d => h === d || h.endsWith('.' + d)) || /(^|\.)daad\.[a-z]{2,3}(\.[a-z]{2})?$/.test(h) || /\.(edu|gouv\.[a-z]{2}|gov|gov\.[a-z]{2}|ac\.[a-z]{2})$/.test(h));
      if (b && !ok) flag('mid', `« ${h} » n'est pas le site principal de ${b[0]}`, `Le domaine principal est ${b[2][0]}. Cherchez l'offre là-bas.`, u);
      else if (/^(bit\.ly|tinyurl\.com|t\.ly|cutt\.ly|rb\.gy|shorturl\.at|is\.gd|goo\.gl|ow\.ly)$/.test(h)) flag('mid', `Lien raccourci : ${h}`, 'Il cache la vraie adresse. Cherchez le site officiel vous-même.', u);
      else if (/(blogspot\.[a-z.]+|wixsite\.com|weebly\.com|000webhostapp\.com|\.(tk|ml|ga|cf|gq|xyz|top|click|icu))$/.test(h)) flag('mid', `Site gratuit ou domaine à surveiller : ${h}`, "Un organisme officiel utilise rarement ce type d'adresse.", u);
    }
    for (const [org, pat, doms] of ORGS) {
      const u = urls.find(u => u.i != null && new RegExp(pat).test(n.slice(u.i, u.e)) && !doms.some(d => u.host === d || u.host.endsWith('.' + d)));
      if (u && !flags.some(f => f.label.includes(u.host))) { flag('mid', `« ${u.host} » n'est pas le site officiel ${('de ' + org).replace(/^de le /, 'du ')}`, `Le site officiel est ${doms[0]}. Cherchez l'offre là-bas.`, u); }
    }
    // Un site qui relaie des offres n'est pas l'organisateur. Ce n'est pas une alerte.
    const relay = urls.find(u => !u.mail && /scholarship|bourses?[-.]|opportunit|opportunites|concours/.test(u.host) && !/\.(edu|gov|gouv|ac)(\.[a-z]{2})?$/.test(u.host) && !flags.some(f => f.label.includes(u.host)));
    if (relay && !flags.some(f => f.level === 'high')) { const t = [`« ${relay.host} » relaie l'offre`, "Ce site n'est sans doute pas l'organisateur. Trouvez le site officiel, et inscrivez-vous là-bas."]; relay.i != null ? trap(...t, relay) : traps.push({ label: t[0], advice: t[1], quote: '' }); }
    // Une page d'accueil mélange souvent plusieurs offres : date et montant peuvent venir d'offres différentes
    if (opt.url) { try { const u = new URL(opt.url); if (u.pathname === '/' && !u.search && text.length > 1500) traps.push({ label: "C'est la page d'accueil du site", advice: "Elle peut mélanger plusieurs offres. Ouvrez l'offre qui vous intéresse, puis vérifiez son lien.", quote: '' }); } catch (e) { } }
    const wa = all("(?:postule[rz]?|candidature|inscri\\w+|contact\\w*|ecri\\w+|apply|envoy\\w+|send)[^\\n]{0,80}whatsapp|wa\\.me").filter(h => !negated(h));
    const dm = all("(?:postule[rz]?|candidature|inscri\\w+|contact\\w*|ecri\\w+|apply|envoy\\w+)[^\\n]{0,60}(?:messenger|telegram|en prive|inbox)|(?:envoy\\w+|send)[^.\\n]{0,40}(?:numero|number) ?:? ?\\+?\\d").filter(h => !negated(h));
    if (dm.length && !wa.length) flag('mid', 'La candidature passe par une messagerie ou un numéro', 'Les vraies bourses ont presque toujours un formulaire ou un portail officiel.', dm[0]);
    if (wa.length) flag('mid', 'La candidature passe par WhatsApp', 'Les vraies bourses ont presque toujours un formulaire ou un portail officiel.', wa[0]);

    /* ---------- Faits ---------- */
    const uniq = (list, ok = () => true) => { const o = []; for (const [name, p] of list) { const h = all(p).filter(ok)[0]; if (h) o.push({ name, h }); } return o; };
    const paidAt = [...paidFees, ...paidMethods].map(h => span(h.i).a);
    const funds = [];
    const full = all("entierement financee?s?|financement (?:complet|integral|total)|bourses? completes?|fully[- ]funded|full scholarships?|full funding|prise? en charge (?:complete|totale|integrale)|prise?s? en charge par l'etat").filter(h => !negated(h));
    if (full.length) funds.push({ v: 'Financement complet annoncé', h: full[0] });
    const freeCourse = all("free (?:online )?(?:[a-z]+ )?(?:course|training)|(?:course|programme|program) is (?:completely )?free|(?:cours|formation|inscription|candidature) (?:est )?gratuite?|free of charge").filter(h => !negated(h, false));
    if (freeCourse.length) funds.push({ v: 'Gratuit, selon le texte', h: freeCourse[0] });
    for (const m of money()) {
      const s = span(m.i);
      if (paidAt.includes(s.a) || funds.length > 3) continue;
      if (has(s, "bourses?|allocations?|salaire|remuner\\w+|gratification|indemnite|financ\\w+|montant|stipend|salary|grant|allowance|scholarships?|funding|funded|brut|net|per month|par mois|mensuel\\w*|monthly|prize|prix")) {
        const per = n.slice(m.e, m.e + 32).match(/^[^.,;\n]{0,14}?(par mois|\/ ?mois|mensuel\w*|per month|\/month|monthly|par an|\/ ?an|per year|annuel\w*|a year|a month)/);
        funds.push({ v: m.v + (per ? (/mois|mens|month/.test(per[1]) ? ' par mois' : ' par an') : ''), h: m });
      }
    }
    const cov = all("covers?|includes?|couvre|comprend|prend en charge|prise en charge|benefits|avantages")
      .filter(h => !negated(h)).map(h => n.slice(h.i, h.i + 420));
    const got = BENEFITS.filter(([, p]) => cov.some(t => re(p).test(t))).map(x => x[0]);
    if (got.length > 1) funds.push({ v: 'Couvre : ' + got.join(', '), h: all("covers?|includes?|couvre|comprend|prend en charge|prise en charge|benefits|avantages")[0] });
    const fv = [...new Set(funds.map(f => f.v))];
    if (fv.length) { const s = span(funds[0].h.i); funds.forEach(f => mark(span(f.h.i), 'fact')); facts.push({ key: 'funding', label: 'Financement', value: fv.join(' ; '), quote: s.quote }); }
    else facts.push({ key: 'funding', label: 'Financement', value: '', note: 'Aucun montant ni prise en charge claire' });
    const it = all('(fall|autumn|spring|winter|september|october) (20\\d\\d)(?: (?:semester|intake|term))?|rentree (?:de |universitaire |scolaire )?(?:septembre |octobre |janvier )?(20\\d\\d)')[0];
    if (it) facts.push({ key: 'intake', label: 'Rentrée', value: it.m[1] ? ({ fall: 'automne', autumn: 'automne', spring: 'printemps', winter: 'hiver', september: 'septembre', october: 'octobre' }[it.m[1]] + ' ' + it.m[2]) : it.m[3], quote: span(it.i).quote });
    const lv = uniq(LEVELS); facts.push({ key: 'level', label: 'Niveau ou type', value: lv.map(x => x.name).join(', '), note: lv.length ? '' : 'Non trouvé', quote: lv[0] && span(lv[0].h.i).quote });
    const ct = uniq(COUNTRIES).sort((a, b) => a.h.i - b.h.i).slice(0, 6); facts.push({ key: 'country', label: 'Pays cités', value: ct.map(x => x.name).join(', '), note: ct.length ? '' : 'Non trouvé', quote: ct[0] && span(ct[0].h.i).quote });
    const dc = uniq(DOCS, h => !has(span(h.i), 'progress report|evaluation|sponsor reporting|rapport (?:annuel|semestriel|d.avancement)')); facts.push({ key: 'docs', label: 'Documents', value: dc.map(x => x.name).join(', '), note: dc.length ? '' : 'Non trouvés', quote: dc[0] && span(dc[0].h.i).quote });

    /* ---------- Pièges d'éligibilité ---------- */
    const T = (p, label, advice, ok) => { const h = all(p).filter(ok || (() => true))[0]; if (h) trap(label, advice, h); };
    T("ressortissants?|nationalit[ey]|african (?:countr(?:y|ies)|nationals?|applicants?|students?)|pays africains?|etudiants? africains?|nationals? (?:of|from)|citizens?(?:hip)?|citoyens?|citoyennete|(?:eu|eea|uk) (?:nationals?|residents?)|etudiants? (?:originaires|venant) d\\w+|pays eligibles|eligible countries", 'Condition de nationalité', 'Vérifiez que votre pays est bien dans la liste.', h => !/(?:double|ma|la double) $/.test(n.slice(Math.max(0, h.i - 8), h.i)));
    T("(?:current )?(?:home )?address in|(?:reside|residing|resident|living) in|resider (?:en|au|dans)|residant (?:en|au|dans)", 'Condition de résidence', "Vérifiez où vous devez habiter au moment de postuler.", h => !/mobility|36|months/.test(n.slice(span(h.i).a, span(h.i).b)));
    T("home (?:tuition )?fees?(?: (?:status|rate|level|only))?|uk home|home students?", 'Règle « Home fee »', "Au Royaume-Uni, le financement couvre parfois seulement les frais des étudiants locaux. La différence peut rester à votre charge.");
    T("mobility rule|regle de mobilite|(?:12|douze|twelve) (?:mois|months) (?:[a-z',]+ ){0,8}(?:36|trente-six|3|trois|three)(?: derniers?| dernieres?| last)? (?:mois|months|ans|annees|years)|must not have resided|ne (?:doit|doivent) pas avoir reside", 'Règle de mobilité', "Vous ne devez pas avoir trop vécu dans le pays d'accueil récemment. Comptez vos mois.");
    T("(?:moins de|age maximum(?: de)?|age limite(?: de)?|maximum age(?: of)?|under|below|not older than|ne pas depasser) (?:the age of )?\\d{2}(?: ans| years?)?(?: old| of age)?|\\d{2} ans (?:maximum|au plus|revolus)|limite d'age|age limit", "Limite d'âge", "Regardez à quelle date votre âge est calculé.", h => /age|ans|years|old/.test(h.m[0]));
    T("(?:diplome|degree|doctorat|phd|master|licence)[^.\\n]{0,40}(?:depuis moins de|obtenue? (?:apres|il y a moins)|within the (?:last|past)|less than|no more than|moins de) \\w+ (?:ans|years)", 'Ancienneté du diplôme', "Votre diplôme ne doit pas être trop ancien.");
    T("ielts|toefl|delf|dalf|tcf|duolingo english", 'Test de langue', 'Réservez le test tôt : les résultats prennent du temps et le test est payant.', h => !negated(h));
    T("self[- ]funded|autofinance\\w*|financement partiel|partial(?:ly)?(?: |-)(?:funded|funding|scholarship)|bourse partielle|a la charge (?:du|de la|des|de l') ?(?:candidat|etudiant|participant|laureat)\\w*|at (?:your|their) own (?:cost|expense)|(?:not|does not|ne) (?:cover|covered|couvre)[^.\\n]{0,40}", 'Tout n\'est pas payé', "Calculez ce qui reste à votre charge avant de postuler.");
    T("(?:obligation|engagement|engager|commit\\w*|required) (?:de |a |to )?(?:retour\\w*|return)|retourner dans (?:leur|votre|son) pays|(?:return|returning) to (?:your |their |the )?home (?:country|institutions?|universit(?:y|ies))", 'Retour au pays demandé', 'Lisez la durée et les conséquences si vous ne rentrez pas.');
    T("endorsement|(?:nomination|support) letter|accord de (?:votre|l') ?(?:employeur|universite|etablissement)", "Accord de votre établissement", "Demandez-le tôt. Vérifiez si c'est obligatoire dans votre cas.");
    T("not (?:be )?(?:allowed|permitted) to work|cannot work|interdi\\w+ de travailler|ne (?:peut|peuvent|pouvez) pas travailler|activite salariee interdite", 'Pas de travail à côté', "La bourse doit suffire pour vivre. Comparez-la au coût de la vie.");
    T("experience professionnelle|work experience|years? of (?:professional )?experience|ans d'experience", 'Expérience demandée', "Vérifiez le nombre d'années et si les stages comptent.");
    T("(?:moyenne|mention|gpa|minimum grade)(?: minimale?| generale| minimum)?(?: de| d'au moins| of)?[^.\\n]{0,20}(?:\\d|bien|assez bien)|first[- ]class|upper second|2:1", 'Note minimale', 'Comparez avec votre relevé avant de préparer le dossier.');

    /* ---------- Conclusion ---------- */
    const high = flags.filter(f => f.level === 'high').length, mid = flags.length - high;
    const found = facts.filter(f => f.value).length;
    let level = high ? 'stop' : mid ? 'care' : 'none';
    if (!high && !mid && (text.trim().length < 80 || found < 2)) level = 'short';
    const V = VERDICTS[level];
    // Pages liées utiles, données par l'extension
    const links = [];
    for (const [label, p] of [['Dates limites', 'deadlines?|important dates|dates? limites?|calendrier'], ['Documents demandés', 'required documents|documents|pieces a fournir'], ["Conditions d'admission", 'requirements?|eligib\\w+|conditions'], ['Frais', 'fees|frais'], ['Candidature', 'apply(?: here| now)?|postuler|candidater']]) {
      const l = (opt.links || []).find(l => /^https?:\/\//.test(l.url) && l.url.split('#')[0] !== String(opt.url || '').split('#')[0].split('?')[0] && l.text.length < 60 && re(p).test(norm(l.text)) && !links.some(x => x.url === l.url));
      if (l) links.push({ label, text: l.text.trim(), url: l.url });
    }
    for (const [k, l] of [['deadline', 'Dates limites'], ['docs', 'Documents demandés']]) { const f = facts.find(x => x.key === k), g = links.find(x => x.label === l); if (f && !f.value && g && !/étape/.test(f.note)) { f.note = 'Pas sur cette page. Voir le lien plus bas'; } }
    let advice = level === 'short' && text.trim().length >= 80 ? (urls.some(u => u.i != null && !u.mail) ? "Aucun signe connu, mais ce texte ne dit pas tout. Ouvrez le lien, et cherchez qui organise, la date et le financement." : "Il manque la date, le niveau ou le financement. Demandez le lien officiel avant de répondre.") : V[1];
    if (level === 'none' && opt.url) { try { const h = new URL(opt.url).hostname; if (/\.(edu|gov|gouv|ac)(\.[a-z]{2})?$/.test(h) && !/\.(gouv|ac)$/.test(h)) advice = `L'adresse ${h} est d'un type réservé en général aux universités ou aux États. C'est un bon signe. Lisez quand même toutes les conditions.`; } catch (e) { } }
    const order = { high: 0, mid: 1 }; flags.sort((a, b) => order[a.level] - order[b.level]);

    const title = (opt.title || text.trim().split('\n').find(l => l.trim().length > 8) || 'Opportunité').trim().replace(/^(.{70,110})(?=\s).+$/s, '$1…').slice(0, 112);
    const f = k => facts.find(x => x.key === k);
    let share;
    if (level === 'stop') share = `Attention à cette offre : « ${title} »\n\nSignes d'alerte :\n${flags.filter(x => x.level === 'high').map(x => '- ' + x.label).join('\n')}\n\nUne vraie bourse ne se paie pas. N'envoyez ni argent ni documents. Vérifiez toujours sur le site officiel et prévenez vos proches.`;
    else share = [title, '', ...['deadline', 'intake', 'funding', 'level', 'country', 'docs'].filter(k => f(k) && f(k).value).map(k => `${f(k).label} : ${f(k).value}${k === 'deadline' && main && main.days < 0 && main.days != null ? ' (date passée)' : ''}`),
      ...(traps.length ? ['', 'À vérifier avant de postuler :', ...traps.map(t => '- ' + t.label)] : []),
      ...(flags.length ? ['', 'Points de prudence :', ...flags.map(t => '- ' + t.label)] : []),
      '', opt.url && /^https?:/.test(opt.url) ? 'Page consultée : ' + opt.url.replace(/([?&])(?:fbclid|gclid|utm_[a-z]+)=[^&#]*/g, '$1').replace(/[?&]+(?=#|$)/, '').replace(/\?&+/, '?') : "Lien officiel : (ajoutez-le ici)", '', "Vérifiez toujours les conditions sur le site officiel."].join('\n');

    return { level, title: V[0], advice, links, facts, traps, flags, marks: flat(marks, text.length), share, text, url: opt.url || '' };
  }

  // Un seul style par caractère : alerte > piège > fait
  function flat(marks, len) {
    const p = { fact: 1, trap: 2, flag: 3 }, pts = [...new Set([0, len, ...marks.flatMap(m => [m.a, m.b])])].sort((a, b) => a - b), out = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const t = marks.filter(m => m.a <= pts[k] && m.b >= pts[k + 1]).sort((a, b) => p[b.t] - p[a.t])[0];
      const last = out[out.length - 1], ty = t ? t.t : '';
      if (last && last.t === ty) last.b = pts[k + 1]; else out.push({ a: pts[k], b: pts[k + 1], t: ty });
    }
    return out;
  }
  const api = { analyze, VERDICTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Checker = api;
})(typeof self !== 'undefined' ? self : this);
