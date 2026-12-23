import test from 'node:test';
import assert from 'node:assert/strict';
import { convertSeconds, clampSeconds, stepTenSeconds, splitTime } from './convert.js';

test('全ワット数の組み合わせを換算できる', () => {
  const cases = [
    [180, 500, 600, 150],
    [180, 500, 900, 100],
    [180, 600, 500, 216],
    [180, 600, 900, 120],
    [100, 900, 500, 180],
    [100, 900, 600, 150],
  ];
  for (const [sec, from, to, expected] of cases) {
    assert.equal(convertSeconds(sec, from, to), expected, `${from}W→${to}W`);
  }
});

test('端数は秒単位で四捨五入する', () => {
  assert.equal(convertSeconds(10, 500, 900), 6); // 5.55…
  assert.equal(convertSeconds(10, 500, 600), 8); // 8.33…
  assert.equal(convertSeconds(0, 500, 900), 0);
});

test('時間は0〜60分に収まる', () => {
  assert.equal(clampSeconds(-5), 0);
  assert.equal(clampSeconds(99999), 3600);
});

test('10秒きざみの増減', () => {
  assert.equal(stepTenSeconds(50, 1), 60);
  assert.equal(stepTenSeconds(60, -1), 50);
  assert.equal(stepTenSeconds(95, 1), 100);
  assert.equal(stepTenSeconds(95, -1), 90);
  assert.equal(stepTenSeconds(0, -1), 0);
  assert.equal(stepTenSeconds(3600, 1), 3600);
});

test('分と秒に分ける', () => {
  assert.deepEqual(splitTime(100), { minutes: 1, seconds: 40 });
  assert.deepEqual(splitTime(3600), { minutes: 60, seconds: 0 });
});
