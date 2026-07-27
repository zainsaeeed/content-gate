# Content Gate report

## before.md

**Verdict: BLOCKED**  23/100  (357 words)

| Gate | Status | Detail |
|---|---|---|
| G1 Experience proof | FAIL | 0/5 marker types, 2 unproven claim(s) |
| G3 Duplication risk | SKIP | needs 2 or more pages to compare |
| G4 Passage extractability | FAIL | 3/6 sections extractable (50%, want 80%+) |
| G5 Keyword stuffing | FAIL | top phrase "water heater repair" at 11.76% (ceiling 2.5%) |
| G6 Meta and headings | WARN | title 19 chars, description 29 chars, 1 H1, 6 H2 |
| G8 Readability | PASS | FK grade 8.4 (band 6 to 9), ease 53, 0% long sentences |
| G9 AI tells and voice | FAIL | 33 Tier-1 hit(s) across 30 distinct term(s), 4 Tier-2 term(s), 5 structural pattern(s) |
| G11 Schema and JSON-LD | WARN | no JSON-LD found |
| G13 Conversion readiness | FAIL | no tel: link, CTA present |
| L17 AI-citation levers | WARN | 2 figures (0.56/100w), 0 source signal(s), 0 quote(s) |

### G1 Experience proof

- **FAIL** `NO_EXPERIENCE_MARKERS` Zero provable first-hand Experience markers. Nothing on this page could only have been written by someone who did the work.
- **FAIL** `UNPROVEN_CLAIM` Claims "over 25 years of experience" with no dated_job or license on the page to prove it.
- **FAIL** `UNPROVEN_CLAIM` Claims "licensed" with no license on the page to prove it.

### G4 Passage extractability

- **FAIL** `BLOCK_NOT_EXTRACTABLE` "Our Comprehensive Water Heater Repair Solutions" is not cleanly extractable: opens on filler instead of the direct answer.
- **FAIL** `BLOCK_NOT_EXTRACTABLE` "Signs You Need Water Heater Repair" is not cleanly extractable: only 35 words; opens on filler instead of the direct answer.
- **FAIL** `BLOCK_NOT_EXTRACTABLE` "The Water Heater Repair Process" is not cleanly extractable: only 27 words; opens on filler instead of the direct answer.

### G5 Keyword stuffing

- **FAIL** `KEYWORD_STUFFING` "water heater repair" appears 14 times, 11.76% density. Ceiling is 2.5%.
- **FAIL** `KEYWORD_STUFFING` "water heater" appears 14 times, 7.84% density. Ceiling is 2.5%.
- **FAIL** `KEYWORD_STUFFING` "heater repair" appears 14 times, 7.84% density. Ceiling is 2.5%.
- **FAIL** `KEYWORD_STUFFING` "water heater repair solutions" appears 3 times, 3.36% density. Ceiling is 2.5%.
- **FAIL** `KEYWORD_STUFFING` "heater repair solutions" appears 3 times, 2.52% density. Ceiling is 2.5%.

### G6 Meta and headings

- **warn** `TITLE_LENGTH` Title is 19 chars. Target band is 50 to 60.
- **warn** `META_LENGTH` Meta description is 29 chars. Target band is 150 to 160.
- **warn** `THIN_SECTION` "Signs You Need Water Heater Repair" has only 35 words.
- **warn** `THIN_SECTION` "The Water Heater Repair Process" has only 27 words.
- **warn** `OVER_EXACT_HEADING` The title phrase "water heater repair" repeats in 5 H2 headings. Two is the practical ceiling.

### G9 AI tells and voice

- **FAIL** `TIER1_AI_TELL` "at [brand], we understand" x1  ->  At Summit Home Services, we understand that your home is your biggest investment.
- **FAIL** `TIER1_AI_TELL` "your home is your biggest investment" x1  ->  At Summit Home Services, we understand that your home is your biggest investment.
- **FAIL** `TIER1_AI_TELL` "when it comes to" x1  ->  When it comes to water heater repair, look no further.
- **FAIL** `TIER1_AI_TELL` "look no further" x1  ->  When it comes to water heater repair, look no further.
- **FAIL** `TIER1_AI_TELL` "pride ourselves" x1  ->  We pride ourselves on delivering top-notch water heater repair solutions to homeowners throughout the area and surrounding areas.
- **FAIL** `TIER1_AI_TELL` "top-notch" x1  ->  We pride ourselves on delivering top-notch water heater repair solutions to homeowners throughout the area and surrounding areas.
- **FAIL** `TIER1_AI_TELL` "solutions" x3  ->  We pride ourselves on delivering top-notch water heater repair solutions to homeowners throughout the area and surrounding areas.
- **FAIL** `TIER1_AI_TELL` "committed to excellence" x1  ->  Our team of experts is committed to excellence.
- **FAIL** `TIER1_AI_TELL` "our team of experts" x1  ->  Our team of experts is committed to excellence.
- **FAIL** `TIER1_AI_TELL` "strive to" x1  ->  We strive to exceed expectations on every job.
- **FAIL** `TIER1_AI_TELL` "we go above and beyond" x1  ->  We go above and beyond for every customer.
- **FAIL** `TIER1_AI_TELL` "we have you covered" x1  ->  We have you covered from start to finish.
- **FAIL** `TIER1_AI_TELL` ...and 18 more distinct Tier-1 terms.
- **warn** `TIER2_REVIEW` Context-banned words to justify or cut: surrounding areas, quality, utilize, efficient.
- **warn** `ANAPHORA_CASCADE` Three or more consecutive sentences opening with the same word (we). Reads as scaffolding.
- **warn** `TRANSITION_OPENERS` 3 paragraphs open on an empty transition word. Most are deletable.
- **warn** `MORE_THAN_JUST` The "we are not just X, we are Y" formula. Open with the real claim, not the negated decoy.
- **warn** `HYPOTHETICAL_OPENER` Invented customer scenario. Use a real job from your own record; an invented one also fails the Experience gate.
- **warn** `HEDGE_STACKING` 4 stacked hedges (for example "may potentially indicate"). Commit to the claim or name the specific uncertainty.

### G11 Schema and JSON-LD

- **warn** `NO_SCHEMA` No JSON-LD on the page. Not fatal, but you are invisible to the structured-data layer answer engines read.

### G13 Conversion readiness

- **FAIL** `MISSING_CLICK_TO_CALL` No tel: link anywhere. On mobile local search that is the conversion path.
- **warn** `MISSING_PRICE_SIGNAL` No price, range, or "starting at" anywhere. Price silence is the top pre-call objection.

### L17 AI-citation levers

- **warn** `LOW_STAT_DENSITY` 2 concrete figures, 0.56 per 100 words. Target is 1. Statistics measured about +34% on AI citation share.
- **warn** `NO_SOURCES` No cited source and no external link. Citing sources measured about +29% on AI citation share.
- **warn** `NO_QUOTES` No quotation of 4 words or more. Quotation addition is the strongest measured GEO lever at about +44%.
- **warn** `FILLER_OPENERS` 7 sentences open on filler. Answer engines lift the first sentence of a passage; filler wastes it.
