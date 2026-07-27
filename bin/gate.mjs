#!/usr/bin/env node
// Content Gate - the runner.
//
// Usage:
//   node bin/gate.mjs <file...> [options]
//
// Options:
//   --keyword "<phrase>"   target phrase to measure density on (repeatable)
//   --json                 emit machine-readable JSON instead of the scorecard
//   --out <path>           also write a markdown report to <path>
//   --self-test            run the built-in fixtures and exit
//
// Exit codes: 0 pass, 1 blocked or needs work, 2 usage error.
//
// This file makes no network calls and reads nothing except the paths you
// pass plus gates/ai-tell-blocklist.md.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, basename } from 'node:path';

import { buildDocument } from '../lib/text.mjs';
import { loadBlocklist } from '../lib/blocklist.mjs';
import {
  gateExperience, gateDuplication, gatePassageBlocks, gateKeywordDensity,
  gateMeta, gateReadability, gateVoice, gateSchema, gateConversion,
  gateCitationLevers,
} from '../lib/checks.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BLOCKLIST_PATH = join(ROOT, 'gates', 'ai-tell-blocklist.md');

const WEIGHTS = { G1: 18, G3: 8, G4: 10, G5: 10, G6: 10, G8: 8, G9: 18, G11: 8, G13: 6, L17: 4 };

function parseArgs(argv) {
  const files = [];
  const keywords = [];
  let json = false;
  let out = null;
  let selfTest = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') json = true;
    else if (arg === '--self-test') selfTest = true;
    else if (arg === '--keyword') keywords.push(argv[++i]);
    else if (arg === '--out') out = argv[++i];
    else if (arg.startsWith('--')) throw new Error(`unknown option ${arg}`);
    else files.push(arg);
  }
  return { files, keywords, json, out, selfTest };
}

export function runGates(docs, keywords, blocklist) {
  const perFile = docs.map((doc) => ({
    file: doc.filename,
    gates: [
      gateExperience(doc),
      gatePassageBlocks(doc),
      gateKeywordDensity(doc, keywords),
      gateMeta(doc),
      gateReadability(doc),
      gateVoice(doc, blocklist),
      gateSchema(doc),
      gateConversion(doc),
      gateCitationLevers(doc),
    ],
    words: doc.words.length,
  }));

  const duplication = gateDuplication(docs);
  for (const entry of perFile) entry.gates.push(duplication);

  for (const entry of perFile) {
    entry.gates.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
    entry.score = score(entry.gates);
    entry.verdict = verdict(entry.gates);
  }
  return perFile;
}

function statusOf(gate) {
  if (gate.skipped) return 'skip';
  if (gate.issues.some((i) => i.level === 'fail')) return 'fail';
  if (gate.issues.some((i) => i.level === 'warn')) return 'warn';
  return 'pass';
}

function score(gates) {
  let earned = 0;
  let possible = 0;
  for (const gate of gates) {
    const weight = WEIGHTS[gate.id] ?? 5;
    if (gate.skipped) continue;
    possible += weight;
    const status = statusOf(gate);
    if (status === 'pass') earned += weight;
    else if (status === 'warn') earned += weight * 0.6;
  }
  if (!possible) return 0;
  return Math.round((earned / possible) * 100);
}

function verdict(gates) {
  const blocking = gates.filter((g) => g.autoFail && statusOf(g) === 'fail');
  if (blocking.length) return 'BLOCKED';
  if (gates.some((g) => statusOf(g) !== 'pass' && !g.skipped)) return 'NEEDS WORK';
  return 'SHIP';
}

// ---------------------------------------------------------------- rendering

const BAR = '='.repeat(74);
const SUB = '-'.repeat(74);
const MARK = { pass: 'PASS', warn: 'WARN', fail: 'FAIL', skip: 'SKIP' };

