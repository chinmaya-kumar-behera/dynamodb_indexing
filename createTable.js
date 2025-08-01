const { client } = require("./db/config");
const schema = require("./db/userSchema");
const { CreateTableCommand } = require("@aws-sdk/client-dynamodb");

async function createTable() {
  try {
    const command = new CreateTableCommand(schema);
    const result = await client.send(command);
    console.log("✅ Table created:", result.TableDescription.TableName);
  } catch (err) {
    if (err.name === "ResourceInUseException") {
      console.log("⚠️ Table already exists.");
    } else {
      console.error("❌ Failed to create table:", err);
    }
  }
}

createTable();
