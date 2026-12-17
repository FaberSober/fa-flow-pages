import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import test from 'node:test';

test('Zustand 中间件共享 immer', () => {
  const flow = createRequire(import.meta.url);
  const middleware = createRequire(flow.resolve('zustand/middleware/immer'));
  assert.equal(middleware.resolve('immer'), flow.resolve('immer'));
});
