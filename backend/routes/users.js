const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

// GET /api/users/me — get current user profile
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users/me/events — get events current user joined
router.get('/me/events', protect, async (req, res) => {
  try {
    const events = await Event.find({ participants: req.user._id })
      .sort({ date: 1 })
      .populate('createdBy', 'name');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/users/me — update profile (name, bio, interests, faculty, year)
router.patch('/me', protect, async (req, res) => {
  try {
    const { name, bio, interests, faculty, year } = req.body;

    if (name && name.trim().length < 2)
      return res.status(400).json({ message: 'Name must be at least 2 characters' });

    if (bio && bio.length > 200)
      return res.status(400).json({ message: 'Bio must be under 200 characters' });

    if (interests && interests.length === 0)
      return res.status(400).json({ message: 'Please select at least one interest' });

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, interests, faculty, year },
      { new: true, runValidators: true }
    ).select('-password');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/users/me/photo — upload profile photo (base64)
router.patch('/me/photo', protect, async (req, res) => {
  try {
    const { photoBase64 } = req.body;

    if (!photoBase64) {
      return res.status(400).json({ message: 'No photo provided' });
    }

    // Validate it's a valid base64 image
    if (!photoBase64.startsWith('data:image/')) {
      return res.status(400).json({ message: 'Invalid image format' });
    }

    // Check size — base64 of 2MB image is about 2.7MB string
    if (photoBase64.length > 3 * 1024 * 1024) {
      return res.status(400).json({ message: 'Image too large. Please use an image under 2MB.' });
    }

    console.log(`Uploading photo for user ${req.user._id}, size: ${photoBase64.length} bytes`);

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { profilePhoto: photoBase64 },
      { new: true }
    ).select('-password');

    if (!updated) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log(`Photo uploaded successfully for user ${req.user._id}`);
    res.json({ profilePhoto: updated.profilePhoto, message: 'Profile photo updated!' });
  } catch (error) {
    console.error('Photo upload error:', error);
    res.status(500).json({ message: 'Failed to upload photo. Please try again.' });
  }
});

// GET /api/users/:id/events — get public events a user has joined
router.get('/:id/events', protect, async (req, res) => {
  try {
    const events = await Event.find({ participants: req.params.id })
      .sort({ date: 1 })
      .populate('createdBy', 'name');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users/:id — get any user by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -verificationOTP -resetPasswordOTP');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
