import { v4 as uuid } from 'uuid';
import { DEFAULT_SETTINGS } from '../types';
import type {
  AppData,
  AppSettings,
  Baby,
  BTrackStore,
  LogEntry,
  Session,
  UserData,
  UserProfile,
} from '../types';
import seedData from './seed-data.json';

const STORE_KEY = 'b-track-store';
const SESSION_KEY = 'b-track-session';
const LEGACY_KEY = 'b-track-data';

// --- Store CRUD ---

function loadStore(): BTrackStore {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw) as BTrackStore;
  } catch {
    // corrupted, start fresh
  }
  return { users: [], version: 1 };
}

function saveStore(store: BTrackStore): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function withUser(
  userId: string,
  fn: (user: UserData, store: BTrackStore) => void,
): void {
  const store = loadStore();
  const user = store.users.find((u) => u.profile.id === userId);
  if (!user) return;
  fn(user, store);
  saveStore(store);
}

function findBaby(user: UserData, babyId: string): Baby | undefined {
  return user.babies.find((b) => b.id === babyId);
}

// --- Migration from legacy format ---

export function migrateIfNeeded(): void {
  const store = loadStore();

  // Already has users, nothing to do
  if (store.users.length > 0) {
    // Clean up legacy key if present
    localStorage.removeItem(LEGACY_KEY);
    return;
  }

  // Try legacy migration first
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (raw) {
      const legacy = JSON.parse(raw) as AppData;
      const userId = uuid();
      const babyId = uuid();
      const now = new Date().toISOString();

      const user: UserData = {
        profile: {
          id: userId,
          name: 'User',
          email: 'user@local',
          pin: '0000',
          createdAt: now,
        },
        babies: [
          {
            id: babyId,
            name: legacy.settings.babyName || 'Baby',
            settings: legacy.settings,
            logs: legacy.logs || [],
            createdAt: now,
          },
        ],
        activeBabyId: babyId,
      };

      store.users.push(user);
      saveStore(store);
      localStorage.removeItem(LEGACY_KEY);
      return;
    }
  } catch {
    // migration failed, continue to seed
  }

  // No legacy data and no users — seed a test user with CSV data
  seedTestUser(store);
}

function seedTestUser(store: BTrackStore): void {
  const userId = uuid();
  const babyId = uuid();
  const now = new Date().toISOString();

  const user: UserData = {
    profile: {
      id: userId,
      name: 'Test User',
      email: 'test@test.com',
      pin: '1234',
      createdAt: now,
    },
    babies: [
      {
        id: babyId,
        name: 'Baby',
        settings: { ...DEFAULT_SETTINGS },
        logs: seedData as LogEntry[],
        createdAt: now,
      },
    ],
    activeBabyId: babyId,
  };

  store.users.push(user);
  saveStore(store);
}

// --- Session ---

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw) as Session;
  } catch {
    // corrupted
  }
  return null;
}

