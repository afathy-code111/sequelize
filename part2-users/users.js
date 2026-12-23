const express = require("express");
const router = express.Router();
const { User } = require("../part1-models");

// signup
router.post("/users/signup", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const found = await User.findOne({ where: { email } });
    if (found) {
      return res.status(409).json({ message: "Email already exists." });
    }

    const newUser = User.build({ name, email, password, role });
    await newUser.save();

    res.status(201).json({ message: "User added successfully." });
  } catch (error) {
    if (
      error.name === "SequelizeValidationError" ||
      error.name === "SequelizeUniqueConstraintError"
    ) {
      const msgs = error.errors.map((e) => e.message).join(", ");
      return res.status(400).json({ message: msgs });
    }
    res.status(500).json({ message: "something went wrong" });
  }
});

// create or update user by id
router.put("/users/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { name, email, password, role } = req.body;

    const user = await User.findByPk(id);
    if (user) {
      await user.update(
        { name, email, password, role },
        { validate: false }
      );
    } else {
      await User.create(
        {
          id,
          name: name || "user",
          email: email || `user${id}@mail.com`,
          password: password || "1234567",
          role: role || "user",
        },
        { validate: false }
      );
    }

    res.json({ message: "User created or updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "something went wrong" });
  }
});

// find by email
router.get("/users/by-email", async (req, res) => {
  try {
    const email = req.query.email;
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: "no user found" });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: "something went wrong" });
  }
});

// get by id without role
router.get("/user/:id", async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["role"] },
    });

    if (!user) {
      return res.status(404).json({ message: "no user found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "something went wrong" });
  }
});

module.exports = router;
