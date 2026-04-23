const express = require('express');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/comments?postRef=&postModel=
router.get('/', async (req, res) => {
  try {
    const { postRef, postModel } = req.query;
    if (!postRef || !postModel)
      return res.status(400).json({ message: 'postRef and postModel required' });

    const comments = await Comment.find({ postRef, postModel })
      .populate('author', 'name avatar')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/comments — protected
router.post('/', auth, async (req, res) => {
  try {
    const { body, postRef, postModel } = req.body;
    if (!body || !postRef || !postModel)
      return res.status(400).json({ message: 'body, postRef, and postModel are required' });

    const comment = await Comment.create({
      author: req.user._id, body, postRef, postModel,
    });
    await comment.populate('author', 'name avatar');
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/comments/:id — protected (author only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
