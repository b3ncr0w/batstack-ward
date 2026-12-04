#!/bin/bash
# Install both halves of this base: the layer that reminds, and the layer that refuses.
#
#   1. ~/.claude/skills/product -> skill/      the agent loads a topic file when it matches
#   2. .git/hooks/<name>        -> .githooks/  the gate that refuses a commit or a merge
#
# A document cannot refuse anything, so the hooks are the only part of this that enforces. They
# are versioned in .githooks/ and nothing runs them until they are linked into this clone, which
# is what this script is for: a gate nobody turned on is a gate that does not exist.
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

# ---------------------------------------------------------------------------
# The gates. core.hooksPath is deliberately left alone: a global dispatcher may own it, and it
# delegates to .git/hooks/<name>, so linking there keeps both mechanisms rather than replacing one.
# ---------------------------------------------------------------------------
HOOKS="$(cd "$(dirname "$0")" && pwd)/.githooks"
GITDIR="$(git -C "$(dirname "$0")" rev-parse --git-common-dir 2>/dev/null || true)"

if [ -z "$GITDIR" ]; then
  echo "not a git checkout, so no gates were installed - the skill is linked and usable"
  exit 0
fi

case "$GITDIR" in /*) ;; *) GITDIR="$(cd "$(dirname "$0")" && cd "$GITDIR" && pwd)" ;; esac
mkdir -p "$GITDIR/hooks"

for hook in commit-msg pre-commit pre-merge-commit pre-push; do
  target="$GITDIR/hooks/$hook"
  if [ -e "$target" ] && [ ! -L "$target" ]; then
    echo "$target is a real file, not a link from here - left alone" >&2
    continue
  fi
  ln -sf "$HOOKS/$hook" "$target"
  echo "gate $hook -> .githooks/$hook"
done

# WHY MERGES MAY NOT FAST-FORWARD. git runs pre-merge-commit only when a merge produces a commit.
# main holds no commits of its own, so a merge into it would fast-forward: no commit, no hook, and
# the acceptance gate silently unreachable. The second effect is wanted anyway - the merge commit
# is what says a branch landed, and a fast-forward erases the branch from the graph.
git -C "$(dirname "$0")" config merge.ff false
git -C "$(dirname "$0")" config pull.ff only
echo "merge.ff false, pull.ff only - so the acceptance gate is reachable"

# The branch the gates guard, written down rather than inferred at every commit. Both hooks fall
# back to a chain of guesses without it, and a guess that is wrong makes them exit 0 on everything.
if [ -z "$(git -C "$(dirname "$0")" config --get ward.mainline || true)" ]; then
  git -C "$(dirname "$0")" config ward.mainline main
  echo "ward.mainline main - the branch both gates guard"
fi
