// Parses gates/ai-tell-blocklist.md at runtime. The term list is never
// hardcoded, so editing the markdown changes the gate on the next run.

import { readFileSync } from 'node:fs';

const WILDCARD = '[a-z0-9\'-]+(?:\\s+[a-z0-9\'-]+){0,2}';
const CONCRETE_SIGNAL = /(\$\s?\d|\d+\s?%|\b\d{2,}\b|\blic(?:ense)?\.?\s*#?\s*\d|#\s?\d)/i;

export function loadBlocklist(path) {
  const source = readFileSync(path, 'utf8');
  return {
    tier1: parseTier(source, 'Tier 1'),
    tier2: parseTier(source, 'Tier 2'),
  };
}

function parseTier(source, tierName) {
  const start = source.search(new RegExp(`^##\\s+${tierName}\\b`, 'm'));
  if (start === -1) return [];
  const rest = source.slice(start + 3);
  const nextTier = rest.search(/^##\s+/m);
  const block = nextTier === -1 ? rest : rest.slice(0, nextTier);

  const terms = [];
  let category = 'general';

  for (const line of block.split(/\r?\n/)) {
    const heading = line.match(/^###\s+(.*)$/);
    if (heading) {
      category = heading[1].trim();
      continue;
    }
    const bullet = line.match(/^-\s+(.*)$/);
    if (!bullet) continue;

    let text = bullet[1];
    if (/^em dash\b/i.test(text)) continue; // handled by a dedicated check

    const conditional = /\{conditional\}/i.test(text);
    text = text.replace(/\{conditional\}/gi, '');
    text = text.replace(/\([^)]*\)/g, '');
    text = text.trim();
    if (!text) continue;

    for (const variant of text.split('/')) {
      const phrase = variant.trim().replace(/\s+/g, ' ');
      if (!phrase) continue;
      const pattern = toPattern(phrase);
      if (!pattern) continue;
      terms.push({ phrase, category, conditional, regex: pattern });
    }
  }
  return terms;
}

function toPattern(phrase) {
  const parts = phrase.split(/(\[[^\]]+\])/).filter(Boolean);
  let body = '';
  for (const part of parts) {
    if (/^\[[^\]]+\]$/.test(part)) {
      body += WILDCARD;
    } else {
      body += escapeRegex(part).replace(/\\\s+/g, '\\s+').replace(/\s+/g, '\\s+');
    }
  }
  if (!body) return null;
  const leading = /^[a-z0-9]/i.test(phrase) ? '\\b' : '';
  const trailing = /[a-z0-9]$/i.test(phrase) ? '\\b' : '';
  try {
    return new RegExp(leading + body + trailing, 'i');
  } catch {
    return null;
  }
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Returns one hit per sentence per term, with the sentence for context.
export function scanSentences(sentences, terms) {
  const hits = [];
  sentences.forEach((sentence, index) => {
    const hasConcrete = CONCRETE_SIGNAL.test(sentence);
    for (const term of terms) {
      if (term.conditional && hasConcrete) continue;
      if (term.regex.test(sentence)) {
        hits.push({
          term: term.phrase,
          category: term.category,
          conditional: term.conditional,
          sentenceIndex: index,
          sentence: sentence.length > 160 ? `${sentence.slice(0, 157)}...` : sentence,
        });
      }
    }
  });
  return hits;
}
