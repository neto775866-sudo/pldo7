import React, { useState, useEffect } from 'react';
import { 
  getCurrentUserId, 
  getUserById, 
  setCurrentUserId, 
  getSessions, 
  saveSession,
  deleteSession,
  updateSession
} from './storage';
import { User, WorkSession, UserSettings } from './types';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Tracker from './components/Tracker';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize auth state
  useEffect(() => {
    const userId = getCurrentUserId();
    if (userId) {
      const user = getUserById(userId);
      if (user) {
        setCurrentUser(user);
        setSessions(getSessions(user.id));
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setSessions(getSessions(user.id));
  };

  const handleLogout = () => {
    setCurrentUserId(null);
    setCurrentUser(null);
    setSessions([]);
  };

  const handleSaveSession = (newSession: WorkSession) => {
    saveSession(newSession);
    // Optimistically update UI
    setSessions(prev => [...prev, newSession]);
  };

  const handleUpdateSession = (updatedSession: WorkSession) => {
    updateSession(updatedSession);
    // Update local state immediately so UI reflects changes
    setSessions(prev => prev.map(s => s.id === updatedSession.id ? updatedSession : s));
  };

  const handleDeleteSession = (sessionId: string) => {
    deleteSession(sessionId);
    // Update local state immediately so UI reflects changes
    setSessions(prev => prev.filter(s => s.id !== sessionId));
  };

  const handleSettingsChange = (newSettings: UserSettings) => {
    if (currentUser) {
      setCurrentUser({ ...currentUser, settings: newSettings });
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-red-500">Carregando...</div>;
  }

  if (!currentUser) {
    return <Auth onLoginSuccess={handleLogin} />;
  }

  return (
    <Layout username={currentUser.username} onLogout={handleLogout}>
      <Tracker userId={currentUser.id} onSaveSession={handleSaveSession} />
      <Dashboard 
        userId={currentUser.id}
        username={currentUser.username}
        sessions={sessions}
        settings={currentUser.settings}
        onSettingsChange={handleSettingsChange}
        onUpdateSession={handleUpdateSession}
        onDeleteSession={handleDeleteSession}
      />
    </Layout>
  );
};

export default App;