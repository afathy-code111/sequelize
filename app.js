require("dotenv").config();
const express = require("express");
const { sequelize } = require("./part1-models");

const users = require("./part2-users/users");
const posts = require("./part3-posts/posts");
const comments = require("./part4-comments/comments");

const app = express();
app.use(express.json());

app.use(users);
app.use(posts);
app.use(comments);

const PORT = process.env.PORT || 3000;

sequelize
  .authenticate()
  .then(() => sequelize.sync())
  .then(() => {
    app.listen(PORT, () => console.log("server running on port " + PORT));
  })
  .catch((err) => {
    console.log("db error:", err.message);
  });
