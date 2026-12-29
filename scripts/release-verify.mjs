import { checkPage, readText, sha256, siteUrl, snapshotName, snapshotState } from './lib.mjs';

const base = process.argv[2] || siteUrl;
const page = checkPage();
const files = [['index.html', '']];
if (snapshotState(page) !== 'root') files.push([snapshotName(page.date), snapshotName(page.date)]);

let failed = false;
for (const [file, urlPath] of files) {
  const url = new URL(urlPath, base);
  url.searchParams.set('v', Date.now());
  const response = await fetch(url);
  const same = response.ok && sha256(Buffer.from(await response.arrayBuffer())) === sha256(readText(file));
  console.log(`${same ? '[ok]' : '[needs attention]'} ${url.origin}${url.pathname}: ${same ? `matches ${file}` : `HTTP ${response.status}, does not match ${file}`}`);
  if (!same) failed = true;
}
if (failed) {
  console.log('A new release can take a few minutes to appear. Make sure this copy is at the published commit.');
  process.exitCode = 1;
}
