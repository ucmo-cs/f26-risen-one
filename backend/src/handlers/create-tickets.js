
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

exports.handler = async (event) => {
  const origin = event.headers?.origin || event.headers?.Origin;

  const allowedOrigins = [
    'http://localhost:4200',
    'http://senior-project-ticket-frontend.s3-website-us-east-1.amazonaws.com'
  ];

  const allowedOrigin = allowedOrigins.includes(origin) ? origin : '';
  
  const responseHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": allowedOrigin,
  "Vary": "Origin"
  };

  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    return {
      headers: responseHeaders,
      statusCode: 500,
      body: JSON.stringify({ error: "GitHub token not configured" })
    };
  }

  let requestBody;

  try {
    try {
      requestBody = typeof event.body === "string"
        ? JSON.parse(event.body)
        : event.body ?? event;
    } catch (error) {
      return {
        statusCode: 400,
        headers: responseHeaders,
        body: JSON.stringify({
          error: "Invalid JSON in request body"
        })
      };
    }

  const title = typeof requestBody?.title === "string"
      ? requestBody.title.trim()
      : "";

  const description = typeof requestBody?.description === "string"
      ? requestBody.description.trim()
      : "";

    if (!title || !description) {
      return {
        headers: responseHeaders,
        statusCode: 400,
        body: JSON.stringify({
          error: "Title and description are required"
        })
      };
    }

    //Restricts number of characters (title: mx 200, desc: mx 5000)
    if (title.length > 200 || description.length > 5000) {
      return {
        statusCode: 400,
        headers: responseHeaders,
        body: JSON.stringify({
          error: "Title or description exceeds the character limit"
        })
      };
    }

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
      statusCode: 201,
      headers: responseHeaders,
      body: JSON.stringify({
        message: "Ticket created successfully",
        issue: {
          number: issue.number,
          title: issue.title,
          url: issue.url
        },
        projectItemId: projectData.addProjectV2ItemById.item.id
      })
    };

  } catch (error) {
    console.error("Create ticket failed:", error);

    return {
      headers: responseHeaders,
      statusCode: 500,
      body: JSON.stringify({
        error: "Failed to create ticket"
      })
    };
  }
};
