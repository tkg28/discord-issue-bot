const test = require("node:test");
const assert = require("node:assert/strict");
const { buildIssueListEmbed } = require("../embeds");

function makeIssues(count, titleLength) {
  return Array.from({ length: count }, (_, i) => ({
    number: i + 1,
    title: "あ".repeat(titleLength),
    created_at: "2026-12-15T00:00:00Z",
  }));
}

test("0件なら灰色のカードに「Issueはありません。」と書く", () => {
  const embed = buildIssueListEmbed([]).toJSON();
  assert.equal(embed.description, "Issueはありません。");
  assert.equal(embed.color, 0x95a5a6);
  assert.equal(embed.footer.text, "未完了: 0件");
});

test("1件ごとに番号、題、作った時刻を1行で書く", () => {
  const embed = buildIssueListEmbed([
    { number: 12, title: "牛乳を買う", created_at: "2026-12-15T00:00:00Z" },
  ]).toJSON();
  assert.equal(embed.description, "**#12** 牛乳を買う — <t:1797292800:R>");
  assert.equal(embed.color, 0x2ecc71);
});

test("本文が 4096 文字を超えるときは 20 件までにして、残りの件数を書く", () => {
  const description = buildIssueListEmbed(makeIssues(150, 5)).toJSON().description;
  const lines = description.split("\n");
  assert.equal(lines.length, 21);
  assert.equal(lines[20], "…ほか130件");
});

test("題が長くて 20 件でも上限を超えるときも、カードを作れる", () => {
  for (const [count, titleLength] of [[20, 178], [200, 256]]) {
    const description = buildIssueListEmbed(makeIssues(count, titleLength)).toJSON().description;
    assert.ok(description.length <= 4096);
    assert.match(description, /…ほか\d+件$/);
  }
});