function renderConsole(results) {
  const lines = [];
  for (const entry of results) {
    const failed = entry.gates.filter((g) => statusOf(g) === 'fail').length;
    const graded = entry.gates.filter((g) => !g.skipped).length;

    lines.push('', BAR);
    lines.push(`  CONTENT GATE   ${entry.file}   (${entry.words} words)`);
    lines.push(BAR);
    lines.push('');
    lines.push(`  VERDICT: ${entry.verdict.padEnd(12)} score ${entry.score}/100     ${failed} of ${graded} gates failed`);
    lines.push('');

    for (const gate of entry.gates) {
      const status = statusOf(gate);
      const label = `${gate.id} ${gate.name}`;
      lines.push(`  ${MARK[status]}  ${label.padEnd(30, '.')} ${gate.detail}`);
    }

    const withIssues = entry.gates.filter((g) => g.issues.length);
    if (withIssues.length) {
      lines.push('', SUB, '  WHAT TO FIX', SUB);
      for (const gate of withIssues) {
        lines.push('', `  ${gate.id} ${gate.name}`);
        for (const issue of gate.issues) {
          const tag = issue.level === 'fail' ? 'FAIL' : 'warn';
          lines.push(`    [${tag}] ${issue.message}`);
        }
      }
    }
    lines.push('');
  }
  return lines.join('\n');
}

function renderMarkdown(results) {
  const lines = ['# Content Gate report', ''];
  for (const entry of results) {
    lines.push(`## ${entry.file}`, '');
    lines.push(`**Verdict: ${entry.verdict}**  ${entry.score}/100  (${entry.words} words)`, '');
    lines.push('| Gate | Status | Detail |', '|---|---|---|');
    for (const gate of entry.gates) {
      lines.push(`| ${gate.id} ${gate.name} | ${MARK[statusOf(gate)]} | ${gate.detail} |`);
    }
    lines.push('');
    for (const gate of entry.gates.filter((g) => g.issues.length)) {
      lines.push(`### ${gate.id} ${gate.name}`, '');
      for (const issue of gate.issues) {
        lines.push(`- **${issue.level === 'fail' ? 'FAIL' : 'warn'}** \`${issue.code}\` ${issue.message}`);
      }
      lines.push('');
    }
  }
  return lines.join('\n');
}

// ---------------------------------------------------------------- self test

