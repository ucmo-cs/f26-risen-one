const {createGitHubTicket} = require('../utils/github-tickets');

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

    const ticket = await createGitHubTicket(title, description, token);

    return {
      statusCode: 201,
      headers: responseHeaders,
      body: JSON.stringify({
        message: "Ticket created successfully",
        issue: ticket.issue,
        projectItemId: ticket.projectItemId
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
