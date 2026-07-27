# The gate stack

Ten gates. Each one is either **deterministic** (a script decides, same answer every time) or **judgment** (Claude decides, using the rule files in this folder).

Gates marked **auto-fail** block the page. A page with any auto-fail failure is `BLOCKED` and the tool will not call it shippable, whatever the score says.

| Gate | What it checks | Type | Auto-fail |
|---|---|---|---|
| **G1** Experience proof | Provable first-hand markers, and every falsifiable claim backed by one | deterministic | yes |
| **G3** Duplication risk | Near-duplicate siblings, the doorway-page pattern | deterministic | yes |
| **G4** Passage extractability | Whether an answer engine can lift a clean 120 to 220 word block | deterministic | no |
| **G5** Keyword stuffing | Exact-phrase density against a 2.5% ceiling | deterministic | yes |
| **G6** Meta and headings | Title, description, one H1, thin sections, em dash | deterministic | yes |
| **G8** Readability | Flesch-Kincaid grade band and long-sentence ratio | deterministic | no |
| **G9** AI tells and voice | 111 Tier-1 terms, 21 Tier-2 terms, 6 structural anti-patterns | deterministic | yes |
| **G11** Schema and JSON-LD | Valid JSON-LD, required fields, self-serving review markup | deterministic | yes |
| **G13** Conversion readiness | Click-to-call, a real CTA, price signal, fabricated urgency | deterministic | yes |
| **L17** AI-citation levers | Statistic density, cited sources, quotations, filler openers | deterministic | no |

## The two gates a script cannot run

These are why the Claude Code layer exists. Run `/gate` rather than the script alone and the auditor applies them.

**G10 Source resolution.** Does every external claim on the page resolve to a real URL that actually says what the page says it says? This needs a live fetch and a judgment about whether the source supports the claim. No script in this repo makes a network call, by design, so this one belongs to the agent.

**G2 E-E-A-T presence.** A script can count license numbers. It cannot tell you whether a reader would trust the page. The auditor reads it as a skeptical customer would.

## The thresholds and where they come from

| Threshold | Value | Why |
|---|---|---|
| Exact-phrase density ceiling | 2.5% | Above this, phrase repetition reads as stuffing to both a reader and a classifier |
| Near-duplicate fail | Jaccard 0.70 on 5-word shingles | The measurable signature of find-and-replace city pages |
| Passage-block target | 120 to 220 words, median 150 to 180 | Cited passages in AI answers cluster in this band |
| Extractable-section floor | 80% pass, 60 to 79% warn, under 60% fail | A page is a set of passages, not one document |
| Flesch-Kincaid band | 6.0 to 9.0 | Fluency is a measured citation lever, not a UX nicety |
| Long-sentence ratio | max 15% over 25 words | |
| Title | 50 to 60 characters | Roughly the 575px display limit |
| Meta description | 150 to 160 characters | |
| Thin section | under 40 words | |
| Experience markers, money page | 3 or more types | |
| Statistic density | 1.0 or more per 100 words | |

## Scoring

Each gate carries a weight. A pass earns full weight, a warning earns 60%, a failure earns zero. Skipped gates are excluded from the denominator, so gating a single file does not get penalised for having no sibling to compare against.

| Gate | Weight |
|---|---|
| G1 Experience proof | 18 |
| G9 AI tells and voice | 18 |
| G4 Passage extractability | 10 |
| G5 Keyword stuffing | 10 |
| G6 Meta and headings | 10 |
| G3 Duplication risk | 8 |
| G8 Readability | 8 |
| G11 Schema and JSON-LD | 8 |
| G13 Conversion readiness | 6 |
| L17 AI-citation levers | 4 |

G1 and G9 carry the most weight on purpose. Experience is the signal no competitor can copy from your SERP, and AI tells are the signal that you did not supply one.

**The score is a diagnostic, not a permit.** A page can score 78 and still be `BLOCKED`. Read the verdict, not the number.

## The rule files

- [ai-tell-blocklist.md](ai-tell-blocklist.md) - G9. Parsed at runtime, so editing it changes the gate.
- [experience-proof.md](experience-proof.md) - G1. The provability principle and the seven marker types.
- [passage-blocks.md](passage-blocks.md) - G4. The block format answer engines actually lift.
- [google-compliance-spine.md](google-compliance-spine.md) - The published Google rules the gates enforce.
- [geo-citation-levers.md](geo-citation-levers.md) - L17. What measurably moves AI citation share.
