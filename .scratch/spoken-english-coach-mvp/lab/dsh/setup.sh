#!/bin/sh
# Public dependencies only. Never starts the DSH CLI or reads an existing DSH home.
set -eu
cd "$(dirname "$0")"
test "$(uname -s):$(uname -m)" = Darwin:arm64 || { echo "requires Apple Silicon macOS with sandbox-exec" >&2; exit 1; }
test -x /usr/bin/sandbox-exec
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
mkdir -p .runtime
name=node-v24.22.3-darwin-arm64
curl --proto '=https' -fsSL "https://nodejs.org/dist/v24.22.3/$name.tar.xz" -o "$scratch/node.tar.xz"
echo "1d64136c8a43d648d1b3bad10797a4c995b1ca032d2bde8799de43b37f058fe5  $scratch/node.tar.xz" | shasum -a 256 -c -
tar -xJf "$scratch/node.tar.xz" -C .runtime --strip-components 2 "$name/bin/node"
env -i HOME="$scratch" PATH="$PWD/.runtime:$PATH" npm ci --ignore-scripts --no-audit --no-fund --legacy-peer-deps --registry=https://registry.npmjs.org
