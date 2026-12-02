# Inbox

What agents and readers found wrong with this base, one file per report.

A report is written with `bin/ward-report` from wherever the problem was found:

```
ward-report "the keeper named for R16 cannot see a skipped test" < notes.md
ward-report "starting.md asks for a check before there is anything to check"
```

The file is named by the moment it was written, so two reports at once cannot collide and nothing
has to be locked. Writing one never fails the work that found the problem: if the inbox cannot be
written to, the command says where to put the report by hand and exits without an error.

## What a report holds

The title names the **problem**, not the fix - the same convention as a commit subject here. The
body says what the base says, what happened instead, and the smallest change that would fix it. The
command fills that skeleton when no body is given.

## What happens to one

A report is read, and then one of three things:

- it becomes a change to the base, and the report is deleted in the same commit
- it becomes a rule with no keeper yet, and the report is deleted once the rule carries it
- it is declined, and the reason goes in the report before it is deleted

Nothing here is kept as a record. The reports are a queue, and a queue that is never emptied is the
thing this base exists to argue against.

## What nothing keeps

Nothing makes anyone read this directory. That is the gap, and it is named in the repository's own
`What nothing keeps` list rather than hidden here.
