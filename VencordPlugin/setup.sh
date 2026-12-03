#!/bin/sh
# Vencord dev setup for taggedGifs. Safe to re-run.
# Usage: sh VencordPlugin/setup.sh   (from anywhere)
set -e

cd "$(dirname "$0")/.."   # repo root

command -v bun >/dev/null 2>&1 || { echo "bun is required: https://bun.sh"; exit 1; }
command -v git >/dev/null 2>&1 || { echo "git is required"; exit 1; }

# Vencord (untracked)
[ -d Vencord ] || git clone https://github.com/Vendicated/Vencord
(cd Vencord && bun install)

# Symlinks
mkdir -p Vencord/src/userplugins
ln -sfn ../../../VencordPlugin Vencord/src/userplugins/taggedGifs
ln -sfn ../Vencord/node_modules VencordPlugin/node_modules

echo "Done. Restart your editor's TS server."