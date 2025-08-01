// const { docClient } = require("./db/config");
// const json = require("./json/user1.json");
// const { BatchWriteCommand } = require("@aws-sdk/lib-dynamodb");

// const items = json.results.map((user) => ({
//   id: user.login.uuid,
//   name: `${user.name.first} ${user.name.last}`,
//   email: user.email,
//   username: user.login.username,
//   dob: user.dob.date,
//   age: user.dob.age,
//   phone: user.phone,
//   city: user.location.city,
//   country: user.location.country,
//   image: user.picture.large,
// }));

// const BATCH_SIZE = 25;

// async function batchWrite(items) {
//   for (let i = 0; i < items.length; i += BATCH_SIZE) {
//     const batch = items.slice(i, i + BATCH_SIZE).map((item) => ({
//       PutRequest: { Item: item },
//     }));

//     const params = {
//       RequestItems: {
//         Users: batch,
//       },
//     };

//     try {
//       await docClient.send(new BatchWriteCommand(params));
//       console.log(`✅ Inserted batch ${i / BATCH_SIZE + 1}`);
//     } catch (err) {
//       console.error("❌ Error inserting batch:", err);
//     }
//   }
// }

// batchWrite(items);



const fs = require("fs");
const path = require("path");
const { docClient } = require("./db/config");
const { BatchWriteCommand } = require("@aws-sdk/lib-dynamodb");

const JSON_DIR = path.join(__dirname, "json");
const BATCH_SIZE = 25;

// Step 1: Read and validate user files
function readAllUsers() {
  const files = fs
    .readdirSync(JSON_DIR)
    .filter((file) => file.endsWith(".json"));
  const allUsers = [];

  for (const file of files) {
    const filePath = path.join(JSON_DIR, file);

    try {
      const content = fs.readFileSync(filePath, "utf-8").trim();

      if (!content) {
        console.warn(`⚠️ Skipping empty file: ${file}`);
        continue;
      }

      const jsonData = JSON.parse(content);

      if (!Array.isArray(jsonData.results)) {
        console.warn(`⚠️ Skipping file without valid "results" array: ${file}`);
        continue;
      }

      allUsers.push(...jsonData.results);
    } catch (err) {
      console.error(`❌ Failed to read or parse ${file}:`, err.message);
    }
  }

  return allUsers;
}

// Step 2: Convert to DynamoDB item format
function transformUsers(users) {
  return users.map((user) => ({
    id: user.login.uuid,
    name: `${user.name.first} ${user.name.last}`,
    email: user.email,
    username: user.login.username,
    dob: user.dob.date,
    age: user.dob.age,
    phone: user.phone,
    city: user.location.city,
    country: user.location.country,
    image: user.picture.large,
  }));
}

// Step 3: Batch insert
async function batchWrite(items) {
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE).map((item) => ({
      PutRequest: { Item: item },
    }));

    const params = {
      RequestItems: {
        Users: batch,
      },
    };

    try {
      await docClient.send(new BatchWriteCommand(params));
      console.log(`✅ Inserted batch ${Math.floor(i / BATCH_SIZE) + 1}`);
    } catch (err) {
      console.error("❌ Error inserting batch:", err);
    }
  }
}

// Run everything
async function main() {
  const rawUsers = readAllUsers();

  if (rawUsers.length === 0) {
    console.warn("⚠️ No valid user records found. Aborting insert.");
    return;
  }

  const items = transformUsers(rawUsers);
  await batchWrite(items);
}

main();
