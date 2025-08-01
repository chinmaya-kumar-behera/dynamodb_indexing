// operations/findByNameOrPhone.js

const { docClient } = require("../db/config");
const { ScanCommand } = require("@aws-sdk/lib-dynamodb");
const fs = require("fs");
const path = require("path");

async function findByField(field, value) {
  const start = Date.now();
  try {
    const result = await docClient.send(
      new ScanCommand({
        TableName: "Users",
        FilterExpression: `#f = :val`,
        ExpressionAttributeNames: {
          "#f": field,
        },
        ExpressionAttributeValues: {
          ":val": value,
        },
      })
    );

    const end = Date.now();
    const output = {
      operation: `ScanBy${field}`,
      field,
      value,
      timeMs: end - start,
      itemCount: result.Items?.length || 0,
      timestamp: new Date().toISOString(),
    };

    // Ensure output directory exists
    const outputDir = path.join(__dirname, "../output");
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

    const outputPath = path.join(outputDir, "outputs.json");
    let existing = [];

    if (fs.existsSync(outputPath)) {
      const raw = fs.readFileSync(outputPath);
      existing = JSON.parse(raw);
    }

    existing.push(output);
    fs.writeFileSync(outputPath, JSON.stringify(existing, null, 2));

    console.log(
      `✅ ${field} lookup done in ${output.timeMs}ms, found ${output.itemCount} item(s).`
    );
  } catch (err) {
    console.error(`❌ Error during ${field} scan:`, err.message);
  }
}

// Example usage
// You can replace with your own name/phone values
findByField("name", "Marilene Pereira");
findByField("phone", "9822637387");
