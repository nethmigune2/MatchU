const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

// GET /api/users/me - get current user profile
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/users/me - update profile
router.patch('/me', protect, async (req, res) => {
  try {
    const { name, bio, interests, faculty, year, profilePhoto } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, interests, faculty, year, profilePhoto },
      { new: true, runValidators: true }
    );
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users/me/events - get events the current user has joined
router.get('/me/events', protect, async (req, res) => {
  try {
    const events = await Event.find({ participants: req.user._id })
      .populate('createdBy', 'name profilePhoto')
      .sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
