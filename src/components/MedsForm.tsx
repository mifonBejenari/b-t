import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import type { MedsLog } from '../types';

interface Props {
  onSave: (log: MedsLog) => void;
  onCancel: () => void;
}

const COMMON_MEDS = [
  'Vit D',
  'Fersinol',
  'Eubiotic/Protectis',
  'Flatam',
  'Espumizan',
];

export function MedsForm({ onSave, onCancel }: Props) {
  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [note, setNote] = useState('');

  const handleSave = () => {
    if (!medicineName.trim() || !dosage.trim()) return;
    const log: MedsLog = {
      id: uuid(),
      type: 'meds',
      time: new Date(time).toISOString(),
      medicineName: medicineName.trim(),
      dosage: dosage.trim(),
      ...(note && { note }),
    };
    onSave(log);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Medicine</h2>

      {/* Quick select */}
      <div>
        <label className="block text-sm text-text-light mb-1">Common</label>
        <div className="flex gap-2 flex-wrap">
          {COMMON_MEDS.map((m) => (
            <button
              key={m}
              onClick={() => setMedicineName(m)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                medicineName === m
                  ? 'bg-baby-purple text-white'
                  : 'bg-gray-100 text-text-light'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Medicine name */}
      <div>
        <label className="block text-sm text-text-light mb-1">Medicine Name</label>
        <input
          type="text"
          value={medicineName}
          onChange={(e) => setMedicineName(e.target.value)}
          placeholder="Medicine name..."
          className="w-full p-2 border border-border rounded-lg"
        />
      </div>

      {/* Dosage */}
      <div>
        <label className="block text-sm text-text-light mb-1">Dosage</label>
        <input
          type="text"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          placeholder="e.g. 5drops, 10ml"
          className="w-full p-2 border border-border rounded-lg"
        />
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
        <button onClick={handleSave} className="flex-1 py-2 rounded-lg bg-baby-blue text-white font-medium">
          Save
        </button>
      </div>
    </div>
  );
}
