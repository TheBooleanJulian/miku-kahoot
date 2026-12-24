// Writes build.js with the commit being deployed, for games without a build step: node tools/stamp.mjs path/build.js
// Run it from wrangler.jsonc's build command, keep build.js out of git, and load it before tbj-shell.js.
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
let sha = process.env.WORKERS_CI_COMMIT_SHA ?? '';
if (!sha) try { sha = execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { /* a copy without git */ }
writeFileSync(process.argv[2], `window.TBJBuild = '${/^[0-9a-f]{7,40}$/.test(sha) ? sha.slice(0, 7) : 'local'}';\n`);
