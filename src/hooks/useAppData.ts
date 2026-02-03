import { useState, useCallback, useEffect } from 'react';
import type { LogEntry, AppSettings } from '../types';
import * as storage from '../store/storage';

export function useAppData(userId: string, babyId: string) {
  const [logs, setLogs] = useState<LogEntry[]>(() =>
    storage.getLogs(userId, babyId),
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    storage.getSettings(userId, babyId),
  );

  useEffect(() => {
    setLogs(storage.getLogs(userId, babyId));
    setSettings(storage.getSettings(userId, babyId));
  }, [userId, babyId]);

  const addLog = useCallback(
    (log: LogEntry) => {
      setLogs(storage.addLog(userId, babyId, log));
    },
    [userId, babyId],
  );

  const removeLog = useCallback(
    (id: string) => {
      setLogs(storage.removeLog(userId, babyId, id));
    },
    [userId, babyId],
  );

  const updateSettings = useCallback(
    (s: AppSettings) => {
      storage.updateSettings(userId, babyId, s);
      setSettings(s);
    },
    [userId, babyId],
  );

  return { logs, settings, addLog, removeLog, updateSettings };
}
