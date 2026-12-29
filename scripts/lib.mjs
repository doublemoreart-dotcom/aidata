import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const siteUrl = 'https://dinopeng.com/aidata/';

// Snapshots up to this date were published at the domain root and stay in the
// homepage repository. Later snapshots live in this repository.
export const lastRootSnapshotDate = '2026-08-12';

export const fromRoot = (...parts) => path.join(root, ...parts);
export const readText = file => readFileSync(fromRoot(file), 'utf8');
export const sha256 = data => createHash('sha256').update(data).digest('hex');
export const snapshotName = date => `ai_industry_penetration_${date}.html`;
export const git = (...args) => execFileSync('git', ['-C', root, ...args], {
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'ignore'],
}).trim();

export function readMeta(html, name) {
  const match = html.match(new RegExp(`<meta\\s+name=["']${name}["']\\s+content=["']([^"']+)["']`, 'i'));
  if (!match) throw new Error(`Missing meta[name="${name}"]`);
  return match[1];
}

export function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function taipeiDate() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
}

// A snapshot is published once it is on the main branch.
export function isPublished(file) {
  return ['origin/main', 'main'].some(ref => {
    try {
      git('cat-file', '-e', `${ref}:${file}`);
      return true;
    } catch {
      return false;
    }
  });
}

export function checkPage() {
  const html = readText('index.html');
  const registry = JSON.parse(readText('data/source_registry.json'));
  const date = readMeta(html, 'page-version-date');
  const version = readMeta(html, 'page-version-number');
  const checks = [];
  const add = (label, passed, detail) => checks.push({ label, passed: Boolean(passed), detail });

  add('page version', version.startsWith(`v${date.replaceAll('-', '.')}-`), `${version} (${date})`);
  for (const name of ['valuation-checked-date', 'source-checked-date']) {
    const checked = readMeta(html, name);
    add(name, checked === date, checked);
  }
  add('source registry date', registry.checkedDate === date, registry.checkedDate);
  add('footer version', html.includes(`<span data-footer-version-date>${date}</span>`)
    && html.includes(`<span data-footer-version-number>${version}</span>`), version);

  for (const [kind, minimum] of [['valuation', 5], ['source', 1]]) {
    const markers = [...html.matchAll(new RegExp(`<time data-${kind}-checked-date datetime="([^"]+)">([^<]+)</time>`, 'g'))];
    add(`visible ${kind} dates`, markers.length >= minimum
      && markers.every(([, datetime, text]) => datetime === date && text === date), `${markers.length} marker(s)`);
  }

  const active = registry.sources.filter(source => source.status === 'active');
  const missing = active.filter(source => !html.includes(source.url)).map(source => source.id);
  add('source registry coverage', active.length >= 5 && missing.length === 0,
    missing.length ? `missing: ${missing.join(', ')}` : `${active.length} active sources`);

  const logos = [...new Set([...html.matchAll(/assets\/company-logos\/[^'"`)]+/g)].map(([file]) => file))];
  const missingLogos = logos.filter(file => !existsSync(fromRoot(file)));
  add('company logos', logos.length > 0 && missingLogos.length === 0,
    missingLogos.length ? `missing: ${missingLogos.join(', ')}` : `${logos.length} files`);

  return { html, date, version, checks };
}

// Returns the snapshot state: 'root' (kept in the homepage repository),
// 'missing', 'current' or 'different'.
export function snapshotState({ html, date }) {
  if (date <= lastRootSnapshotDate) return 'root';
  const file = snapshotName(date);
  if (!existsSync(fromRoot(file))) return 'missing';
  return readText(file) === html ? 'current' : 'different';
}

export function printChecks(checks) {
  for (const { label, passed, detail } of checks) {
    console.log(`${passed ? '[ok]' : '[needs attention]'} ${label}: ${detail}`);
  }
  return checks.filter(check => !check.passed).length;
}
