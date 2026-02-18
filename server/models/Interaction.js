const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  note: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Note',
    required: true
  },
  actionType: {
    type: String,
    enum: ['upvote', 'downvote', 'download', 'view', 'comment'],
    required: true
  },
  comment: {
    type: String,
    maxlength: 500
  },
  metadata: {
    ipAddress: String,
    userAgent: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }
}, {
  timestamps: true
});

// Index for efficient querying
interactionSchema.index({ user: 1, note: 1, actionType: 1 });
interactionSchema.index({ note: 1, actionType: 1 });
interactionSchema.index({ user: 1, actionType: 1 });

// Prevent duplicate upvotes from same user
interactionSchema.index({ user: 1, note: 1, actionType: 1 }, { unique: true, partialFilterExpression: { actionType: { $in: ['upvote', 'downvote'] } } });

module.exports = mongoose.model('Interaction', interactionSchema);
