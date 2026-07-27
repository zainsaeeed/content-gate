// The deterministic gates. Every function here is pure, offline, and
// dependency-free. No network call is made anywhere in this file.
//
// Verdict vocabulary:
//   pass  - clean
//   warn  - a human should look, but it does not block
//   fail  - blocks. Auto-fail gates cannot be waived by the tool.

import { tokenize, splitSentences, countSyllables, pct } from './text.mjs';
import { scanSentences } from './blocklist.mjs';

const EM_DASH = String.fromCharCode(0x2014);
const LEFT_QUOTE = String.fromCharCode(0x201c);
const RIGHT_QUOTE = String.fromCharCode(0x201d);
const QUOTE_RE = new RegExp(`["${LEFT_QUOTE}]([^"${RIGHT_QUOTE}]{20,})["${RIGHT_QUOTE}]`, 'g');

const FILLER_OPENERS = [
  /^in today'?s\b/i, /^in the world of\b/i, /^when it comes to\b/i,
  /^furthermore\b/i, /^moreover\b/i, /^additionally\b/i, /^in addition\b/i,
  /^it'?s (?:important|worth) (?:to note|noting)\b/i, /^as (?:we|you) (?:all )?know\b/i,
  /^there are many\b/i, /^one of the most\b/i, /^imagine\b/i,
  /^in conclusion\b/i, /^to sum up\b/i, /^needless to say\b/i,
  /^whether you'?re\b/i, /^at the end of the day\b/i, /^first and foremost\b/i,
];

const CITATION_CUES = [
  /according to\b/i, /\breports?\b.{0,20}\b(found|shows?|says?)\b/i,
  /\bstudy\b/i, /\bsurvey\b/i, /\bdata from\b/i, /\bper the\b/i,
  /\bsource:/i, /\bresearch (?:from|by)\b/i,
];

const STOPWORDS = new Set('a an the and or but if of to in on at for with from by is are was were be been being it its this that these those you your we our us they their he she as not no do does did can will would should has have had more most other some such than then there here what which who whom when where why how all any both each few own same so too very s t just don now'.split(' '));

// ------------------------------------------------------- G1  Experience proof

const EXPERIENCE_MARKERS = [
  { key: 'photo', re: /!\[[^\]]*\]\([^)]+\)|<img\b/i },
  { key: 'license', re: /\b(?:lic(?:ense)?|permit|reg(?:istration)?|cert(?:ificate)?)\.?\s*#?\s*[:.]?\s*[A-Z]{0,4}[- ]?\d{3,}/i },
  { key: 'source', re: /\[[^\]]+\]\(https?:\/\/[^)]+\)|https?:\/\/\S+/i },
  { key: 'named_person', re: /\b[A-Z][a-z]+ [A-Z][a-z]+,\s*(?:our|the)?\s*[a-z][a-z ]{2,30}(?:tech|technician|plumber|electrician|owner|manager|founder|lead|director|attorney|dentist|hygienist|installer|foreman|estimator)\b/ },
  { key: 'dated_job', re: /\b(?:in|since|during|back in)\s+(?:19|20)\d{2}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(?:19|20)\d{2}\b/i },
];

const UNPROVEN_CLAIMS = [
  { re: /\b(?:over|more than|nearly|almost)?\s*\d{1,3}\+?\s*years?\s+(?:of\s+)?(?:experience|in business|serving)/i, proof: ['dated_job', 'license'] },
  { re: /\b\d{2,}\+?\s*(?:5[- ]star\s*)?(?:reviews|ratings|testimonials)\b/i, proof: ['source'] },
  { re: /\b[45](?:\.\d)?\s*(?:out of 5|\/\s*5|[- ]star average)\b/i, proof: ['source'] },
  { re: /\b(?:over|more than|nearly)?\s*[\d,]{3,}\+?\s*(?:homes|customers|clients|jobs|projects|installs|installations|repairs|patients|cases)\b/i, proof: ['source', 'dated_job'] },
  { re: /\b(?:certified|licensed|bonded|insured|accredited|master)\b/i, proof: ['license'] },
];

