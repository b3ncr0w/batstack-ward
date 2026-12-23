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

ROOT="$(cd "$(dirname "$0")" && pwd)"
SRC="$ROOT/skill"
DEST="$HOME/.claude/skills/product"
MODE="${1:-link}"

# WHAT THIS RUN LEAVES UNDONE, IN THE TWO KINDS bin/ward-init uses. An act is something somebody
# does on this machine, after which the next run no longer names it; the status is 1 while any is
# outstanding, so a half-installed machine does not read as an installed one.
acts=0
REMAINS=""
act () {
  echo "!  $1"
  head=$1
  shift
  for l in "$@"; do echo "   $l"; done
  echo
  acts=$((acts + 1))
  REMAINS="$REMAINS   $acts. $head
"
}
# WHAT THIS RUN FOUND THAT NOBODY HAS TO ACT ON. A fact is a reading - what the machine was
# serving before this run - and it changes no exit status, because there is nothing left to do
# about it. It is printed because it is the only moment at which it is still knowable.
facts=0
fact () {
  echo "-  $1"
  shift
  for l in "$@"; do echo "   $l"; done
  echo
  facts=$((facts + 1))
}
tally () {
  if [ "$acts" = 0 ]; then
    echo "Nothing is outstanding: this machine has both layers, the edit hook and the gates."
    if [ "$facts" -gt 0 ]; then
      echo "The $facts reading(s) above are what it was serving until this run; they need nothing."
    fi
    return 0
  fi
  echo "What remains, and nothing keeps any of it until somebody does it:"
  echo
  printf '%s' "$REMAINS"
  echo
  echo "Then run this again. It exits 0 only when that list is empty."
  return 1
}

[ -d "$SRC" ] || { echo "no skill/ beside install.sh: $SRC" >&2; exit 1; }
mkdir -p "$HOME/.claude/skills"

# WHAT IS ALREADY AT $DEST, read before anything is written over it. Three answers matter, and
# each one says something different about what an agent on this machine has been reading:
#
#   a link elsewhere  - the base was being loaded from another checkout of it
#   a copy of ours    - documents that may have drifted from this checkout, silently
#   anything else     - not this script's to touch
#
# SHIM="the real command is there" is this script's own signature. --copy leaves a real directory
# behind, so without a way to recognise it the second --copy reads it as somebody else's and
# refuses - which leaves a copied machine un-updatable by the thing that installed it. Nothing
# else writes a `report` and an `update` that exec out of a checkout.
SHIM="the real command is there"
WAS=""
OURS=0
drifted=0
if [ -L "$DEST" ]; then
  WAS="$(cd -P "$(dirname "$DEST")" && cd -P "$(readlink "$DEST")" 2>/dev/null && pwd -P || readlink "$DEST")"
