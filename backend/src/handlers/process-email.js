'use strict';

const AWS = require('aws-sdk');
const { simpleParser } = require('mailparser');
const { createGitHubTicket } = require('../utils/github-tickets');

const s3 = new AWS.S3();

const dynamodb = new AWS.DynamoDB.DocumentClient();
const tableName = process.env.PROCESSED_EMAILS_TABLE;

module.exports.handler = async (event) => {

    try {

        const token = process.env.GITHUB_TOKEN;

        if (!token) {
            throw new Error("GitHub token not configured");
        }

        for (const record of event.Records) {

            const bucket = record.s3.bucket.name;

            const key = decodeURIComponent(
                record.s3.object.key.replace(/\+/g, ' ')
            );

            const emailId = `${bucket}/${key}/${record.s3.object.sequencer}`;

            try {
                await dynamodb.put({
                    TableName: tableName,
                    Item: {
                        emailId: emailId,
                        status: 'PROCESSING',
                        createdAt: new Date().toISOString()
                    },
                    ConditionExpression: 'attribute_not_exists(emailId)'
                }).promise();

            } catch (error) {
                if (error.code === 'ConditionalCheckFailedException') {
                    console.log('Email already registered:', emailId);
                    continue;
                }

                throw error;
            }

            try {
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

                await dynamodb.update({
                    TableName: tableName,
                    Key: {
                        emailId: emailId
                    },
                    UpdateExpression: 'SET #status = :status, issueNumber = :issueNumber, completedAt = :completedAt',
                    ExpressionAttributeNames: {
                        '#status': 'status'
                    },
                    ExpressionAttributeValues: {
                        ':status': 'COMPLETED',
                        ':issueNumber': ticket.issue.number,
                        ':completedAt': new Date().toISOString()
                    }
                }).promise();

            } catch (error) {
                await dynamodb.update({
                    TableName: tableName,
                    Key: {
                        emailId: emailId
                    },
                    UpdateExpression: 'SET #status = :status, failedAt = :failedAt',
                    ExpressionAttributeNames: {
                        '#status': 'status'
                    },
                    ExpressionAttributeValues: {
                        ':status': 'FAILED',
                        ':failedAt': new Date().toISOString()
                    }
                }).promise();
                throw error;
            }
        }

    } catch (error) {
        console.error('Error processing email:', error);
        throw error;
    }
};