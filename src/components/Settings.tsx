import { useState } from 'react';
import type { AppSettings } from '../types';
import { exportData, importData } from '../store/storage';

interface Props {
  settings: AppSettings;
  userId: string;
  babyId: string;
  onUpdate: (s: AppSettings) => void;
  onClose: () => void;
  onLogout: () => void;
}

export function Settings({ settings, userId, babyId, onUpdate, onClose, onLogout }: Props) {
  const [babyName, setBabyName] = useState(settings.babyName);
  const [milkTypes, setMilkTypes] = useState(settings.milkTypes);
  const [newMilkType, setNewMilkType] = useState('');

  const addMilkType = () => {
    const trimmed = newMilkType.trim();
    if (trimmed && !milkTypes.includes(trimmed)) {
      setMilkTypes([...milkTypes, trimmed]);
      setNewMilkType('');
    }
  };

  const removeMilkType = (t: string) => {
    setMilkTypes(milkTypes.filter((m) => m !== t));
  };

  const handleSave = () => {
    onUpdate({ babyName, milkTypes });
    onClose();
  };

  const handleExport = () => {
    const json = exportData(userId, babyId);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `b-track-${babyName}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const baby = importData(userId, reader.result as string);
          onUpdate(baby.settings);
          onClose();
        } catch {
          alert('Invalid data file');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Settings</h2>

      <div>
        <label className="block text-sm text-text-light mb-1">Baby Name</label>
        <input
          type="text"
          value={babyName}
          onChange={(e) => setBabyName(e.target.value)}
          className="w-full p-2 border border-border rounded-lg"
        />
      </div>

      <div>
        <label className="block text-sm text-text-light mb-1">Milk Types</label>
        <div className="flex gap-2 flex-wrap mb-2">
          {milkTypes.map((t) => (
            <span key={t} className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-sm">
              {t}
              <button onClick={() => removeMilkType(t)} className="text-red-400 hover:text-red-600 ml-1">
                &times;
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newMilkType}
            onChange={(e) => setNewMilkType(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addMilkType()}
            placeholder="Add milk type..."
            className="flex-1 p-2 border border-border rounded-lg"
          />
          <button onClick={addMilkType} className="px-4 py-2 bg-baby-blue text-white rounded-lg font-medium">
            Add
          </button>
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <label className="block text-sm text-text-light mb-2">Data</label>
        <div className="flex gap-2">
          <button onClick={handleExport} className="flex-1 py-2 rounded-lg bg-baby-green text-white font-medium">
            Export JSON
          </button>
          <button onClick={handleImport} className="flex-1 py-2 rounded-lg bg-baby-yellow text-text font-medium">
            Import JSON
          </button>
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button onClick={onClose} className="flex-1 py-2 rounded-lg bg-gray-100 text-text-light font-medium">
          Cancel
        </button>
        <button onClick={handleSave} className="flex-1 py-2 rounded-lg bg-baby-blue text-white font-medium">
          Save
        </button>
      </div>

      <div className="border-t border-border pt-4">
        <button
          onClick={onLogout}
          className="w-full py-2 rounded-lg bg-red-50 text-red-500 font-medium"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}
