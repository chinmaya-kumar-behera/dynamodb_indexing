// operations/scanTest.js

const { docClient } = require("../db/config");
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");

async function scanTest() {
  const start = Date.now();
  try {
    const result = await docClient.send(
      new ScanCommand({
        TableName: "Users",
        Limit: 1000, // Or remove to test full scan
      })
    );
    const end = Date.now();

    return {
      operation: "Scan",
      timeMs: end - start,
      itemCount: result.Items?.length || 0,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    return {
      operation: "Scan",
      error: err.message,
      timestamp: new Date().toISOString(),
    };
  }
}

module.exports = scanTest;
