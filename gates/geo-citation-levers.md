# AI-citation levers

Law 17, checked as L17. What measurably moves your share of AI answers.

## The source

Aggarwal, Murahari, Vijaykumar, Kalyan, Deshpande, Narasimhan. **GEO: Generative Engine Optimization.** arXiv:2311.09735, presented at KDD 2024. [arxiv.org/abs/2311.09735](https://arxiv.org/abs/2311.09735)

The authors built a benchmark of real queries, applied nine content modifications, and measured the change in how much each source contributed to the generated answer and how prominently it was cited. Headline result: the right modifications lift visibility by up to about 40%.

**Read the paper before quoting a specific figure externally.** The lifts below are the direction and rough magnitude as recorded from the paper's results table. They are measured on a benchmark, not on your site, and they are position-adjusted. Treat them as a ranking of what to do first, not as a promise.

## The levers, strongest first

| Lever | Approximate lift | What it means in practice |
|---|---|---|
| **Quotation addition** | about +44% | Quote a real person. A customer, your technician, a named authority |
| **Statistics addition** | about +34% | Replace adjectives with figures |
| **Fluency optimization** | about +30% | Simpler sentences, cleaner rhythm |
| **Cite sources** | about +29% | Link out to the thing you are relying on |
| **Technical terms** | about +20% | Use the real trade vocabulary |
| **Easy to understand** | about +15% | |
| **Authoritative tone** | about +13% | |
| **Unique words** | about +7% | |
| **Keyword stuffing** | about **-8%** | It actively hurts |

## The two findings that change how you write

**Fluency beats authority.** This is the counterintuitive one and most GEO advice gets it backwards. Writing plainly outperforms sounding authoritative, by more than two to one. That is why readability is treated as a citation lever in this gate stack rather than as a nicety. A grade-12 page is not more credible to a model. It is less liftable.

**GEO is a leveler.** When every source optimizes, lower-ranked sources gain and top-ranked sources lose share. A page sitting at position five that is built for extraction can take citation share from the page at position one that is not. If you are not already winning the SERP, this is the lever that is actually available to you.

## What the gate measures

| Check | Threshold |
|---|---|
| Concrete figures per 100 words | 1.0 or more |
| Cited sources or external links | 1 or more |
| Quotations of 4 words or more | 1 or more |
| Sentences opening on filler | fewer than 3 |

A "concrete figure" means a number bound to a unit, a currency, or a real noun. "12 grains per gallon" counts. "289 dollars" counts. "41 rods" counts. A bare number in prose does not.

## What not to do with this

**Do not build an llms.txt file and expect it to do anything.** AI crawlers do not fetch it. Google has said it does not support it. No study shows a citation lift. Ship it only as an honest courtesy if a client insists, and do not bill for it as a GEO feature.

**Do not chase the levers by faking them.** A fabricated quote is a fabricated quote whether or not it lifts citation share, and inventing a statistic to hit a density threshold fails G1 and exposes the client. The levers describe what to collect, not what to generate.

**Do not treat these numbers as your numbers.** They come from a benchmark. Measure your own share of answer across the engines that matter to you, on a fixed prompt set, over time. Anything else is guessing.
