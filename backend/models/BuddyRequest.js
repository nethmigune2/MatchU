const mongoose = require('mongoose');

const buddyRequestSchema = new mongoose.Schema(
  {
    // Who sent the request
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Who received the request
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Which event this buddy request is for
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    // Optional message with the request
    message: {
      type: String,
      maxlength: 200,
      default: '',
    },
  },
  { timestamps: true }
);

// Prevent duplicate requests: same sender+receiver+event combo
buddyRequestSchema.index({ sender: 1, receiver: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('BuddyRequest', buddyRequestSchema);
