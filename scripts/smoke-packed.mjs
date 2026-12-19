import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scratch = process.env.RUNNER_TEMP ?? path.resolve(root, '..', '.work');
await mkdir(scratch, { recursive: true });
const temporary = await mkdtemp(path.join(scratch, 'agent-runbook-packed-'));
const packages = [
  '@reaatech/agent-runbook',
  '@reaatech/agent-runbook-agent',
  '@reaatech/agent-runbook-alerts',
  '@reaatech/agent-runbook-analyzer',
  '@reaatech/agent-runbook-cli',
  '@reaatech/agent-runbook-dashboards',
  '@reaatech/agent-runbook-failure-modes',
  '@reaatech/agent-runbook-health-checks',
  '@reaatech/agent-runbook-incident',
  '@reaatech/agent-runbook-mcp',
  '@reaatech/agent-runbook-observability',
  '@reaatech/agent-runbook-rollback',
  '@reaatech/agent-runbook-runbook',
  '@reaatech/agent-runbook-service-map',
];
const run = (command, args, options = {}) =>
  execFileSync(command, args, { encoding: 'utf8', ...options });

try {
  for (const name of packages) {
    run('pnpm', ['--filter', name, 'pack', '--pack-destination', temporary], {
      cwd: root,
      stdio: 'inherit',
    });
  }
  const archives = (await readdir(temporary))
    .filter((file) => file.endsWith('.tgz'))
    .map((file) => path.join(temporary, file));
  assert.equal(archives.length, packages.length);

  const consumer = path.join(temporary, 'consumer');
  await mkdir(consumer);
  await writeFile(
    path.join(consumer, 'package.json'),
    JSON.stringify({ private: true, type: 'module' }),
  );
  run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', ...archives], {
    cwd: consumer,
    stdio: 'inherit',
  });

  await writeFile(
    path.join(consumer, 'esm.mjs'),
    `import assert from 'node:assert/strict';
import { sanitizeAnchor } from '@reaatech/agent-runbook';
import { formatAsHTML } from '@reaatech/agent-runbook-runbook';
import { VERSION } from '@reaatech/agent-runbook-cli';
assert.equal(sanitizeAnchor('Hello World'), 'hello-world');
assert.match(VERSION, /^\\d+\\.\\d+\\.\\d+$/);
const html = formatAsHTML({ id: 'smoke', title: '<script>alert(1)</script>', serviceName: 'smoke', sections: [], generatedAt: new Date(0).toISOString(), version: '1' });
assert.equal(html.includes('<script>alert(1)</script>'), false);
console.log('esm ok');
`,
  );
  run('node', ['esm.mjs'], { cwd: consumer, stdio: 'inherit' });

  await writeFile(
    path.join(consumer, 'cjs.cjs'),
    `const assert = require('node:assert/strict');
const core = require('@reaatech/agent-runbook');
const runbook = require('@reaatech/agent-runbook-runbook');
const cli = require('@reaatech/agent-runbook-cli');
assert.equal(core.sanitizeAnchor('Hello World'), 'hello-world');
assert.equal(typeof runbook.formatAsMarkdown, 'function');
assert.equal(typeof cli.generateRunbook, 'function');
console.log('cjs ok');
`,
  );
  run('node', ['cjs.cjs'], { cwd: consumer, stdio: 'inherit' });

  const cliVersion = run(path.join(consumer, 'node_modules/.bin/agent-runbook-generator'), [
    '--version',
  ]);
  assert.match(cliVersion.trim(), /^\d+\.\d+\.\d+$/);
  console.log('CLI ok');

  const typesFile = path.join(consumer, 'types.ts');
  await writeFile(
    typesFile,
    `import { type Runbook } from '@reaatech/agent-runbook';
import { formatAsHTML } from '@reaatech/agent-runbook-runbook';
import { generateRunbook, VERSION } from '@reaatech/agent-runbook-cli';
const runbook = {} as Runbook;
void formatAsHTML(runbook);
void generateRunbook;
void VERSION;
`,
  );
  run(
    'pnpm',
    [
      'exec',
      'tsc',
      '--ignoreConfig',
      '--noEmit',
      '--strict',
      '--skipLibCheck',
      '--module',
      'nodenext',
      '--moduleResolution',
      'nodenext',
      '--target',
      'es2022',
      typesFile,
    ],
    { cwd: root, stdio: 'inherit' },
  );
  console.log('types ok');
  console.log('Packed packages verified.');
} finally {
  await rm(temporary, { recursive: true, force: true });
}
