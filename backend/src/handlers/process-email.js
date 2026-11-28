'use strict';

const AWS = require('aws-sdk');
const { simpleParser } = require('mailparser');
const { createGitHubTicket } = require('../utils/github-tickets');

const s3 = new AWS.S3();

module.exports.handler = async (event) => {

    
  try {

    const token = process.env.GITHUB_TOKEN;

    if (!token) {
    throw new Error("GitHub token not configured");
    }

    const record = event.Records[0];

    const bucket = record.s3.bucket.name;

    const key = decodeURIComponent(
      record.s3.object.key.replace(/\+/g, ' ')
    );

    const params = {
        Bucket: bucket,
        Key: key,
    };

    const emailObject = await s3.getObject(params).promise();

    const parsedEmail = await simpleParser(emailObject.Body);

    const subject = parsedEmail.subject?.trim() || 'No subject';
    const sender = parsedEmail.from?.text || 'Unknown sender';
    const description = parsedEmail.text?.trim() || 'No message provided';

    const ticketDescription = `Source: Email
        Submitted by: ${sender}

        ${description}`;

    console.log('Email parsed successfully');

    const ticket = await createGitHubTicket(
        subject.slice(0, 200), 
        ticketDescription.slice(0, 5000), 
        token
    );

    console.log('Email ticket created:', ticket.issue.number);

  } catch (error) {
    console.error('Error processing email:', error);
    throw error;
  }
};