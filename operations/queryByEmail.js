// operations/queryByEmail.js

const { docClient } = require("../db/config");
const { QueryCommand } = require("@aws-sdk/lib-dynamodb");

async function queryByEmail(email) {
  const start = Date.now();
  try {
    const result = await docClient.send(
      new QueryCommand({
        TableName: "Users",
        IndexName: "email-index", // Ensure GSI exists
        KeyConditionExpression: "#em = :email",
        ExpressionAttributeNames: {
          "#em": "email",
        },
        ExpressionAttributeValues: {
          ":email": email,
        },
      })
    );
    const end = Date.now();

    return {
      operation: "QueryByEmail",
      email,
      timeMs: end - start,
      itemCount: result.Items?.length || 0,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    return {
      operation: "QueryByEmail",
      email,
      error: err.message,
      timestamp: new Date().toISOString(),
    };
  }
}

module.exports = queryByEmail;
