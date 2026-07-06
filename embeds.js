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
    description = `${lines.slice(0, MAX_VISIBLE_ISSUES).join("\n")}\n…ほか${issues.length - MAX_VISIBLE_ISSUES}件`;
  }

  embed.setDescription(description);
  return embed;
}

module.exports = { buildIssueListEmbed };
