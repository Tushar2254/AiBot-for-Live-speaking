const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role:      { type: String, enum: ['user', 'assistant'], required: true },
  content:   { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  corrections: [{
    original:   String,
    corrected:  String,
    explanation: String,
  }],
});

const sessionSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:        { type: String, enum: ['text', 'voice'], default: 'text' },
  topic:       { type: String, default: 'General Conversation' },
  character:   { type: String, default: 'Teacher' },
  messages:    [messageSchema],
  duration:    { type: Number, default: 0 },   // seconds
  corrections: { type: Number, default: 0 },   // total corrections made
  score:       { type: Number, default: 0 },   // session performance score
  createdAt:   { type: Date, default: Date.now },
});

module.exports = mongoose.model('Session', sessionSchema);