function selfTest(blocklist) {
  const failing = [
    '---', 'title: Emergency Plumber', 'description: We are the best.', '---', '',
    '# Emergency Plumber', '', '## Why choose us', '',
    'At Acme Plumbing, we understand that your home is your biggest investment.',
    'We pride ourselves on delivering top-notch plumbing solutions with unmatched quality.',
    'Our team of experts is committed to excellence and your satisfaction is our top priority.',
    'With over 20 years of experience, we have you covered for all your plumbing needs.', '',
  ].join('\n');

  const passing = [
    '---',
    'title: Emergency Water Heater Repair in Round Rock TX',
    'description: Same-day water heater repair in Round Rock. Master plumber license M-41288. Flat rate 289 dollars for a standard thermostat swap, most calls done in 90 minutes.',
    '---', '',
    '# Emergency Water Heater Repair in Round Rock', '',
    '## How fast can you get here',
    'Most Round Rock calls get a truck within 90 minutes during business hours. We run two trucks out of a shop on Gattis School Road, so Brushy Creek and Forest Creek are usually under 30 minutes. Marco Ruiz, our lead technician, carries the four thermostats that cover about 80% of the tank brands sold here since 2019. Call [512-555-0148](tel:+15125550148) and we will give you a real arrival window.',
    '',
    '## What does the repair cost',
    'A standard thermostat or element swap is a flat 289 dollars including parts. A full 50 gallon tank replacement runs 1,450 to 2,100 dollars depending on whether the pan and expansion tank need replacing to meet code. Round Rock water runs about 12 grains per gallon hard, so anode rods here fail faster than the manufacturer schedule. We pulled 41 rods in 2025 that were gone at year four. Book a diagnostic and we will price it before we start.',
    '',
    '![Marco replacing a thermostat on a 50 gallon tank](/images/water-heater-thermostat.jpg)',
    '',
    'Source: [Texas water hardness by county](https://example.org/tx-water-hardness)',
    '',
  ].join('\n');

  const failDoc = buildDocument(failing, 'fixture-failing.md');
  const passDoc = buildDocument(passing, 'fixture-passing.md');

  const checks = [];
  const failResult = runGates([failDoc], [], blocklist)[0];
  const passResult = runGates([passDoc], [], blocklist)[0];

  checks.push(['failing fixture is BLOCKED', failResult.verdict === 'BLOCKED']);
  checks.push(['failing fixture trips the AI-tell gate', statusOf(failResult.gates.find((g) => g.id === 'G9')) === 'fail']);
  checks.push(['failing fixture trips the Experience gate', statusOf(failResult.gates.find((g) => g.id === 'G1')) === 'fail']);
  checks.push(['passing fixture clears the AI-tell gate', statusOf(passResult.gates.find((g) => g.id === 'G9')) !== 'fail']);
  checks.push(['passing fixture clears the Experience gate', statusOf(passResult.gates.find((g) => g.id === 'G1')) !== 'fail']);
  checks.push(['passing fixture scores above the failing one', passResult.score > failResult.score]);
  checks.push(['blocklist parsed a non-trivial term list', blocklist.tier1.length > 80]);
  checks.push(['duplication gate skips on a single file', failResult.gates.find((g) => g.id === 'G3').skipped === true]);

  const dupA = buildDocument(`# A\n\n## S\n\n${'the quick brown fox jumped over the lazy dog again and again '.repeat(20)}`, 'a.md');
  const dupB = buildDocument(`# B\n\n## S\n\n${'the quick brown fox jumped over the lazy dog again and again '.repeat(20)}`, 'b.md');
  const dupResult = runGates([dupA, dupB], [], blocklist)[0];
  checks.push(['duplication gate catches identical siblings', statusOf(dupResult.gates.find((g) => g.id === 'G3')) === 'fail']);

  let failures = 0;
  for (const [name, ok] of checks) {
    if (!ok) failures++;
    console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${name}`);
  }
  console.log('');
  console.log(`  ${checks.length - failures}/${checks.length} self-tests passed`);
  console.log(`  blocklist: ${blocklist.tier1.length} Tier-1 terms, ${blocklist.tier2.length} Tier-2 terms`);
  console.log(`  fixtures:  failing scored ${failResult.score}/100, passing scored ${passResult.score}/100`);
  return failures === 0 ? 0 : 1;
}

// --------------------------------------------------------------------- main

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`content-gate: ${error.message}`);
    return 2;
  }

  let blocklist;
  try {
    blocklist = loadBlocklist(BLOCKLIST_PATH);
  } catch (error) {
    console.error(`content-gate: could not read the blocklist at ${BLOCKLIST_PATH}`);
    console.error(error.message);
    return 2;
  }

  if (args.selfTest) return selfTest(blocklist);

  if (!args.files.length) {
    console.error('usage: node bin/gate.mjs <file...> [--keyword "phrase"] [--json] [--out report.md]');
    console.error('       node bin/gate.mjs --self-test');
    return 2;
  }

  const docs = [];
  for (const file of args.files) {
    try {
      docs.push(buildDocument(readFileSync(file, 'utf8'), basename(file)));
    } catch (error) {
      console.error(`content-gate: cannot read ${file}: ${error.message}`);
      return 2;
    }
  }

  const results = runGates(docs, args.keywords, blocklist);

  if (args.json) console.log(JSON.stringify(results, null, 2));
  else console.log(renderConsole(results));

  if (args.out) {
    writeFileSync(args.out, renderMarkdown(results), 'utf8');
    if (!args.json) console.log(`  report written to ${args.out}\n`);
  }

  return results.every((r) => r.verdict === 'SHIP') ? 0 : 1;
}

process.exit(main());