export function gateExperience(doc) {
  const found = EXPERIENCE_MARKERS.filter((m) => m.re.test(doc.body));
  const foundKeys = new Set(found.map((m) => m.key));
  const issues = [];
  let unproven = 0;

  if (found.length === 0) {
    issues.push({ level: 'fail', code: 'NO_EXPERIENCE_MARKERS', message: 'Zero provable first-hand Experience markers. Nothing on this page could only have been written by someone who did the work.' });
  }

  for (const claim of UNPROVEN_CLAIMS) {
    const match = doc.plain.match(claim.re);
    if (!match) continue;
    if (claim.proof.some((key) => foundKeys.has(key))) continue;
    unproven++;
    issues.push({ level: 'fail', code: 'UNPROVEN_CLAIM', message: `Claims "${match[0].trim()}" with no ${claim.proof.join(' or ')} on the page to prove it.` });
  }

  if (found.length > 0 && found.length < 3) {
    issues.push({ level: 'warn', code: 'THIN_EXPERIENCE', message: `Only ${found.length} Experience marker type(s). Money pages want 3 or more.` });
  }

  return {
    id: 'G1',
    name: 'Experience proof',
    autoFail: true,
    detail: `${found.length}/5 marker types${found.length ? ` (${found.map((m) => m.key).join(', ')})` : ''}, ${unproven} unproven claim(s)`,
    issues,
  };
}

// --------------------------------------------- G3  Duplication across siblings

export function gateDuplication(docs, threshold = 0.7, shingleSize = 5) {
  if (docs.length < 2) {
    return { id: 'G3', name: 'Duplication risk', autoFail: true, skipped: true, detail: 'needs 2 or more pages to compare', issues: [] };
  }
  const shingled = docs.map((doc) => ({ name: doc.filename, set: shingles(doc.words, shingleSize) }));
  const issues = [];
  let worst = 0;

  for (let i = 0; i < shingled.length; i++) {
    for (let j = i + 1; j < shingled.length; j++) {
      const score = jaccard(shingled[i].set, shingled[j].set);
      worst = Math.max(worst, score);
      if (score >= threshold) {
        issues.push({
          level: 'fail',
          code: 'NEAR_DUPLICATE',
          message: `${shingled[i].name} and ${shingled[j].name} are ${(score * 100).toFixed(1)}% identical on ${shingleSize}-word shingles. This is the doorway-page pattern.`,
        });
      }
    }
  }
  return {
    id: 'G3',
    name: 'Duplication risk',
    autoFail: true,
    detail: `worst pair ${(worst * 100).toFixed(1)}% similar (fails at ${(threshold * 100).toFixed(0)}%)`,
    issues,
  };
}

function shingles(words, size) {
  const set = new Set();
  for (let i = 0; i + size <= words.length; i++) set.add(words.slice(i, i + size).join(' '));
  return set;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  for (const item of a) if (b.has(item)) intersection++;
  return intersection / (a.size + b.size - intersection);
}

// ------------------------------------------- G4  Passage-block extractability

