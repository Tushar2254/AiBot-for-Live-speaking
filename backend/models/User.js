const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:              { type: String, required: true, trim: true },
  email:             { type: String, required: true, unique: true, lowercase: true },
  password:          { type: String, required: true },
  streak:            { type: Number, default: 0 },
  level:             { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  totalSpeakingTime: { type: Number, default: 0 },   // in seconds
  lastActiveDate:    { type: Date,   default: Date.now },
  subscription:      {
    plan:      { type: String, enum: ['free', 'pro', 'premium'], default: 'free' },
    expiresAt: { type: Date, default: null },
    active:    { type: Boolean, default: true },
  },
  xp:                { type: Number, default: 0 },
  badges:            [{ type: String }],
  createdAt:         { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
