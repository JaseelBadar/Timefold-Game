import { spawnSync } from 'node:child_process';
const commands = [
  ['node_modules/typescript/bin/tsc', '--noEmit'],
  ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.worker.json', '--noEmit'],
  ['node_modules/vitest/vitest.mjs', 'run'],
  ['node_modules/vite/bin/vite.js', 'build'],
  // Fail fast with element bounds before spending minutes on room/protocol coverage.
  [
    'node_modules/@playwright/test/cli.js',
    'test',
    'tests/e2e/interface.spec.ts',
    'tests/e2e/multiplayer.spec.ts',
    '--grep',
    'interface:|players: keyboard.*320px',
  ],
  ['node_modules/@playwright/test/cli.js', 'test'],
];
for (const args of commands) {
  const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
