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

// GET /api/events/recommended — events based on user interests & past joins
router.get('/recommended', protect, async (req, res) => {
  try {
    const userInterests = req.user.interests || [];
    const joinedEventIds = (await Event.find({ participants: req.user._id }).select('_id')).map(e => e._id);

    // Upcoming events not already joined, matching user's interests
    const recommended = await Event.find({
      _id: { $nin: joinedEventIds },
      date: { $gte: new Date() },
      category: userInterests.length > 0 ? { $in: userInterests } : { $exists: true },
    })
      .populate('createdBy', 'name profilePhoto')
      .populate('participants', 'name profilePhoto')
      .sort({ date: 1 })
      .limit(6);

    // Score by interest match + participant count popularity
    const scored = recommended.map(event => ({
      event,
      score: (userInterests.includes(event.category) ? 10 : 0) + (event.participants?.length || 0),
    })).sort((a, b) => b.score - a.score);

    res.json(scored.map(s => s.event));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/events/my-events - get events created by logged-in user
router.get('/my-events', protect, async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user._id })
      .populate('participants', 'name profilePhoto')
      .sort({ date: -1 });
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

// POST /api/events - create event
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, category, date, location, maxParticipants } = req.body;

    // Validations
    if (!title || !title.trim()) return res.status(400).json({ message: 'Event title is required' });
    if (title.trim().length < 3) return res.status(400).json({ message: 'Title must be at least 3 characters' });
    if (!description || !description.trim()) return res.status(400).json({ message: 'Description is required' });
    if (!category) return res.status(400).json({ message: 'Category is required' });
    if (!location || !location.trim()) return res.status(400).json({ message: 'Location is required' });
    if (new Date(date) < new Date()) return res.status(400).json({ message: 'Event date must be in the future' });
    if (maxParticipants < 2 || maxParticipants > 20) return res.status(400).json({ message: 'Maximum participants must be between 2 and 20' });

    const event = await Event.create({
      title, description, category, date, location, maxParticipants,
      createdBy: req.user._id,
      participants: [req.user._id],
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/events/:id - edit event
router.put('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Business Rule: Only creator can edit
    if (event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the event creator can edit this event' });
    }

    const { title, description, category, date, location, maxParticipants } = req.body;

    // Validations
    if (!title || !title.trim()) return res.status(400).json({ message: 'Event title is required' });
    if (title.trim().length < 3) return res.status(400).json({ message: 'Title must be at least 3 characters' });
    if (!description || !description.trim()) return res.status(400).json({ message: 'Description is required' });
    if (!category) return res.status(400).json({ message: 'Category is required' });
    if (!location || !location.trim()) return res.status(400).json({ message: 'Location is required' });
    if (new Date(date) < new Date()) return res.status(400).json({ message: 'Event date must be in the future' });
    if (maxParticipants < 2 || maxParticipants > 20) return res.status(400).json({ message: 'Max participants must be between 2 and 20' });
    if (maxParticipants < event.participants.length) {
      return res.status(400).json({ message: `Cannot set max below current participant count (${event.participants.length})` });
    }

    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      { title, description, category, date, location, maxParticipants },
      { new: true, runValidators: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/events/:id - delete event
router.delete('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Business Rule: Only creator can delete
    if (event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the event creator can delete this event' });
    }

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/events/:id/join - join an event
router.post('/:id/join', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('participants', 'name profilePhoto');
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const alreadyJoined = event.participants.some((p) => p._id.toString() === req.user._id.toString());
    if (alreadyJoined) return res.status(400).json({ message: 'You have already joined this event' });
    if (event.participants.length >= event.maxParticipants) return res.status(400).json({ message: 'This event is full' });
    if (new Date(event.date) < new Date()) return res.status(400).json({ message: 'Cannot join a past event' });

    // Snapshot populated participants before push so the notification loop only
    // sees fully-populated documents (which have ._id). The pushed raw ObjectId
    // would cause participant._id to be undefined and crash the loop.
    const existingParticipants = [...event.participants];
    event.participants.push(req.user._id);
    await event.save();

    const io = req.app.get('io');
    for (const participant of existingParticipants) {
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

    const isParticipant = event.participants.includes(req.user._id);
    if (!isParticipant) return res.status(400).json({ message: 'You are not a participant of this event' });
    if (event.createdBy.toString() === req.user._id.toString()) return res.status(400).json({ message: 'Event creator cannot leave their own event' });

    event.participants = event.participants.filter((p) => p.toString() !== req.user._id.toString());
    await event.save();

    res.json({ message: 'Successfully left event' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

