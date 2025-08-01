const http = require("http");
const fs = require("fs");
const URL = require("url");

let userData = require("./user.json"); // initial load

const server = http.createServer((req, res) => {
  const parsedUrl = URL.parse(req.url, true);
  const { pathname, query } = parsedUrl;

 
  if (req.method === "GET" && pathname === "/user") {

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(userData));
  }

 
  if (req.method === "GET" && pathname.startsWith("/user/")) {
    const id = pathname.split("/")[2];
    const findUser = userData.find((user) => user.id === id);

    res.writeHead(200, { "Content-Type": "application/json" });
    if (findUser) {
      res.end(JSON.stringify(findUser));
    } else {
      res.end(JSON.stringify({ error: "User not found" }));
    }
  }

 
  if (req.method === "POST" && pathname === "/user") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const newUser = JSON.parse(body);

        userData.push(newUser);

        // Optionally write back to file (for persistence)
        fs.writeFileSync("./user.json", JSON.stringify(userData, null, 2));

        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({ message: "User added successfully", user: newUser })
        );
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid JSON payload" }));
      }
    });
  }
});

server.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000/");
});
