# Experience proof

Gate G1. The most heavily weighted gate in the stack, and the one that decides whether a page is worth publishing at all.

## The problem this exists to solve

Every AI content tool sources from one of two places: the current search results, or the model's own memory. Both of those are public. Which means no AI tool can manufacture the first E in E-E-A-T, because first-hand Experience exists only inside the operator's head and their invoice history.

That is not a temporary gap waiting on a better model. It is structural. A model can write a fluent page about water heater repair in Round Rock. It cannot know that the water there runs about 12 grains per gallon hard, that anode rods consequently fail two years early, or that your technician pulled 41 of them last year. Someone has to tell it.

So the one thing that reliably separates a page that ranks from a page that gets filed under scaled content is whether a human supplied facts only that business has.

## The provability principle

> If a sentence stays true when pasted onto a competitor's website, it is asserted, not shown. It fails.

Run this test on any sentence you are unsure about.

- "We take pride in our quality workmanship." Paste it on any competitor site. Still true. **Fails.**
- "Marco pulls the anode rod on every diagnostic and shows the homeowner what came out before quoting." Paste it on a competitor site and it becomes a lie. **Passes.**

Fluency is not the variable. The second sentence is not better written. It is unfakeable.

## The five marker types the gate detects

The scanner looks for these in the page source. Zero markers of any type is an automatic fail.

| Marker | What counts | What does not |
|---|---|---|
| **photo** | An image reference in the markup | A stock photo. The gate cannot tell; you can |
| **license** | A license, permit, registration, or certificate number with digits | The word "licensed" on its own |
| **source** | A resolvable external URL | A vague "studies show" |
| **named_person** | A full name attached to a role: "Marco Ruiz, our lead technician" | "our team of experts" |
| **dated_job** | A specific year or month tied to work performed | "years of experience" |

Money pages want three or more marker types. One or two triggers a warning.

## The five claims that require proof

If the page makes one of these claims and the matching proof marker is absent, the gate fails the page and names the claim.

| Claim on the page | Proof it needs |
|---|---|
| "over 25 years of experience" | a dated job reference or a license number |
| "500 five-star reviews" | a resolvable link to the review profile |
| "4.9 out of 5" | same |
| "thousands of homes serviced" | a source or a dated job record |
| "licensed, bonded and insured" | the actual license number |

This is the check that catches the most pages, because the claims are the easiest part for a model to write and the hardest part for a business to substantiate.

## The seven Experience markers worth harvesting

The scanner detects five of these mechanically. All seven are what you should actually be collecting from the business owner.

1. **Original photos** of real jobs, ideally dated and location-tagged.
2. **Dated results and case data.** What the job was, when, what it cost, what happened.
3. **Named team members** with real bios and real roles.
4. **License, permit, bond, and insurance numbers** as copyable text, not baked into an image.
5. **Invoice-backed counts.** "41 rods in 2025" beats "thousands of jobs" because it is checkable and therefore believable.
6. **Street-level local detail.** Named neighborhoods, named roads, real conditions: soil, water, climate, housing stock, permit authority.
7. **Operator judgment and failure modes.** What goes wrong, what you refuse to do, when a repair is not worth it. This is the single most uncopyable category, because it comes from having been wrong before.

## The rule that matters most

**Never invent a specific to satisfy this gate.**

An invented neighborhood, a fabricated license number, or a made-up job count is worse than the generic sentence it replaced. Generic copy is weak. Fabricated specifics are a liability that can get an entire client site demoted, and under the FTC's rules on fake reviews and unsubstantiated claims they can be worse than that.

If the fact is missing, the correct output is a marker: `[FILL: license number, owner has it]`. A draft with honest gaps is shippable work. A draft with invented specifics is not.

The gate cannot tell the difference between a real license number and a plausible fake one. You can. That responsibility does not transfer to the tool.

## Why this gate is weighted highest

Because it is the only gate a competitor cannot pass by copying you. Every other gate on the list describes a standard anyone can meet with enough effort. This one requires access to a specific business's real operating history, which no amount of effort substitutes for.
