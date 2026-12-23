import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(import.meta.dirname, '..');
const ASSETS = path.join(ROOT, 'assets', 'island');
const CSV_PATH = path.join(ASSETS, 'island-data-album.csv');
const CORE_PATH = path.join(ASSETS, 'island-data.js');
const DETAIL_PATH = path.join(ASSETS, 'island-data-detail.js');

const EXPECTED_HEADER = ['zone', 'semester', 'date', 'place', 'title', 'summary', 'albumUrl', 'linkLabel'];
const VALID_ZONES = new Set(['HUB', 'Z01', 'Z02', 'Z03', 'Z04', 'Z05', 'Z06', 'Z07', 'Z08', 'Z09', 'Z10']);

function parseCsvStrict(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      if (field !== '') throw new Error(`Stray quote in unquoted field at index ${i}`);
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  if (inQuotes) throw new Error('Unclosed quote in CSV');
  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell !== '')) rows.push(row);
  }
  return rows;
}

function deepDiff(a, b, p, out) {
  if (a === b) return;
  if (typeof a !== typeof b || a === null || b === null) {
    out.push({ path: p, orig: a, next: b });
    return;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      out.push({ path: p, orig: a, next: b });
      return;
    }
    for (let i = 0; i < a.length; i++) {
      deepDiff(a[i], b[i], `${p}[${i}]`, out);
    }
    return;
  }
  if (typeof a === 'object') {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) {
      const hasA = Object.prototype.hasOwnProperty.call(a, k);
      const hasB = Object.prototype.hasOwnProperty.call(b, k);
      if (!hasA || !hasB) {
        out.push({ path: `${p}.${k}`, orig: hasA ? a[k] : '<MISSING>', next: hasB ? b[k] : '<MISSING>' });
      } else {
        deepDiff(a[k], b[k], `${p}.${k}`, out);
      }
    }
    return;
  }
  out.push({ path: p, orig: a, next: b });
}

const csvBuf = fs.readFileSync(CSV_PATH);
const hasBom = csvBuf[0] === 0xef && csvBuf[1] === 0xbb && csvBuf[2] === 0xbf;
if (!hasBom) throw new Error('island-data-album.csv missing UTF-8 BOM');
if (csvBuf.includes(0x0d)) throw new Error('island-data-album.csv contains CRLF');
const csvNoBom = csvBuf.subarray(3).toString('utf8');

const detailRaw = fs.readFileSync(DETAIL_PATH, 'utf8');
if (detailRaw.includes('\r')) throw new Error('island-data-detail.js contains CRLF');

const coreRaw = fs.readFileSync(CORE_PATH, 'utf8');
if (coreRaw.includes('\r')) throw new Error('island-data.js contains CRLF');

const detailSandbox = { window: {} };
vm.runInNewContext(detailRaw, detailSandbox);
const payload = detailSandbox.window.__BWY_DETAIL_PAYLOAD__;
if (!payload || typeof payload !== 'object') throw new Error('Missing __BWY_DETAIL_PAYLOAD__');

if (process.argv.includes('--sync-fallback')) {
  payload.albumCsvFallback = csvNoBom;
  const updated = `(function (global) {
  'use strict';

  const PAYLOAD = ${JSON.stringify(payload, null, 2)};

  global.__BWY_DETAIL_PAYLOAD__ = PAYLOAD;
  if (global.BWY_DATA && typeof global.BWY_DATA.applyDetailPayload === 'function') {
    global.BWY_DATA.applyDetailPayload(PAYLOAD);
  }
})(window);
`;
  fs.writeFileSync(DETAIL_PATH, updated, 'utf8');
  console.log('Synced albumCsvFallback from island-data-album.csv');
} else if (payload.albumCsvFallback !== csvNoBom) {
  throw new Error('albumCsvFallback in island-data-detail.js differs from island-data-album.csv (run with --sync-fallback)');
}

const rows = parseCsvStrict(csvNoBom);
if (rows.length < 2) throw new Error('CSV has fewer than 2 rows');
const header = rows[0];
if (JSON.stringify(header) !== JSON.stringify(EXPECTED_HEADER)) {
  throw new Error(`Unexpected CSV header: ${JSON.stringify(header)}`);
}

const dataRows = rows.slice(1);
if (dataRows.length !== 89) {
  console.warn(`Warning: expected 89 rows, got ${dataRows.length}`);
}

const errors = [];
dataRows.forEach((r, idx) => {
  const lineNum = idx + 2;
  if (r.length !== EXPECTED_HEADER.length) {
    errors.push(`Row ${lineNum}: expected ${EXPECTED_HEADER.length} cols, got ${r.length}`);
    return;
  }
  const [zone, semester, date, place, title, summary, albumUrl] = r;
  if (!VALID_ZONES.has(zone)) errors.push(`Row ${lineNum}: invalid zone "${zone}"`);
  if (!semester.trim()) errors.push(`Row ${lineNum}: empty semester`);
  if (!date.trim()) errors.push(`Row ${lineNum}: empty date`);
  if (!place.trim()) errors.push(`Row ${lineNum}: empty place`);
  if (!title.trim()) errors.push(`Row ${lineNum}: empty title`);
  if (!summary.trim()) errors.push(`Row ${lineNum}: empty summary`);
  if (albumUrl && !/^https:\/\//.test(albumUrl)) {
    errors.push(`Row ${lineNum}: albumUrl must start with https://, got "${albumUrl}"`);
  }
});
if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const splitSandbox = { window: {} };
vm.runInNewContext(coreRaw, splitSandbox);
vm.runInNewContext(fs.readFileSync(DETAIL_PATH, 'utf8'), splitSandbox);
const parsedCount = splitSandbox.window.BWY_DATA.applyAlbumCsv(csvBuf.toString('utf8'));
if (parsedCount !== dataRows.length) {
  throw new Error(`Core parseBwyAlbumCsv returned ${parsedCount}, strict parser returned ${dataRows.length}`);
}

const origSource = execSync('git show main:assets/island/island-data.js', {
  cwd: ROOT,
  encoding: 'utf8',
  maxBuffer: 10 * 1024 * 1024,
});
const origSandbox = { window: {} };
vm.runInNewContext(origSource, origSandbox);
const ORIG = origSandbox.window.BWY_DATA;
const SPLIT = splitSandbox.window.BWY_DATA;

const diffs = [];
for (const key of [
  'BWY_META',
  'BWY_CATEGORIES',
  'BWY_CENTRAL_HUB',
  'BWY_ZONES',
  'BWY_TREASURES',
  'BWY_QUIZ_QUESTIONS',
  'BWY_GLOBAL_CLUBS',
  'BWY_SKY_ISLAND_LINK',
]) {
  deepDiff(ORIG[key], SPLIT[key], key, diffs);
}

const allowedDiffs = new Set([
  'BWY_META.subtitle',
  'BWY_META.heroSubtitle',
  'BWY_CENTRAL_HUB.highlights[1]',
  'BWY_CENTRAL_HUB.courses[0].summary',
]);

const unexpected = diffs.filter((d) => !allowedDiffs.has(d.path));
console.log(JSON.stringify({
  csvBom: hasBom,
  csvRows: dataRows.length,
  header,
  fallbackMatches: true,
  totalDiffs: diffs.length,
  allowedDiffs: diffs.filter((d) => allowedDiffs.has(d.path)),
  unexpectedDiffs: unexpected,
}, null, 2));

if (unexpected.length > 0) {
  process.exit(1);
}
console.log('ALL DATA INTEGRITY CHECKS PASSED');
