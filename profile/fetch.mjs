
import fs from "node:fs";
import path from "node:path";

const config = JSON.parse(
  fs.readFileSync("profile/config.json", "utf8")
);

const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.log("GITHUB_TOKEN not found. Using sample profile data.");
}

const query = `
  query($username: String!) {
    user(login: $username) {
      name
      login
      bio
      repositories(privacy: PUBLIC) {
        totalCount
      }
      followers {
        totalCount
      }
      contributionsCollection {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
      }
    }
  }
`;

let profile;

if (token) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      query,
      variables: { username: config.username }
    })
  });

  const result = await response.json();

  if (!response.ok || result.errors || !result.data?.user) {
    throw new Error(JSON.stringify(result.errors || result));
  }

  const user = result.data.user;

  profile = {
    name: user.name || config.name,
    username: user.login,
    bio: user.bio || config.role,
    repositories: user.repositories.totalCount,
    followers: user.followers.totalCount,
    commits: user.contributionsCollection.totalCommitContributions,
    pullRequests: user.contributionsCollection.totalPullRequestContributions,
    issues: user.contributionsCollection.totalIssueContributions
  };
} else {
  profile = {
    name: config.name,
    username: config.username,
    bio: config.role,
    repositories: 0,
    followers: 0,
    commits: 0,
    pullRequests: 0,
    issues: 0
  };
}

fs.mkdirSync("profile/data", { recursive: true });

fs.writeFileSync(
  "profile/data/stats.json",
  JSON.stringify(profile, null, 2)
);

console.log("Profile data saved successfully!");
console.log(profile);
