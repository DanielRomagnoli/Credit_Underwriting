const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const multer = require("multer");
const csv = require("csv-parser");
const { exec } = require("child_process");

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

// -----------------------------
// FILE PATHS
// -----------------------------
const USERS_FILE = path.join(__dirname, "frontend", "data", "users.json");
const TRANSACTIONS_FILE = path.join(__dirname, "frontend", "data", "transactions.json");
const ASSETS_FILE = path.join(__dirname, "frontend", "data", "assets.json");
const APPLICATIONS_FILE = path.join(__dirname, "frontend", "data", "applications.json");
const CREDIT_FILE = path.join(__dirname, "frontend", "data", "credit.json");
const ANALYTICS_FILE = path.join(__dirname, "frontend", "data", "analytics.json");
const SHARED_FILE = path.join(__dirname, "frontend", "data", "shared.json");

// -----------------------------
// HELPERS
// -----------------------------
function readFile(file) {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, "utf-8") || "[]");
}

function writeFile(file, data) {
  try {
    // ensure directory exists
    const dir = path.dirname(file);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Failed to write file ${file}:`, err);
    throw err;
  }
}

function ensureFile(file) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "[]");
  }
}
// -----------------------------
// STATIC FILES
// -----------------------------
app.use(express.static(path.join(__dirname)));

// -----------------------------
// ROOT
// -----------------------------
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "auth", "auth.html"));
});

// -----------------------------
// AUTH
// -----------------------------
app.post("/signup", (req, res) => {
  const { name, email, password, role } = req.body;

  const users = readFile(USERS_FILE);

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: "User already exists" });
  }

  const newUser = {
    name,
    email,
    password,
    role,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  writeFile(USERS_FILE, users);

  res.json({ success: true, user: newUser });
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const users = readFile(USERS_FILE);

  const user = users.find(
    u => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(400).json({ error: "Invalid credentials" });
  }

  res.json({ success: true, user });
});

// Share User

app.post("/share-user", (req, res) => {
  const { lender_id, user_id } = req.body;

  const shared = readFile(SHARED_FILE);

  // remove old selection for this lender
  const filtered = shared.filter(s => s.lender_id !== lender_id);

  filtered.push({
    lender_id,
    user_id,
    createdAt: new Date().toISOString()
  });

  writeFile(SHARED_FILE, filtered);

  res.json({ success: true });
});

// Get shared user

app.get("/shared-user/:lender_id", (req, res) => {
  const lender_id = req.params.lender_id;

  const shared = readFile(SHARED_FILE);

  const record = shared.find(s => s.lender_id === lender_id);

  if (!record) return res.json({ user_id: null });

  res.json({ user_id: record.user_id });
});

app.post("/upload", upload.single("file"), (req, res) => {
  try {
    const filePath = req.file.path;

    // 🔥 NORMALIZE USER ID
    const userEmail = String(req.body.user_id).trim().toLowerCase();

    console.log("UPLOAD for user:", userEmail);

    const transactions = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {

        transactions.push({
          id: Date.now() + Math.random(),
          user_id: userEmail, // 🔥 normalized
          date: row.date || row.Date,
          amount: parseFloat(row.amount || row.Amount || 0),
          description: row.description || row.Description,
          createdAt: new Date().toISOString()
        });

      })
      .on("end", () => {

        console.log("Parsed transactions:", transactions.length);

        let existing = readFile(TRANSACTIONS_FILE);

        console.log("Before filter:", existing.length);

        // 🔥 NORMALIZE EXISTING DATA TOO
        existing = existing.map(t => ({
          ...t,
          user_id: String(t.user_id).trim().toLowerCase()
        }));

        // 🔥 REMOVE OLD USER DATA
        const filtered = existing.filter(t => t.user_id !== userEmail);

        console.log("After filter:", filtered.length);

        // 🔥 COMBINE CLEAN DATA
        const updated = [...filtered, ...transactions];

        writeFile(TRANSACTIONS_FILE, updated);

        console.log("Final count:", updated.length);

        // -----------------------------
// RUN PYTHON PIPELINE 🔥
// -----------------------------
const command = `python3 backend/main.py ${TRANSACTIONS_FILE} ${userEmail}`;

exec(command, (error, stdout, stderr) => {

  console.log("PYTHON STDOUT:", stdout);
  console.log("PYTHON STDERR:", stderr);

  if (error) {
    console.error("Python error:", error);
    return res.json({
      success: true,
      warning: "Transactions saved but Python failed"
    });
  }

  try {
    // 🔥 CRITICAL FIX (your earlier error)
    const jsonStart = stdout.indexOf("{");
    const jsonString = stdout.slice(jsonStart);
    const result = JSON.parse(jsonString);

    let analytics = readFile(ANALYTICS_FILE);

    // 🔥 REMOVE OLD ANALYTICS FOR USER
    analytics = analytics.filter(a => a.user_id !== userEmail);

    analytics.push({
      user_id: userEmail,
      ...result,
      createdAt: new Date().toISOString()
    });

    writeFile(ANALYTICS_FILE, analytics);

    res.json({
      success: true,
      removed: existing.length - filtered.length,
      added: transactions.length,
      analytics: result
    });

  } catch (err) {
    console.error("JSON parse failed:", err);

    res.json({
      success: true,
      warning: "Python ran but output invalid"
    });
  }

});
      });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
});

// -----------------------------
// ADD ASSET
// -----------------------------
app.post("/add-asset", (req, res) => {
  const { user_id, type, value, description } = req.body;

  const assets = readFile(ASSETS_FILE);

  const newAsset = {
    id: Date.now(),
    user_id,
    type,
    value,
    description,
    createdAt: new Date().toISOString()
  };

  assets.push(newAsset);
  writeFile(ASSETS_FILE, assets);

  // Re-run analytics pipeline so GSS reflects the new asset
  const command = `python3 backend/main.py ${TRANSACTIONS_FILE} ${user_id}`;
  exec(command, (error, stdout, stderr) => {
    console.log("PYTHON STDOUT:", stdout);
    console.log("PYTHON STDERR:", stderr);

    if (error) {
      console.error("Python error:", error);
      return res.json({ success: true, asset: newAsset, warning: "Python failed" });
    }

    try {
      const result = JSON.parse(stdout);

      const analytics = readFile(ANALYTICS_FILE);

      analytics.push({
        user_id: user_id,
        ...result,
        createdAt: new Date().toISOString()
      });

      writeFile(ANALYTICS_FILE, analytics);

      res.json({ success: true, asset: newAsset, analytics: result });

    } catch (err) {
      console.error("JSON parse failed:", err);
      res.json({ success: true, asset: newAsset, warning: "Python ran but output invalid" });
    }
  });
});

// -----------------------------
// ADD APPLICATION
// -----------------------------
app.post("/add-application", (req, res) => {
  const { user_id, lender_name, status, amount } = req.body;

  const applications = readFile(APPLICATIONS_FILE);

  const newApp = {
    id: Date.now(),
    user_id,
    lender_name,
    amount,
    status,
    createdAt: new Date().toISOString()
  };

  applications.push(newApp);
  writeFile(APPLICATIONS_FILE, applications);

  // Re-run analytics pipeline so GSS reflects the new application
  const command = `python3 backend/main.py ${TRANSACTIONS_FILE} ${user_id}`;
  exec(command, (error, stdout, stderr) => {
    console.log("PYTHON STDOUT:", stdout);
    console.log("PYTHON STDERR:", stderr);

    if (error) {
      console.error("Python error:", error);
      return res.json({ success: true, application: newApp, warning: "Python failed" });
    }

    try {
      const result = JSON.parse(stdout);

      const analytics = readFile(ANALYTICS_FILE);

      analytics.push({
        user_id: user_id,
        ...result,
        createdAt: new Date().toISOString()
      });

      writeFile(ANALYTICS_FILE, analytics);

      res.json({ success: true, application: newApp, analytics: result });

    } catch (err) {
      console.error("JSON parse failed:", err);
      res.json({ success: true, application: newApp, warning: "Python ran but output invalid" });
    }
  });
});

// -----------------------------
// ADD CREDIT (FIXED 🔥)
// -----------------------------
app.post("/add-credit", (req, res) => {
  const { user_id, amount, type } = req.body;

  const credit = readFile(CREDIT_FILE);

  const newEntry = {
    id: Date.now(),
    user_id,
    amount, // 🔥 FIXED (was score before)
    type,
    createdAt: new Date().toISOString()
  };

  credit.push(newEntry);
  writeFile(CREDIT_FILE, credit);

  // Re-run analytics pipeline so GSS reflects the new credit entry
  const command = `python3 backend/main.py ${TRANSACTIONS_FILE} ${user_id}`;
  exec(command, (error, stdout, stderr) => {
    console.log("PYTHON STDOUT:", stdout);
    console.log("PYTHON STDERR:", stderr);

    if (error) {
      console.error("Python error:", error);
      return res.json({ success: true, credit: newEntry, warning: "Python failed" });
    }

    try {
      const result = JSON.parse(stdout);

      const analytics = readFile(ANALYTICS_FILE);

      analytics.push({
        user_id: user_id,
        ...result,
        createdAt: new Date().toISOString()
      });

      writeFile(ANALYTICS_FILE, analytics);

      res.json({ success: true, credit: newEntry, analytics: result });

    } catch (err) {
      console.error("JSON parse failed:", err);
      res.json({ success: true, credit: newEntry, warning: "Python ran but output invalid" });
    }
  });
});

// -----------------------------
// GET USER DATA (USE PYTHON OUTPUT)
// -----------------------------
app.get("/user-data/:user_id", (req, res) => {
  const user_id = req.params.user_id;

  const transactions = readFile(TRANSACTIONS_FILE).filter(t => t.user_id === user_id);
  const assets = readFile(ASSETS_FILE).filter(a => a.user_id === user_id);
  const applications = readFile(APPLICATIONS_FILE).filter(a => a.user_id === user_id);
  const credit = readFile(CREDIT_FILE).filter(c => c.user_id === user_id);

  const analytics = readFile(ANALYTICS_FILE)
    .filter(a => a.user_id === user_id)
    .slice(-1)[0];

  res.json({
    transactions,
    assets,
    applications,
    credit,
    analytics
  });
});

// -----------------------------
// LENDER EXPORT (FULL PROFILE)
// -----------------------------
app.get("/lender/export/:user_id", (req, res) => {
  const user_id = req.params.user_id;

  const transactions = readFile(TRANSACTIONS_FILE).filter(t => t.user_id === user_id);
  const assets = readFile(ASSETS_FILE).filter(a => a.user_id === user_id);
  const applications = readFile(APPLICATIONS_FILE).filter(a => a.user_id === user_id);
  const credit = readFile(CREDIT_FILE).filter(c => c.user_id === user_id);

  const analytics = readFile(ANALYTICS_FILE)
    .filter(a => a.user_id === user_id)
    .slice(-1)[0];

  const exportData = {
    user_id,
    analytics,
    transactions,
    assets,
    applications,
    credit,
    exportedAt: new Date().toISOString()
  };

  res.setHeader("Content-Disposition", `attachment; filename=${user_id}_report.json`);
  res.setHeader("Content-Type", "application/json");

  res.send(JSON.stringify(exportData, null, 2));
});

// -----------------------------
// GET ALL USERS
// -----------------------------
app.get("/users", (_req, res) => {
  const users = readFile(USERS_FILE);
  res.json(users);
});

// -----------------------------
app.listen(3001, () => {
  console.log("🚀 Server running on http://localhost:3001");
});