import React, { useEffect, useRef } from 'react';
import CorrectionCard from './CorrectionCard';
import './ChatBox.css';

export default function ChatBox({ messages, loading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  return (
    <div className="chatbox">
      {messages.length === 0 && (
        <div className="chatbox-empty">
          <div className="chatbox-empty-icon">💬</div>
          <p>Start the conversation — just type below!</p>
          <span>Your AI tutor will correct mistakes and help you improve.</span>
        </div>
      )}

      {messages.map((msg, idx) => (
        <div key={idx} className={`chat-msg ${msg.role}`}>
          <div className="chat-avatar">
            {msg.role === 'user' ? '👤' : '🤖'}
          </div>
          <div className="chat-content">
            <div className="chat-bubble">{msg.content}</div>
            {msg.role === 'assistant' && msg.corrections?.length > 0 && (
              <CorrectionCard corrections={msg.corrections} />
            )}
          </div>
        </div>
      ))}

      {loading && (
        <div className="chat-msg assistant">
          <div className="chat-avatar">🤖</div>
          <div className="chat-content">
            <div className="chat-bubble typing">
              <span /><span /><span />
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
