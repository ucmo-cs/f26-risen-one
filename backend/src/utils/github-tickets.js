const GITHUB_API = "https://api.github.com/graphql";

const PROJECT_ID = "PVT_kwHODmpth84Bp8lO";
const REPOSITORY_OWNER = "ameyPending08";
const REPOSITORY_NAME = "Backend-Update-1.1";

async function githubRequest(query, variables, token) {
  const response = await fetch(GITHUB_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "senior-project-ticket-tracker"
    },
    body: JSON.stringify({ query, variables })
  });

  const result = await response.json();

  if (!response.ok || result.errors) {
    console.error("GitHub API error:", {
      status: response.status,
      message: result.message,
      errors: result.errors
    });

    throw new Error("GitHub API request failed");
  }

  return result.data;
}

async function createGitHubTicket(title, description, token) {
    const repoQuery = `
      query ($owner: String!, $name: String!) {
        repository(owner: $owner, name: $name) {
          id
        }
      }
    `;

    const repoData = await githubRequest(
      repoQuery,
      {
        owner: REPOSITORY_OWNER,
        name: REPOSITORY_NAME
      },
      token
    );

    const repositoryId = repoData.repository?.id;

    if (!repositoryId) {
      throw new Error("GitHub repository not found");
    }

    const createIssueMutation = `
      mutation ($repositoryId: ID!, $title: String!, $body: String!) {
        createIssue(input: {
          repositoryId: $repositoryId,
          title: $title,
          body: $body
        }) {
          issue {
            id
            number
            title
            url
          }
        }
      }
    `;

    const issueData = await githubRequest(
      createIssueMutation,
      {
        repositoryId,
        title,
        body: description
      },
      token
    );

    const issue = issueData.createIssue.issue;

    const addToProjectMutation = `
      mutation ($projectId: ID!, $contentId: ID!) {
        addProjectV2ItemById(input: {
          projectId: $projectId,
          contentId: $contentId
        }) {
          item {
            id
          }
        }
      }
    `;

    const projectData = await githubRequest(
      addToProjectMutation,
      {
        projectId: PROJECT_ID,
        contentId: issue.id
      },
      token
    );

    return {
        issue: {
            number: issue.number,
            title: issue.title,
            url: issue.url
        },
        projectItemId: projectData.addProjectV2ItemById.item.id
        };
}

module.exports = { createGitHubTicket };
