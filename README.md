# discord-issue-bot

Discord のスラッシュコマンドで、GitHub の1つのリポジトリの Issue を TODO リストとして操作する Bot です。open の Issue を「まだの TODO」、closed の Issue を「済んだ TODO」として扱います。

## できること

| コマンド | 動き |
|---|---|
| `/todo add title:<題>` | Issue を作る |
| `/todo complete target:<番号か題>` | Issue を閉じる（消さずに closed にする） |
| `/todo reopen target:<番号か題>` | 閉じた Issue を開き直す |
| `/todo view` | 未完了の Issue の一覧を出す |

- `complete` と `reopen` は、打っている途中に候補が出ます。候補から選ぶと番号で送られます
- `add`、`complete`、`reopen` の返事には、今の未完了の一覧が付きます
- `.env` に `NOTIFY_CHANNEL_ID` を書くと、毎日決まった時刻に未完了の一覧をそのチャンネルに投稿します

## 必要なもの

- Node.js 20 以上
- Discord のアプリケーションと Bot（[Developer Portal](https://discord.com/developers/applications) で作る）。サーバーに招待するときは、scope に `bot` と `applications.commands` を選ぶ。定期通知を使うなら、そのチャンネルを見る権限とメッセージを送る権限が要る
- GitHub のトークン。fine-grained token で、操作するリポジトリだけを選び、Issues の Read and write を付ければ足りる

## 動かし方

1. 依存のライブラリを入れる

   ```bash
   npm install
   ```

2. `.env.example` を `.env` にコピーして、値を書く

3. `/todo` コマンドの形を Discord に登録する。最初の1回と、コマンドの形（サブコマンドやオプション）を変えたときに実行する

   ```bash
   node deploy-commands.js
   ```

4. Bot を起動する。動かしている間だけコマンドに返事をする

   ```bash
   node index.js
   ```

## テスト

```bash
npm test
```

Discord と GitHub につながずに試せる所（次の通知までの時間の計算、一覧のカード、Issue の番号と題の見分け方）を、Node.js の `node --test` で確かめます。GitHub は `test/issueService.test.js` の中の模擬の Octokit に置き換えています。

## ファイル

| ファイル | 役割 |
|---|---|
| `deploy-commands.js` | `/todo` コマンドの形を Discord に登録する |
| `index.js` | Bot の本体。届いたコマンドを振り分けて返事をする |
| `issueService.js` | GitHub の Issue を作る・一覧を取る・閉じる・開き直す |
| `github.js` | GitHub のトークンを持たせた Octokit を作る |
| `embeds.js` | 未完了の一覧のカード（Embed）を作る |
| `notifier.js` | 毎日の定期通知 |
| `test/` | 外につながずに試せる関数のテスト |

## 知っておくこと

- 操作できるリポジトリは、`.env` の `OWNER` と `REPO` で決めた1つだけです
- 一覧は、GitHub から1回で取れる 100 件までを使います
- 定期通知の時刻は、Bot を動かしている PC の時刻で決まります。Bot が止まっていた間の通知は送りません
- サーバーにいる人なら、だれでもコマンドを使えます

## 作り方について

2026 年 6 月に、`add`、`complete`、`view` と GitHub との連携を作りました。2026 年 7 月の機能の追加（番号での完了、入力の候補、`reopen`、一覧のカード、定期通知）は Claude Code を使って実装しました（PR #1〜#3）。
