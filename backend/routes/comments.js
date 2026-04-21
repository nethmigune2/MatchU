const express = require('express');
const router = express.Router({ mergeParams: true }); // gives access to :id from parent router
const Comment = require('../models/Comment');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

// GET /api/events/:id/comments
router.get('/', protect, async (req, res) => {
  try {
    const comments = await Comment.find({ event: req.params.id })
      .populate('author', 'name profilePhoto')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/events/:id/comments - only participants can comment
router.post('/', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot comment on a cancelled event' });
    }

    const isParticipant = event.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: 'Only participants can comment' });
    }

    const comment = await Comment.create({
      event: req.params.id,
      author: req.user._id,
      text: text.trim(),
    });

    const populated = await comment.populate('author', 'name profilePhoto');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/events/:id/comments/:commentId - author or event creator can delete
router.delete('/:commentId', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    const event = await Event.findById(req.params.id);
    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isEventCreator = event?.createdBy.toString() === req.user._id.toString();

    if (!isAuthor && !isEventCreator) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
