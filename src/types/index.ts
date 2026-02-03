export type DiaperType = 'pee' | 'poo' | 'both';
export type PooColor = 'yellow' | 'green' | 'brown' | 'black' | 'red' | 'white';
export type FeedType = 'breast' | 'bottle';
export type BreastSide = 'left' | 'right';
export type PeeAmount = 'light' | 'medium' | 'heavy';

export interface DiaperLog {
  id: string;
  type: 'diaper';
  subType: DiaperType;
  time: string; // ISO string
  peeAmount?: PeeAmount;
  pooColor?: PooColor;
  pooAmount?: PeeAmount;
  note?: string;
}

export interface FeedLog {
  id: string;
  type: 'feed';
  subType: FeedType;
  time: string;
  // breast
  breastSide?: BreastSide;
  durationSeconds?: number;
  // bottle
  volumeMl?: number;
  milkType?: string;
  note?: string;
}

export interface SleepLog {
  id: string;
  type: 'sleep';
  startTime: string;
  endTime?: string;
  durationMinutes?: number;
  note?: string;
}

export interface MedsLog {
  id: string;
  type: 'meds';
  time: string;
  medicineName: string;
  dosage: string; // e.g. "5drops", "10ml"
  note?: string;
}

export type LogEntry = DiaperLog | FeedLog | SleepLog | MedsLog;

export interface AppSettings {
  milkTypes: string[];
  babyName: string;
}

export interface AppData {
  settings: AppSettings;
  logs: LogEntry[];
}

export const DEFAULT_SETTINGS: AppSettings = {
  milkTypes: ['Cow', 'Goat', 'Soy', 'Almond', 'Formula'],
  babyName: 'Baby',
};

// --- Multi-user / multi-baby types ---

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  pin: string; // plain 4-digit string (debug auth only)
  createdAt: string;
}

export interface Baby {
  id: string;
  name: string;
  settings: AppSettings;
  logs: LogEntry[];
  createdAt: string;
}

export interface UserData {
  profile: UserProfile;
  babies: Baby[];
  activeBabyId: string | null;
}

export interface BTrackStore {
  users: UserData[];
  version: number;
}

export interface Session {
  userId: string;
  loginAt: string;
}

export type AuthView = 'login' | 'signup';
