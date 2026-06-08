import React, { useState } from 'react';
import './CorrectionCard.css';

export default function CorrectionCard({ corrections }) {
  const [expanded, setExpanded] = useState(true);

  if (!corrections || corrections.length === 0) return null;

  return (
    <div className="correction-card">
      <div className="cc-header" onClick={() => setExpanded(!expanded)}>
        <div className="cc-title">
          <span className="cc-icon">✏️</span>
          <span>Corrections <span className="cc-badge">{corrections.length}</span></span>
        </div>
        <i className={`fas fa-chevron-${expanded ? 'up' : 'down'}`} />
      </div>

      {expanded && (
        <div className="cc-body">
          {corrections.map((c, i) => (
            <div className="cc-item" key={i}>
              <div className="cc-row">
                <span className="cc-label wrong">Before</span>
                <span className="cc-text wrong-text">"{c.original}"</span>
              </div>
              <div className="cc-arrow">→</div>
              <div className="cc-row">
                <span className="cc-label right">After</span>
                <span className="cc-text right-text">"{c.corrected}"</span>
              </div>
              {c.explanation && (
                <div className="cc-explanation">
                  <i className="fas fa-lightbulb" /> {c.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
