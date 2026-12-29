import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import {
  checkPage, fromRoot, isPublished, printChecks, root, snapshotName, snapshotState,
} from './lib.mjs';

function fail(message) {
  console.error(message);
  process.exit(1);
}

const page = checkPage();
if (printChecks(page.checks)) fail('Update not finished: fix the checks above and run it again.');

const file = snapshotName(page.date);
const state = snapshotState(page);
if (state === 'root') fail(`${file} is already published. Start a new update with npm run update:start.`);
if (state === 'different' && isPublished(file)) {
  fail(`${file} is already published and must not be overwritten. Start a new update with a later date.`);
}
if (state !== 'current') writeFileSync(fromRoot(file), page.html);

execFileSync('npm', ['test'], { cwd: root, stdio: 'inherit' });

console.log(`Update ${page.version} is ready; snapshot: ${file}`);
console.log('Next: view index.html in a browser, commit on a branch and open a pull request.');
