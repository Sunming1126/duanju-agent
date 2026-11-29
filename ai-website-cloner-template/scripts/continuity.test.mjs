import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
const require = createRequire(import.meta.url);
const { checkContinuity: check, analyzeContinuity: analyze } = require('../src/lib/studio/continuity-engine.cjs');
const give = '第1场\n甲把钥匙交给乙。\n第2场\n';
test('reports real conflict, preserves physical order and points to original lines', () => {
  const text = give + '甲用钥匙开门。';
  const [issue] = check(text);
  assert.equal(check(text).length, 1);
  assert.equal(issue.line, 4); assert.equal(issue.item, '钥匙'); assert.equal(issue.holder, '乙');
  const [early] = check('第9场\n乙用钥匙开门。\n第1场\n甲把钥匙交给乙。');
  assert.equal(early.type, 'premature-use'); assert.equal(early.requiredLine, 4);
  assert.equal(check(give + '乙用钥匙开门。').length, 0);
});
test('taking a prop replaces the previous holder', () => {
  assert.equal(check('第1场\n甲拿着钥匙。\n第2场\n乙拿走钥匙。\n第3场\n甲用钥匙开门。').length, 1);
  assert.equal(check('甲拿着钥匙。\n乙拿走钥匙。\n乙用钥匙开门。').length, 0);
});
for (const prefix of ['△', '▲ ', '● ', '* ']) test(`action prefix ${prefix} retains source offsets`, () => {
  const text = `第1场\n${prefix}甲把钥匙交给乙。\n第2场\n${prefix}甲用钥匙开门。`;
  const [issue] = check(text); assert.equal(check(text).length, 1);
  assert.ok(text.split('\n')[issue.line - 1].includes(issue.sentence));
});
test('speaker prefixes resolve first person', () => {
  assert.equal(check('甲：我把钥匙交给乙。\n甲用钥匙开门。').length, 1);
});
for (const action of ['准备用', '打算用', '想要用', '没有用', '不能用', '试着用', '可能用']) {
  test(`does not treat ${action} as a completed use`, () => assert.equal(check(give + `甲${action}钥匙开门。`).length, 0));
}
test('questions and conditional statements do not establish facts', () => {
  assert.equal(check(give + '甲用钥匙开门？').length, 0);
  assert.equal(check('如果甲把钥匙交给乙。\n甲用钥匙开门。').length, 0);
});
test('different props are distinct; no substring alias for spare keys', () => {
  assert.equal(check(give + '甲用备用钥匙开门。').length, 0);
  assert.equal(check(give + '甲用钥匙扣开门。').length, 0);
  assert.equal(check(give + '乙用钥匙开门。\n甲拿着手电筒。\n甲用手电筒照明。').length, 0);
});
test('coverage is explicit and calls have no retained state', () => {
  assert.equal(analyze('今天下雨了。').eventCount, 0);
  assert.ok(analyze(give + '乙用钥匙开门。').eventCount >= 2);
  assert.equal(analyze('').sceneCount, 0);
  check(give + '甲用钥匙开门。'); assert.deepEqual(check('乙用钥匙开门。'), []);
  assert.doesNotThrow(() => check('甲拿着__proto__。\n乙用__proto__开门。'));
  assert.throws(() => analyze('甲'.repeat(60001)), /REVIEW_INPUT_LIMIT/);
});
