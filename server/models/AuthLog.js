const mongoose = require('mongoose');

const authLogSchema = new mongoose.Schema({
  userEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  action: {
    type: String,
    required: true,
    enum: ['login', 'signup', 'logout', 'password_reset', 'account_activation']
  },
  status: {
    type: String,
    required: true,
    enum: ['success', 'failed', 'pending']
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  failureReason: {
    type: String,
    required: function() {
      return this.status === 'failed';
    }
  },
  sessionId: {
    type: String
  },
  deviceInfo: {
    type: String
  },
  location: {
    country: String,
    city: String,
    region: String
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
authLogSchema.index({ userEmail: 1, timestamp: -1 });
authLogSchema.index({ action: 1, status: 1 });
authLogSchema.index({ timestamp: -1 });
authLogSchema.index({ ipAddress: 1 });

module.exports = mongoose.model('AuthLog', authLogSchema);
