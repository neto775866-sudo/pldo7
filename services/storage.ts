import { User, WorkSession, UserSettings } from '../types';

const USERS_KEY = 'toro_users';
const SESSIONS_KEY = 'toro_sessions';
const CURRENT_USER_KEY = 'toro_current_user_id';

// --- User Management ---

export const getUsers = (): User[] => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveUser = (user: User): void => {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const getUserById = (id: string): User | undefined => {
  return getUsers().find(u => u.id === id);
};

export const getUserByUsername = (username: string): User | undefined => {
  return getUsers().find(u => u.username === username);
};

export const updateUserSettings = (userId: string, settings: UserSettings): void => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index !== -1) {
    users[index].settings = settings;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};

// --- Session Management ---

export const setCurrentUserId = (id: string | null): void => {
  if (id) {
    localStorage.setItem(CURRENT_USER_KEY, id);
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

export const getCurrentUserId = (): string | null => {
  return localStorage.getItem(CURRENT_USER_KEY);
};

// --- Work Data Management ---

export const getSessions = (userId: string): WorkSession[] => {
  const allSessions: WorkSession[] = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]');
  return allSessions.filter(s => s.userId === userId);
};

export const saveSession = (session: WorkSession): void => {
  const allSessions: WorkSession[] = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]');
  allSessions.push(session);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(allSessions));
};

export const updateSession = (updatedSession: WorkSession): void => {
  const allSessions: WorkSession[] = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]');
  const index = allSessions.findIndex(s => s.id === updatedSession.id);
  if (index !== -1) {
    allSessions[index] = updatedSession;
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(allSessions));
  }
};

export const deleteSession = (sessionId: string): void => {
  let allSessions: WorkSession[] = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]');
  allSessions = allSessions.filter(s => s.id !== sessionId);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(allSessions));
};