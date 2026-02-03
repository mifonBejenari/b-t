import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import type { DiaperLog, DiaperType, PeeAmount, PooColor } from '../types';

const POO_COLORS: { value: PooColor; label: string; color: string }[] = [
  { value: 'yellow', label: 'Yellow', color: '#FFD966' },
  { value: 'green', label: 'Green', color: '#7FD1AE' },
  { value: 'brown', label: 'Brown', color: '#A0522D' },
  { value: 'black', label: 'Black', color: '#333' },
  { value: 'red', label: 'Red', color: '#E74C3C' },
  { value: 'white', label: 'White', color: '#EEE' },
];

const AMOUNTS: { value: PeeAmount; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'medium', label: 'Medium' },
  { value: 'heavy', label: 'Heavy' },
];

interface Props {
  onSave: (log: DiaperLog) => void;
  onCancel: () => void;
}

export function DiaperForm({ onSave, onCancel }: Props) {
  const [subType, setSubType] = useState<DiaperType>('pee');
  const [time, setTime] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [peeAmount, setPeeAmount] = useState<PeeAmount>('medium');
  const [pooAmount, setPooAmount] = useState<PeeAmount>('medium');
  const [pooColor, setPooColor] = useState<PooColor>('yellow');
  const [note, setNote] = useState('');

  const showPee = subType === 'pee' || subType === 'both';
  const showPoo = subType === 'poo' || subType === 'both';

  const handleSave = () => {
    const log: DiaperLog = {
      id: uuid(),
      type: 'diaper',
      subType,
      time: new Date(time).toISOString(),
      ...(showPee && { peeAmount }),
      ...(showPoo && { pooAmount, pooColor }),
      ...(note && { note }),
    };
    onSave(log);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Diaper Change</h2>

      {/* Sub type toggle */}
      <div className="flex gap-2">
        {(['pee', 'poo', 'both'] as DiaperType[]).map((t) => (
          <button
            key={t}
            onClick={() => setSubType(t)}
            className={`flex-1 py-2 rounded-lg font-medium capitalize transition-colors ${
              subType === t
                ? t === 'pee'
                  ? 'bg-baby-yellow text-text'
                  : t === 'poo'
                    ? 'bg-baby-green text-text'
                    : 'bg-baby-purple text-white'
                : 'bg-gray-100 text-text-light'
            }`}
          >
            {t === 'pee' ? '💧 Pee' : t === 'poo' ? '💩 Poo' : '💧💩 Both'}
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

      {/* Pee Amount */}
      {showPee && (
        <div>
          <label className="block text-sm text-text-light mb-1">
            {subType === 'both' ? 'Pee Amount' : 'Amount'}
          </label>
          <div className="flex gap-2">
            {AMOUNTS.map((a) => (
              <button
                key={a.value}
                onClick={() => setPeeAmount(a.value)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  peeAmount === a.value ? 'bg-baby-blue text-white' : 'bg-gray-100 text-text-light'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Poo Amount */}
      {showPoo && (
        <div>
          <label className="block text-sm text-text-light mb-1">
            {subType === 'both' ? 'Poo Amount' : 'Amount'}
          </label>
          <div className="flex gap-2">
            {AMOUNTS.map((a) => (
              <button
                key={a.value}
                onClick={() => setPooAmount(a.value)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pooAmount === a.value ? 'bg-baby-blue text-white' : 'bg-gray-100 text-text-light'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Poo Color */}
      {showPoo && (
        <div>
          <label className="block text-sm text-text-light mb-1">Color</label>
          <div className="flex gap-2 flex-wrap">
            {POO_COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => setPooColor(c.value)}
                className={`w-10 h-10 rounded-full border-2 transition-all ${
                  pooColor === c.value ? 'border-baby-blue scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: c.color }}
                title={c.label}
              />
            ))}
          </div>
        </div>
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
        <button onClick={handleSave} className="flex-1 py-2 rounded-lg bg-baby-blue text-white font-medium">
          Save
        </button>
      </div>
    </div>
  );
}
