# Content Gate: the manual

Everything from a machine with nothing installed to a finished audit. If you have never used Claude Code, start at step 1 and do not skip it.

Reading time about 10 minutes. Setup takes about 10 more.

---

## Contents

1. [What you need](#1-what-you-need)
2. [Install Claude Code](#2-install-claude-code)
3. [Get Content Gate](#3-get-content-gate)
4. [Your first audit, in 60 seconds](#4-your-first-audit-in-60-seconds)
5. [Auditing a live page](#5-auditing-a-live-page)
6. [Reading the report](#6-reading-the-report)
7. [Fixing a page](#7-fixing-a-page)
8. [Running the scripts without Claude](#8-running-the-scripts-without-claude)
9. [Customizing the gates](#9-customizing-the-gates)
10. [Troubleshooting](#10-troubleshooting)
11. [Limits you should know about](#11-limits-you-should-know-about)

---

## 1. What you need

| Thing | Why | Cost |
|---|---|---|
| **Claude Code** | Runs the two judgment gates and the `/gate` `/fix` `/explain` commands | Needs a Claude account. The free tier works for light use |
| **Git** | To download the repo. You can skip it by downloading a zip instead | Free |
| **Node.js** | Runs the eight deterministic gates | Free, and Claude Code already installs it |

**You do not need:** an API key, a credit card for this tool, a server, Python, a WordPress site, or any paid SEO software.

**Disk space:** under 1 MB. There are no dependencies to download.

---

## 2. Install Claude Code

Skip to step 3 if `claude --version` already prints something in your terminal.

### Windows

1. **Install Node.js.** Go to [nodejs.org](https://nodejs.org) and download the LTS installer. Run it and accept the defaults.
2. **Open a terminal.** Press the Windows key, type `powershell`, press Enter.
3. **Confirm Node works:**
   ```powershell
   node --version
   ```
   You want something like `v20.x` or higher. If you get "not recognized," close the terminal, open a new one, and try again. The installer only updates the PATH for new terminals.
4. **Install Claude Code:**
   ```powershell
   npm install -g @anthropic-ai/claude-code
   ```
5. **Confirm:**
   ```powershell
   claude --version
   ```

### Mac

1. **Open Terminal.** Press Cmd+Space, type `terminal`, press Enter.
2. **Install Node** if `node --version` fails. Easiest route is the installer at [nodejs.org](https://nodejs.org).
3. **Install Claude Code:**
   ```bash
   npm install -g @anthropic-ai/claude-code
   ```
   If that fails with a permissions error, do **not** rerun it with `sudo`. Fix the npm prefix instead:
   ```bash
   mkdir -p ~/.npm-global
   npm config set prefix ~/.npm-global
   echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.zshrc
   source ~/.zshrc
   npm install -g @anthropic-ai/claude-code
   ```

### First run and sign-in

Type `claude` in any folder. It opens a browser to sign in to your Claude account once, then remembers.

If the browser does not open, copy the URL it prints and paste it in manually.

---

## 3. Get Content Gate

### With git

```bash
git clone https://github.com/zainsaeeed/content-gate.git
cd content-gate
```

### Without git

Open the repo page, click the green **Code** button, choose **Download ZIP**, unzip it somewhere you can find, and open a terminal in that folder.

On Windows you can shift+right-click inside the unzipped folder and choose "Open PowerShell window here."

### Confirm the engine works

```bash
node bin/gate.mjs --self-test
```

Expected output:

```
  ok    failing fixture is BLOCKED
  ok    failing fixture trips the AI-tell gate
  ...
  9/9 self-tests passed
  blocklist: 111 Tier-1 terms, 21 Tier-2 terms
```

If you see `9/9 self-tests passed`, everything works. If not, jump to [Troubleshooting](#10-troubleshooting).

---

## 4. Your first audit, in 60 seconds

Two example pages ship with the repo. Run the broken one:

```bash
node bin/gate.mjs examples/before.md
```

You will get a scorecard. `before.md` is a realistic AI-generated local service page and it scores **23/100, BLOCKED**.

Now the repaired version:

```bash
node bin/gate.mjs examples/after.md
```

**83/100, zero gates failed.**

Open both files side by side. The second is not more polished. It has a price, a named technician, a real local water-hardness figure, a license number, and a photo. That is the whole difference, and it is the point of the tool.

---

## 5. Auditing a live page

This is what you actually bought the ticket for. Start Claude Code:

```bash
claude
```

Then:

```
/gate https://yourclient.com/services/water-heater-repair
```

Claude will:

1. Fetch the page and save it to `input/`
2. Run the eight deterministic gates
3. Fetch every source the page cites and check that it resolves and actually supports the claim (G10)
4. Read the page as a skeptical customer (G2)
5. Write a report to `reports/`
6. Tell you the three things that would move the score most

**Start with a page you already published**, not a draft. The result is more useful and considerably more uncomfortable.

### Auditing a local draft

```
/gate input/my-draft.md
```

Markdown and HTML both work. For markdown, put the title and description in frontmatter so G6 can see them:

```markdown
---
title: Water Heater Repair in Round Rock TX | Same-Day Service
description: Same-day water heater repair in Round Rock. Flat 289 dollars for a thermostat swap, most calls closed inside 90 minutes.
---

# Water Heater Repair in Round Rock
```

Without frontmatter the tool falls back to your H1 for the title and reports the description as missing.

### Checking several pages for the doorway pattern

The duplication gate needs at least two pages, because it compares them against each other.

```bash
node bin/gate.mjs input/plumber-dallas.md input/plumber-plano.md input/plumber-frisco.md
```

If your city pages are find-and-replace jobs, this is the check that says so. It fails at 70% similarity on 5-word shingles.

---

## 6. Reading the report

```
  VERDICT: BLOCKED      score 23/100     5 of 9 gates failed
```

**Read the verdict, not the score.**

| Verdict | Means |
|---|---|
| `SHIP` | Every gate clean |
| `NEEDS WORK` | Warnings only, nothing blocking. Publishable, improvable |
| `BLOCKED` | At least one auto-fail gate failed. Do not publish |

A page can score 78 and still be `BLOCKED`, because the score is an average and the auto-fail gates are not negotiable.

### The gate lines

```
  FAIL  G1 Experience proof........... 0/5 marker types, 2 unproven claim(s)
```

`PASS` clean. `WARN` a human should look. `FAIL` broken. `SKIP` did not run, usually the duplication gate on a single file. **A skip is not a pass.**

### Fix in weight order

Not everything is worth the same. G1 and G9 carry 18 points each; conversion carries 6. Fixing the heaviest failing gate first is almost always right, and `/gate` ranks them for you.

### The failure that is not a writing problem

If G1 fails with `NO_EXPERIENCE_MARKERS`, no rewrite fixes it. The page has nothing on it that only this business could have said, and the only repair is to call the owner and ask for three specifics: a real job with a date, a real number, a real name.

Every other gate is a craft problem. This one is a sourcing problem. Do not spend an hour rewriting sentences to fix it.

---

## 7. Fixing a page

```
/fix input/my-page.md
```

Claude repairs against the specific errors in the report and then re-runs the gate so you see a real before and after, not an estimate.

### What it will fix

AI tells, keyword stuffing, title and description lengths, multiple H1s, em dashes, passage-block order, sentence length, filler openers, CTA placement.

### What it will refuse to fix

Anything that requires a fact it does not have. Instead of inventing one it writes a marker:

```
[FILL: master plumber license number - the owner has it on their invoices]
[FILL: one dated job in this city in the last 12 months]
```

**This is correct behavior, not a failure.** If you ask it to fill those in with something plausible, it will refuse and tell you why. A fabricated license number or job count is worse than the generic sentence it replaced, and for a regulated trade it is a real legal exposure for your client.

Take the `[FILL]` list to the business owner. That five-minute call is usually the entire difference between a page that ranks and a page that does not.

### The loop

```
/gate  ->  /fix  ->  /gate  ->  fill the [FILL] markers  ->  /gate  ->  publish
```

---

## 8. Running the scripts without Claude

The eight deterministic gates are plain Node and need no AI at all. Useful in CI, in a batch script, or when you just want a number.

```bash
node bin/gate.mjs page.md                        # one page
node bin/gate.mjs a.md b.md c.md                 # adds the duplication check
node bin/gate.mjs page.md --keyword "plumber dallas"   # measure a specific phrase
node bin/gate.mjs page.md --out report.md        # write a markdown report
node bin/gate.mjs page.md --json                 # machine-readable
node bin/gate.mjs --self-test                    # verify the install
```

Exit codes: `0` everything passed, `1` blocked or needs work, `2` usage error. So this works:

```bash
node bin/gate.mjs page.md || echo "do not publish"
```

Without `--keyword` the tool auto-detects the most repeated phrases, which is what you want when auditing a page someone else wrote.

---

## 9. Customizing the gates

### The blocklist

`gates/ai-tell-blocklist.md` is **parsed at runtime**, not compiled in. Edit the markdown and the gate changes on the next run. No rebuild.

Add a term as a bullet under any `###` heading inside `## Tier 1`:

```markdown
### Adjectives

- bespoke
- turnkey
```

Syntax you can use:

| Syntax | Meaning |
|---|---|
| `leverage / leveraging` | two separate terms |
| `nestled in the heart of [city]` | `[brackets]` match 1 to 3 words |
| `(a note for humans)` | ignored by the parser |
| `trusted {conditional}` | only fails when the sentence has no number, price, or license nearby |

Confirm your edit parsed:

```bash
node bin/gate.mjs --self-test
```

The term count in the output should have gone up.

### Thresholds

Live in `lib/checks.mjs` as named defaults at the top of each gate function. They are the documented industry bands, so change them deliberately. Every threshold and its rationale is in [gates/README.md](gates/README.md).

---

## 10. Troubleshooting

**`node: command not found` or `'node' is not recognized`**
Node is not installed or not on your PATH. Install from [nodejs.org](https://nodejs.org), then **close and reopen your terminal**. Installers only update the PATH for new terminals.

**`Cannot find module` or `ERR_MODULE_NOT_FOUND`**
You are running from the wrong folder. `cd` into the repo root, the folder containing `bin/` and `lib/`, and run `node bin/gate.mjs --self-test`.

**`content-gate: could not read the blocklist`**
Same cause. The tool resolves `gates/ai-tell-blocklist.md` relative to the repo root. Run it from there.

**`SyntaxError: Unexpected token` on startup**
Your Node is too old for ES modules. Check with `node --version`. You want 18 or higher; 20+ is better.

**`/gate` is not recognized inside Claude Code**
You started `claude` from outside the repo. Quit, `cd` into the repo folder, and run `claude` again. Slash commands come from the `.claude/commands/` folder in the current project.

**The score seems too harsh**
Check whether the failures are warnings or auto-fails. A page that is `NEEDS WORK` at 70 is publishable. Also confirm your markdown has frontmatter; without it the tool correctly reports a missing description, which costs points.

**G3 always says SKIP**
By design. Duplication compares pages against each other, so pass at least two files.

**Every claim comes back `NO SOURCE GIVEN` on G10**
That is the finding, not a bug. Most pages cite nothing. Citing a source measured about a 29% lift on AI citation share, so this is worth fixing.

**Claude edited a file I did not want edited**
`.claude/settings.json` restricts writes to `input/` and `reports/` and asks before touching `gates/`. If you moved files outside those folders, move them back.

---

## 11. Limits you should know about

Stated plainly so you do not find them at a bad moment.

**HTML parsing is best effort.** It is regex-based, not a real DOM parser. It handles normal pages well. A heavily JavaScript-rendered page may give you the shell instead of the content. If the word count looks far too low, that is what happened. Save the rendered page from your browser instead: right-click, Save As, Web Page Complete.

**The Flesch-Kincaid syllable counter is a heuristic.** Standard for the formula, off by a syllable on unusual words. Grade scores are directional, not exact.

**G1 detects markers, not truth.** It can confirm a license-shaped number is present. It cannot confirm the license exists. Only you can.

**The duplication check compares the files you pass it.** It does not crawl your site. If you have 40 city pages, pass all 40.

**Auto-detected keywords are a guess.** If you know the target phrase, pass `--keyword`. It matters for G5.

**No vertical compliance overlays.** Medical, dental, legal, and financial pages carry rules well beyond what is checked here. Passing this gate does not mean a YMYL page is compliant. Get those reviewed by someone who knows the field.

**One page at a time.** The tool holds no memory between runs, no client profile, and no history. Each audit starts from nothing.

---

## Getting help

Open an issue on the repo, or email zain@xegents.com.

If you found a phrase that should be in the blocklist and is not, that is the most useful contribution there is. The list is never finished.
