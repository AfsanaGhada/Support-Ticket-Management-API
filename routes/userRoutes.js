const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Role = require('../models/Role');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { authorize } = require('../middleware/roleMiddleware');
const {authenticate} = require('../middleware/authmiddleware');

router.post("/", authenticate, authorize("MANAGER"), async (req, res) => {
  try {
    const { name, email, password, role: userRole } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const roleDoc = await Role.findOne({ name: userRole || "USER" });

    if (!roleDoc) {
      return res.status(400).json({ message: "Role not found" });
    }

    const user = await User.create({
      name,
      email,
      password: hashed,
      role: roleDoc._id,
    });

    res.status(201).json(user);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/", authenticate,authorize("MANAGER"), async (req, res) => {
  const users = await User.find().select("name email role");
  res.json(users);
});

module.exports = router;
 