import React, { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import ChatBox from '../components/ChatBox';
import VoiceRecorder from '../components/VoiceRecorder';
import './LiveSpeaking.css';

const CHARACTERS = [
  { id: 'Teacher',        label: 'Teacher',        emoji: '👩‍🏫' },
  { id: 'BusinessCoach',  label: 'Business Coach',  emoji: '💼' },
  { id: 'FriendlyNative', label: 'Friendly Native', emoji: '😊' },
  { id: 'Interviewer',    label: 'Interviewer',     emoji: '🎤' },
];

export default function LiveSpeaking() {
  const [messages, setMessages]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [character, setCharacter] = useState('Teacher');
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [sessionSecs, setSessionSecs] = useState(0);
  const [sessionActive, setSessionActive] = useState(false);
  const timerRef  = useRef(null);
  const audioRef  = useRef(null);

  const startTimer = () => {
    if (!sessionActive) {
      setSessionActive(true);
      timerRef.current = setInterval(() => setSessionSecs(s => s + 1), 1000);
    }
  };

  const stopTimer = () => {
    clearInterval(timerRef.current);
    setSessionActive(false);
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleAudioBlob = async (blob) => {
    setLoading(true);
    startTimer();

    try {
      // 1. Transcribe
      const formData = new FormData();
      formData.append('audio', blob, 'recording.webm');
      const transRes = await api.post('/chat/transcribe', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const userText = transRes.data.text;
      if (!userText?.trim()) { toast.error('Could not understand audio'); setLoading(false); return; }

      setMessages(prev => [...prev, { role: 'user', content: userText }]);

      // 2. Get AI response
      const chatRes = await api.post('/chat/message', {
        sessionId,
        message: userText,
        character,
        topic: 'Speaking Practice',
      });

      setSessionId(chatRes.data.sessionId);
      const aiMsg = {
        role: 'assistant',
        content: chatRes.data.reply,
        corrections: chatRes.data.corrections,
      };
      setMessages(prev => [...prev, aiMsg]);

      // 3. TTS
      if (ttsEnabled) {
        const ttsRes = await api.post('/chat/speak', { text: chatRes.data.reply }, { responseType: 'blob' });
        const url = URL.createObjectURL(ttsRes.data);
        if (audioRef.current) {
          audioRef.current.src = url;
          audioRef.current.play();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const endSession = async () => {
    if (!sessionId) return;
    try {
      const res = await api.post('/chat/end-session', { sessionId, duration: sessionSecs });
      const a   = res.data.analysis;
      toast.success(`Session ended! Score: ${a.score}/100 — ${a.summary}`);
    } catch {
      toast.error('Could not save session');
    }
    setMessages([]);
    setSessionId(null);
    stopTimer();
    setSessionSecs(0);
  };

  return (
    <div className="speak-page page">
      {/* Header */}
      <div className="speak-header">
        <div>
          <h2 className="speak-title">🎙️ Live Speaking Practice</h2>
          <p className="speak-sub">Record your voice — AI transcribes, corrects, and speaks back</p>
        </div>
        {sessionActive && (
          <div className="speak-timer-badge">
            ⏱ {fmt(sessionSecs)}
          </div>
        )}
      </div>

      {/* Character select */}
      <div className="speak-chars">
        {CHARACTERS.map(c => (
          <button
            key={c.id}
            className={`speak-char-btn ${character === c.id ? 'active' : ''}`}
            onClick={() => setCharacter(c.id)}
          >
            {c.emoji} {c.label}
          </button>
        ))}
      </div>

      {/* TTS toggle */}
      <div className="speak-controls-row">
        <button
          className={`tts-toggle ${ttsEnabled ? 'on' : 'off'}`}
          onClick={() => setTtsEnabled(!ttsEnabled)}
        >
          <i className={`fas ${ttsEnabled ? 'fa-volume-up' : 'fa-volume-mute'}`} />
          AI Voice {ttsEnabled ? 'On' : 'Off'}
        </button>
        {sessionActive && (
          <button className="end-btn" onClick={endSession}>
            <i className="fas fa-flag-checkered" /> End Session
          </button>
        )}
      </div>

      {/* Chat area */}
      <div className="speak-chat-wrap">
        <ChatBox messages={messages} loading={loading} />
      </div>

      {/* Voice recorder */}
      <div className="speak-recorder-bar">
        <VoiceRecorder onAudioBlob={handleAudioBlob} disabled={loading} />
        {loading && <span className="speak-processing">Processing…</span>}
      </div>

      {/* Hidden audio player */}
      <audio ref={audioRef} style={{ display: 'none' }} />
    </div>
  );
}
