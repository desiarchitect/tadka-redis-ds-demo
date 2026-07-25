import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const demos = ['demo-string.mjs', 'demo-hash.mjs', 'demo-list.mjs', 'demo-set.mjs', 'demo-zset.mjs'];
for (const f of demos) {
  console.log(`\n######## ${f} ########`);
  const r = spawnSync(process.execPath, [path.join(dir, f)], { stdio: 'inherit' });
  if (r.status) process.exit(r.status ?? 1);
}
