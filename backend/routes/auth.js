const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { readTable, writeTable, nextId } = require("../db");
const { requireAuth, JWT_SECRET } = require("../middleware/auth");

const router = express.Router();

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

router.post("/register", (req, res) => {
  const { name, email, password, phone, address } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }

  const users = readTable("users");
  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const user = {
    id: nextId(users),
    name,
    email,
    passwordHash,
    phone: phone || "",
    address: address || "",
    role: "customer",
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  writeTable("users", users);

  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, {
    expiresIn: "7d",
  });
  res.status(201).json({ token, user: publicUser(user) });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const users = readTable("users");
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, {
    expiresIn: "7d",
  });
  res.json({ token, user: publicUser(user) });
});

router.get("/me", requireAuth, (req, res) => {
  const users = readTable("users");
  const user = users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json({ user: publicUser(user) });
});

// Update own profile (name, phone, address)
router.put("/me", requireAuth, (req, res) => {
  const { name, phone, address } = req.body;
  const users = readTable("users");
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: "User not found." });

  if (name) users[idx].name = name;
  if (phone !== undefined) users[idx].phone = phone;
  if (address !== undefined) users[idx].address = address;
  writeTable("users", users);
  res.json({ user: publicUser(users[idx]) });
});

// Change password (requires current password)
router.put("/change-password", requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "Current and new password are required." });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: "New password must be at least 6 characters." });
  }

  const users = readTable("users");
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: "User not found." });

  if (!bcrypt.compareSync(currentPassword, users[idx].passwordHash)) {
    return res.status(401).json({ error: "Current password is incorrect." });
  }

  users[idx].passwordHash = bcrypt.hashSync(newPassword, 10);
  writeTable("users", users);
  res.json({ success: true });
});

module.exports = router;
