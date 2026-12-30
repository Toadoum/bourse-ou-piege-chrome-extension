# Bourse ou piège, Chrome extension (beta)

Checks a scholarship, PhD, internship or job offer: scam signs, deadline, funding and hidden conditions. French interface. It reads offers in French and English. By Sakayo Tech.

**Web version:** https://toadoum.github.io/bourse-ou-piege/ ([code](https://github.com/Toadoum/bourse-ou-piege))

## Content

| Path | Use |
|---|---|
| `extension/` | The extension (Manifest V3, no build step) |
| `dist/` | The zip to upload to the Chrome Web Store |
| `store/` | Store texts (`FICHE.md`), screenshots and promo tile |
| `package.sh` | Makes the zip again |

## Installer l'extension (sur ordinateur)

Elle arrive bientôt dans le Chrome Web Store. En attendant, ajoutez-la à la main :

1. [Téléchargez le fichier zip](https://github.com/Toadoum/bourse-ou-piege-chrome-extension/raw/main/dist/bourse-ou-piege-extension.zip), puis décompressez-le (« Extraire tout » sur Windows). Vous obtenez un dossier.
2. Dans Chrome, allez sur `chrome://extensions` et activez le **Mode développeur**, en haut à droite.
3. Cliquez sur **Charger l'extension non empaquetée** et choisissez le dossier.
4. Gardez ce dossier. Si vous le supprimez, l'extension disparaît.

Ensuite, sélectionnez le texte d'une offre, faites un clic droit, puis « Vérifier cette offre ».

## Install (English)

1. [Download the zip](https://github.com/Toadoum/bourse-ou-piege-chrome-extension/raw/main/dist/bourse-ou-piege-extension.zip) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the folder. Keep the folder: Chrome reads the extension from it.

Chrome 127 or later is needed. It does not work on phones: use the [web version](https://toadoum.github.io/bourse-ou-piege/).

## Publish it

1. Sign in to the [developer dashboard](https://chrome.google.com/webstore/devconsole).
2. **Add new item**, then upload the zip from `dist/`.
3. Copy the texts and images from `store/FICHE.md`.
4. Submit for review.

For an update, raise `version` in `extension/manifest.json`, run `./package.sh`, and upload the new zip.

## Privacy

The check runs in the browser. The page is read only when the user clicks. Text is sent to our Cloudflare service only when the user asks for the AI reading. [Privacy page (French)](https://toadoum.github.io/bourse-ou-piege/confidentialite.html).

`engine.js`, `ai.js`, `ui.js`, `config.js` and `style.css` are shared with the web version. Change them there first, then copy them here.

© 2026 Sakayo Tech. All rights reserved. Fonts: Funnel Display and Funnel Sans (SIL OFL, see `extension/fonts/LICENSE.txt`).
