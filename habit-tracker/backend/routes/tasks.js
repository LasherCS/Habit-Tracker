const express = require("express");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", (req, res) => {
  const tasks = db
    .prepare("SELECT id, name, icon, sort_order FROM tasks WHERE user_id = ? ORDER BY sort_order, id")
    .all(req.userId);
  res.json({ tasks });
});

router.post("/", (req, res) => {
  const { name, icon } = req.body || {};
  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Habit name is required." });
  }
  const maxOrder = db
    .prepare("SELECT COALESCE(MAX(sort_order), -1) AS m FROM tasks WHERE user_id = ?")
    .get(req.userId).m;

  const info = db
    .prepare("INSERT INTO tasks (user_id, name, icon, sort_order) VALUES (?, ?, ?, ?)")
    .run(req.userId, name.trim(), icon || "Leaf", maxOrder + 1);

  res.status(201).json({ id: info.lastInsertRowid, name: name.trim(), icon: icon || "Leaf" });
});

router.put("/:id", (req, res) => {
  const { name, icon } = req.body || {};
  const task = db
    .prepare("SELECT * FROM tasks WHERE id = ? AND user_id = ?")
    .get(req.params.id, req.userId);
  if (!task) return res.status(404).json({ error: "Habit not found." });

  db.prepare("UPDATE tasks SET name = ?, icon = ? WHERE id = ?").run(
    name?.trim() || task.name,
    icon || task.icon,
    task.id
  );
  res.json({ id: task.id, name: name?.trim() || task.name, icon: icon || task.icon });
});

router.delete("/:id", (req, res) => {
  const result = db
    .prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?")
    .run(req.params.id, req.userId);
  if (result.changes === 0) return res.status(404).json({ error: "Habit not found." });
  res.status(204).end();
});

module.exports = router;
