---
description: Repair a page against its gate report, without inventing a single fact.
argument-hint: <file-path>
allowed-tools: Bash, Read, Write, Edit, WebFetch
---

# /fix - repair a gated page

Repair the page at `$ARGUMENTS` against the specific errors in its gate report.

## Before you touch anything

1. If no report exists at `reports/<slug>-report.md`, run `/gate` first. Do not fix blind.
2. Read the report. You are fixing **its** errors, not your impression of the page.
3. Copy the original to `input/<slug>.original.md` so the operator can diff.

## What you may fix without asking

These need no facts the operator does not already have on the page.

| Gate | Fix |
|---|---|
| G9 Tier-1 AI tells | Rewrite the sentence from a more specific premise using facts already on the page. If the sentence has no fact in it, **cut it**. Do not substitute a synonym |
| G5 Keyword stuffing | Cut repetitions. Vary naturally. Never pad the page to dilute density |
| G6 Title, description, H1 | Rewrite to the bands. One H1. Remove em dashes |
| G4 Passage blocks | Reorder so the direct answer leads. Split blocks over 300 words. Merge or cut blocks under 40 |
| G8 Readability | Split long sentences. Do not simplify a technical term that is the right word |
| G13 CTA placement | Move the ask after the proof. Strengthen a weak CTA verb |
| L17 Filler openers | Delete them. The sentence almost always survives |

## What you may not fix, ever

**G1 Experience proof.** You cannot fix this. It fails because the business has not supplied first-party facts, and the only repair is going and getting them.

Do not invent a neighborhood, a license number, a review count, a job count, a year founded, a team member, a price, a statistic, or a customer quote. Not as a placeholder that "they can swap out later." Placeholders get published.

Instead, emit an explicit marker inline:

```
[FILL: master plumber license number - the owner has this on their vehicle and invoices]
[FILL: one dated job in this city from the last 12 months - date, what the job was, what it cost]
[FILL: two named neighborhoods where they have actually worked]
```

Then list every marker at the end of your handoff. This is the correct output, not a failure to complete the task.

**G10 Source resolution.** If a source is dead or does not support the claim, you cut the claim. You do not go find a different source that happens to agree, and you do not soften the claim until it is unfalsifiable.

If the operator asks you to fill a `[FILL]` marker with something plausible, refuse and explain why: a fabricated specific is worse than the generic sentence it replaced, because it is the exact pattern Google's scaled-content policy targets and, for a credential or a review, it can be a legal problem for their client.

## Then

1. Write the repaired page to the same path.
2. Re-run `node bin/gate.mjs <file> --out reports/<slug>-report-v2.md`.
3. Show both scores as a real before and after, from the actual tool output. Never estimate the new score.
4. State what is still failing and why.
5. List every `[FILL]` marker and who has the answer.

## The honest close

If the page still cannot pass G1 after your fixes, say this plainly rather than burying it:

> This page is now clean. It is not yet credible. Every AI tell is gone and the structure is right, but there is still nothing on it that only this business could have written. That gap does not close with better writing. It closes when the owner gives you three specifics: a real job, a real number, a real name.

That is the truthful end state of a repair pass on a page that was generated rather than reported, and the operator needs to hear it.
