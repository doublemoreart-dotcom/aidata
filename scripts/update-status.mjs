import { checkPage, printChecks, snapshotName, snapshotState } from './lib.mjs';

const page = checkPage();
const failures = printChecks(page.checks);
const snapshot = snapshotState(page);

console.log({
  root: `Snapshot: ${snapshotName(page.date)} is kept in the homepage repository.`,
  current: `Snapshot: ${snapshotName(page.date)} matches index.html.`,
  missing: `Snapshot: ${snapshotName(page.date)} is not created yet.`,
  different: `Snapshot: ${snapshotName(page.date)} differs from index.html.`,
}[snapshot]);

if (failures) console.log(`Next: fix ${failures} check(s) above, then run npm run update:status`);
else if (snapshot === 'missing' || snapshot === 'different') console.log('Next: finish editing index.html, then run npm run update:finish');
else console.log(`${page.version} is complete. See DATA_UPDATE.md to start the next update.`);
