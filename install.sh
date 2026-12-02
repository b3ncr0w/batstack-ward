#!/bin/bash
# Point ~/.claude/skills/product at this repository's skill/ directory.
# Default is a symlink, so there is one copy of every rule. --copy writes files instead,
# for a machine where a symlinked skill is not picked up.
set -euo pipefail

SRC="$(cd "$(dirname "$0")" && pwd)/skill"
DEST="$HOME/.claude/skills/product"
MODE="${1:-link}"

[ -d "$SRC" ] || { echo "no skill/ beside install.sh: $SRC" >&2; exit 1; }
mkdir -p "$HOME/.claude/skills"

if [ -L "$DEST" ]; then rm "$DEST"
elif [ -d "$DEST" ]; then
  echo "$DEST is a real directory, not a link from here." >&2
  echo "Move or delete it first; this script will not overwrite files it did not write." >&2
  exit 1
fi

case "$MODE" in
  link)   ln -s "$SRC" "$DEST"; echo "linked $DEST -> $SRC" ;;
  --copy) mkdir -p "$DEST"; cp "$SRC"/*.md "$DEST/"; echo "copied $(ls -1 "$SRC"/*.md | wc -l | tr -d ' ') files to $DEST" ;;
  *)      echo "usage: $0 [--copy]" >&2; exit 2 ;;
esac