export function gatePassageBlocks(doc) {
  const blocks = doc.sections.filter((s) => s.level >= 2 && s.wordCount > 0);
  if (!blocks.length) {
    return {
      id: 'G4',
      name: 'Passage extractability',
      autoFail: false,
      detail: 'no H2+ sections found',
      issues: [{ level: 'warn', code: 'NO_SECTIONS', message: 'No H2 sections. AI answer engines extract passages, not whole pages.' }],
    };
  }

  const failures = [];
  let clean = 0;

  for (const block of blocks) {
    const sentences = splitSentences(block.plain);
    const reasons = [];
    if (block.wordCount < 40) reasons.push(`only ${block.wordCount} words`);
    if (block.wordCount > 300) reasons.push(`${block.wordCount} words, too long to lift`);
    if (sentences.length < 2) reasons.push('single sentence, no supporting specifics');
    if (sentences[0] && FILLER_OPENERS.some((re) => re.test(sentences[0]))) reasons.push('opens on filler instead of the direct answer');
    if (sentences[0] && tokenize(sentences[0]).length > 40) reasons.push('first sentence too long to be the answer');

    if (reasons.length) failures.push({ heading: block.heading, reasons });
    else clean++;
  }

  const ratio = pct(clean, blocks.length);
  const issues = failures.slice(0, 8).map((f) => ({
    level: ratio < 60 ? 'fail' : 'warn',
    code: 'BLOCK_NOT_EXTRACTABLE',
    message: `"${f.heading}" is not cleanly extractable: ${f.reasons.join('; ')}.`,
  }));
  if (failures.length > 8) {
    issues.push({ level: 'warn', code: 'BLOCK_NOT_EXTRACTABLE', message: `...and ${failures.length - 8} more sections with the same problem.` });
  }

  return {
    id: 'G4',
    name: 'Passage extractability',
    autoFail: false,
    detail: `${clean}/${blocks.length} sections extractable (${ratio.toFixed(0)}%, want 80%+)`,
    issues,
  };
}

// ------------------------------------------------------- G5  Keyword stuffing

export function gateKeywordDensity(doc, keywords = [], maxDensity = 0.025) {
  const total = doc.words.length;
  if (!total) return { id: 'G5', name: 'Keyword stuffing', autoFail: true, detail: 'empty page', issues: [] };

  const phrases = keywords.length ? keywords : autoPhrases(doc);
  const measured = phrases
    .map((phrase) => {
      const parts = tokenize(phrase);
      const count = countPhrase(doc.words, parts);
      return { phrase, count, density: (count * parts.length) / total };
    })
    .sort((a, b) => b.density - a.density);

  const issues = measured
    .filter((m) => m.density > maxDensity)
    .map((m) => ({
      level: 'fail',
      code: 'KEYWORD_STUFFING',
      message: `"${m.phrase}" appears ${m.count} times, ${(m.density * 100).toFixed(2)}% density. Ceiling is ${(maxDensity * 100).toFixed(1)}%.`,
    }));

  const top = measured[0];
  return {
    id: 'G5',
    name: 'Keyword stuffing',
    autoFail: true,
    detail: top ? `top phrase "${top.phrase}" at ${(top.density * 100).toFixed(2)}% (ceiling ${(maxDensity * 100).toFixed(1)}%)` : 'no repeated phrases',
    issues,
  };
}

