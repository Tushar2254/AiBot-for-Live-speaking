import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import ChatBox from '../components/ChatBox';
import './EnglishTutor.css';

const CHARACTERS = [
  { id: 'Teacher',        label: 'Teacher',        emoji: '👩‍🏫' },
  { id: 'BusinessCoach',  label: 'Business Coach',  emoji: '💼' },
  { id: 'FriendlyNative', label: 'Friendly Native', emoji: '😊' },
  { id: 'Interviewer',    label: 'Interviewer',     emoji: '🎤' },
];

const TOPICS = [
  'General Conversation', 'Daily Life', 'Travel', 'Business',
  'Technology', 'Science', 'Food & Cooking', 'Sports', 'Job Interview',
];

export default function EnglishTutor() {
  const [searchParams] = useSearchParams();
  const [messages, setMessages]       = useState([]);
  const [input, setInput]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [sessionId, setSessionId]     = useState(null);
  const [character, setCharacter]     = useState(searchParams.get('character') || 'Teacher');
  const [topic, setTopic]             = useState('General Conversation');
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const timerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (sessionActive) {
      timerRef.current = setInterval(() => setSessionSeconds(s => s + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [sessionActive]);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setMessages(prev => [...prev, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);
    if (!sessionActive) setSessionActive(true);

    try {
      const res = await api.post('/chat/message', { sessionId, message: text, character, topic });
      setSessionId(res.data.sessionId);
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: res.data.reply, corrections: res.data.corrections },
      ]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to get response');
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const endSession = async () => {
    if (!sessionId) return;
    try {
      const res = await api.post('/chat/end-session', { sessionId, duration: sessionSeconds });
      const a = res.data.analysis;
      toast.success(`Session ended! Score: ${a.score}/100`);
    } catch {
      toast.error('Could not save session');
    }
    setMessages([]);
    setSessionId(null);
    setSessionActive(false);
    setSessionSeconds(0);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div className="tutor-page">
      {/* Sidebar */}
      <aside className="tutor-sidebar">
        <div className="sidebar-section">
          <label className="sidebar-label">AI Character</label>
          {CHARACTERS.map(c => (
            <button
              key={c.id}
              className={`char-btn ${character === c.id ? 'selected' : ''}`}
              onClick={() => setCharacter(c.id)}
            >
              <span>{c.emoji}</span> {c.label}
            </button>
          ))}
        </div>

        <div className="sidebar-section">
          <label className="sidebar-label">Topic</label>
          <select
            className="topic-select"
            value={topic}
            onChange={e => setTopic(e.target.value)}
          >
            {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {sessionActive && (
          <div className="session-info">
            <div className="session-timer">
              <i className="fas fa-clock" /> {fmt(sessionSeconds)}
            </div>
            <div className="session-msgs">{messages.length} messages</div>
            <button className="end-session-btn" onClick={endSession}>
              <i className="fas fa-flag-checkered" /> End & Save
            </button>
          </div>
        )}
      </aside>

      {/* Chat area */}
      <div className="tutor-chat">
        <div className="tutor-chat-header">
          <div className="tch-left">
            <span className="tch-avatar">
              {CHARACTERS.find(c => c.id === character)?.emoji}
            </span>
            <div>
              <div className="tch-name">{CHARACTERS.find(c => c.id === character)?.label}</div>
              <div className="tch-topic">{topic}</div>
            </div>
          </div>
          {sessionActive && (
            <span className="tch-live">● Live</span>
          )}
        </div>

        <ChatBox messages={messages} loading={loading} />

        <div className="tutor-input-row">
          <textarea
            ref={inputRef}
            className="tutor-input"
            placeholder="Type your message…  (Enter to send)"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            disabled={loading}
          />
          <button className="send-btn" onClick={send} disabled={!input.trim() || loading}>
            {loading
              ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
              : <i className="fas fa-paper-plane" />
            }
          </button>
        </div>
      </div>
    </div>
  );
}
