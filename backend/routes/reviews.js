const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

// GET /api/reviews/:eventId — get all reviews for an event
router.get('/:eventId', async (req, res) => {
  try {
    const reviews = await Review.find({ event: req.params.eventId })
      .populate('author', 'name profilePhoto faculty year')
      .sort({ createdAt: -1 });

    const avg = reviews.length
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    res.json({ reviews, avgRating: parseFloat(avg), totalReviews: reviews.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/reviews/:eventId — submit a review
router.post('/:eventId', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });

    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Only participants can review
    const isParticipant = event.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant)
      return res.status(403).json({ message: 'Only event participants can leave a review' });

    // Event must have passed
    if (new Date(event.date) > new Date())
      return res.status(400).json({ message: 'You can only review past events' });

    const review = await Review.create({
      event: req.params.eventId,
      author: req.user._id,
      rating,
      comment: comment?.trim() || '',
    });

    await review.populate('author', 'name profilePhoto faculty year');
    res.status(201).json(review);
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'You have already reviewed this event' });
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/reviews/:eventId — delete own review
router.delete('/:eventId', protect, async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({
      event: req.params.eventId,
      author: req.user._id,
    });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
