// benchmarkQuery.js

const { docClient } = require("./db/config");
const { ScanCommand, QueryCommand } = require("@aws-sdk/lib-dynamodb");

async function scanTest() {
  const start = Date.now();
  try {
    const result = await docClient.send(
      new ScanCommand({
        TableName: "Users",
        Limit: 1000, // Adjust to avoid full scan
      })
    );
    const end = Date.now();
    console.log(
      `🕒 Scan took: ${end - start}ms, Items: ${result.Items?.length || 0}`
    );
  } catch (err) {
    console.error("❌ Scan error:", err);
  }
}

async function queryTestByEmail(email) {
  const start = Date.now();
  try {
    const result = await docClient.send(
      new QueryCommand({
        TableName: "Users",
        IndexName: "email-index", // Make sure this GSI exists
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
    console.log(
      `🕒 Query by email took: ${end - start}ms, Items: ${
        result.Items?.length || 0
      }`
    );
  } catch (err) {
    console.error("❌ Query error:", err);
  }
}

(async () => {
  console.log("🚀 Running DynamoDB benchmarks...\n");

  // 1. Full Scan
  await scanTest();

  // 2. Query by Email using GSI
  await queryTestByEmail("marilene.pereira@example.com");

  console.log("\n✅ Benchmarks complete.");
})();
