const express = require("express");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/completions?since=YYYY-MM-DD  -> { "2026-08-10": [taskId, taskId], ... }
router.get("/", (req, res) => {
  const since = req.query.since;
  let rows;
  if (since && DATE_RE.test(since)) {
    rows = db
      .prepare("SELECT date, task_id FROM completions WHERE user_id = ? AND date >= ?")
      .all(req.userId, since);
  } else {
    rows = db.prepare("SELECT date, task_id FROM completions WHERE user_id = ?").all(req.userId);
  }

  const byDate = {};
  for (const row of rows) {
    if (!byDate[row.date]) byDate[row.date] = [];
    byDate[row.date].push(row.task_id);
  }
  res.json({ completions: byDate });
});

// POST /api/completions/toggle { taskId, date }
router.post("/toggle", (req, res) => {
  const { taskId, date } = req.body || {};
  if (!taskId || !date || !DATE_RE.test(date)) {
    return res.status(400).json({ error: "A valid taskId and date (YYYY-MM-DD) are required." });
  }

  const task = db.prepare("SELECT id FROM tasks WHERE id = ? AND user_id = ?").get(taskId, req.userId);
  if (!task) return res.status(404).json({ error: "Habit not found." });

  const existing = db
    .prepare("SELECT id FROM completions WHERE user_id = ? AND task_id = ? AND date = ?")
    .get(req.userId, taskId, date);

  if (existing) {
    db.prepare("DELETE FROM completions WHERE id = ?").run(existing.id);
    return res.json({ done: false });
  } else {
    db.prepare("INSERT INTO completions (user_id, task_id, date) VALUES (?, ?, ?)").run(
      req.userId,
      taskId,
      date
    );
    return res.json({ done: true });
  }
});

module.exports = router;
