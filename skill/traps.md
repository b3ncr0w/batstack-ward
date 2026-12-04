# Tools that lie

Read this when: a tool answered something that cannot be right, or a count, an emptiness or an exit
code is the conclusion.

These are not rules to remember. "Remember that this tool lies" is the weakest possible keeper, and
every one of these wants a guard that refuses the call. Until the guard exists, the trap is listed
here - which is the same convention as *What nothing keeps*.

## The pattern

A tool that filters, summarises or rewrites output is safe when the output is for reading and
dangerous when the output **is** the answer. Four shapes where it is the answer:

- a count
- an emptiness ("no matches" as a conclusion)
- an exit code
- a branch ancestry or an ordering

In any of those, call the command unfiltered.

## The ones that have bitten

| Tool | What it does wrong | Until there is a guard |
| --- | --- | --- |
| the `rtk` wrapper | silently truncates and filters git and grep output; a log reads as shorter than it is and a count comes back wrong | `rtk proxy <cmd>` whenever emptiness, a count, an exit code or an ancestry is the conclusion |
| git in a worktree-isolated session | the wrapper refuses every git call | call `/usr/bin/git` |
| BSD `seq` on macOS | counts **down** when the start is above the end, where GNU `seq` returns nothing | never generate a range from computed bounds without checking the order |
| an npm `override` | does nothing until the lockfile is re-resolved, and that must happen in a tree with no `node_modules` | re-resolve, then verify the resolved version, not the declaration |
| a dependency advisory's "first patched version" | can itself sit inside a later advisory's range | re-audit after every pin, not once at the end |
| a push notification sent to a topic | a topic is a broadcast and reaches every subscribed device, the owner's phone included | a test push goes to a device token, never a topic |
| a notification deep link on an emulator | works there and is silently dropped on a current phone, which only fronts the existing task | verify on a real device |
| the macOS menu bar | neither screen capture nor the scripting bridge can inspect it | a tray icon is the owner's to judge |
| the suite at the acceptance gate | the merge is staged, so `HEAD` is still the commit before it; a test that reads committed state tests the version the change replaces, and passes | read the working tree, or the gate judges the wrong code |
| `actions/checkout` in CI | it fetches one commit, so the checkout is a shallow repository; a suite that reads history passes locally and fails there, the whole provenance half of it red at once and no clue in any case | `fetch-depth: 0` on any job whose suite reads the history |
| `git -C <dir>` | git searches upward from that directory, so a command aimed at a directory inside another repository answers from the outer one. A base installed under a product wrote the product's own commit down as its version and judged every gate against a history that never held it, reporting all of them current | compare `rev-parse --show-toplevel` with the directory before believing any answer about it |
| an audit of the log at the merge gate | the merge commit does not exist while the gate runs, so a commit that breaches a log rule passes the gate that would have caught it and turns the next run red instead | read the result of the run after the merge, not only the gate's verdict |
| a check that reads the log in CI | the mainline is there under a remote-tracking ref and the branch in hand is another one, so a check asking for a local branch of that name walks nothing and reports ok - green over an empty reading | resolve the ref rather than naming it, and refuse where none holds it |
| a product moved to another machine | the gates are committed files, and what runs them is not: `.git/hooks`, `core.hooksPath`, `merge.ff` and every `ward.*` value live in `.git/config`, which no clone carries | a fresh clone of a fully gated product refuses nothing, and says nothing |

## When a tool's answer contradicts a measurement

Treat the contradiction as evidence that the tool is wrong, not that the surprising fact is true.
The first check is to run the same thing unfiltered.
