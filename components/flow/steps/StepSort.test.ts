import { expect, it } from 'vitest';
import { targetIndex } from './StepSort';

it.each([
  [1, 2, false, 1], [1, 2, true, 2],
  [3, 2, false, 2], [3, 2, true, 3],
  [1, 4, false, 3], [4, 1, true, 2],
  [2, 2, true, 2], [2, 2, false, 2],
] as const)('从 %i 拖到 %i 下半区=%s 的插入位置为 %i', (from, over, below, expected) => {
  expect(targetIndex(from, over, below)).toBe(expected);
});
