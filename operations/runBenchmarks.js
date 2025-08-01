// operations/runBenchmarks.js

const fs = require("fs");
const path = require("path");
const scanTest = require("./scanTest");
const queryByEmail = require("./queryByEmail");

const mode = process.argv[2] || "before"; // 'before' or 'after'
const outputFile = path.join(__dirname, `../output/${mode}-index.json`);

async function runBenchmarks() {
  const results = [];

  console.log(`🚀 Running ${mode.toUpperCase()}-INDEX benchmarks...`);

  const scanResult = await scanTest();
  results.push(scanResult);

  if (mode === "after") {
    const queryResult = await queryByEmail("marilene.pereira@example.com");
    results.push(queryResult);
  }

  fs.writeFileSync(outputFile, JSON.stringify(results, null, 2));
  console.log(`✅ Results written to: output/${mode}-index.json`);
}

runBenchmarks();
