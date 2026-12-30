# Chrome Web Store form

Copy each block into the developer dashboard.

## Store listing

**Language:** French
**Category:** Education
**Website:** https://toadoum.github.io/bourse-ou-piege/
**Support:** https://github.com/Toadoum/bourse-ou-piege-chrome-extension/issues

**Images** (in this folder):

| Field | File |
|---|---|
| Store icon, 128 x 128 | `../extension/icons/128.png` |
| Screenshots, 1280 x 800 | `capture-1.png`, `capture-2.png`, `capture-3.png` |
| Small promo tile, 440 x 280 | `promo-440x280.png` |

**Description (French):**

```
Une bourse trop belle ? Vérifiez-la avant de répondre.

Bourse ou piège lit une offre de bourse, de thèse, de stage ou d'emploi, et vous montre les phrases qui doivent vous alerter.

COMMENT FAIRE
• Sélectionnez le texte d'une offre, faites un clic droit, puis « Vérifier cette offre ».
• Ou cliquez sur l'icône pour lire toute la page.
• Ou collez un message reçu par e-mail ou sur WhatsApp.

CE QUE VOUS OBTENEZ
• Les signes d'arnaque : frais à payer, transfert d'argent, visa garanti, « vous êtes déjà sélectionné », code demandé, faux avocat.
• La date limite, le financement, le niveau et les documents demandés.
• Les conditions faciles à rater : âge, nationalité, test de langue, coûts à votre charge.
• Un message prêt à envoyer pour prévenir vos proches.

Chaque alerte est accrochée à la phrase qui l'a déclenchée. Vous voyez pourquoi, et vous décidez.

VOS DONNÉES
• L'analyse se fait dans votre navigateur. Pas de compte, pas de publicité.
• Un avis par IA est possible, seulement si vous le demandez. Le texte est alors envoyé à notre service, hébergé par Cloudflare. Les numéros de téléphone et les noms d'adresses e-mail sont masqués avant l'envoi.

À SAVOIR
Version bêta. L'outil peut manquer une arnaque ou se tromper. Il ne dit jamais qu'une offre est sûre : vérifiez toujours sur le site officiel. Il lit les offres en français et en anglais. L'interface est en français.

Gratuit. Par Sakayo Tech. Sans lien avec les organismes cités.
```

## Privacy practices

**Single purpose:**

```
Check a scholarship, PhD, internship or job offer that the user is reading, and show its scam signs, deadline and conditions.
```

**Permission justifications:**

`activeTab`
```
When the user clicks the icon, the extension reads the text of the current tab to check the offer on it. It has no access to other tabs or sites, and no access before the click.
```

`scripting`
```
Used with activeTab to run one small packaged function that returns the selected text, or the main text, heading and links of the page. It does not change the page.
```

`contextMenus`
```
Adds one right-click item, "Vérifier cette offre", to check the text the user has selected.
```

`storage`
```
Only chrome.storage.session is used. It keeps the selected text in memory while the popup opens. The text is then removed.
```

**Remote code:** No. All scripts and fonts are in the package. The AI service returns JSON data, shown as text, and never code.

**Data usage.** Data leaves the device only when the user clicks "Demander à l'IA". Suggested boxes, to check against the wording on screen:

- *Website content*: yes, the text of the offer is sent.
- *Personal communications*: yes, users can paste an e-mail or a chat message.
- *Location*: read the wording. The service uses the IP address to limit requests per minute, and does not store it.
- *Web history*: read the wording. The host name of the page (for example `example.org`, never the full address) is sent with the text.
- The other categories are not collected on purpose.

The three certifications (no sale, no unrelated use, no use for credit or lending) match how the extension works.

**Privacy policy URL:** https://toadoum.github.io/bourse-ou-piege/confidentialite.html

## Note for the reviewer

```
No account is needed. To test: select this text on any page, right-click, then "Vérifier cette offre".

Félicitations, vous avez été sélectionné pour une bourse. Payez 150 euros de frais de traitement par Western Union.

The popup shows "Stop, signes forts d'arnaque". The optional AI button sends the text to our own Cloudflare Worker.
```
