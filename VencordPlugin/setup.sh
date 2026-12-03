#!/bin/sh
set -e
cd "$(dirname "$0")/.."

[ -d Vencord ] || git clone https://github.com/Vendicated/Vencord
(cd Vencord && bun install)

mkdir -p Vencord/src/userplugins
ln -sfn ../../../VencordPlugin Vencord/src/userplugins/taggedGifs
ln -sfn ../Vencord/node_modules VencordPlugin/node_modules