export interface WorkSession {
  id: string;
  userId: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  durationSeconds: number;
  amountEarned: number;
  date: string; // YYYY-MM-DD for easier grouping
}

export interface UserSettings {
  weeklyCost: number;
  paymentDay: number; // 0 = Domingo, 1 = Segunda, etc.
}

export interface User {
  id: string;
  username: string;
  passwordHash: string; // In a real app, never store plain text, but for local demo we keep it simple
  settings: UserSettings;
}

export const DAYS_OF_WEEK = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado'
];