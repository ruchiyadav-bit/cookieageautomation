const router = require("express").Router();
const { authenticate } = require("../middleware/auth.middleware");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// GET /api/users/me
router.get("/me", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("name email role features_enabled created_at");
    if (!user) return res.status(404).json({ message: "Not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/users/me — update name, email (login) and/or password.
router.put("/me", authenticate, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const update = {};

    if (name !== undefined) update.name = name;

    if (email) {
      const cleanEmail = email.toLowerCase().trim();
      // Reject if the new email belongs to a different account.
      const taken = await User.findOne({ email: cleanEmail, _id: { $ne: req.user.id } });
      if (taken) return res.status(409).json({ message: "Email already in use" });
      update.email = cleanEmail;
    }

    if (password) {
      if (password.length < 8) return res.status(400).json({ message: "Password must be 8+ characters" });
      update.password = await bcrypt.hash(password, 12);
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true })
      .select("name email role features_enabled created_at");
    if (!user) return res.status(404).json({ message: "Not found" });

    res.json({ message: "Profile updated", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/users/me
router.delete("/me", authenticate, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.id);
    res.json({ message: "Account deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
