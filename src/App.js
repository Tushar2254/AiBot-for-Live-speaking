import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar     from './components/Navbar';
import Home       from './pages/Home';
import EnglishTutor from './pages/EnglishTutor';
import LiveSpeaking from './pages/LiveSpeaking';
import Progress   from './pages/Progress';
import Login      from './pages/Login';
import Register   from './pages/Register';

import './index.css';
import './App.css';

/* Protected wrapper */
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh', background:'var(--bg-primary)' }}>
      <div className="spinner" />
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"        element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/tutor"   element={<PrivateRoute><EnglishTutor /></PrivateRoute>} />
        <Route path="/speak"   element={<PrivateRoute><LiveSpeaking /></PrivateRoute>} />
        <Route path="/progress"element={<PrivateRoute><Progress /></PrivateRoute>} />
        <Route path="/login"   element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/register"element={user ? <Navigate to="/" replace /> : <Register />} />
        <Route path="*"        element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)' },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
