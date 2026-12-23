const express = require("express");
const router = express.Router();
const { Op } = require("sequelize");
const { Comment, User, Post } = require("../part1-models");

// bulk create comments
router.post("/comments", async (req, res) => {
  try {
    const list = Array.isArray(req.body) ? req.body : req.body.comments;
    await Comment.bulkCreate(list);
    res.status(201).json({ message: "comments created." });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// update comment content (owner only)
router.patch("/comments/:commentId", async (req, res) => {
  try {
    const { userId, content } = req.body;
    const comment = await Comment.findByPk(req.params.commentId);

    if (!comment) {
      return res.status(404).json({ message: "comment not found." });
    }

    if (comment.userId != userId) {
      return res
        .status(403)
        .json({ message: "You are not authorized to update this comment." });
    }

    comment.content = content;
    await comment.save();

    res.json({ message: "Comment updated." });
  } catch (error) {
    res.status(500).json({ message: "something went wrong" });
  }
});

// find or create comment
router.post("/comments/find-or-create", async (req, res) => {
  try {
    const { postId, userId, content } = req.body;

    const [comment, created] = await Comment.findOrCreate({
      where: { postId, userId, content },
      defaults: { postId, userId, content },
    });

    res.json({ comment, created });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// search comments by word
router.get("/comments/search", async (req, res) => {
  try {
    const word = req.query.word || "";
    const result = await Comment.findAndCountAll({
      where: {
        content: { [Op.like]: `%${word}%` },
      },
    });

    if (result.count === 0) {
      return res.status(404).json({ message: "no comments found." });
    }

    res.json({ count: result.count, comments: result.rows });
  } catch (error) {
    res.status(500).json({ message: "something went wrong" });
  }
});

// newest 3 comments for a post
router.get("/comments/newest/:postId", async (req, res) => {
  try {
    const comments = await Comment.findAll({
      where: { postId: req.params.postId },
      attributes: ["id", "content", "createdAt"],
      order: [["createdAt", "DESC"]],
      limit: 3,
    });

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: "something went wrong" });
  }
});

// comment details with user and post
router.get("/comments/details/:id", async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id, {
      attributes: ["id", "content"],
      include: [
        { model: User, as: "user", attributes: ["id", "name", "email"] },
        { model: Post, as: "post", attributes: ["id", "title", "content"] },
      ],
    });

    if (!comment) {
      return res.status(404).json({ message: "no comment found" });
    }

    res.json(comment);
  } catch (error) {
    res.status(500).json({ message: "something went wrong" });
  }
});

module.exports = router;