elif [ -d "$DEST" ] && [ -f "$DEST/report" ] && grep -q "$SHIM" "$DEST/report" 2>/dev/null; then
  OURS=1
  # A COPY LOOKS EXACTLY LIKE A CURRENT ONE. The documents are the layer an agent reads, so a copy
  # that drifted IS the base being followed - an older one, and nothing was going to say so. This
  # run is the last moment at which that is knowable: after the copy, a machine that was current
  # and one that was three versions behind are the same directory.
  for doc in "$SRC"/*.md; do
    if [ ! -f "$DEST/$(basename "$doc")" ] || ! cmp -s "$doc" "$DEST/$(basename "$doc")"; then
      drifted=$((drifted + 1))
    fi
  done
fi

if [ -L "$DEST" ]; then rm "$DEST"
elif [ "$OURS" = 1 ]; then
  # Ours, so it can go - file by file, and the rmdir is the check rather than a -r. Anything in
  # there this script did not write keeps the directory, and the refusal below then applies to it.
  rm -f "$DEST"/*.md "$DEST/report" "$DEST/update" "$DEST/phrases"
  rmdir "$DEST" 2>/dev/null || true
fi

if [ -e "$DEST" ] || [ -L "$DEST" ]; then
  echo "$DEST is a real directory, not a link from here." >&2
  echo "Move or delete it first; this script will not overwrite files it did not write." >&2
  exit 1
fi

case "$MODE" in
  link)
    ln -s "$SRC" "$DEST"
    echo "linked $DEST -> $SRC"
    if [ -n "$WAS" ] && [ "$WAS" != "$SRC" ]; then
      echo
      fact "it pointed at $WAS until now, so that is the checkout an agent" \
        "on this machine was loading the base from. A link cannot go stale; two of them can" \
        "disagree about which checkout is the base, and only one of them is ever read."
    fi
    if [ "$OURS" = 1 ]; then
      echo
      fact "it held copied documents until now, $drifted of them behind this checkout." \
        "They are gone and the link is in their place, so from here the machine reads whatever" \
        "this checkout holds and there is nothing left that can drift."
    fi
    ;;
  --copy)
    mkdir -p "$DEST"
    cp "$SRC"/*.md "$DEST/"
    echo "copied $(ls -1 "$SRC"/*.md | wc -l | tr -d ' ') documents to $DEST"
    if [ "$drifted" -gt 0 ]; then
      echo
      fact "$drifted of them differed from this checkout, so that many documents were" \
        "being read in an older version until this run. A copy cannot say when it drifted, and" \
        "nothing was going to notice: the default mode links instead, and a link cannot drift."
    fi
    if [ "$OURS" = 0 ]; then
      echo
      fact "nothing was installed here before, so there is no reading of what this machine" \
        "was serving - only of what it serves from now on. The next run of this command reports" \
        "how far these copies had drifted by then."
    fi
    # WHY THESE ARE SHIMS AND NOT COPIES. Each command finds the repository from its own path -
    # ward-report looks for inbox/ beside it, skill/update execs bin/ward-init beside it, and
    # ward-phrases reads its list from there. A copy in ~/.claude/skills has none of them, so it reports that it cannot find the inbox and exits 0, which
    # reads as a report filed. Copying the documents is the point of --copy; the commands cannot be
    # anything but a pointer at this checkout.
    for cmd in report update phrases; do
      # $SHIM is written here and read at the top of the next run, so the signature this script
      # knows its own directory by is the same string in both places.
      printf '#!/bin/sh\n# A pointer at the checkout this was installed from: %s.\nexec "%s" "$@"\n' \
        "$SHIM" \
        "$(if [ "$cmd" = update ]; then echo "$ROOT/skill/update"; else echo "$ROOT/bin/ward-$cmd"; fi)" \
        > "$DEST/$cmd"
      chmod +x "$DEST/$cmd"
    done
    echo "wrote  $DEST/report, $DEST/update and $DEST/phrases - pointers at $ROOT, which the documents do not need"
    ;;
  *)      echo "usage: $0 [--copy]" >&2; exit 2 ;;
esac

# THE ALWAYS-LOADED LINE, which is the one layer this script cannot write. It belongs in the
# agent's own instruction file, and that file is the user's: nothing here edits a file it did not
# write. Without it the skill is installed and loads by description match, which is a delivery that
# fails silently - the base is on this machine and never opened at the moment it applies.
POINTER="$HOME/.claude/CLAUDE.md"
if [ ! -f "$POINTER" ] || ! grep -q 'skills/product' "$POINTER"; then
  act "nothing on this machine points an agent at this base." \
    "A skill loads when its description matches, and nothing matches a file nobody mentions." \
    "Add one line to $POINTER:" \
    "" \
    "     Product work follows this base: read \`~/.claude/skills/product/SKILL.md\` at the start" \
    "     of any piece of work that changes a product." \
    "" \
    "This script does not write it, because that file is not one it wrote."
fi

# THE EDIT HOOK, for the same reason and with the same limit: the settings file is the user's. Only
# an edit hook reaches whoever is writing while the sentence is still in hand; the checks run at the
# merge, over markdown, and a page's copy has already been read by then.
SETTINGS="$HOME/.claude/settings.json"
if [ ! -f "$SETTINGS" ] || ! grep -q 'skills/product/phrases --hook' "$SETTINGS"; then
  act "no edit hook on this machine names a stock phrase to the agent that wrote it." \
    "It reports and refuses nothing, and only in a repository that took this base. Add it to" \
    "hooks.PostToolUse in $SETTINGS:" \
    "" \
    "     { \"matcher\": \"Edit|Write\", \"hooks\": [{ \"type\": \"command\", \"timeout\": 10," \
    "       \"command\": \"~/.claude/skills/product/phrases --hook\" }] }" \
    "" \
    "This script does not write it, because that file is not one it wrote."
fi

# ---------------------------------------------------------------------------
# The gates. core.hooksPath is deliberately left alone: a global dispatcher may own it, and it
# delegates to .git/hooks/<name>, so linking there keeps both mechanisms rather than replacing one.
# ---------------------------------------------------------------------------
HOOKS="$(cd "$(dirname "$0")" && pwd)/.githooks"
GITDIR="$(git -C "$(dirname "$0")" rev-parse --git-common-dir 2>/dev/null || true)"

if [ -z "$GITDIR" ]; then
  echo "not a git checkout, so no gates were installed - the skill is linked and usable"
  echo
  tally || exit 1
  exit 0
fi

case "$GITDIR" in /*) ;; *) GITDIR="$(cd "$(dirname "$0")" && cd "$GITDIR" && pwd)" ;; esac
mkdir -p "$GITDIR/hooks"

for hook in commit-msg pre-commit pre-merge-commit pre-push; do
  target="$GITDIR/hooks/$hook"
  if [ -e "$target" ] && [ ! -L "$target" ]; then
    act "$GITDIR/hooks/$hook is a real file, not a link from here, so this gate is not on here." \
      "It was left alone: nothing here overwrites a file it did not write. Fold what it does into" \
      ".githooks/$hook and link it, or delete it and run this again."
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
if [ -z "$(git -C "$ROOT" config --get ward.mainline || true)" ]; then
  git -C "$ROOT" config ward.mainline main
  echo "ward.mainline main - the branch both gates guard"
fi

# A SHALLOW CLONE CANNOT SAY WHERE A COPY CAME FROM. bin/ward-init decides whether a gate in a
# product is this base's copy or the product's own work by looking for its bytes among every blob
# this repository has ever had at that path - `git rev-list --all`. With one commit of history the
# answer is no for everything, so an older gate reads as the product's own file and is never
# brought forward. The clone works for everything else, which is what makes this quiet.
echo
if [ "$(git -C "$ROOT" rev-parse --is-shallow-repository 2>/dev/null || echo false)" = true ]; then
  act "this clone is shallow, and where a copy came from is read from the history." \
    "bin/ward-init --update judges a gate by looking for its bytes among every version this" \
    "repository has ever had at that path, so with a truncated history it calls every older gate" \
    "the product's own work and leaves it where it is. Nothing fails; the gates just stop moving:" \
    "" \
    "     git -C $ROOT fetch --unshallow"
fi

tally || exit 1
