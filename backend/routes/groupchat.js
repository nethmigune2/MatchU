const express = require('express');
const router = express.Router();
const GroupMessage = require('../models/GroupMessage');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

// Verify user is a participant of the event
const verifyParticipant = async (eventId, userId) => {
  const event = await Event.findById(eventId);
  if (!event) return false;
  return event.participants.some(p => p.toString() === userId.toString());
};

// GET /api/groupchat/:eventId/messages
router.get('/:eventId/messages', protect, async (req, res) => {
  try {
    const allowed = await verifyParticipant(req.params.eventId, req.user._id);
    if (!allowed) return res.status(403).json({ message: 'Join this event to access the group chat' });

    const messages = await GroupMessage.find({ eventId: req.params.eventId })
      .populate('sender', 'name profilePhoto')
      .sort({ createdAt: 1 })
      .limit(100);

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
