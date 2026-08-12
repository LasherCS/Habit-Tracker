const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_TASKS = [
  { name: "Drink 8 glasses of water", icon: "Droplet" },
  { name: "Move your body for 20 min", icon: "Dumbbell" },
  { name: "Keep screen time under limit", icon: "Smartphone" },
  { name: "Get 7+ hours of sleep", icon: "Moon" },
];

function makeToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "30d" });
}

router.post("/register", (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (!password || password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: "An account with that email already exists." });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)")
    .run(email.toLowerCase(), passwordHash);

  const userId = info.lastInsertRowid;

  const insertTask = db.prepare(
    "INSERT INTO tasks (user_id, name, icon, sort_order) VALUES (?, ?, ?, ?)"
  );
  DEFAULT_TASKS.forEach((t, i) => insertTask.run(userId, t.name, t.icon, i));

  const token = makeToken(userId);
  res.status(201).json({ token, user: { id: userId, email: email.toLowerCase() } });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }

  const token = makeToken(user.id);
  res.json({ token, user: { id: user.id, email: user.email } });
});

module.exports = router;
