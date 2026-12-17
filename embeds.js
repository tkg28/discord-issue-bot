const { EmbedBuilder } = require("discord.js");

const DESCRIPTION_LIMIT = 4096;
const MAX_VISIBLE_ISSUES = 20;

function buildIssueListEmbed(issues) {
  const embed = new EmbedBuilder()
    .setTitle("📋 未完了のTodoリスト")
    .setColor(issues.length === 0 ? 0x95a5a6 : 0x2ecc71)
    .setFooter({ text: `未完了: ${issues.length}件` })
    .setTimestamp();

  if (issues.length === 0) {
    embed.setDescription("Issueはありません。");
    return embed;
  }

  const lines = issues.map(issue => {
    const createdAt = Math.floor(new Date(issue.created_at).getTime() / 1000);
    return `**#${issue.number}** ${issue.title} — <t:${createdAt}:R>`;
  });

  let description = lines.join("\n");
  if (description.length > DESCRIPTION_LIMIT) {
    // 題が長いと 20 件でも上限を超えるので、「…ほか○件」の分を空けて入りきる行までにする
    const reserved = `\n…ほか${issues.length}件`.length;
    let shown = 0;
    let length = 0;
    while (
      shown < MAX_VISIBLE_ISSUES &&
      length + lines[shown].length + 1 + reserved <= DESCRIPTION_LIMIT
    ) {
      length += lines[shown].length + 1;
      shown++;
    }
    description = `${lines.slice(0, shown).join("\n")}\n…ほか${issues.length - shown}件`;
  }

  embed.setDescription(description);
  return embed;
}

module.exports = { buildIssueListEmbed };