function autoPhrases(doc) {
  const counts = new Map();
  for (const size of [2, 3, 4]) {
    for (let i = 0; i + size <= doc.words.length; i++) {
      const gram = doc.words.slice(i, i + size);
      if (gram.some((w) => STOPWORDS.has(w))) continue;
      const key = gram.join(' ');
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([phrase]) => phrase);
}

function countPhrase(words, parts) {
  if (!parts.length) return 0;
  let count = 0;
  for (let i = 0; i + parts.length <= words.length; i++) {
    let hit = true;
    for (let j = 0; j < parts.length; j++) {
      if (words[i + j] !== parts[j]) { hit = false; break; }
    }
    if (hit) count++;
  }
  return count;
}

// ------------------------------------------------------- G6  Meta and headings

export function gateMeta(doc) {
  const issues = [];
  const h1s = doc.headings.filter((h) => h.level === 1);
  const h2s = doc.headings.filter((h) => h.level === 2);

  const title = doc.meta.title || (h1s[0] ? h1s[0].text : '');
  const description = doc.meta.description || '';

  if (!title) issues.push({ level: 'fail', code: 'MISSING_TITLE', message: 'No title tag and no H1. Search engines have nothing to show.' });
  else if (title.length < 50 || title.length > 60) issues.push({ level: 'warn', code: 'TITLE_LENGTH', message: `Title is ${title.length} chars. Target band is 50 to 60.` });

  if (!description) issues.push({ level: 'fail', code: 'MISSING_META_DESCRIPTION', message: 'No meta description. Google will write one for you and it will be worse.' });
  else if (description.length < 150 || description.length > 160) issues.push({ level: 'warn', code: 'META_LENGTH', message: `Meta description is ${description.length} chars. Target band is 150 to 160.` });

  if (h1s.length === 0) issues.push({ level: 'fail', code: 'MISSING_H1', message: 'No H1 on the page.' });
  if (h1s.length > 1) issues.push({ level: 'fail', code: 'MULTIPLE_H1', message: `${h1s.length} H1 tags. There must be exactly one.` });

  if (doc.raw.includes(EM_DASH)) {
    const count = doc.raw.split(EM_DASH).length - 1;
    issues.push({ level: 'fail', code: 'EM_DASH', message: `${count} em dash character(s). The most reliable machine-writing tell in body copy.` });
  }

  for (const section of doc.sections.filter((s) => s.level >= 2 && s.wordCount > 0 && s.wordCount < 40).slice(0, 5)) {
    issues.push({ level: 'warn', code: 'THIN_SECTION', message: `"${section.heading}" has only ${section.wordCount} words.` });
  }

  if (title) {
    const head = tokenize(title).filter((w) => !STOPWORDS.has(w)).slice(0, 4).join(' ');
    if (head) {
      const repeats = h2s.filter((h) => tokenize(h.text).join(' ').includes(head)).length;
      if (repeats > 2) issues.push({ level: 'warn', code: 'OVER_EXACT_HEADING', message: `The title phrase "${head}" repeats in ${repeats} H2 headings. Two is the practical ceiling.` });
    }
  }

  return {
    id: 'G6',
    name: 'Meta and headings',
    autoFail: true,
    detail: `title ${title ? `${title.length} chars` : 'missing'}, description ${description ? `${description.length} chars` : 'missing'}, ${h1s.length} H1, ${h2s.length} H2`,
    issues,
  };
}

// ------------------------------------------------------------- G8  Readability

export function gateReadability(doc, opts = {}) {
  const minGrade = opts.minGrade ?? 6.0;
  const maxGrade = opts.maxGrade ?? 9.0;
  const longWords = opts.longSentence ?? 25;
  const maxLongRatio = opts.maxLongRatio ?? 0.15;

  const { sentences, words } = doc;
  if (!sentences.length || !words.length) {
    return { id: 'G8', name: 'Readability', autoFail: false, detail: 'no prose found', issues: [] };
  }

  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const wps = words.length / sentences.length;
  const spw = syllables / words.length;
  const ease = 206.835 - 1.015 * wps - 84.6 * spw;
  const grade = 0.39 * wps + 11.8 * spw - 15.59;

  const long = sentences.filter((s) => tokenize(s).length > longWords);
  const longRatio = long.length / sentences.length;

  const issues = [];
  if (grade > maxGrade) issues.push({ level: 'warn', code: 'GRADE_TOO_HIGH', message: `Flesch-Kincaid grade ${grade.toFixed(1)}, above the ${maxGrade} ceiling. Fluency is a measured AI-citation lever, so this costs you twice.` });
  if (grade < minGrade) issues.push({ level: 'warn', code: 'GRADE_TOO_LOW', message: `Flesch-Kincaid grade ${grade.toFixed(1)}, below the ${minGrade} floor. Reads as thin.` });
  if (longRatio > maxLongRatio) issues.push({ level: 'warn', code: 'TOO_MANY_LONG_SENTENCES', message: `${(longRatio * 100).toFixed(0)}% of sentences run over ${longWords} words. Ceiling is ${(maxLongRatio * 100).toFixed(0)}%.` });

  return {
    id: 'G8',
    name: 'Readability',
    autoFail: false,
    detail: `FK grade ${grade.toFixed(1)} (band ${minGrade} to ${maxGrade}), ease ${ease.toFixed(0)}, ${(longRatio * 100).toFixed(0)}% long sentences`,
    issues,
  };
}

// -------------------------------------------------- G9  AI tells and structure

export function gateVoice(doc, blocklist) {
  const tier1 = scanSentences(doc.sentences, blocklist.tier1);
  const tier2 = scanSentences(doc.sentences, blocklist.tier2);
  const structural = structuralTells(doc);

  const issues = [];
  const byTerm = new Map();
  for (const hit of tier1) {
    if (!byTerm.has(hit.term)) byTerm.set(hit.term, []);
    byTerm.get(hit.term).push(hit);
  }
  for (const [term, hits] of [...byTerm.entries()].slice(0, 12)) {
    issues.push({ level: 'fail', code: 'TIER1_AI_TELL', message: `"${term}" x${hits.length}  ->  ${hits[0].sentence}` });
  }
  if (byTerm.size > 12) {
    issues.push({ level: 'fail', code: 'TIER1_AI_TELL', message: `...and ${byTerm.size - 12} more distinct Tier-1 terms.` });
  }

  const tier2Terms = [...new Set(tier2.map((h) => h.term))];
  if (tier2Terms.length) {
    issues.push({ level: 'warn', code: 'TIER2_REVIEW', message: `Context-banned words to justify or cut: ${tier2Terms.slice(0, 10).join(', ')}${tier2Terms.length > 10 ? `, +${tier2Terms.length - 10} more` : ''}.` });
  }
  issues.push(...structural);

  return {
    id: 'G9',
    name: 'AI tells and voice',
    autoFail: true,
    detail: `${tier1.length} Tier-1 hit(s) across ${byTerm.size} distinct term(s), ${tier2Terms.length} Tier-2 term(s), ${structural.length} structural pattern(s)`,
    issues,
  };
}

function structuralTells(doc) {
  const issues = [];
  const { sentences } = doc;

  const anaphora = [];
  let run = 1;
  for (let i = 1; i < sentences.length; i++) {
    const previous = firstWord(sentences[i - 1]);
    const current = firstWord(sentences[i]);
    if (previous && current && previous === current) {
      run++;
      if (run === 3) anaphora.push(current);
    } else run = 1;
  }
  if (anaphora.length) {
    issues.push({ level: 'warn', code: 'ANAPHORA_CASCADE', message: `Three or more consecutive sentences opening with the same word (${[...new Set(anaphora)].join(', ')}). Reads as scaffolding.` });
  }

  const paragraphs = doc.plain.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const transitions = paragraphs.filter((p) => /^(furthermore|moreover|additionally|however|in addition)\b/i.test(p));
  if (transitions.length > 2) {
    issues.push({ level: 'warn', code: 'TRANSITION_OPENERS', message: `${transitions.length} paragraphs open on an empty transition word. Most are deletable.` });
  }

  if (/\b(?:we'?re |it'?s )?not just an? [a-z ]{3,30}[.,]\s*(?:we'?re|we are|it'?s)\b/i.test(doc.plain)) {
    issues.push({ level: 'warn', code: 'MORE_THAN_JUST', message: 'The "we are not just X, we are Y" formula. Open with the real claim, not the negated decoy.' });
  }

  if (/\bimagine (?:you|this|waking|coming home)\b/i.test(doc.plain)) {
    issues.push({ level: 'warn', code: 'HYPOTHETICAL_OPENER', message: 'Invented customer scenario. Use a real job from your own record; an invented one also fails the Experience gate.' });
  }

  const hedges = doc.plain.match(/\b(?:may|might|can|could)\s+(?:potentially|possibly|often|sometimes)\s+\w+/gi) || [];
  if (hedges.length >= 2) {
    issues.push({ level: 'warn', code: 'HEDGE_STACKING', message: `${hedges.length} stacked hedges (for example "${hedges[0]}"). Commit to the claim or name the specific uncertainty.` });
  }

  return issues;
}

function firstWord(sentence) {
  const match = sentence.match(/^[A-Za-z']+/);
  return match ? match[0].toLowerCase() : null;
}

// -------------------------------------------------------- G11  Schema (JSON-LD)

const LOCAL_BUSINESS_TYPES = new Set(['LocalBusiness', 'Plumber', 'HVACBusiness', 'RoofingContractor', 'Electrician', 'Dentist', 'MedicalBusiness', 'LegalService', 'Attorney', 'AutoRepair', 'PestControl', 'HomeAndConstructionBusiness', 'GeneralContractor', 'HousePainter', 'Locksmith', 'MovingCompany', 'SelfStorage', 'RealEstateAgent', 'InsuranceAgency', 'AccountingService', 'FinancialService', 'ProfessionalService', 'Restaurant', 'Store', 'HealthAndBeautyBusiness', 'DaySpa', 'BeautySalon', 'Physician', 'VeterinaryCare', 'ChildCare', 'Landscaper', 'CleaningService', 'Notary', 'TravelAgency']);

const REQUIRED_FIELDS = {
  LocalBusiness: ['name', 'address'],
  Organization: ['name'],
  Service: ['name', 'provider'],
  BreadcrumbList: ['itemListElement'],
  FAQPage: ['mainEntity'],
  Person: ['name'],
};

const ADDRESS_FIELDS = ['streetAddress', 'addressLocality', 'addressRegion', 'postalCode'];

export function gateSchema(doc) {
  if (!doc.schemaBlocks.length) {
    return {
      id: 'G11',
      name: 'Schema and JSON-LD',
      autoFail: true,
      detail: 'no JSON-LD found',
      issues: [{ level: 'warn', code: 'NO_SCHEMA', message: 'No JSON-LD on the page. Not fatal, but you are invisible to the structured-data layer answer engines read.' }],
    };
  }

  const issues = [];
  const types = [];

  doc.schemaBlocks.forEach((block, index) => {
    let parsed;
    try {
      parsed = JSON.parse(block);
    } catch (error) {
      issues.push({ level: 'fail', code: 'SCHEMA_INVALID_JSON', message: `Block ${index + 1} is not valid JSON: ${error.message}` });
      return;
    }
    for (const node of flattenGraph(parsed)) checkNode(node, index, issues, types);
  });

  return {
    id: 'G11',
    name: 'Schema and JSON-LD',
    autoFail: true,
    detail: `${doc.schemaBlocks.length} block(s), types: ${[...new Set(types)].join(', ') || 'none'}`,
    issues,
  };
}

function flattenGraph(node, out = []) {
  if (Array.isArray(node)) {
    for (const item of node) flattenGraph(item, out);
    return out;
  }
  if (node && typeof node === 'object') {
    if (Array.isArray(node['@graph'])) {
      for (const item of node['@graph']) flattenGraph(item, out);
      if (node['@type']) out.push(node);
      return out;
    }
    out.push(node);
  }
  return out;
}

function checkNode(node, index, issues, types) {
  const type = Array.isArray(node['@type']) ? node['@type'][0] : node['@type'];
  if (!type) return;
  types.push(type);

  const isLocalBusiness = LOCAL_BUSINESS_TYPES.has(type);
  const required = REQUIRED_FIELDS[isLocalBusiness ? 'LocalBusiness' : type];
  if (required) {
    for (const field of required) {
      if (node[field] === undefined || node[field] === null || node[field] === '') {
        issues.push({ level: 'fail', code: 'SCHEMA_MISSING_FIELD', message: `${type} block ${index + 1} is missing required field "${field}".` });
      }
    }
  }

  if (isLocalBusiness && node.address && typeof node.address === 'object' && !Array.isArray(node.address)) {
    for (const field of ADDRESS_FIELDS) {
      if (!node.address[field]) {
        issues.push({ level: 'warn', code: 'SCHEMA_ADDRESS_INCOMPLETE', message: `${type} address is missing "${field}".` });
      }
    }
  }

  if (node.geo && typeof node.geo === 'object') {
    const lat = Number(node.geo.latitude);
    const lng = Number(node.geo.longitude);
    if (Number.isFinite(lat) && (lat < -90 || lat > 90)) issues.push({ level: 'fail', code: 'SCHEMA_BAD_GEO', message: `latitude ${lat} is out of range.` });
    if (Number.isFinite(lng) && (lng < -180 || lng > 180)) issues.push({ level: 'fail', code: 'SCHEMA_BAD_GEO', message: `longitude ${lng} is out of range.` });
  }

  // The structured-data rule most sites break without knowing.
  if ((isLocalBusiness || type === 'Organization') && (node.aggregateRating || node.review || node.reviews)) {
    issues.push({
      level: 'fail',
      code: 'SELF_SERVING_REVIEW_MARKUP',
      message: `${type} carries aggregateRating or review on its own node. Google calls this self-serving review markup and it is a manual-action surface.`,
    });
  }
}

// ---------------------------------------------------- G13  Conversion readiness

const CTA_PATTERNS = [/\bcall (?:us|now|today)\b/i, /\bbook (?:a|your|an|now)\b/i, /\bschedule (?:a|your|an)\b/i, /\brequest (?:a|your|an)\b/i, /\bget (?:a|your) (?:free )?(?:quote|estimate|inspection)\b/i, /\bstart (?:your|the)\b/i, /\bclaim your\b/i];
const WEAK_CTA = [/\blearn more\b/i, /\bclick here\b/i, /\bfind out more\b/i, /\bcontact us\b/i, /\bget in touch\b/i];
const PRICE_SIGNAL = /(\$\s?[\d,]+)|(\b[\d,]+\s*(?:dollars?|usd|eur|gbp|pkr|rs\.?)\b)|(\bstarting at\b)|(\bfrom \$)|(\bper (?:hour|visit|month|unit|sq ?ft)\b)|(\bflat[- ](?:rate|fee)\b)/i;
const URGENCY = /\b(?:limited time|act now|only \d+ (?:spots|slots|left)|hurry|while supplies last|today only|ends (?:soon|tonight|today))\b/i;

export function gateConversion(doc) {
  const issues = [];
  const hasTel = doc.telLinks;
  const hasCta = CTA_PATTERNS.some((re) => re.test(doc.plain));
  const weakOnly = !hasCta && WEAK_CTA.some((re) => re.test(doc.plain));

  if (!hasTel) issues.push({ level: 'fail', code: 'MISSING_CLICK_TO_CALL', message: 'No tel: link anywhere. On mobile local search that is the conversion path.' });
  if (!hasCta) issues.push({ level: 'fail', code: 'NO_CTA', message: weakOnly ? 'Only weak CTAs ("learn more", "contact us"). Name the mechanical next action.' : 'No call to action with a mechanical verb.' });
  if (!PRICE_SIGNAL.test(doc.plain)) issues.push({ level: 'warn', code: 'MISSING_PRICE_SIGNAL', message: 'No price, range, or "starting at" anywhere. Price silence is the top pre-call objection.' });

  const urgency = doc.plain.match(URGENCY);
  if (urgency) issues.push({ level: 'warn', code: 'CHECK_URGENCY_IS_REAL', message: `Urgency claim "${urgency[0]}" found. If the deadline is not real and dated, this is an FTC dark pattern. Verify or cut.` });

  const lastQuarter = doc.plain.slice(Math.floor(doc.plain.length * 0.75));
  if (hasCta && !CTA_PATTERNS.some((re) => re.test(lastQuarter))) {
    issues.push({ level: 'warn', code: 'NO_CTA_AFTER_PROOF', message: 'No call to action in the last quarter of the page. The ask has to come after the proof, not only before it.' });
  }

  return {
    id: 'G13',
    name: 'Conversion readiness',
    autoFail: true,
    detail: `${hasTel ? 'tel: link present' : 'no tel: link'}, ${hasCta ? 'CTA present' : 'no strong CTA'}`,
    issues,
  };
}

// ---------------------------------------------------- Law 17  AI-citation levers

export function gateCitationLevers(doc, opts = {}) {
  const minStatDensity = opts.minStatDensity ?? 1.0;
  const minSources = opts.minSources ?? 1;
  const minQuotes = opts.minQuotes ?? 1;

  const words = doc.words.length || 1;
  const stats = countFigures(doc.plain);
  const statDensity = (stats / words) * 100;

  const sources = (doc.plain.match(/https?:\/\/\S+/g) || []).length + doc.links.filter((l) => /^https?:/i.test(l.href)).length;
  const citations = CITATION_CUES.filter((re) => re.test(doc.plain)).length;
  const quotes = (doc.body.match(QUOTE_RE) || []).filter((q) => tokenize(q).length >= 4);
  const fillerOpeners = doc.sentences.filter((s) => FILLER_OPENERS.some((re) => re.test(s)));

  const issues = [];
  if (statDensity < minStatDensity) issues.push({ level: 'warn', code: 'LOW_STAT_DENSITY', message: `${stats} concrete figures, ${statDensity.toFixed(2)} per 100 words. Target is ${minStatDensity}. Statistics measured about +34% on AI citation share.` });
  if (sources + citations < minSources) issues.push({ level: 'warn', code: 'NO_SOURCES', message: 'No cited source and no external link. Citing sources measured about +29% on AI citation share.' });
  if (quotes.length < minQuotes) issues.push({ level: 'warn', code: 'NO_QUOTES', message: 'No quotation of 4 words or more. Quotation addition is the strongest measured GEO lever at about +44%.' });
  if (fillerOpeners.length >= 3) issues.push({ level: 'warn', code: 'FILLER_OPENERS', message: `${fillerOpeners.length} sentences open on filler. Answer engines lift the first sentence of a passage; filler wastes it.` });

  return {
    id: 'L17',
    name: 'AI-citation levers',
    autoFail: false,
    detail: `${stats} figures (${statDensity.toFixed(2)}/100w), ${sources + citations} source signal(s), ${quotes.length} quote(s)`,
    issues,
  };
}

// A concrete figure is a number bound to a unit, a currency, or a real noun.
// A bare number in prose ("one of the 3 things") is not evidence.
const FIGURE_UNITS = /\b\d[\d,]*(?:\.\d+)?\s*(?:%|percent|degrees?|psi|gpm|gpg|grains?|sq\.? ?ft|square feet|miles?|minutes?|hours?|days?|weeks?|months?|years?|gallons?|amps?|volts?|watts?|seer|tons?|lbs?|pounds?|inches|feet|dollars?|usd)\b/gi;
const FIGURE_CURRENCY = /\$\s?[\d,]+(?:\.\d{2})?/g;
const FIGURE_NOUN = /\b\d[\d,]*(?:\.\d+)?\s+([a-z]{3,})\b/gi;
const FIGURE_STOP = new Set(['that', 'and', 'the', 'but', 'was', 'were', 'are', 'for', 'with', 'from', 'per', 'out', 'not', 'has', 'had', 'his', 'her', 'its', 'you', 'our', 'who', 'why', 'how', 'all', 'any', 'can', 'may', 'get', 'got', 'off', 'via', 'into', 'than', 'then', 'this', 'when', 'they', 'them']);

function countFigures(text) {
  const seen = new Set();
  for (const match of text.matchAll(FIGURE_UNITS)) seen.add(`${match.index}`);
  for (const match of text.matchAll(FIGURE_CURRENCY)) seen.add(`${match.index}`);
  for (const match of text.matchAll(FIGURE_NOUN)) {
    if (!FIGURE_STOP.has(match[1].toLowerCase())) seen.add(`${match.index}`);
  }
  return seen.size;
}
