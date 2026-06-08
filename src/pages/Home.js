import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Home.css';

const CHARACTERS = [
  { id: 'Teacher',        emoji: '👩‍🏫', label: 'Teacher',         desc: 'Patient & encouraging corrections', color: '#6366f1' },
  { id: 'BusinessCoach',  emoji: '💼', label: 'Business Coach',   desc: 'Professional & formal English',     color: '#10b981' },
  { id: 'FriendlyNative', emoji: '😊', label: 'Friendly Native',  desc: 'Casual chat with slang & idioms',   color: '#f59e0b' },
  { id: 'Interviewer',    emoji: '🎤', label: 'Interviewer',      desc: 'Practice job interview answers',    color: '#06b6d4' },
];

export default function Home() {
  const { user } = useAuth();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const xpToNext  = 500;

  return (
    <div className="home-page page">

      {/* Hero greeting */}
      <div className="home-hero">
        <div className="home-hero-text">
          <p className="home-greeting">{greeting}, {user?.name?.split(' ')[0]} 👋</p>
          <h1>Ready to improve your <span className="grad-text">English?</span></h1>
          <p className="home-sub">Your AI tutor is waiting. Pick a mode and start learning.</p>
        </div>
        <div className="home-stats-row">
          <div className="stat-pill">
            <span>🔥</span>
            <span className="stat-val">{user?.streak || 0}</span>
            <span className="stat-lbl">Day Streak</span>
          </div>
          <div className="stat-pill">
            <span>⭐</span>
            <span className="stat-val">{user?.xp || 0}</span>
            <span className="stat-lbl">XP</span>
          </div>
          <div className="stat-pill">
            <span>🏅</span>
            <span className="stat-val">{user?.level || 'Beginner'}</span>
            <span className="stat-lbl">Level</span>
          </div>
        </div>
      </div>

      {/* XP Progress */}
      <div className="xp-bar-wrap">
        <div className="xp-bar-header">
          <span className="xp-label">XP Progress → {user?.level}</span>
          <span className="xp-count">{user?.xp || 0} / {xpToNext} XP</span>
        </div>
        <div className="xp-bar-track">
          <div className="xp-bar-fill" style={{ width: `${Math.min(100, ((user?.xp || 0) / xpToNext) * 100)}%` }} />
        </div>
      </div>

      {/* Quick actions */}
      <div className="section-title">Start Learning</div>
      <div className="quick-cards">
        <Link to="/tutor" className="qcard qcard-purple">
          <div className="qcard-icon">💬</div>
          <div className="qcard-body">
            <h3>Text Chat</h3>
            <p>Type messages and get instant grammar corrections</p>
          </div>
          <div className="qcard-arrow">→</div>
        </Link>
        <Link to="/speak" className="qcard qcard-green">
          <div className="qcard-icon">🎙️</div>
          <div className="qcard-body">
            <h3>Live Speaking</h3>
            <p>Record your voice, get transcription + corrections</p>
          </div>
          <div className="qcard-arrow">→</div>
        </Link>
        <Link to="/progress" className="qcard qcard-yellow">
          <div className="qcard-icon">📈</div>
          <div className="qcard-body">
            <h3>My Progress</h3>
            <p>See your improvement, scores and session history</p>
          </div>
          <div className="qcard-arrow">→</div>
        </Link>
      </div>

      {/* AI Characters */}
      <div className="section-title" style={{ marginTop: '2.5rem' }}>Choose Your AI Tutor</div>
      <div className="characters-grid">
        {CHARACTERS.map(c => (
          <Link key={c.id} to={`/tutor?character=${c.id}`} className="char-card" style={{ '--char-color': c.color }}>
            <div className="char-emoji">{c.emoji}</div>
            <div className="char-info">
              <h4>{c.label}</h4>
              <p>{c.desc}</p>
            </div>
            <div className="char-dot" />
          </Link>
        ))}
      </div>

      {/* Tips */}
      <div className="tips-banner">
        <span className="tips-icon">💡</span>
        <div>
          <strong>Pro tip:</strong> Practice at least 10 minutes daily to build your streak and level up faster.
          The AI will track your corrections and give you a score at the end of each session.
        </div>
      </div>

    </div>
  );
}
