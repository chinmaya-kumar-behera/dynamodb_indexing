const { docClient } = require("../db/config");
const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const fs = require("fs");
const path = require("path");

async function findByNameGSI(name) {
  const start = Date.now();
  try {
    const result = await docClient.send(
      new QueryCommand({
        TableName: "Users",
        IndexName: "NameIndex",
        KeyConditionExpression: "#name = :val",
        ExpressionAttributeNames: {
          "#name": "name",
        },
        ExpressionAttributeValues: {
          ":val": name,
        },
      })
    );

    const end = Date.now();
    const output = {
      operation: "QueryByName-GSI",
      name,
      timeMs: end - start,
      itemCount: result.Items.length,
      timestamp: new Date().toISOString(),
    };

    const outDir = path.join(__dirname, "../output");
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);
    const outPath = path.join(outDir, "after-index.json");

    let logs = [];
    if (fs.existsSync(outPath)) {
      logs = JSON.parse(fs.readFileSync(outPath));
    }

    logs.push(output);
    fs.writeFileSync(outPath, JSON.stringify(logs, null, 2));
    console.log(
      `✅ GSI Query completed in ${output.timeMs}ms with ${output.itemCount} result(s)`
    );
  } catch (err) {
    console.error("❌ Error querying GSI:", err.message);
  }
}

findByNameGSI("Marilene Pereira");  


// Hyniva@udemy6
