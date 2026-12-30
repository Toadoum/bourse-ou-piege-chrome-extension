#!/bin/sh
# Makes dist/bourse-ou-piege-VERSION.zip, ready for the Chrome Web Store.
set -e
cd "$(dirname "$0")"
v=$(sed -n 's/.*"version": "\([0-9.]*\)".*/\1/p' extension/manifest.json)
mkdir -p dist && rm -f dist/*.zip
(cd extension && zip -qrX "../dist/bourse-ou-piege-$v.zip" . -x '.*' '*/.*')
echo "dist/bourse-ou-piege-$v.zip"
