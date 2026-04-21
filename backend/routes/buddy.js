const express = require('express');
const router = express.Router();
const BuddyRequest = require('../models/BuddyRequest');
const Event = require('../models/Event');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

// GET /api/buddy/suggestions/:eventId
router.get('/suggestions/:eventId', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId).populate(
      'participants', 'name profilePhoto interests bio faculty year'
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const isParticipant = event.participants.some(
      (p) => p._id.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: 'Join this event to see buddy suggestions' });
    }

    const currentUserInterests = req.user.interests || [];

    const suggestions = event.participants
      .filter((p) => p._id.toString() !== req.user._id.toString())
      .map((participant) => {
        const sharedInterests = participant.interests.filter((interest) =>
          currentUserInterests.includes(interest)
        );
        let matchScore = sharedInterests.length * 10;
        if (participant.faculty && participant.faculty === req.user.faculty) matchScore += 5;
        if (participant.year && participant.year === req.user.year) matchScore += 3;

        const maxPossible = Math.max(currentUserInterests.length, participant.interests.length) * 10 + 8;
        const matchPercent = maxPossible > 0 ? Math.min(Math.round((matchScore / maxPossible) * 100), 100) : 0;

        return {
          user: participant,
          sharedInterests,
          matchScore,
          matchPercent,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/buddy/request — send buddy request
router.post('/request', protect, async (req, res) => {
  try {
    const { receiverId, eventId, message } = req.body;

    if (receiverId === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot send a buddy request to yourself' });

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const senderJoined = event.participants.includes(req.user._id);
    const receiverJoined = event.participants.includes(receiverId);

    if (!senderJoined || !receiverJoined)
      return res.status(400).json({ message: 'Both users must be participants of this event' });

    const existingRequest = await BuddyRequest.findOne({
      event: eventId,
      $or: [
        { sender: req.user._id, receiver: receiverId },
        { sender: receiverId, receiver: req.user._id },
      ],
    });

    if (existingRequest) {
      if (existingRequest.status === 'accepted') {
        return res.status(400).json({ message: 'You are already buddies with this user for this event' });
      }
      if (
        existingRequest.status === 'rejected' &&
        existingRequest.sender.toString() === req.user._id.toString()
      ) {
        existingRequest.status = 'pending';
        existingRequest.message = message || '';
        await existingRequest.save();
        await existingRequest.populate([
          { path: 'sender', select: 'name profilePhoto' },
          { path: 'receiver', select: 'name profilePhoto' },
          { path: 'event', select: 'title date' },
        ]);
        const notification = await Notification.create({
          recipient: receiverId,
          type: 'buddy_request_received',
          message: `${req.user.name} sent you a buddy request for ${event.title}`,
          relatedBuddyRequest: existingRequest._id,
          relatedEvent: eventId,
        });
        const io = req.app.get('io');
        io.to(receiverId).emit('notification', notification);
        return res.status(201).json(existingRequest);
      }
      return res.status(400).json({ message: 'A buddy request already exists between you and this user for this event' });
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

    const notification = await Notification.create({
      recipient: receiverId,
      type: 'buddy_request_received',
      message: `${req.user.name} sent you a buddy request for ${event.title}`,
      relatedBuddyRequest: buddyRequest._id,
      relatedEvent: eventId,
    });

    const io = req.app.get('io');
    io.to(receiverId).emit('notification', notification);

    res.status(201).json(buddyRequest);
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'Buddy request already exists' });
    res.status(500).json({ message: error.message });
  }
});

// GET /api/buddy/requests/received
router.get('/requests/received', protect, async (req, res) => {
  try {
    const requests = await BuddyRequest.find({ receiver: req.user._id })
      .populate('sender', 'name profilePhoto interests faculty year')
      .populate('receiver', 'name profilePhoto interests faculty year')
      .populate('event', 'title date location image category')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/buddy/requests/sent
router.get('/requests/sent', protect, async (req, res) => {
  try {
    const requests = await BuddyRequest.find({ sender: req.user._id })
      .populate('sender', 'name profilePhoto interests faculty year')
      .populate('receiver', 'name profilePhoto interests faculty year')
      .populate('event', 'title date location image category')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/buddy/request/:id/respond — accept or reject
router.patch('/request/:id/respond', protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status))
      return res.status(400).json({ message: 'Status must be accepted or rejected' });

    const buddyRequest = await BuddyRequest.findById(req.params.id).populate('event', 'title');
    if (!buddyRequest) return res.status(404).json({ message: 'Request not found' });

    if (buddyRequest.receiver.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only the receiver can respond to this request' });

    if (buddyRequest.status !== 'pending')
      return res.status(400).json({ message: 'This request has already been responded to' });

    buddyRequest.status = status;
    await buddyRequest.save();

    const notificationType = status === 'accepted' ? 'buddy_request_accepted' : 'buddy_request_rejected';
    const notificationMessage = status === 'accepted'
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

// PATCH /api/buddy/request/:id/cancel — cancel a sent request
router.patch('/request/:id/cancel', protect, async (req, res) => {
  try {
    const buddyRequest = await BuddyRequest.findById(req.params.id).populate('event', 'title');
    if (!buddyRequest) return res.status(404).json({ message: 'Request not found' });

    if (buddyRequest.sender.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only the sender can cancel this request' });

    if (buddyRequest.status !== 'pending')
      return res.status(400).json({ message: 'Can only cancel pending requests' });

    await BuddyRequest.findByIdAndDelete(req.params.id);
    res.json({ message: 'Buddy request cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/buddy/buddies — get all accepted buddies across all events
router.get('/buddies', protect, async (req, res) => {
  try {
    const buddies = await BuddyRequest.find({
      status: 'accepted',
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate('sender', 'name profilePhoto interests faculty year bio')
      .populate('receiver', 'name profilePhoto interests faculty year bio')
      .populate('event', 'title date location category')
      .sort({ updatedAt: -1 });

    const currentUserId = req.user._id.toString();
    const seen = new Set();
    const buddyList = [];
    for (const buddyReq of buddies) {
      const isSender = buddyReq.sender._id.toString() === currentUserId;
      const buddy = isSender ? buddyReq.receiver : buddyReq.sender;
      // Guard against orphaned requests where the event was deleted
      const eventId = buddyReq.event ? buddyReq.event._id.toString() : buddyReq._id.toString();
      const key = `${buddy._id}-${eventId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      buddyList.push({
        requestId: buddyReq._id,
        buddy,
        event: buddyReq.event,
        since: buddyReq.updatedAt,
      });
    }

    res.json(buddyList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/buddy/buddies/:requestId — remove (unfriend) a buddy
router.delete('/buddies/:requestId', protect, async (req, res) => {
  try {
    const buddyRequest = await BuddyRequest.findById(req.params.requestId);
    if (!buddyRequest) return res.status(404).json({ message: 'Buddy connection not found' });

    const userId = req.user._id.toString();
    const isSender = buddyRequest.sender.toString() === userId;
    const isReceiver = buddyRequest.receiver.toString() === userId;

    if (!isSender && !isReceiver)
      return res.status(403).json({ message: 'You are not part of this buddy connection' });

    if (buddyRequest.status !== 'accepted')
      return res.status(400).json({ message: 'Can only remove accepted buddies' });

    await BuddyRequest.findByIdAndDelete(req.params.requestId);
    res.json({ message: 'Buddy removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/buddy/buddies/:eventId — get accepted buddies for specific event
router.get('/buddies/:eventId', protect, async (req, res) => {
  try {
    const buddies = await BuddyRequest.find({
      event: req.params.eventId,
      status: 'accepted',
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate('sender', 'name profilePhoto interests')
      .populate('receiver', 'name profilePhoto interests');

    const currentUserId = req.user._id.toString();
    const buddyList = buddies.map((buddyReq) => {
      const isSender = buddyReq.sender._id.toString() === currentUserId;
      return {
        requestId: buddyReq._id,
        buddy: isSender ? buddyReq.receiver : buddyReq.sender,
      };
    });

    res.json(buddyList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
