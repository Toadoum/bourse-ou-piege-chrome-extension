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

## Try it

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose the `extension/` folder.

Chrome 127 or later is needed.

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
