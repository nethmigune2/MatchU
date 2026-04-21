const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'buddy_request_received',
        'buddy_request_accepted',
        'buddy_request_rejected',
        'event_joined',       // Someone joined an event you're in
        'event_cancelled',    // An event you joined/waitlisted was cancelled
        'event_reminder',
      ],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    // Reference to the related buddy request or event
    relatedBuddyRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BuddyRequest',
      default: null,
    },
    relatedEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
