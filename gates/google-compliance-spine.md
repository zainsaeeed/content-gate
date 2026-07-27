# The Google compliance spine

The published rules the gates enforce. Every rule below traces to Google's own documentation, not to folk SEO theory. Where a gate checks it mechanically, the gate is named.

Severity: **AF** = auto-fail, the page does not ship. **W** = warning, a human decides.

Primary sources, all public:

- Google Search Essentials and the spam policies
- The helpful content guidance
- The structured data general guidelines
- The business representation guidelines for local
- The Search Quality Rater Guidelines

Read them. They are the actual rulebook and almost nobody in the industry has.

---

## Group A - Helpful, people-first content

| # | Rule | Severity | Checked by |
|---|---|---|---|
| A1 | The page exists to help a person, not to rank | AF | judgment |
| A2 | Original value beyond what the sources already say | AF | G1 |
| A3 | The page satisfies the query completely | W | G4 |
| A4 | No unhelpful automation tells | W | G9 |
| A5 | Title and headings describe the content honestly | W | G6 |
| A6 | Quality of execution: spelling, structure, care | W | G6, G8 |

A2 is the one to internalize. "Original value" does not mean "reworded." It means the page contains something that was not available in the sources it was assembled from. That something is almost always first-party Experience.

---

## Group B - Spam policy hard lines

Every one of these is an auto-fail. These are the rules that trigger manual actions.

| # | Rule | Checked by |
|---|---|---|
| B1 | No scaled content abuse | G3, G1 |
| B2 | No doorway pages | G3 |
| B3 | No keyword stuffing | G5 |
| B4 | No hidden text or links | judgment |
| B5 | No cloaking | judgment |
| B6 | No sneaky redirects | judgment |
| B7 | No misleading functionality | judgment |
| B8 | No expired-domain or site-reputation abuse | judgment |
| B9 | No thin affiliate or copied merchant content | G1, G3 |

**On B1.** Google's policy is explicitly method-agnostic. It targets scaled low-value publishing regardless of whether a human or a machine produced it. Using AI is not the violation. Publishing at scale without adding value is. This is why there is no "passes AI detection" gate anywhere in this system, and why adding one would be solving the wrong problem.

**On B2.** The doorway test for local pages: if you have a city page, can you name a real job you booked in that city and a real local fact about it? If not, the page is a doorway, and a network of them is the fastest route to losing most of a site's rankings. G3 catches the mechanical signature (near-identical siblings). The judgment call is yours.

---

## Group C - E-E-A-T and YMYL

| # | Rule | Severity | Checked by |
|---|---|---|---|
| C1 | Trust is present and the page is not deceptive | AF | judgment |
| C2 | First-hand experience shown, three or more markers | AF | G1 |
| C3 | Author expertise is evident | W, AF if YMYL | judgment |
| C4 | YMYL classification applied before writing | AF process gate | judgment |
| C5 | Heightened requirements met for YMYL topics | AF | judgment |
| C6 | No fabricated E-E-A-T signals | AF | judgment |

**C6 has no script and never will.** A scanner cannot tell a real license number from a plausible fake one. If you invent a credential, a review, a case result, or a team member to pass C2, you have converted a weak page into a legal and reputational liability. The gate will pass it. Google, a competitor, or a regulator may not.

**On YMYL.** Money or Your Life topics carry a higher bar: medical, dental, legal, financial, and safety-critical trades. If the page could affect someone's health, finances, or legal position, the compliance overlay for that vertical applies on top of everything here, and this free tier does not carry those overlays. Get them reviewed by someone who knows the rules for that field.

---

## Group D - Structured data

| # | Rule | Severity | Checked by |
|---|---|---|---|
| D1 | Markup matches the visible content | AF | judgment |
| D2 | Markup is relevant and accurate | AF | G11 |
| D3 | No self-serving review markup | AF | G11 |
| D4 | Ratings are honest and reviewers are real | AF | judgment |
| D5 | No deceptive or impersonating markup | AF | judgment |
| D6 | Do not rely on FAQPage rich results | W | judgment |
| D7 | Schema is crawlable | W | judgment |

**D3 deserves its own paragraph** because it is the rule most sites break without knowing it exists. Putting `aggregateRating` or `review` on your *own* `LocalBusiness` or `Organization` node is self-serving review markup. Google's structured data policy prohibits it and it is a manual-action surface. It is extremely common, it is usually added by a plugin, and G11 flags it specifically.

Reviews belong on the third-party profile that hosts them. Link to that. Do not mark up your own praise of yourself.

---

## Group E - Local business representation

| # | Rule | Severity | Checked by |
|---|---|---|---|
| E1 | Real business name, no keyword or geo stuffing in it | AF | judgment |
| E2 | NAP is accurate and consistent everywhere | AF | judgment |
| E3 | Real, accurate location | AF | judgment |
| E4 | Honest categories and services | W | judgment |
| E5 | Consistent entity across page, schema, and the business profile | W | G11 |

**On E1.** "Round Rock Emergency Plumber Pros" as a business profile name, when the registered business is "Summit Home Services," is a violation and it is reportable by any competitor in about thirty seconds.

---

## What this file is not

It is a working checklist distilled from public documentation, written to be enforceable. It is not legal advice, it is not exhaustive, and it does not replace reading the source documents. Google updates these. Check the originals before you make a decision that matters.
