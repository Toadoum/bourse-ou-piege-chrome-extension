#!/bin/sh
# Makes dist/bourse-ou-piege-extension.zip, ready for the Chrome Web Store.
set -e
cd "$(dirname "$0")"
mkdir -p dist && rm -f dist/*.zip
(cd extension && zip -qrX "../dist/bourse-ou-piege-extension.zip" . -x '.*' '*/.*')
echo "dist/bourse-ou-piege-extension.zip"
