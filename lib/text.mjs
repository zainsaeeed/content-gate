// Shared text parsing. Zero dependencies. Zero network calls.
// Handles Markdown and best-effort HTML so the gate can run on a page
// you already published, not only on a draft.

const VOWELS = 'aeiouy';

export function isHtml(source) {
  return /<\s*(html|body|main|article|div|p|h1|h2)\b/i.test(source);
}

// ---------------------------------------------------------------- frontmatter

export function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { meta: {}, body: source };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (kv) meta[kv[1].toLowerCase()] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return { meta, body: source.slice(match[0].length) };
}

// ----------------------------------------------------------------- html input

const BLOCK_TAGS = 'address|article|aside|blockquote|div|dl|dd|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|li|main|nav|ol|p|pre|section|table|tbody|td|tfoot|th|thead|tr|ul';

export function htmlToDocument(html) {
  const meta = {};

  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (title) meta.title = decodeEntities(title[1]).trim();

  const desc = html.match(/<meta[^>]+name\s*=\s*["']description["'][^>]*>/i);
  if (desc) {
    const content = desc[0].match(/content\s*=\s*["']([\s\S]*?)["']/i);
    if (content) meta.description = decodeEntities(content[1]).trim();
  }

  const schemaBlocks = [];
  const ldRe = /<script[^>]+type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let ld;
  while ((ld = ldRe.exec(html)) !== null) schemaBlocks.push(ld[1].trim());

  const telLinks = /href\s*=\s*["']tel:/i.test(html);

  // Strip everything that is not prose before converting to a markdown-ish body.
  let body = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<head[\s\S]*?<\/head>/gi, ' ');

  for (let level = 1; level <= 6; level++) {
    const re = new RegExp(`<h${level}[^>]*>([\\s\\S]*?)</h${level}>`, 'gi');
    body = body.replace(re, (_m, inner) => `\n\n${'#'.repeat(level)} ${stripTags(inner)}\n\n`);
  }

  body = body
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, inner) => `\n- ${stripTags(inner)}`)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(new RegExp(`</(${BLOCK_TAGS})>`, 'gi'), '\n\n')
    .replace(/<[^>]+>/g, ' ');

  body = decodeEntities(body)
    .replace(/[ \t ]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { meta, body, schemaBlocks, telLinks };
}

function stripTags(fragment) {
  return decodeEntities(fragment.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function decodeEntities(text) {
  const named = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
    mdash: '-', ndash: '-', hellip: '...', rsquo: "'", lsquo: "'",
    rdquo: '"', ldquo: '"', middot: '.', deg: ' degrees ', trade: '(tm)',
  };
  return text
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => named[name.toLowerCase()] ?? m);
}

// -------------------------------------------------------------- the document

// One shape for both input formats so every check reads the same object.
export function buildDocument(source, filename = 'input') {
  let meta = {};
  let body = source;
  let schemaBlocks = [];
  let telLinks = false;

  if (isHtml(source)) {
    const parsed = htmlToDocument(source);
    meta = parsed.meta;
    body = parsed.body;
    schemaBlocks = parsed.schemaBlocks;
    telLinks = parsed.telLinks;
  } else {
    const parsed = parseFrontmatter(source);
    meta = parsed.meta;
    body = parsed.body;
    const fenced = /```json\s*([\s\S]*?)```/g;
    let block;
    while ((block = fenced.exec(body)) !== null) {
      if (/"@context"/.test(block[1])) schemaBlocks.push(block[1].trim());
    }
    telLinks = /\(tel:|href="tel:|href='tel:/i.test(body);
  }

  const headings = extractHeadings(body);
  const sections = extractSections(body, headings);
  const plain = stripMarkdown(body);
  const words = tokenize(plain);
  const sentences = splitSentences(plain);

  return {
    filename,
    format: isHtml(source) ? 'html' : 'markdown',
    raw: source,
    meta,
    body,
    plain,
    words,
    sentences,
    headings,
    sections,
    schemaBlocks,
    telLinks,
    links: extractLinks(body),
  };
}

export function extractHeadings(body) {
  const out = [];
  const lines = body.split(/\r?\n/);
  let inFence = false;
  lines.forEach((line, index) => {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (inFence) return;
    const match = line.match(/^(#{1,6})\s+(.*)$/);
    if (match) out.push({ level: match[1].length, text: match[2].trim(), line: index });
  });
  return out;
}

export function extractSections(body, headings) {
  const lines = body.split(/\r?\n/);
  const out = [];
  headings.forEach((heading, index) => {
    const end = index + 1 < headings.length ? headings[index + 1].line : lines.length;
    const text = lines.slice(heading.line + 1, end).join('\n').trim();
    out.push({
      heading: heading.text,
      level: heading.level,
      body: text,
      plain: stripMarkdown(text),
      wordCount: tokenize(stripMarkdown(text)).length,
    });
  });
  return out;
}

export function extractLinks(body) {
  const out = [];
  const md = /\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g;
  let match;
  while ((match = md.exec(body)) !== null) out.push({ anchor: match[1].trim(), href: match[2] });
  return out;
}

export function stripMarkdown(md) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    // Terminate headings so they do not run into the following paragraph
    // when the text is split into sentences.
    .replace(/^\s{0,3}#{1,6}\s+(.*)$/gm, (_m, heading) => {
      const text = heading.trim();
      return /[.!?:]$/.test(text) ? text : `${text}.`;
    })
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/^\s{0,3}([-*+]|\d+\.)\s+/gm, '')
    .replace(/^\s*\|.*\|\s*$/gm, ' ')
    .replace(/(\*\*|__|\*|_|~~)/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t ]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function tokenize(text) {
  return (text.toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) || []);
}

export function splitSentences(text) {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (!flat) return [];
  const protectedText = flat
    .replace(/\b(Mr|Mrs|Ms|Dr|Sr|Jr|St|Ave|Inc|Ltd|Co|vs|etc|approx|No)\./gi, '$1<DOT>')
    .replace(/\b([A-Z])\./g, '$1<DOT>')
    .replace(/(\d)\.(\d)/g, '$1<DOT>$2');
  return protectedText
    .split(/(?<=[.!?])["')\]]*\s+/)
    .map((s) => s.replace(/<DOT>/g, '.').trim())
    .filter((s) => tokenize(s).length > 0);
}

export function countSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;

  let trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  trimmed = trimmed.replace(/^y/, '');

  let count = 0;
  let previousWasVowel = false;
  for (const char of trimmed) {
    const isVowel = VOWELS.includes(char);
    if (isVowel && !previousWasVowel) count++;
    previousWasVowel = isVowel;
  }
  if (/(?:[^aeiouy]le)$/.test(clean)) count++;
  return Math.max(1, count);
}

export function pct(numerator, denominator) {
  if (!denominator) return 0;
  return (numerator / denominator) * 100;
}
