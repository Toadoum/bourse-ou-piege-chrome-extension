// Clic droit sur un texte sélectionné → ouvre la fenêtre avec ce texte.
chrome.runtime.onInstalled.addListener(() => chrome.contextMenus.create({ id: 'check', title: 'Vérifier cette offre', contexts: ['selection'] }));
chrome.contextMenus.onClicked.addListener((info, tab) => {
  // openPopup doit partir tout de suite, pendant le clic
  const saved = chrome.storage.session.set({ pending: { text: info.selectionText || '', url: info.pageUrl || '', at: Date.now() } });
  saved.then(() => chrome.action.openPopup({ windowId: tab.windowId })).catch(() => chrome.action.setBadgeText({ text: '1' }));
});
