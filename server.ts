import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("ads_analyzer.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    data TEXT NOT NULL,
    analysis TEXT,
    file_type TEXT
  )
`);

// Migration: Add is_comparative and report_ids if they don't exist
const tableInfo = db.prepare("PRAGMA table_info(reports)").all() as any[];
const columnNames = tableInfo.map(col => col.name);

if (!columnNames.includes("is_comparative")) {
  db.exec("ALTER TABLE reports ADD COLUMN is_comparative INTEGER DEFAULT 0");
}
if (!columnNames.includes("report_ids")) {
  db.exec("ALTER TABLE reports ADD COLUMN report_ids TEXT");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));

  // API Routes
  app.get("/api/history", (req, res) => {
    try {
      const reports = db.prepare("SELECT id, filename, upload_date, file_type, is_comparative FROM reports ORDER BY upload_date DESC").all();
      res.json(reports);
    } catch (error) {
      console.error("Error fetching history:", error);
      res.status(500).json({ error: "Failed to fetch history" });
    }
  });

  app.get("/api/report/:id", (req, res) => {
    try {
      const report = db.prepare("SELECT * FROM reports WHERE id = ?").get(req.params.id);
      if (report) {
        res.json(report);
      } else {
        res.status(404).json({ error: "Report not found" });
      }
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ error: "Failed to fetch report" });
    }
  });

  app.post("/api/upload", (req, res) => {
    try {
      const { filename, data, analysis, file_type, is_comparative, report_ids } = req.body;
      const stmt = db.prepare("INSERT INTO reports (filename, data, analysis, file_type, is_comparative, report_ids) VALUES (?, ?, ?, ?, ?, ?)");
      const info = stmt.run(filename, JSON.stringify(data), analysis, file_type, is_comparative ? 1 : 0, report_ids ? JSON.stringify(report_ids) : null);
      res.json({ id: info.lastInsertRowid });
    } catch (error) {
      console.error("Error uploading report:", error);
      res.status(500).json({ error: "Failed to upload report" });
    }
  });

  app.delete("/api/report/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM reports WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting report:", error);
      res.status(500).json({ error: "Failed to delete report" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
