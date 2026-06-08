import React, { useState, useRef, useEffect } from 'react';
import './VoiceRecorder.css';

export default function VoiceRecorder({ onTranscribed, onAudioBlob, disabled }) {
  const [recording, setRecording]     = useState(false);
  const [duration, setDuration]       = useState(0);
  const [bars, setBars]               = useState(Array(20).fill(3));
  const mediaRecRef  = useRef(null);
  const chunksRef    = useRef([]);
  const timerRef     = useRef(null);
  const analyserRef  = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => () => {
    clearInterval(timerRef.current);
    cancelAnimationFrame(animFrameRef.current);
  }, []);

  const animateWave = (analyser) => {
    const data = new Uint8Array(analyser.frequencyBinCount);
    const draw = () => {
      analyser.getByteFrequencyData(data);
      const newBars = Array.from({ length: 20 }, (_, i) => {
        const idx = Math.floor((i / 20) * data.length);
        return Math.max(3, (data[idx] / 255) * 52);
      });
      setBars(newBars);
      animFrameRef.current = requestAnimationFrame(draw);
    };
    draw();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx    = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mr = new MediaRecorder(stream);
      mediaRecRef.current = mr;
      chunksRef.current   = [];

      mr.ondataavailable = e => chunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        onAudioBlob && onAudioBlob(blob);
        stream.getTracks().forEach(t => t.stop());
        ctx.close();
        cancelAnimationFrame(animFrameRef.current);
        setBars(Array(20).fill(3));
      };

      mr.start();
      setRecording(true);
      setDuration(0);
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
      animateWave(analyser);
    } catch (err) {
      console.error('Mic access error:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecRef.current?.state !== 'inactive') {
      mediaRecRef.current.stop();
    }
    clearInterval(timerRef.current);
    setRecording(false);
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className={`voice-recorder ${recording ? 'active' : ''} ${disabled ? 'disabled' : ''}`}>
      {recording ? (
        <div className="vr-recording">
          <div className="vr-waveform">
            {bars.map((h, i) => (
              <div key={i} className="vr-bar" style={{ height: `${h}px` }} />
            ))}
          </div>
          <span className="vr-timer">{fmt(duration)}</span>
          <button className="vr-stop" onClick={stopRecording}>
            <i className="fas fa-stop" /> Stop
          </button>
        </div>
      ) : (
        <button className="vr-btn" onClick={startRecording} disabled={disabled}>
          <i className="fas fa-microphone" />
          <span>Hold to Speak</span>
        </button>
      )}
    </div>
  );
}
