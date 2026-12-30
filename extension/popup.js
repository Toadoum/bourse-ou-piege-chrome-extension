const $ = i => document.getElementById(i);
const show = (text, opt) => UI.render($('res'), Checker.analyze(text, opt));
$('go').onclick = () => { $('from').textContent = 'Texte collé'; show($('offre').value, {}); scrollTo(0, 0); };

// Exécutée dans la page : sélection d'abord, sinon l'article, sinon la page
function readPage() {
  const sel = String(getSelection() || '').trim();
  if (sel.length > 40) return { text: sel, how: 'sel' };
  const zone = [...document.querySelectorAll('article, main, [role=main]')].map(e => e.innerText || '').sort((a, b) => b.length - a.length)[0] || '';
  const links = [...document.querySelectorAll('a[href]')].map(a => ({ text: (a.innerText || '').replace(/[^\p{L}\p{N}\p{P} ]/gu, ' ').trim(), url: a.href })).filter(l => l.text && l.text.length < 60).slice(0, 800);
  return { links, text: (zone.trim().length > 200 ? zone : document.body.innerText || '').slice(0, 60000), how: 'page', heading: (document.querySelector('main h1, article h1, h1') || {}).innerText };
}

(async () => {
  try {
    const { pending } = await chrome.storage.session.get('pending');
    await chrome.storage.session.remove('pending'); chrome.action.setBadgeText({ text: '' });
    if (pending && Date.now() - pending.at < 60000) { $('from').textContent = 'Texte sélectionné'; return show(pending.text, { url: pending.url }); }
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: readPage });
    $('from').textContent = result.how === 'sel' ? 'Texte sélectionné' : "Page entière. Pour plus de précision, sélectionnez seulement l'offre.";
    show(result.text, { url: tab.url, links: result.links, title: result.how === 'page' ? (result.heading || tab.title) : undefined });
  } catch (e) {
    $('from').textContent = "Cette page ne peut pas être lue. Collez le texte de l'offre."; $('paste').open = true; $('offre').focus();
  }
})();
