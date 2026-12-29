import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import {
  fromRoot, git, isRealDate, readMeta, readText, snapshotName, taipeiDate,
} from './lib.mjs';

const usage = 'Usage: npm run update:start -- --date YYYY-MM-DD --sources-checked --valuation-checked';
const { values } = parseArgs({
  options: {
    date: { type: 'string' },
    'sources-checked': { type: 'boolean' },
    'valuation-checked': { type: 'boolean' },
    help: { type: 'boolean' },
  },
});

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (values.help) {
  console.log(`${usage}\nRun only after checking the core report sources and the AI company valuation ranking.`);
  process.exit(0);
}

const date = values.date || taipeiDate();
if (!isRealDate(date)) fail(`Invalid date: ${date}\n${usage}`);
if (!values['sources-checked'] || !values['valuation-checked']) {
  fail(`Check the core reports and the valuation ranking first, then confirm both.\n${usage}`);
}
if (git('status', '--porcelain')) {
  fail('The working tree must be clean before an update starts. Commit or set aside the existing changes first.');
}

let html = readText('index.html');
const currentDate = readMeta(html, 'page-version-date');
if (date <= currentDate) fail(`The new date ${date} must be later than the current version ${currentDate}.`);
const version = `v${date.replaceAll('-', '.')}-1`;

function replaceAll(pattern, replacement, minimum) {
  const count = (html.match(pattern) || []).length;
  if (count < minimum) fail(`Expected at least ${minimum} match(es) for ${pattern}, found ${count}.`);
  html = html.replace(pattern, replacement);
}

for (const [name, value] of [
  ['page-version-date', date],
  ['page-version-number', version],
  ['valuation-checked-date', date],
  ['source-checked-date', date],
]) {
  replaceAll(new RegExp(`(<meta\\s+name=["']${name}["']\\s+content=["'])[^"']+(["'])`, 'gi'), `$1${value}$2`, 1);
}
for (const [kind, minimum] of [['valuation', 5], ['source', 1]]) {
  replaceAll(
    new RegExp(`<time data-${kind}-checked-date datetime="[^"]+">[^<]+</time>`, 'g'),
    `<time data-${kind}-checked-date datetime="${date}">${date}</time>`,
    minimum,
  );
}
replaceAll(/(<span data-footer-version-date>)[^<]+(<\/span>)/g, `$1${date}$2`, 1);
replaceAll(/(<span data-footer-version-number>)[^<]+(<\/span>)/g, `$1${version}$2`, 1);

const registry = JSON.parse(readText('data/source_registry.json'));
registry.checkedDate = date;

writeFileSync(fromRoot('index.html'), html);
writeFileSync(fromRoot('data/source_registry.json'), `${JSON.stringify(registry, null, 2)}\n`);

console.log(`Started update ${version}`);
console.log(`- planned snapshot: ${snapshotName(date)}`);
console.log('Next: edit index.html, then run npm run update:finish');
