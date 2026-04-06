const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const BuddyRequest = require('../models/BuddyRequest');
const { protect } = require('../middleware/auth');

// Helper — verify two users are accepted buddies for this room
const verifyBuddyAccess = async (roomId, userId) => {
  const request = await BuddyRequest.findById(roomId);
  if (!request || request.status !== 'accepted') return false;
  return (
    request.sender.toString() === userId.toString() ||
    request.receiver.toString() === userId.toString()
  );
};

// GET /api/chat/:roomId/messages — load chat history
router.get('/:roomId/messages', protect, async (req, res) => {
  try {
    const hasAccess = await verifyBuddyAccess(req.params.roomId, req.user._id);
    if (!hasAccess) return res.status(403).json({ message: 'Access denied. You are not buddies.' });

    const messages = await Message.find({ roomId: req.params.roomId })
      .populate('sender', 'name profilePhoto')
      .sort({ createdAt: 1 })
      .limit(100);

    // Mark messages as read
    await Message.updateMany(
      { roomId: req.params.roomId, receiver: req.user._id, isRead: false },
      { isRead: true }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/chat/:roomId/messages — send a message (fallback for non-socket)
router.post('/:roomId/messages', protect, async (req, res) => {
  try {
    const { content, receiverId } = req.body;
    if (!content?.trim()) return res.status(400).json({ message: 'Message cannot be empty' });
    if (content.trim().length > 1000) return res.status(400).json({ message: 'Message too long (max 1000 characters)' });

    const hasAccess = await verifyBuddyAccess(req.params.roomId, req.user._id);
    if (!hasAccess) return res.status(403).json({ message: 'Access denied. You are not buddies.' });

    const message = await Message.create({
      roomId: req.params.roomId,
      sender: req.user._id,
      receiver: receiverId,
      content: content.trim(),
    });

    await message.populate('sender', 'name profilePhoto');
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/chat/unread-count — get total unread messages count
router.get('/unread/count', protect, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user._id,
      isRead: false,
    });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
