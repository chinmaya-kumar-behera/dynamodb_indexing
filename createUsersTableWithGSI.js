// operations/createUsersTableWithGSI.js

const {
  DynamoDBClient,
  CreateTableCommand,
  DeleteTableCommand,
} = require("@aws-sdk/client-dynamodb");
const client = new DynamoDBClient({ region: "local" });

async function recreateUsersTable() {
  try {
    await client.send(new DeleteTableCommand({ TableName: "Users" }));
    console.log("🗑️ Deleted old Users table");
  } catch (err) {
    console.log("ℹ️ No existing table to delete:", err.message);
  }

  const command = new CreateTableCommand({
    TableName: "Users",
    KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
    AttributeDefinitions: [
      { AttributeName: "id", AttributeType: "S" },
      { AttributeName: "name", AttributeType: "S" }, // for GSI
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: "NameIndex",
        KeySchema: [{ AttributeName: "name", KeyType: "HASH" }],
        Projection: { ProjectionType: "ALL" },
        ProvisionedThroughput: {
          ReadCapacityUnits: 5,
          WriteCapacityUnits: 5,
        },
      },
    ],
    ProvisionedThroughput: {
      ReadCapacityUnits: 5,
      WriteCapacityUnits: 5,
    },
  });

  try {
    await client.send(command);
    console.log("✅ Created Users table with GSI on 'name'");
  } catch (err) {
    console.error("❌ Failed to create table:", err.message);
  }
}

recreateUsersTable();
