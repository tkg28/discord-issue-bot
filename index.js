require("dotenv").config({ quiet: true });
const { createIssue, completeIssue, reopenIssue, viewIssue, listIssues } = require("./issueService");
const { buildIssueListEmbed } = require("./embeds");
const { scheduleDailyNotification } = require("./notifier");

const {
  Client,
  GatewayIntentBits,
  Events
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once(Events.ClientReady, () => {
  console.log("Bot起動");
  scheduleDailyNotification(client);
});

// 返事の期限切れなどでコマンドの処理が例外を出しても、Bot 全体を止めずにログに出して続ける
client.on(Events.Error, (error) => {
  console.error(error);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (interaction.isAutocomplete()) {
    if (interaction.commandName !== "todo") return;

    const sub = interaction.options.getSubcommand();
    const focused = interaction.options.getFocused().toLowerCase();

    try {
      const state = sub === "reopen" ? "closed" : "open";
      const issues = await listIssues(state);
      const choices = issues
        .filter(issue =>
          issue.title.toLowerCase().includes(focused) ||
          String(issue.number).includes(focused)
        )
        .slice(0, 25)
        .map(issue => ({
          name: `#${issue.number} ${issue.title}`.slice(0, 100),
          value: String(issue.number),
        }));
      await interaction.respond(choices);
    } catch (error) {
      console.error(error);
      await interaction.respond([]);
    }
    return;
  }

  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "todo") {
    const sub = interaction.options.getSubcommand();

    // Discord は3秒以内に最初の返事を求める。GitHub への問い合わせが遅くても間に合うよう、先に「考え中」を返す
    await interaction.deferReply();

    if (sub === "add") {
      const title = interaction.options.getString("title");

      try {
        const issue = await createIssue(title);
        await interaction.editReply(
          await withIssueList(`Issue ${issue.number} を作成しました\n${issue.html_url}`)
        );
      } catch (error) {
        console.error(error);
        await interaction.editReply("Issue作成に失敗しました");
      }
    }

    if (sub === "complete") {
      const target = interaction.options.getString("target");

      try {
        const issue = await completeIssue(target);
        await interaction.editReply(
          await withIssueList(`Issue ${issue.number} を完了しました\n${issue.html_url}`)
        );
      } catch (error) {
        console.error(error);
        await interaction.editReply("Issue完了に失敗しました");
      }
    }

    if (sub === "reopen") {
      const target = interaction.options.getString("target");

      try {
        const issue = await reopenIssue(target);
        await interaction.editReply(
          await withIssueList(`Issue ${issue.number} を再開しました\n${issue.html_url}`)
        );
      } catch (error) {
        console.error(error);
        await interaction.editReply("Issue再開に失敗しました");
      }
    }

    if (sub === "view") {
      try {
        const issues = await viewIssue();
        await interaction.editReply({
          embeds: [buildIssueListEmbed(issues)],
        });
      } catch (error) {
        console.error(error);
        await interaction.editReply("Issue表示に失敗しました");
      }
    }
  }
});

// 操作の結果の文に、未完了の一覧のカードを付けた返事を作る。
// 一覧の取得やカード作りに失敗しても、操作はもう済んでいるので、結果の文だけは返す
async function withIssueList(content) {
  try {
    const issues = await viewIssue();
    return { content, embeds: [buildIssueListEmbed(issues)] };
  } catch (error) {
    console.error(error);
    return `${content}\n（一覧の表示に失敗しました）`;
  }
}

client.login(process.env.DISCORD_TOKEN);