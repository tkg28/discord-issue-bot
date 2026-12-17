const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

// 本物の GitHub につながないように、github.js の代わりに模擬の Octokit を読み込ませる
const calls = [];
let issuesOnGitHub = [];
const fakeOctokit = {
  issues: {
    async listForRepo({ state }) {
      calls.push(`list ${state}`);
      return { data: issuesOnGitHub.filter(issue => issue.state === state) };
    },
    async update({ issue_number, state }) {
      calls.push(`update #${issue_number} ${state}`);
      return { data: { number: issue_number, state } };
    },
  },
};
require.cache[path.join(__dirname, "..", "github.js")] = { exports: fakeOctokit };

const { listIssues, completeIssue, reopenIssue } = require("../issueService");

test.beforeEach(() => {
  calls.length = 0;
  issuesOnGitHub = [
    { number: 3, title: "本を返す", state: "open" },
    { number: 1, title: "牛乳を買う", state: "open" },
    { number: 2, title: "2026", state: "open" },
    { number: 4, title: "README を直す", state: "open", pull_request: { url: "…" } },
    { number: 5, title: "部屋の掃除", state: "closed" },
  ];
});

test("一覧は番号の小さい順に並べ、Pull Request は除く", async () => {
  const issues = await listIssues("open");
  assert.deepEqual(issues.map(issue => issue.number), [1, 2, 3]);
});

test("数字だけなら番号として扱い、一覧を取らずに閉じる", async () => {
  await completeIssue("3");
  assert.deepEqual(calls, ["update #3 closed"]);
});

test("数字だけでなければ、題が同じ Issue を探して閉じる", async () => {
  await completeIssue("牛乳を買う");
  assert.deepEqual(calls, ["list open", "update #1 closed"]);
});

test("題が数字だけの Issue は、題では指定できない（番号として扱われる）", async () => {
  await completeIssue("2026");
  assert.deepEqual(calls, ["update #2026 closed"]);
});

test("題が見つからなければ例外を投げる", async () => {
  await assert.rejects(completeIssue("存在しない題"), /Issue not found/);
});

test("reopen は閉じた Issue の中から題で探す", async () => {
  await reopenIssue("部屋の掃除");
  assert.deepEqual(calls, ["list closed", "update #5 open"]);
});
