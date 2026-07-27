---
description: Explain a gate, a rule code, or a flagged phrase, and how to fix it.
argument-hint: <gate-id | issue-code | phrase>
allowed-tools: Read, Grep, Glob
---

# /explain - teach the rule

Explain `$ARGUMENTS` to an operator who wants to understand the rule, not just satisfy it.

## Route the argument

| Looks like | Read | Then |
|---|---|---|
| A gate id (`G1`, `G9`, `L17`) | `gates/README.md`, then the matching rule file | Explain the gate |
| An issue code (`UNPROVEN_CLAIM`, `TIER1_AI_TELL`, `SELF_SERVING_REVIEW_MARKUP`) | grep `lib/checks.mjs` for the code | Explain what triggered it and the threshold |
| A phrase in quotes (`"top-notch"`) | `gates/ai-tell-blocklist.md` | Explain why it is banned and how to rewrite |
| A Google rule (`B1`, `D3`) | `gates/google-compliance-spine.md` | Explain the policy and the enforcement risk |
| Anything else | Search the `gates/` folder | Answer from what you find, or say it is not covered |

## Answer in four parts

1. **What the gate checks,** in one sentence.
2. **The exact threshold,** pulled from the file, not from memory. If it is a script threshold, name the file and the value.
3. **Why it exists.** The mechanism, not the superstition. "Google penalizes this" is not an explanation. What actually happens to the page, and which published rule or measured finding it comes from.
4. **What to do instead,** with a concrete rewrite. If you are explaining a banned phrase, show a before and after using a real-looking local service example.

## The rule about rewrites

When you demonstrate a fix, never demonstrate it by swapping in a synonym. "Top-notch" becoming "excellent" teaches the wrong lesson. Show that the real fix is a more specific premise:

> Before: "We use top-notch equipment."
> Substitution (wrong): "We use excellent equipment."
> Actual fix: "We run a Ridgid SeeSnake camera on every mainline call, so you see the blockage before you approve the dig."

The banned word was never the problem. It was the symptom of a sentence with no fact in it.

## Be honest about limits

If the operator asks about something this free tier does not cover, say so directly and name what it would take. Do not improvise a rule. The `gates/` folder is the whole rulebook here; if it is not in there, you do not have a position on it.
