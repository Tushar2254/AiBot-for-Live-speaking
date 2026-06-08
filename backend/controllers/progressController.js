const Session = require('../models/Session');
const User    = require('../models/User');

exports.getProgress = async (req, res) => {
  try {
    const userId   = req.user.id;
    const user     = await User.findById(userId).select('-password');
    const sessions = await Session.find({ userId }).sort({ createdAt: -1 });

    // Weekly speaking time (last 7 days)
    const weekAgo   = new Date(Date.now() - 7 * 86400000);
    const weekStats = sessions
      .filter(s => new Date(s.createdAt) >= weekAgo)
      .reduce((acc, s) => {
        const day = new Date(s.createdAt).toLocaleDateString('en-US', { weekday: 'short' });
        acc[day]  = (acc[day] || 0) + Math.round(s.duration / 60);
        return acc;
      }, {});

    // Total corrections
    const totalCorrections = sessions.reduce((a, s) => a + (s.corrections || 0), 0);

    // Average score
    const scored   = sessions.filter(s => s.score > 0);
    const avgScore = scored.length
      ? Math.round(scored.reduce((a, s) => a + s.score, 0) / scored.length)
      : 0;

    // Recent sessions (last 5)
    const recentSessions = sessions.slice(0, 5);

    res.json({
      user: {
        name:              user.name,
        level:             user.level,
        streak:            user.streak,
        totalSpeakingTime: Math.round(user.totalSpeakingTime / 60), // mins
        xp:                user.xp,
        subscription:      user.subscription,
      },
      stats: {
        totalSessions:    sessions.length,
        totalCorrections,
        avgScore,
        weeklyMinutes:    weekStats,
      },
      recentSessions,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
