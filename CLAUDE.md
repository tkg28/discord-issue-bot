# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Discord bot that manages a single GitHub repository's issues as a TODO list, via slash commands. It's a thin bridge: Discord slash command → `issueService.js` → Octokit → GitHub Issues API.

## Commands

```
npm install              # install dependencies
node deploy-commands.js  # register/update the /todo slash command with Discord (run once, or after changing command definitions)
node index.js            # start the bot
```

`npm test` runs the tests in `test/` with the built-in `node --test` runner. They cover the functions that don't need Discord or GitHub (`msUntilNext`, `buildIssueListEmbed`, and `issueService.js` with a fake Octokit). There is no lint/build step configured.

## Environment

Configuration is via a `.env` file (gitignored, not present in repo — must be created locally):

- `DISCORD_TOKEN` — bot token, used by both `index.js` (login) and `deploy-commands.js` (command registration)
- `CLIENT_ID` — Discord application ID, used only by `deploy-commands.js`
- `GITHUB_TOKEN` — GitHub personal access token, used by `github.js` (Octokit auth)
- `OWNER` / `REPO` — the single GitHub repo (owner/name) that all issue operations target, used by `issueService.js`
- `NOTIFY_CHANNEL_ID` — (optional) Discord channel ID for the daily TODO list notification; if unset, the scheduler is disabled
- `NOTIFY_TIME` — (optional) `HH:MM` local server time for the daily notification, defaults to `09:00`; used only when `NOTIFY_CHANNEL_ID` is set

## Architecture

- [github.js](github.js) — creates and exports a single authenticated Octokit instance.
- [issueService.js](issueService.js) — all GitHub issue operations (`createIssue`, `completeIssue`, `reopenIssue`, `viewIssue`, `listIssues`). `listIssues(state)` is the shared fetch-and-sort-ascending primitive and drops pull requests (the Issues API returns them too); `viewIssue` is `listIssues("open")`. `completeIssue`/`reopenIssue` share `resolveIssueNumber(idOrTitle, state)`, which accepts either an issue number (digits-only string) or an exact title match against issues in the given state (`open` for complete, `closed` for reopen).
- [embeds.js](embeds.js) — builds the Discord Embed used to render the current open-issue list (`buildIssueListEmbed`), including per-issue relative timestamps (Discord `<t:...:R>` markup) and an open-issue count footer. Truncates the description if it would exceed Discord's 4096-char embed limit.
- [notifier.js](notifier.js) — daily scheduled notification. `scheduleDailyNotification(client)` is called once on `ClientReady`; it computes the delay until the next `NOTIFY_TIME` occurrence with `setTimeout` (no cron dependency), posts the open-issue list embed to `NOTIFY_CHANNEL_ID`, then reschedules itself for the next day. Timer state lives only in the bot process — restarts recompute the next fire time; missed times while the bot was down are not backfilled.
- [deploy-commands.js](deploy-commands.js) — one-time/on-change script that registers the `/todo` slash command (with subcommands `add`, `complete`, `reopen`, `view`) with Discord's REST API. Run this separately from the bot process whenever the command shape changes. The `complete`/`reopen` `target` option has `setAutocomplete(true)`.
- [index.js](index.js) — the running bot process. Logs in, listens for `InteractionCreate`. Handles two interaction kinds: autocomplete (`isAutocomplete()`, for the `complete`/`reopen` `target` option — suggests up to 25 matching issues from the relevant state, filtered by title substring or number) and chat input commands (dispatches on `interaction.options.getSubcommand()` for `add`/`complete`/`reopen`/`view`). Replies are in Japanese. Chat input commands call `deferReply()` first and answer with `editReply()`, so slow GitHub calls don't miss Discord's 3-second limit. `add`, `complete`, and `reopen` also re-fetch and show the current issue list via `withIssueList`, which falls back to the result text alone if the list can't be fetched. An `Events.Error` listener logs errors thrown by handlers instead of letting them stop the process.

Command definitions in `deploy-commands.js` and the dispatch logic in `index.js` must be kept in sync manually — subcommand names/options are duplicated between the two files with nothing enforcing consistency (e.g. the `complete`/`reopen` subcommands' option is named `target` in both).

Since `resolveIssueNumber` falls back to title match only when the input isn't all digits, issue titles used with `/todo complete`/`/todo reopen` must exactly match the title used in `/todo add`, and purely numeric titles cannot be targeted by title (they'll be treated as an issue number). This matters less in practice now that both options have Discord autocomplete, which lets users pick from a live list instead of typing an exact title.

# Language Rules

回答には日本語を使用してください(use japanese)
