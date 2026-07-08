require("dotenv").config();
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

    if (sub === "add") {
      const title =
        interaction.options.getString("title");

     try {
        const issue = await createIssue(title);
        const issues = await viewIssue();
        await interaction.reply({
          content: `Issue ${issue.number} を作成しました\n${issue.html_url}`,
          embeds: [buildIssueListEmbed(issues)],
        });
} catch (error) {
  console.error(error);

  await interaction.reply(
    "Issue作成に失敗しました"
  );
}
    }

    if (sub === "complete") {
          const target =
            interaction.options.getString("target");
      try {
            const issue = await completeIssue(target);
            const issues = await viewIssue();
            await interaction.reply({
              content: `Issue ${issue.number} を完了しました\n${issue.html_url}`,
              embeds: [buildIssueListEmbed(issues)],
            });
    } catch (error) {
      console.error(error);

      await interaction.reply(
        "Issue完了に失敗しました"
      );
    }

    }

    if (sub === "reopen") {
      const target =
        interaction.options.getString("target");
      try {
        const issue = await reopenIssue(target);
        const issues = await viewIssue();
        await interaction.reply({
          content: `Issue ${issue.number} を再開しました\n${issue.html_url}`,
          embeds: [buildIssueListEmbed(issues)],
        });
      } catch (error) {
        console.error(error);

        await interaction.reply(
          "Issue再開に失敗しました"
        );
      }
    }
        if (sub === "view") {

     try {
        const issues = await viewIssue();
        await interaction.reply({
          embeds: [buildIssueListEmbed(issues)],
        });
  } catch (error) {
    console.error(error);

  await interaction.reply(
    "Issue表示に失敗しました"
  );
}
    }

  }
});

client.login(process.env.DISCORD_TOKEN);