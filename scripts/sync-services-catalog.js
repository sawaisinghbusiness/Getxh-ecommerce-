// Refreshes assets/services-catalog.js from the live admin catalogue, so the
// list in the page HTML matches the dashboard even before the live fetch runs.
const fs = require('node:fs/promises');
const path = require('node:path');
const { loadLiveCatalog } = require('../assets/services-live.js');
const file = path.resolve(__dirname, '..', 'assets', 'services-catalog.js');
const header = '// Public service catalogue shared by /services/ and the platform pages.\n' +
  '// Generated from the admin catalogue by scripts/sync-services-catalog.js; edit prices in the admin panel.\n';
async function main() {
  const catalog = await loadLiveCatalog(url => fetch(url, { signal: AbortSignal.timeout(60000) }));
  if (!catalog) throw new Error('Live catalogue is empty');
  const total = Object.values(catalog.svcs).reduce((n, list) => n + list.length, 0);
  const output = header + 'var CATS=' + JSON.stringify(catalog.cats, null, 1) + ';\n\nvar SVCS=' + JSON.stringify(catalog.svcs, null, 1) + ';\n';
  await fs.writeFile(file, output);
  console.log(`Synced ${catalog.cats.length} categories and ${total} services`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
