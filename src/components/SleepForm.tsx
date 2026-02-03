import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import type { SleepLog } from '../types';

interface Props {
  onSave: (log: SleepLog) => void;
  onCancel: () => void;
}

function toLocalISOString() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export function SleepForm({ onSave, onCancel }: Props) {
  const [startTime, setStartTime] = useState(toLocalISOString);
  const [endTime, setEndTime] = useState('');
  const [note, setNote] = useState('');

  const handleSave = () => {
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : undefined;
    const durationMinutes = end ? Math.round((end.getTime() - start.getTime()) / 60000) : undefined;

    const log: SleepLog = {
      id: uuid(),
      type: 'sleep',
      startTime: start.toISOString(),
      ...(end && { endTime: end.toISOString() }),
      ...(durationMinutes !== undefined && { durationMinutes }),
      ...(note && { note }),
    };
    onSave(log);
  };

  const durationPreview = () => {
    if (!endTime) return null;
    const mins = Math.round((new Date(endTime).getTime() - new Date(startTime).getTime()) / 60000);
    if (mins < 0) return 'Invalid range';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">😴 Sleep</h2>

      <div>
        <label className="block text-sm text-text-light mb-1">Fell asleep</label>
        <input
          type="datetime-local"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          className="w-full p-2 border border-border rounded-lg"
        />
      </div>

      <div>
        <label className="block text-sm text-text-light mb-1">Woke up (optional)</label>
        <input
          type="datetime-local"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          className="w-full p-2 border border-border rounded-lg"
        />
      </div>

      {durationPreview() && (
        <div className="text-center text-2xl font-bold text-baby-purple">{durationPreview()}</div>
      )}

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

      <div className="flex gap-2 pt-2">
        <button onClick={onCancel} className="flex-1 py-2 rounded-lg bg-gray-100 text-text-light font-medium">
          Cancel
        </button>
        <button onClick={handleSave} className="flex-1 py-2 rounded-lg bg-baby-purple text-white font-medium">
          Save
        </button>
      </div>
    </div>
  );
}
