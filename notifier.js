// 定期通知（毎日決まった時刻にTodoリストを投稿）を管理するファイル
const { viewIssue } = require("./issueService");
const { buildIssueListEmbed } = require("./embeds");

// 次に hour:minute になるまでのミリ秒を計算する（すでに過ぎていれば翌日）
function msUntilNext(hour, minute, now = new Date()) {
  const next = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hour,
    minute,
    0,
    0
  );
  if (next <= now) {
    next.setDate(next.getDate() + 1);
  }
  return next.getTime() - now.getTime();
}

async function postTodoList(client, channelId) {
  try {
    const channel = await client.channels.fetch(channelId);
    const issues = await viewIssue();
    await channel.send({
      content: "🔔 定期通知: 現在のTodoリストです",
      embeds: [buildIssueListEmbed(issues)],
    });
  } catch (error) {
    console.error("定期通知の送信に失敗しました", error);
  }
}

// ClientReady 後に呼ぶ。NOTIFY_CHANNEL_ID が未設定なら何もしない。
function scheduleDailyNotification(client) {
  const channelId = process.env.NOTIFY_CHANNEL_ID;
  if (!channelId) {
    console.log("NOTIFY_CHANNEL_ID が未設定のため、定期通知は無効です");
    return;
  }

  const time = process.env.NOTIFY_TIME || "09:00";
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) {
    console.error(`NOTIFY_TIME の形式が不正です: ${time}（例: 09:00）`);
    return;
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);

  const scheduleNext = () => {
    const delay = msUntilNext(hour, minute);
    console.log(
      `次回の定期通知: ${new Date(Date.now() + delay).toLocaleString()}`
    );
    setTimeout(async () => {
      await postTodoList(client, channelId);
      scheduleNext(); // 送信後に翌日分を再スケジュール
    }, delay);
  };

  scheduleNext();
}

module.exports = { scheduleDailyNotification, msUntilNext };