export function setSession(userId: string): void {
  const session: Session = { userId, loginAt: new Date().toISOString() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

// --- User CRUD ---

export function getUsers(): UserProfile[] {
  return loadStore().users.map((u) => u.profile);
}

export function findUserByEmail(email: string): UserData | null {
  const store = loadStore();
  return store.users.find((u) => u.profile.email === email) ?? null;
}

export function createUser(
  name: string,
  email: string,
  pin: string,
): UserData {
  const store = loadStore();
  const user: UserData = {
    profile: {
      id: uuid(),
      name,
      email,
      pin,
      createdAt: new Date().toISOString(),
    },
    babies: [],
    activeBabyId: null,
  };
  store.users.push(user);
  saveStore(store);
  return user;
}

export function validatePin(userId: string, pin: string): boolean {
  const store = loadStore();
  const user = store.users.find((u) => u.profile.id === userId);
  return user?.profile.pin === pin;
}

// --- Baby CRUD ---

export function getBabies(userId: string): Baby[] {
  const store = loadStore();
  const user = store.users.find((u) => u.profile.id === userId);
  return user?.babies ?? [];
}

export function addBaby(userId: string, babyName: string): Baby {
  const baby: Baby = {
    id: uuid(),
    name: babyName,
    settings: { ...DEFAULT_SETTINGS, babyName },
    logs: [],
    createdAt: new Date().toISOString(),
  };
  withUser(userId, (user) => {
    user.babies.push(baby);
    if (!user.activeBabyId) {
      user.activeBabyId = baby.id;
    }
  });
  return baby;
}

export function removeBaby(userId: string, babyId: string): void {
  withUser(userId, (user) => {
    user.babies = user.babies.filter((b) => b.id !== babyId);
    if (user.activeBabyId === babyId) {
      user.activeBabyId = user.babies[0]?.id ?? null;
    }
  });
}

export function getActiveBaby(userId: string): Baby | null {
  const store = loadStore();
  const user = store.users.find((u) => u.profile.id === userId);
  if (!user || !user.activeBabyId) return null;
  return findBaby(user, user.activeBabyId) ?? null;
}

export function setActiveBaby(userId: string, babyId: string): void {
  withUser(userId, (user) => {
    if (findBaby(user, babyId)) {
      user.activeBabyId = babyId;
    }
  });
}

// --- Log operations (scoped to userId + babyId) ---

export function getLogs(userId: string, babyId: string): LogEntry[] {
  const store = loadStore();
  const user = store.users.find((u) => u.profile.id === userId);
  if (!user) return [];
  const baby = findBaby(user, babyId);
  return baby?.logs ?? [];
}

export function addLog(
  userId: string,
  babyId: string,
  log: LogEntry,
): LogEntry[] {
  const store = loadStore();
  const user = store.users.find((u) => u.profile.id === userId);
  if (!user) return [];
  const baby = findBaby(user, babyId);
  if (!baby) return [];
  baby.logs.unshift(log);
  saveStore(store);
  return baby.logs;
}

export function removeLog(
  userId: string,
  babyId: string,
  logId: string,
): LogEntry[] {
  const store = loadStore();
  const user = store.users.find((u) => u.profile.id === userId);
  if (!user) return [];
  const baby = findBaby(user, babyId);
  if (!baby) return [];
  baby.logs = baby.logs.filter((l) => l.id !== logId);
  saveStore(store);
  return baby.logs;
}

// --- Settings (scoped to userId + babyId) ---

export function getSettings(
  userId: string,
  babyId: string,
): AppSettings {
  const store = loadStore();
  const user = store.users.find((u) => u.profile.id === userId);
  if (!user) return { ...DEFAULT_SETTINGS };
  const baby = findBaby(user, babyId);
  return baby?.settings ?? { ...DEFAULT_SETTINGS };
}

export function updateSettings(
  userId: string,
  babyId: string,
  settings: AppSettings,
): void {
  const store = loadStore();
  const user = store.users.find((u) => u.profile.id === userId);
  if (!user) return;
  const baby = findBaby(user, babyId);
  if (!baby) return;
  baby.settings = settings;
  // Keep baby name in sync
  baby.name = settings.babyName;
  saveStore(store);
}

// --- Export / Import (per-baby, backward-compatible shape) ---

export function exportData(userId: string, babyId: string): string {
  const store = loadStore();
  const user = store.users.find((u) => u.profile.id === userId);
  if (!user) return '{}';
  const baby = findBaby(user, babyId);
  if (!baby) return '{}';
  const data: AppData = { settings: baby.settings, logs: baby.logs };
  return JSON.stringify(data, null, 2);
}

export function importData(
  userId: string,
  json: string,
): Baby {
  const data = JSON.parse(json) as AppData;
  const baby: Baby = {
    id: uuid(),
    name: data.settings?.babyName || 'Imported Baby',
    settings: data.settings || { ...DEFAULT_SETTINGS },
    logs: data.logs || [],
    createdAt: new Date().toISOString(),
  };
  withUser(userId, (user) => {
    user.babies.push(baby);
  });
  return baby;
}
