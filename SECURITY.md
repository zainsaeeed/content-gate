# Security and privacy

You are about to run this on client pages. Here is exactly what it does, and how to verify every claim yourself rather than take my word for it.

---

## The short version

| | |
|---|---|
| Dependencies | **none** |
| Network calls made by the scripts | **none** |
| Telemetry or analytics | **none** |
| API keys or accounts required | **none** |
| Data sent anywhere | **none** |
| Total code | **1,211 lines across 4 files** |

---

## Verify it yourself

Each of these is a single command. Run them before you trust the tool.

**There are no dependencies.**
```bash
cat package.json
```
There is no `package.json`. Nothing is installed, so there is no supply chain to compromise.

**The scripts import only three Node built-ins.**
```bash
grep -rhoE "from 'node:[a-z:]+'" lib/ bin/ | sort -u
```
Returns exactly `node:fs`, `node:path`, `node:url`. Reading files, joining paths, resolving the script location. No `node:http`, no `node:net`, no `node:https`, no `node:child_process`.

**Nothing can make a network request.**
```bash
grep -rE "fetch\(|node:http|node:net|XMLHttpRequest|axios|child_process|exec\(|spawn\(" lib/ bin/
```
Returns nothing. There is no code path that reaches the network, so there is nothing to trust about intent. The capability is absent.

**Nothing is obfuscated or minified.**
```bash
wc -l lib/*.mjs bin/*.mjs
```
1,211 lines total, commented, in four files. You can read all of it in an afternoon.

---

## What the tool reads and writes

**Reads:** only the file paths you pass on the command line, plus `gates/ai-tell-blocklist.md`.

**Writes:** only the path you pass to `--out`. Nothing else, ever.

`.claude/settings.json` further restricts what Claude Code may write in this project to `input/` and `reports/`, and makes it ask before touching `gates/`.

---

## Your client content

Pages you audit go in `input/`. Reports land in `reports/`. **Both are gitignored** so a client page cannot be committed to a public repo by accident, which is the realistic risk here and worth more than any cryptographic guarantee.

If you fork this repo and push it, check `git status` before your first commit anyway.

---

## The one place data does leave your machine

The `/gate` command uses Claude Code's `WebFetch` to do two things: download a page when you pass a URL, and verify that sources cited on the page resolve.

That is a normal Claude Code operation and it is subject to Anthropic's data handling, not this repo's. The page content also passes through Claude, because Claude is the thing reading it.

**If you are auditing content under an NDA or a strict client data agreement:**

- Use the scripts directly instead: `node bin/gate.mjs page.md`. That is fully offline and touches nothing.
- You lose G10 (source resolution) and G2 (E-E-A-T judgment), which are the two gates that need a model.
- The other eight run identically.

This is stated here rather than buried because it is the only claim on this page with an asterisk.

---

## The Claude Code permission wall

`.claude/settings.json` denies reads on `.env` files, `credentials.json`, service account keys, `id_rsa`, `~/.aws`, and `~/.ssh`. It denies `rm -rf`, `Remove-Item -Recurse -Force`, piping curl into a shell, force pushes, and hard resets.

These are defaults you should have in every project. This tool needs none of those capabilities, so it declines them.

If a future version of this repo ever asks you to loosen that deny list, treat it as a red flag and read the diff.

---

## Threat model, honestly

**What this protects against:** the tool exfiltrating your content, the tool phoning home, a malicious transitive dependency, accidentally committing a client page to a public repo, an AI agent wandering into your credentials.

**What it does not protect against:** you pasting client content into a chat interface, a compromised machine, or a malicious fork. Confirm you cloned from `github.com/zainsaeeed/content-gate` and not a lookalike.

**What it makes no claim about:** whether the audit is *correct*. It is a linting tool with published thresholds. Wrong thresholds are a quality problem, not a security one, and every threshold is documented in [gates/README.md](gates/README.md) so you can disagree with a specific number.

---

## Reporting a problem

Email zain@xegents.com or open a GitHub issue. If it is a security issue, email rather than filing publicly.

There is no bug bounty. There is a genuine thank you and credit in the commit.
