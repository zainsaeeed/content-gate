# The AI-Tell Blocklist

Gate G9. The words and phrases that mark a page as machine-written to any reader who has seen more than a handful of LLM outputs.

**This is not detector evasion.** Google's spam policy is method-agnostic. It punishes scaled, low-value publishing, not AI provenance, and measured correlation between AI-share and ranking across large page samples is effectively zero. AI detectors are unreliable and a single paraphrase defeats them. So this gate exists for one reason only: **these phrases are almost always the symptom of a sentence with no real fact in it.**

If a banned phrase fits your sentence perfectly, the sentence is wrong. It is generic where it should name a neighborhood, a price, a crew member, a year, a permit number. The fix is never substitution. Swapping "top-notch" for "excellent" fixes nothing. Rewrite from a more specific premise.

## How this file is read by the gate

The scanner parses this file at runtime. It is not hardcoded. Edit the list and the gate changes on the next run.

Syntax:

- Every `-` bullet under a `###` heading inside `## Tier 1` is one banned term.
- `/` separates variants of the same term. `leverage / leveraging` is two terms.
- `[brackets]` are wildcards matching one to three words. `nestled in the heart of [city]` catches any city.
- `(parentheses)` are notes for humans and are ignored by the scanner.
- `{conditional}` means the term only fails when the sentence carries no concrete evidence. A sentence containing a number, a currency figure, a percentage, or a license number is allowed to use it. "Trusted by 400 homeowners since 2009" passes. "Your trusted partner" fails.

Terms are matched on word boundaries, case insensitive.

---

## Tier 1 - hard ban

### Verbs

- delve / delve into
- leverage / leverages / leveraging
- navigate (metaphorical: "navigate your insurance claim")
- empower / empowers / empowering
- unlock (as in "unlock savings")
- elevate (metaphorical: "elevate your curb appeal")
- streamline / streamlines / streamlining
- foster (metaphorical)
- harness (metaphorical)
- revolutionize / revolutionizing
- supercharge / turbocharge / skyrocket
- boast / boasts (as in "we boast a team of")
- pride ourselves / take pride in
- strive to / strive for
- ensuring (the reflexive closer: "ensuring your complete satisfaction")

### Adjectives

- seamless
- robust
- comprehensive
- unparalleled
- unmatched
- top-notch
- top-of-the-line
- state-of-the-art {conditional}
- cutting-edge
- world-class
- best-in-class
- industry-leading {conditional}
- premier (as in "your premier provider")
- trusted {conditional}
- exceptional
- superior (as decoration, not as a comparison you prove)
- unrivaled
- meticulous
- hassle-free / worry-free / stress-free
- affordable {conditional}

### Nouns and metaphors

- solutions (as in "plumbing solutions", "your heating solution")
- your partner / trusted partner
- journey (as in "your renovation journey")
- peace of mind
- landscape (metaphorical: "the local roofing landscape")
- realm / arena / the world of
- one-stop shop / one-stop solution
- game-changer / game changer
- backbone (as in "the backbone of your home")

### Phrases

- when it comes to
- look no further
- nestled in the heart of [city]
- in the heart of [neighborhood]
- whether you're [a] or [b]
- from [x] to [y], we do it all
- we've got you covered / we have you covered
- rest assured
- rest easy knowing
- at [brand], we understand
- at [brand], we believe
- your home is your biggest investment
- your satisfaction is our top priority
- we go above and beyond
- second to none
- the go-to [service] for
- proudly serving [city] and surrounding areas
- for all your [service] needs
- give us a call today
- contact us today to learn more
- don't hesitate to reach out
- in today's fast-paced world
- in conclusion / to sum up / to summarize
- it's important to note that / it's worth noting that
- needless to say
- experience the difference
- the [brand] difference
- quality you can trust
- committed to excellence / dedicated to excellence
- unwavering commitment
- tailored to your needs / tailored to meet your unique needs
- customized to your specific needs
- our team of experts / our team of skilled professionals / our team of dedicated professionals
- team of highly trained professionals

### Tricolons of near-synonyms

- fast, reliable, and affordable
- professional, courteous, and dependable
- quality, integrity, and service
- prompt, professional, and affordable
- safe, secure, and reliable

If three words mean the same thing, use one. If they mean different things, make the difference explicit with a fact.

### Em dash

- em dash (U+2014, the character itself, caught separately by the scanner)

---

## Tier 2 - context banned

Flagged as warnings, not failures. Each one passes only when the use is literal and load-bearing. The gate reports these so a human can judge.

- ensure (prefer "make sure"; fine in a literal warranty or safety sentence)
- utilize (prefer "use")
- provide / provider (fine occasionally, banned when every sentence is "we provide")
- numerous / various / a variety of / a wide range of / an array of (name the actual list)
- significant / substantial (quantify it)
- quality (as a bare noun; fine when tied to a named standard)
- professional (as a bare adjective; fine when it means licensed and you name the license)
- expert / expertise (fine when backed by a credential, a year count, or a named person)
- efficient (quantify: how much faster, how much cheaper)
- competitive pricing / competitive rates (name the price or the range)
- prompt / timely (name the window: "on site within 90 minutes")
- surrounding areas (only with the real coverage list)

---

## Tier 3 - structural anti-patterns

Not single words. Structures. The gate detects the mechanical ones; the rest are judgment calls for the auditor.

**The "more than just" formula.** "We're not just a plumbing company. We're your partner in home comfort." Open with the real claim, not the negated decoy.

**The "At [Brand], we..." reflex opener.** Start with the point the reader needs, not with your own name.

**Empty benefit-stacking close.** "...giving you peace of mind and the confidence that your home is in good hands." End on a fact, a number, or the specific next action.

**Setup-payoff filler.** "Here's the thing." "But here's the kicker." "Here's where we come in."

**Empty transition openers.** "Furthermore," "Moreover," "Additionally," "However" when not load-bearing. If more than two paragraphs open with one, the gate flags it.

**Hedge stacking.** "may potentially help to provide" becomes "helps." "can often be quite costly" becomes "costs $X to $Y."

**The hypothetical-customer opener.** "Imagine you wake up to a flooded basement at 2am." Use a real job from your own record instead. An invented scenario also fails the Experience gate.

**Anaphora cascade.** Three or more consecutive sentences opening with the same word, usually "We," "Our," "At," or "This." Reads as scaffolding.

**The generic FAQ answer.** "The cost of a new roof varies depending on a number of factors." Lead with the range instead.

---

## When you reach for a banned word

It means one of three things, and the fix is always upstream of the sentence.

1. The sentence is filler and should be cut.
2. The section premise is too generic and needs a specific angle: a neighborhood, a price, a named person, a real job.
3. You do not have the source material yet. Get the fact. Do not paper over its absence with a fluent phrase.
