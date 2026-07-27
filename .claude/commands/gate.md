---
description: Audit one page against all ten gates. Takes a local file path or a live URL.
argument-hint: <file-path-or-url> [--keyword "target phrase"]
allowed-tools: Bash, Read, Write, WebFetch, Glob
---

# /gate - audit a page

Audit the page at `$ARGUMENTS` and tell the operator the truth about it.

## 1. Get the page

**If the argument is a URL:** fetch it with WebFetch, then save the raw response to `input/<slug>.html` where slug comes from the last path segment. Say which URL you fetched and when.

**If it is a file path:** read it directly. `.md` and `.html` are both supported.

**If there is no argument:** ask which page. Do not pick one.

## 2. Run the deterministic scan

```
node bin/gate.mjs input/<slug>.html --out reports/<slug>-report.md
```

Add `--keyword "the target phrase"` if the operator named one. Without it the tool auto-detects the most repeated phrases, which is usually what you want for an audit of someone else's page.

**Run the command. Never predict its output.** Paste the real result. If the command fails, show the error and stop; do not describe what it would have said.

## 3. Run the two gates the script cannot

Read `gates/README.md` first if you have not this session.

**G10 Source resolution.** List every external claim, statistic, and citation on the page. For each: WebFetch the source and confirm it resolves and says what the page claims. Report per claim:

```
CLAIM: "Round Rock water runs about 12 grains per gallon"
SOURCE: https://example.org/round-rock-water-quality
VERDICT: RESOLVED / DEAD LINK / SOURCE DOES NOT SUPPORT THE CLAIM / NO SOURCE GIVEN
```

A claim with no source at all is `NO SOURCE GIVEN`, which fails G10. This gate cannot be waived.

**G2 E-E-A-T presence.** Read the page as a skeptical customer comparing three vendors. Then answer in two sentences: would you believe this business has done this work before, and which specific sentence earned that? If nothing earned it, say nothing earned it.

## 4. Write the report

Append your G10 and G2 findings to `reports/<slug>-report.md` under a heading `## Judgment gates`.

Then give the operator, in the chat, in this order:

1. **The verdict and the score,** exactly as the tool printed them.
2. **The three things that would move the score most,** ranked by weight times how broken they are. Not a list of everything.
3. **For each one:** quote the offending line, name the gate, and say what the fix requires. If the fix requires a fact only the business owner has, say so and name the fact.
4. **The honest ceiling.** If the page fails G1 because the business has supplied no first-party Experience, say plainly that no amount of rewriting fixes it and the operator has to go get the facts. Do not imply a rewrite will pass it.

## 5. Offer the fix pass

End with one line: `Run /fix input/<slug>.html to repair what can be repaired without inventing anything.`

Do not run it unprompted.

## Rules

- Never invent a fact to make a page look better.
- Never claim a check passed when it was skipped.
- The score is a diagnostic, not a permit. A page can score 78 and be BLOCKED. Lead with the verdict.
