const express = require('express');
const router = express.Router();
const BuddyRequest = require('../models/BuddyRequest');
const Event = require('../models/Event');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

// ─── INTEREST-BASED MATCHING ──────────────────────────────────────────────────

// GET /api/buddy/suggestions/:eventId
// Returns participants of an event ranked by shared interests with the current user
router.get('/suggestions/:eventId', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId).populate(
      'participants',
      'name profilePhoto interests bio faculty year'
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Must be a participant to see suggestions
    const isParticipant = event.participants.some(
      (p) => p._id.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: 'Join this event to see buddy suggestions' });
    }

    const currentUserInterests = req.user.interests || [];

    // Score each participant by number of shared interests
    const suggestions = event.participants
      .filter((p) => p._id.toString() !== req.user._id.toString())
      .map((participant) => {
        const sharedInterests = participant.interests.filter((interest) =>
          currentUserInterests.includes(interest)
        );
        return {
          user: participant,
          sharedInterests,
          matchScore: sharedInterests.length,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore); // Highest match first

    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── BUDDY REQUESTS ───────────────────────────────────────────────────────────

// POST /api/buddy/request - send a buddy request
router.post('/request', protect, async (req, res) => {
  try {
    const { receiverId, eventId, message } = req.body;

    // Business Rule: Cannot send request to yourself
    if (receiverId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot send a buddy request to yourself' });
    }

    // Business Rule: Both users must be participants of the event
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const senderJoined = event.participants.includes(req.user._id);
    const receiverJoined = event.participants.includes(receiverId);

    if (!senderJoined || !receiverJoined) {
      return res
        .status(400)
        .json({ message: 'Both users must be participants of this event' });
    }

    // Business Rule: No duplicate requests
    const existingRequest = await BuddyRequest.findOne({
      sender: req.user._id,
      receiver: receiverId,
      event: eventId,
    });
    if (existingRequest) {
      return res.status(400).json({ message: 'You already sent a buddy request to this user for this event' });
    }

    const buddyRequest = await BuddyRequest.create({
      sender: req.user._id,
      receiver: receiverId,
      event: eventId,
      message,
    });

    await buddyRequest.populate([
      { path: 'sender', select: 'name profilePhoto' },
      { path: 'receiver', select: 'name profilePhoto' },
      { path: 'event', select: 'title date' },
    ]);

    // Create notification for receiver
    const notification = await Notification.create({
      recipient: receiverId,
      type: 'buddy_request_received',
      message: `${req.user.name} sent you a buddy request for ${event.title}`,
      relatedBuddyRequest: buddyRequest._id,
      relatedEvent: eventId,
    });

    // Emit real-time notification
    const io = req.app.get('io');
    io.to(receiverId).emit('notification', notification);

    res.status(201).json(buddyRequest);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Buddy request already exists' });
    }
    res.status(500).json({ message: error.message });
  }
});

// GET /api/buddy/requests/received - get all incoming buddy requests
router.get('/requests/received', protect, async (req, res) => {
  try {
    const requests = await BuddyRequest.find({ receiver: req.user._id })
      .populate('sender', 'name profilePhoto interests')
      .populate('event', 'title date location image')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/buddy/requests/sent - get all outgoing buddy requests
router.get('/requests/sent', protect, async (req, res) => {
  try {
    const requests = await BuddyRequest.find({ sender: req.user._id })
      .populate('receiver', 'name profilePhoto interests')
      .populate('event', 'title date location image')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/buddy/request/:id/respond - accept or reject a request
router.patch('/request/:id/respond', protect, async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' or 'rejected'

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or rejected' });
    }

    const buddyRequest = await BuddyRequest.findById(req.params.id).populate(
      'event',
      'title'
    );
    if (!buddyRequest) return res.status(404).json({ message: 'Request not found' });

    // Business Rule: Only the receiver can respond
    if (buddyRequest.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the receiver can respond to this request' });
    }

    // Business Rule: Can only respond to pending requests
    if (buddyRequest.status !== 'pending') {
      return res.status(400).json({ message: 'This request has already been responded to' });
    }

    buddyRequest.status = status;
    await buddyRequest.save();

    // Notify the sender of the response
    const notificationType =
      status === 'accepted' ? 'buddy_request_accepted' : 'buddy_request_rejected';
    const notificationMessage =
      status === 'accepted'
        ? `${req.user.name} accepted your buddy request for ${buddyRequest.event.title}! 🎉`
        : `${req.user.name} declined your buddy request for ${buddyRequest.event.title}`;

    const notification = await Notification.create({
      recipient: buddyRequest.sender,
      type: notificationType,
      message: notificationMessage,
      relatedBuddyRequest: buddyRequest._id,
      relatedEvent: buddyRequest.event._id,
    });

    const io = req.app.get('io');
    io.to(buddyRequest.sender.toString()).emit('notification', notification);

    res.json({ message: `Request ${status}`, buddyRequest });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/buddy/buddies/:eventId - get accepted buddies for a specific event
router.get('/buddies/:eventId', protect, async (req, res) => {
  try {
    const buddies = await BuddyRequest.find({
      event: req.params.eventId,
      status: 'accepted',
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate('sender', 'name profilePhoto interests')
      .populate('receiver', 'name profilePhoto interests');

    // Return the other person in each buddy pair
    const buddyList = buddies.map((req) => {
      const isSender = req.sender._id.toString() === req.user?._id?.toString();
      return isSender ? req.receiver : req.sender;
    });

    res.json(buddyList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
