const express = require("express");
const router = express.Router();
const { fn, col } = require("sequelize");
const { Post, User, Comment } = require("../part1-models");

// create post
router.post("/posts", async (req, res) => {
  try {
    const { title, content, userId } = req.body;
    const post = new Post({ title, content, userId });
    await post.save();

    res.status(201).json({ message: "Post created successfully." });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// delete post (owner only)
router.delete("/posts/:postId", async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    if (post.userId != req.body.userId) {
      return res
        .status(403)
        .json({ message: "You are not authorized to delete this post." });
    }

    await post.destroy();
    res.json({ message: "Post deleted." });
  } catch (error) {
    res.status(500).json({ message: "something went wrong" });
  }
});

// all posts with user and comments
router.get("/posts/details", async (req, res) => {
  try {
    const posts = await Post.findAll({
      attributes: ["id", "title"],
      include: [
        { model: User, as: "user", attributes: ["id", "name"] },
        { model: Comment, as: "comments", attributes: ["id", "content"] },
      ],
    });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "something went wrong" });
  }
});

// count comments for each post
router.get("/posts/comment-count", async (req, res) => {
  try {
    const data = await Post.findAll({
      attributes: [
        "id",
        "title",
        [fn("COUNT", col("comments.id")), "commentCount"],
      ],
      include: [{ model: Comment, as: "comments", attributes: [] }],
      group: ["Post.id"],
    });

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "something went wrong" });
  }
});

module.exports = router;
