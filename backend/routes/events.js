const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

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
      .populate('participants', 'name profilePhoto interests bio faculty year');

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

// POST /api/events/:id/join - join an event
router.post('/:id/join', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      'participants',
      'name profilePhoto'
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Business Rule: Cannot join if already a participant
    const alreadyJoined = event.participants.some(
      (p) => p._id.toString() === req.user._id.toString()
    );
    if (alreadyJoined) {
      return res.status(400).json({ message: 'You have already joined this event' });
    }

    // Business Rule: Cannot join if event is full
    if (event.participants.length >= event.maxParticipants) {
      return res.status(400).json({ message: 'This event is full' });
    }

    // Business Rule: Cannot join past events
    if (new Date(event.date) < new Date()) {
      return res.status(400).json({ message: 'Cannot join a past event' });
    }

    event.participants.push(req.user._id);
    await event.save();

    // Notify existing participants that someone new joined
    const io = req.app.get('io');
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
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Business Rule: Cannot leave if not a participant
    const isParticipant = event.participants.includes(req.user._id);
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
    await event.save();

    res.json({ message: 'Successfully left event' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
