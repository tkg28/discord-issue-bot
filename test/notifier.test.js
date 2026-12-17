const test = require("node:test");
const assert = require("node:assert/strict");
const { msUntilNext } = require("../notifier");

const HOUR = 60 * 60 * 1000;

test("通知の時刻がまだなら、今日のその時刻までの時間を返す", () => {
  const now = new Date(2026, 9, 2, 8, 0);
  assert.equal(msUntilNext(9, 0, now), 1 * HOUR);
});

test("通知の時刻を過ぎていたら、翌日のその時刻までの時間を返す", () => {
  const now = new Date(2026, 9, 2, 10, 30);
  assert.equal(msUntilNext(9, 0, now), 22.5 * HOUR);
});

test("ちょうど通知の時刻なら、翌日の分を返す", () => {
  const now = new Date(2026, 9, 2, 9, 0);
  assert.equal(msUntilNext(9, 0, now), 24 * HOUR);
});

test("月末をまたいでも、翌月1日の時刻になる", () => {
  const now = new Date(2026, 9, 31, 23, 0);
  const next = new Date(now.getTime() + msUntilNext(9, 0, now));
  assert.equal(next.getMonth(), 10);
  assert.equal(next.getDate(), 1);
  assert.equal(next.getHours(), 9);
});
