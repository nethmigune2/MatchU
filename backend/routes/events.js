const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const commentsRouter = require('./comments');

// GET /api/events - get all events
router.get('/', protect, async (req, res) => {
  try {
    const events = await Event.find()
      .populate('createdBy', 'name profilePhoto')
      .populate('participants', 'name profilePhoto interests')
      .sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/events/:id - get single event
router.get('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name profilePhoto')
      .populate('participants', 'name profilePhoto interests bio faculty year')
      .populate('waitlist', 'name profilePhoto');

    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/events - create event (any logged-in user)
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, category, date, location, image, maxParticipants } = req.body;

    const event = await Event.create({
      title,
      description,
      category,
      date,
      location,
      image,
      maxParticipants,
      createdBy: req.user._id,
      participants: [req.user._id], // Creator auto-joins
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/events/:id/join - join an event (or waitlist if full)
router.post('/:id/join', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      'participants',
      'name profilePhoto'
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.status === 'cancelled') {
      return res.status(400).json({ message: 'This event has been cancelled' });
    }

    // Business Rule: Cannot join if already a participant
    const alreadyJoined = event.participants.some(
      (p) => p._id.toString() === req.user._id.toString()
    );
    if (alreadyJoined) {
      return res.status(400).json({ message: 'You have already joined this event' });
    }

    // Business Rule: Cannot join if already on waitlist
    const onWaitlist = event.waitlist.some(
      (w) => w.toString() === req.user._id.toString()
    );
    if (onWaitlist) {
      return res.status(400).json({ message: 'You are already on the waitlist' });
    }

    // Business Rule: Cannot join past events
    if (new Date(event.date) < new Date()) {
      return res.status(400).json({ message: 'Cannot join a past event' });
    }

    const io = req.app.get('io');

    // If full, add to waitlist
    if (event.participants.length >= event.maxParticipants) {
      event.waitlist.push(req.user._id);
      await event.save();
      return res.json({
        message: `Event is full. You've been added to the waitlist (position ${event.waitlist.length})`,
        waitlistPosition: event.waitlist.length,
        event,
      });
    }

    event.participants.push(req.user._id);
    await event.save();

    // Notify existing participants that someone new joined
    for (const participant of event.participants) {
      if (participant._id.toString() !== req.user._id.toString()) {
        const notification = await Notification.create({
          recipient: participant._id,
          type: 'event_joined',
          message: `${req.user.name} joined ${event.title}`,
          relatedEvent: event._id,
        });
        io.to(participant._id.toString()).emit('notification', notification);
      }
    }

    res.json({ message: 'Successfully joined event', event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/events/:id/leave - leave an event
router.post('/:id/leave', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('waitlist', 'name');
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Business Rule: Cannot leave if not a participant
    const isParticipant = event.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(400).json({ message: 'You are not a participant of this event' });
    }

    // Business Rule: Creator cannot leave their own event
    if (event.createdBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Event creator cannot leave their own event' });
    }

    event.participants = event.participants.filter(
      (p) => p.toString() !== req.user._id.toString()
    );

    // Promote first person on waitlist
    if (event.waitlist.length > 0) {
      const promoted = event.waitlist.shift();
      event.participants.push(promoted._id || promoted);

      const io = req.app.get('io');
      const notification = await Notification.create({
        recipient: promoted._id || promoted,
        type: 'event_joined',
        message: `A spot opened up — you've been moved from the waitlist to ${event.title}!`,
        relatedEvent: event._id,
      });
      io.to((promoted._id || promoted).toString()).emit('notification', notification);
    }

    await event.save();
    res.json({ message: 'Successfully left event' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/events/:id/leave-waitlist - leave the waitlist
router.post('/:id/leave-waitlist', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const onWaitlist = event.waitlist.some(
      (w) => w.toString() === req.user._id.toString()
    );
    if (!onWaitlist) {
      return res.status(400).json({ message: 'You are not on the waitlist' });
    }

    event.waitlist = event.waitlist.filter(
      (w) => w.toString() !== req.user._id.toString()
    );
    await event.save();

    res.json({ message: 'Removed from waitlist' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/events/:id/cancel - cancel an event (creator only)
router.post('/:id/cancel', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      'participants',
      'name'
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the event creator can cancel this event' });
    }

    if (event.status === 'cancelled') {
      return res.status(400).json({ message: 'Event is already cancelled' });
    }

    event.status = 'cancelled';
    await event.save();

    // Notify all participants (except creator)
    const io = req.app.get('io');
    for (const participant of event.participants) {
      if (participant._id.toString() !== req.user._id.toString()) {
        const notification = await Notification.create({
          recipient: participant._id,
          type: 'event_cancelled',
          message: `${event.title} has been cancelled by the organizer`,
          relatedEvent: event._id,
        });
        io.to(participant._id.toString()).emit('notification', notification);
      }
    }

    // Also notify waitlisted users
    for (const userId of event.waitlist) {
      const notification = await Notification.create({
        recipient: userId,
        type: 'event_cancelled',
        message: `${event.title} has been cancelled by the organizer`,
        relatedEvent: event._id,
      });
      io.to(userId.toString()).emit('notification', notification);
    }

    res.json({ message: 'Event cancelled successfully', event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.use('/:id/comments', commentsRouter);

module.exports = router;
