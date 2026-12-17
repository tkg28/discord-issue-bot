//　コマンドの関数を定義をするファイル
const octokit = require("./github");

async function createIssue(title) {
  const { data } = await octokit.issues.create({
    owner: process.env.OWNER,
    repo: process.env.REPO,
    title,
  });

  return data;
}

async function listIssues(state) {
  const { data } = await octokit.issues.listForRepo({
    owner: process.env.OWNER,
    repo: process.env.REPO,
    state,
    per_page: 100,
  });

  // GitHub の API は Pull Request も Issue として返すので、TODO の一覧からは除く
  return data
    .filter(issue => !issue.pull_request)
    .sort((a, b) => a.number - b.number);
}

async function viewIssue() {
  return listIssues("open");
}

async function resolveIssueNumber(idOrTitle, state) {
  if (/^\d+$/.test(idOrTitle)) {
    return Number(idOrTitle);
  }

  const issues = await listIssues(state);
  const issue = issues.find(issueItem => issueItem.title === idOrTitle);
  if (!issue) {
    throw new Error(`Issue not found: ${idOrTitle}`);
  }
  return issue.number;
}

async function completeIssue(idOrTitle) {
  const issueNumber = await resolveIssueNumber(idOrTitle, "open");

  const { data } = await octokit.issues.update({
    owner: process.env.OWNER,
    repo: process.env.REPO,
    issue_number: issueNumber,
    state: "closed",
  });

  return data;
}

async function reopenIssue(idOrTitle) {
  const issueNumber = await resolveIssueNumber(idOrTitle, "closed");

  const { data } = await octokit.issues.update({
    owner: process.env.OWNER,
    repo: process.env.REPO,
    issue_number: issueNumber,
    state: "open",
  });

  return data;
}

module.exports = {
  createIssue,
  completeIssue,
  reopenIssue,
  viewIssue,
  listIssues,
};