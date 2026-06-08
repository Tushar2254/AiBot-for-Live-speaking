import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import './Progress.css';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Progress() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/progress')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="progress-page page" style={{ display:'flex', justifyContent:'center', alignItems:'center' }}>
      <div className="spinner" />
    </div>
  );

  if (!data) return (
    <div className="progress-page page">
      <p style={{ color: 'var(--text-muted)', textAlign:'center', marginTop:'4rem' }}>
        Could not load progress. Make sure the backend is running.
      </p>
    </div>
  );

  const { user, stats } = data;
  const weeklyMax = Math.max(...Object.values(stats.weeklyMinutes || {}), 1);
  const recentSessions = data.recentSessions || [];

  const levelColors = { Beginner: '#10b981', Intermediate: '#f59e0b', Advanced: '#6366f1' };
  const levelPct    = { Beginner: 25, Intermediate: 60, Advanced: 95 };

  return (
    <div className="progress-page page">
      <h2 className="prog-title">📊 My Progress</h2>

      {/* Stats row */}
      <div className="prog-stats">
        <div className="prog-stat-card">
          <div className="psc-icon" style={{ background: 'rgba(99,102,241,0.15)', color: '#6366f1' }}>🔥</div>
          <div className="psc-val">{user.streak}</div>
          <div className="psc-lbl">Day Streak</div>
        </div>
        <div className="prog-stat-card">
          <div className="psc-icon" style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>⭐</div>
          <div className="psc-val">{user.xp}</div>
          <div className="psc-lbl">Total XP</div>
        </div>
        <div className="prog-stat-card">
          <div className="psc-icon" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>📚</div>
          <div className="psc-val">{stats.totalSessions}</div>
          <div className="psc-lbl">Sessions</div>
        </div>
        <div className="prog-stat-card">
          <div className="psc-icon" style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>✏️</div>
          <div className="psc-val">{stats.totalCorrections}</div>
          <div className="psc-lbl">Corrections</div>
        </div>
        <div className="prog-stat-card">
          <div className="psc-icon" style={{ background: 'rgba(6,182,212,0.12)', color: '#06b6d4' }}>⏱</div>
          <div className="psc-val">{user.totalSpeakingTime}</div>
          <div className="psc-lbl">Minutes Spoken</div>
        </div>
        <div className="prog-stat-card">
          <div className="psc-icon" style={{ background: 'rgba(139,92,246,0.12)', color: '#8b5cf6' }}>🎯</div>
          <div className="psc-val">{stats.avgScore || '–'}</div>
          <div className="psc-lbl">Avg Score</div>
        </div>
      </div>

      {/* Level & XP */}
      <div className="prog-section">
        <div className="prog-level-card">
          <div className="plc-left">
            <span className="plc-badge" style={{ background: levelColors[user.level] }}>
              {user.level}
            </span>
            <div>
              <div className="plc-title">Current Level</div>
              <div className="plc-sub">Keep practicing to advance!</div>
            </div>
          </div>
          <div className="plc-bar-wrap">
            <div className="plc-bar">
              <div className="plc-fill" style={{ width: `${levelPct[user.level] || 25}%`, background: levelColors[user.level] }} />
            </div>
            <div className="plc-pct">{levelPct[user.level] || 25}%</div>
          </div>
        </div>
      </div>

      {/* Weekly chart */}
      <div className="prog-section">
        <h3 className="prog-section-title">Weekly Speaking Time (minutes)</h3>
        <div className="weekly-chart">
          {DAYS.map(day => {
            const mins = stats.weeklyMinutes?.[day] || 0;
            const pct  = (mins / weeklyMax) * 100;
            return (
              <div key={day} className="wc-col">
                <div className="wc-bar-wrap">
                  <div className="wc-bar" style={{ height: `${Math.max(4, pct)}%` }} title={`${mins} min`} />
                </div>
                <div className="wc-mins">{mins > 0 ? `${mins}m` : ''}</div>
                <div className="wc-day">{day}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent sessions */}
      <div className="prog-section">
        <h3 className="prog-section-title">Recent Sessions</h3>
        {recentSessions.length === 0
          ? <p className="no-sessions">No sessions yet. Start chatting to build your history!</p>
          : (
            <div className="sessions-list">
              {recentSessions.map((s, i) => (
                <div key={i} className="session-row">
                  <div className="sr-icon">{s.type === 'voice' ? '🎙️' : '💬'}</div>
                  <div className="sr-info">
                    <div className="sr-name">{s.topic || 'General Conversation'}</div>
                    <div className="sr-meta">
                      {s.character} · {Math.round((s.duration || 0) / 60)}m · {s.corrections || 0} corrections
                    </div>
                  </div>
                  <div className="sr-score" style={{ color: s.score >= 70 ? '#10b981' : s.score >= 40 ? '#f59e0b' : '#ef4444' }}>
                    {s.score > 0 ? `${s.score}/100` : '–'}
                  </div>
                  <div className="sr-date">{new Date(s.createdAt).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  );
}
