import { useState, useRef, useEffect, useCallback } from 'react';
import { v4 as uuid } from 'uuid';
import type { FeedLog, FeedType, BreastSide, AppSettings } from '../types';

interface Props {
  settings: AppSettings;
  onSave: (log: FeedLog) => void;
  onCancel: () => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function FeedForm({ settings, onSave, onCancel }: Props) {
  const [subType, setSubType] = useState<FeedType>('breast');
  const [time, setTime] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [breastSide, setBreastSide] = useState<BreastSide>('left');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [volumeMl, setVolumeMl] = useState(60);
  const [milkType, setMilkType] = useState(settings.milkTypes[0] || 'Cow');
  const [note, setNote] = useState('');

  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setTimerRunning(false);
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    setTimerRunning(true);
    intervalRef.current = setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
  }, [stopTimer]);

  const resetTimer = useCallback(() => {
    stopTimer();
    setTimerSeconds(0);
  }, [stopTimer]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleSave = () => {
    stopTimer();
    const log: FeedLog = {
      id: uuid(),
      type: 'feed',
      subType,
      time: new Date(time).toISOString(),
      ...(subType === 'breast'
        ? { breastSide, durationSeconds: timerSeconds }
        : { volumeMl, milkType }),
      ...(note && { note }),
    };
    onSave(log);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Feeding</h2>

      {/* Sub type toggle */}
      <div className="flex gap-2">
        {(['breast', 'bottle'] as FeedType[]).map((t) => (
          <button
            key={t}
            onClick={() => setSubType(t)}
            className={`flex-1 py-2 rounded-lg font-medium capitalize transition-colors ${
              subType === t ? 'bg-baby-pink text-white' : 'bg-gray-100 text-text-light'
            }`}
          >
            {t === 'breast' ? '🤱 Breast' : '🍼 Bottle'}
          </button>
        ))}
      </div>

      {/* Time */}
      <div>
        <label className="block text-sm text-text-light mb-1">Time</label>
        <input
          type="datetime-local"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="w-full p-2 border border-border rounded-lg"
        />
      </div>

      {subType === 'breast' ? (
        <>
          {/* Side */}
          <div>
            <label className="block text-sm text-text-light mb-1">Side</label>
            <div className="flex gap-2">
              {(['left', 'right'] as BreastSide[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setBreastSide(s)}
                  className={`flex-1 py-2 rounded-lg font-medium capitalize transition-colors ${
                    breastSide === s ? 'bg-baby-purple text-white' : 'bg-gray-100 text-text-light'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Timer */}
          <div>
            <label className="block text-sm text-text-light mb-1">Duration</label>
            <div className="text-center">
              <div className="text-4xl font-mono font-bold mb-3">{formatTimer(timerSeconds)}</div>
              <div className="flex gap-2 justify-center">
                {!timerRunning ? (
                  <button onClick={startTimer} className="px-6 py-2 rounded-lg bg-baby-green text-white font-medium">
                    Start
                  </button>
                ) : (
                  <button onClick={stopTimer} className="px-6 py-2 rounded-lg bg-baby-pink text-white font-medium">
                    Stop
                  </button>
                )}
                <button onClick={resetTimer} className="px-6 py-2 rounded-lg bg-gray-100 text-text-light font-medium">
                  Reset
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Volume */}
          <div>
            <label className="block text-sm text-text-light mb-1">Volume (ml)</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setVolumeMl(Math.max(0, volumeMl - 10))}
                className="w-10 h-10 rounded-full bg-gray-100 text-lg font-bold"
              >
                -
              </button>
              <input
                type="number"
                value={volumeMl}
                onChange={(e) => setVolumeMl(Number(e.target.value))}
                className="w-20 text-center p-2 border border-border rounded-lg text-lg font-bold"
              />
              <button
                onClick={() => setVolumeMl(volumeMl + 10)}
                className="w-10 h-10 rounded-full bg-gray-100 text-lg font-bold"
              >
                +
              </button>
              <span className="text-text-light">ml</span>
            </div>
          </div>

          {/* Milk type */}
          <div>
            <label className="block text-sm text-text-light mb-1">Milk Type</label>
            <div className="flex gap-2 flex-wrap">
              {settings.milkTypes.map((t) => (
                <button
                  key={t}
                  onClick={() => setMilkType(t)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    milkType === t ? 'bg-baby-blue text-white' : 'bg-gray-100 text-text-light'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Note */}
      <div>
        <label className="block text-sm text-text-light mb-1">Note (optional)</label>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Any notes..."
          className="w-full p-2 border border-border rounded-lg"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-2">
        <button onClick={onCancel} className="flex-1 py-2 rounded-lg bg-gray-100 text-text-light font-medium">
          Cancel
        </button>
        <button onClick={handleSave} className="flex-1 py-2 rounded-lg bg-baby-pink text-white font-medium">
          Save
        </button>
      </div>
    </div>
  );
}
