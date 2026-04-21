const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Event = require('../models/Event');
const BuddyRequest = require('../models/BuddyRequest');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

router.use(protect, adminOnly);

router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalEvents, totalBuddies, pendingRequests] = await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      BuddyRequest.countDocuments({ status: 'accepted' }),
      BuddyRequest.countDocuments({ status: 'pending' }),
    ]);
    res.json({ totalUsers, totalEvents, totalBuddies, pendingRequests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await User.find()
      .select('-password -verificationOTP -resetPasswordOTP')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot delete your own account' });
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await Event.deleteMany({ createdBy: req.params.id });
    await BuddyRequest.deleteMany({ $or: [{ sender: req.params.id }, { receiver: req.params.id }] });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/buddies', async (req, res) => {
  try {
    const [pending, accepted] = await Promise.all([
      BuddyRequest.find({ status: 'pending' })
        .populate('sender', 'name profilePhoto')
        .populate('receiver', 'name profilePhoto')
        .populate('event', 'title category')
        .sort({ createdAt: -1 }),
      BuddyRequest.find({ status: 'accepted' })
        .populate('sender', 'name profilePhoto')
        .populate('receiver', 'name profilePhoto')
        .populate('event', 'title category')
        .sort({ updatedAt: -1 }),
    ]);
    res.json({ pending, accepted });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/events', async (req, res) => {
  try {
    const events = await Event.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/events/:id', async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    await BuddyRequest.deleteMany({ event: req.params.id });
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
