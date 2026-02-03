import { useState, useEffect } from 'react';
import { useAuth } from './hooks/useAuth';
import { useAppData } from './hooks/useAppData';
import { DiaperForm } from './components/DiaperForm';
import { FeedForm } from './components/FeedForm';
import { SleepForm } from './components/SleepForm';
import { MedsForm } from './components/MedsForm';
import { LogList } from './components/LogList';
import { Settings } from './components/Settings';
import { Login } from './components/Login';
import { Signup } from './components/Signup';
import { BabySelector } from './components/BabySelector';
import { migrateIfNeeded, getBabies, getActiveBaby, setActiveBaby, addBaby as addBabyStorage } from './store/storage';
import type { LogEntry } from './types';

type View = 'home' | 'diaper' | 'feed' | 'sleep' | 'meds' | 'settings';

function AppShell({ userId, onLogout }: { userId: string; onLogout: () => void }) {
  const [view, setView] = useState<View>('home');
  const [showBabySelector, setShowBabySelector] = useState(false);
  const [babiesVersion, setBabiesVersion] = useState(0);

  const babies = getBabies(userId);
  const activeBaby = getActiveBaby(userId);
  const babyId = activeBaby?.id ?? '';

  const { logs, settings, addLog, removeLog, updateSettings } = useAppData(userId, babyId);

  const handleSave = (log: LogEntry) => {
    addLog(log);
    setView('home');
  };

  const handleSwitchBaby = (newBabyId: string) => {
    setActiveBaby(userId, newBabyId);
    setBabiesVersion((v) => v + 1);
  };

  const handleAddBaby = (name: string) => {
    const baby = addBabyStorage(userId, name);
    setActiveBaby(userId, baby.id);
    setBabiesVersion((v) => v + 1);
  };

  // Force re-read when babies change
  void babiesVersion;

  if (!activeBaby) {
    return (
      <div className="max-w-md mx-auto min-h-screen flex flex-col items-center justify-center p-6">
        <div className="w-full bg-card rounded-2xl p-6 shadow-sm border border-border text-center">
          <span className="text-4xl">👶</span>
          <h2 className="text-lg font-bold mt-2">Add Your Baby</h2>
          <p className="text-sm text-text-light mt-1 mb-4">No baby profile yet. Let's create one.</p>
          <AddBabyInline
            onAdd={(name) => {
              const baby = addBabyStorage(userId, name);
              setActiveBaby(userId, baby.id);
              setBabiesVersion((v) => v + 1);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <button
          onClick={() => view === 'home' && setShowBabySelector(true)}
          className="text-lg font-bold flex items-center gap-1"
        >
          {view === 'home' && (
            <>
              {settings.babyName}'s Day
              {babies.length > 1 && <span className="text-xs text-text-light">&#9662;</span>}
            </>
          )}
          {view === 'diaper' && 'Diaper'}
          {view === 'feed' && 'Feed'}
          {view === 'sleep' && 'Sleep'}
          {view === 'meds' && 'Medicine'}
          {view === 'settings' && 'Settings'}
        </button>
        {view === 'home' && (
          <button
            onClick={() => setView('settings')}
            className="w-8 h-8 flex items-center justify-center text-text-light hover:text-text"
          >
            ⚙️
          </button>
        )}
      </header>

      {/* Content */}
      <main className="flex-1 p-4 pb-24">
        {view === 'home' && <LogList logs={logs} onRemove={removeLog} />}
        {view === 'diaper' && <DiaperForm onSave={handleSave} onCancel={() => setView('home')} />}
        {view === 'feed' && <FeedForm settings={settings} onSave={handleSave} onCancel={() => setView('home')} />}
        {view === 'sleep' && <SleepForm onSave={handleSave} onCancel={() => setView('home')} />}
        {view === 'meds' && <MedsForm onSave={handleSave} onCancel={() => setView('home')} />}
        {view === 'settings' && (
          <Settings
            settings={settings}
            userId={userId}
            babyId={babyId}
            onUpdate={updateSettings}
            onClose={() => setView('home')}
            onLogout={onLogout}
          />
        )}
      </main>

      {/* Bottom nav - only on home */}
      {view === 'home' && (
        <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border">
          <div className="max-w-md mx-auto flex justify-around py-2 pb-[env(safe-area-inset-bottom)]">
            <button
              onClick={() => setView('diaper')}
              className="flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg active:bg-gray-100"
            >
              <span className="text-2xl">🧷</span>
              <span className="text-xs text-text-light">Diaper</span>
            </button>
            <button
              onClick={() => setView('feed')}
              className="flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg active:bg-gray-100"
            >
              <span className="text-2xl">🍼</span>
              <span className="text-xs text-text-light">Feed</span>
            </button>
            <button
              onClick={() => setView('sleep')}
              className="flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg active:bg-gray-100"
            >
              <span className="text-2xl">😴</span>
              <span className="text-xs text-text-light">Sleep</span>
            </button>
            <button
              onClick={() => setView('meds')}
              className="flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg active:bg-gray-100"
            >
              <span className="text-2xl">💊</span>
              <span className="text-xs text-text-light">Meds</span>
            </button>
          </div>
        </nav>
      )}

      {/* Baby selector */}
      {showBabySelector && (
        <BabySelector
          babies={babies}
          activeBabyId={activeBaby.id}
          onSelect={handleSwitchBaby}
          onAddBaby={handleAddBaby}
          onClose={() => setShowBabySelector(false)}
        />
      )}
    </div>
  );
}

function AddBabyInline({ onAdd }: { onAdd: (name: string) => void }) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) onAdd(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Baby's name"
        autoFocus
        className="flex-1 p-3 border border-border rounded-lg"
        required
      />
      <button
        type="submit"
        className="px-4 py-2 bg-baby-blue text-white rounded-lg font-medium"
      >
        Add
      </button>
    </form>
  );
}

function App() {
  const { isLoggedIn, userId, authView, setAuthView, login, logout } = useAuth();

  useEffect(() => {
    migrateIfNeeded();
  }, []);

  if (!isLoggedIn || !userId) {
    if (authView === 'signup') {
      return <Signup onSignup={login} onSwitchToLogin={() => setAuthView('login')} />;
    }
    return <Login onLogin={login} onSwitchToSignup={() => setAuthView('signup')} />;
  }

  return <AppShell userId={userId} onLogout={logout} />;
}

export default App;
