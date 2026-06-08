const Session = require('../models/Session');
const User    = require('../models/User');
const { getCorrectionResponse, transcribeAudio, textToSpeech, analyzeSession } = require('../services/openaiService');

/* ── Start / continue a session ── */
exports.sendMessage = async (req, res) => {
  try {
    const { sessionId, message, character = 'Teacher', topic = 'General Conversation' } = req.body;
    const userId = req.user.id;

    let session;
    if (sessionId) {
      session = await Session.findOne({ _id: sessionId, userId });
    }
    if (!session) {
      session = await Session.create({ userId, character, topic, type: 'text', messages: [] });
    }

    // Save user message
    session.messages.push({ role: 'user', content: message });

    // Get AI response + corrections
    const { text, corrections } = await getCorrectionResponse(message, session.messages, character);

    // Save assistant message with corrections
    session.messages.push({ role: 'assistant', content: text, corrections });
    session.corrections += corrections.length;
    await session.save();

    // Award XP
    if (corrections.length > 0) {
      await User.findByIdAndUpdate(userId, { $inc: { xp: corrections.length * 5 } });
    }

    res.json({ sessionId: session._id, reply: text, corrections, sessionMessages: session.messages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

/* ── Transcribe voice → text ── */
exports.transcribeVoice = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No audio file uploaded' });
    const text = await transcribeAudio(req.file.buffer, req.file.mimetype);
    res.json({ text });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── Text to speech ── */
exports.speak = async (req, res) => {
  try {
    const { text, voice = 'nova' } = req.body;
    const audioBuffer = await textToSpeech(text, voice);
    res.set('Content-Type', 'audio/mpeg');
    res.send(audioBuffer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── End session + analyze ── */
exports.endSession = async (req, res) => {
  try {
    const { sessionId, duration } = req.body;
    const session = await Session.findOne({ _id: sessionId, userId: req.user.id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    session.duration = duration || 0;
    const analysis   = await analyzeSession(session.messages);
    session.score    = analysis.score;
    await session.save();

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { totalSpeakingTime: duration || 0, xp: Math.round(analysis.score / 2) },
      level: analysis.level,
    });

    res.json({ analysis, session });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── Get session history ── */
exports.getSessions = async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('-messages');
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
