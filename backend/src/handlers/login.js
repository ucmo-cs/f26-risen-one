'use strict';

const AWS = require('aws-sdk');
const bcrypt = require('bcryptjs');
const dynamoDb = new AWS.DynamoDB.DocumentClient();

module.exports.handler = async (event) => {
  const allowedOrigins = [
    'http://localhost:4200'
  ];

  const origin = event.headers?.origin || event.headers?.Origin;

  const responseHeaders = {
    'Content-Type': 'application/json',
    'Vary': 'Origin'
  };

  if (allowedOrigins.includes(origin)) {
    responseHeaders['Access-Control-Allow-Origin'] = origin;
  }

  let requestBody;

  try {
    requestBody = JSON.parse(event.body);
  } catch (error) {
    return {
      statusCode: 400,
      headers: responseHeaders,
      body: JSON.stringify({ 
        message: 'Invalid JSON' })
    };
  }

  if (
  !requestBody ||
  typeof requestBody.email !== 'string' ||
  typeof requestBody.password !== 'string' ||
  !requestBody.email.trim() ||
  !requestBody.password.trim()
  ) {
    return {
      statusCode: 400,
      headers: responseHeaders,
      body: JSON.stringify({
        message: 'Email and password are required'
      })
    };
  }

const email = requestBody.email.trim().toLowerCase();
const password = requestBody.password;

  const params = {
    TableName: process.env.USERS_TABLE,
    FilterExpression: '#email = :email',
    ExpressionAttributeNames: {
      '#email': 'email'
    },
    ExpressionAttributeValues: {
      ':email': email
    }
  };

  try {
    const data = await dynamoDb.scan(params).promise();
    const user = data.Items[0];

    if (!user || !user.passwordHash) {
      return {
        statusCode: 401,
        headers: responseHeaders,
        body: JSON.stringify({ message: 'Invalid username or password' })
      };
    }

    const passwordMatches = await bcrypt.compare(
      password, 
      user.passwordHash);

      if (!passwordMatches){
        return{
          statusCode: 401, 
          headers: responseHeaders,
          body: JSON.stringify({
            message: 'Invalid email or password'
          })
        };
      }

    return {
      statusCode: 200,
      headers: responseHeaders,
      body: JSON.stringify({ message: 'Login successful' })
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: responseHeaders,
      body: JSON.stringify({ message: 'Internal server error' })
    };
  }
};