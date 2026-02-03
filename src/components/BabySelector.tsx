import { useState } from 'react';
import type { Baby } from '../types';

interface Props {
  babies: Baby[];
  activeBabyId: string | null;
  onSelect: (babyId: string) => void;
  onAddBaby: (name: string) => void;
  onClose: () => void;
}

export function BabySelector({ babies, activeBabyId, onSelect, onAddBaby, onClose }: Props) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const handleAdd = () => {
    const trimmed = newName.trim();
    if (trimmed) {
      onAddBaby(trimmed);
      setNewName('');
      setAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 z-20 flex items-end justify-center" onClick={onClose}>
      <div
        className="max-w-md w-full bg-card rounded-t-2xl p-4 pb-[env(safe-area-inset-bottom)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Switch Baby</h2>
          <button onClick={onClose} className="text-text-light text-xl px-2">&times;</button>
        </div>

        <div className="space-y-2 mb-4">
          {babies.map((baby) => (
            <button
              key={baby.id}
              onClick={() => { onSelect(baby.id); onClose(); }}
              className={`w-full text-left px-4 py-3 rounded-xl flex items-center justify-between ${
                baby.id === activeBabyId
                  ? 'bg-baby-blue/10 border-2 border-baby-blue'
                  : 'bg-gray-50 border-2 border-transparent'
              }`}
            >
              <span className="font-medium">{baby.name}</span>
              {baby.id === activeBabyId && (
                <span className="text-baby-blue text-sm font-medium">Active</span>
              )}
            </button>
          ))}
        </div>

        {adding ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="Baby's name"
              autoFocus
              className="flex-1 p-3 border border-border rounded-lg"
            />
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-baby-blue text-white rounded-lg font-medium"
            >
              Add
            </button>
            <button
              onClick={() => { setAdding(false); setNewName(''); }}
              className="px-3 py-2 bg-gray-100 rounded-lg text-text-light"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="w-full py-3 rounded-xl border-2 border-dashed border-border text-text-light font-medium"
          >
            + Add Baby
          </button>
        )}
      </div>
    </div>
  );
}
