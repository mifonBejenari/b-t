import { useState } from 'react';
import {
  findUserByEmail,
  createUser,
  addBaby,
  setActiveBaby,
  setSession,
} from '../store/storage';

interface Props {
  onSignup: (userId: string) => void;
  onSwitchToLogin: () => void;
}

export function Signup({ onSignup, onSwitchToLogin }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [babyName, setBabyName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim().toLowerCase();

    if (findUserByEmail(trimmedEmail)) {
      setError('An account with this email already exists');
      return;
    }

    if (pin.length !== 4) {
      setError('PIN must be 4 digits');
      return;
    }

    if (pin !== pinConfirm) {
      setError('PINs do not match');
      return;
    }

    if (!babyName.trim()) {
      setError('Please enter your baby\'s name');
      return;
    }

    const user = createUser(name.trim(), trimmedEmail, pin);
    const baby = addBaby(user.profile.id, babyName.trim());
    setActiveBaby(user.profile.id, baby.id);
    setSession(user.profile.id);
    onSignup(user.profile.id);
  };

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full bg-card rounded-2xl p-6 shadow-sm border border-border">
        <div className="text-center mb-6">
          <span className="text-4xl">👶</span>
          <h1 className="text-xl font-bold mt-2">Create Account</h1>
          <p className="text-sm text-text-light mt-1">Start tracking your baby</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-text-light mb-1">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mom / Dad / Caregiver"
              className="w-full p-3 border border-border rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-text-light mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full p-3 border border-border rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-text-light mb-1">PIN</label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="4-digit PIN"
              inputMode="numeric"
              maxLength={4}
              className="w-full p-3 border border-border rounded-lg text-center tracking-[0.5em]"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-text-light mb-1">Confirm PIN</label>
            <input
              type="password"
              value={pinConfirm}
              onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="Re-enter PIN"
              inputMode="numeric"
              maxLength={4}
              className="w-full p-3 border border-border rounded-lg text-center tracking-[0.5em]"
              required
            />
          </div>

          <div className="border-t border-border pt-4">
            <label className="block text-sm text-text-light mb-1">Baby's Name</label>
            <input
              type="text"
              value={babyName}
              onChange={(e) => setBabyName(e.target.value)}
              placeholder="Your little one's name"
              className="w-full p-3 border border-border rounded-lg"
              required
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 text-center">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-baby-blue text-white rounded-lg font-semibold"
          >
            Create Account
          </button>
        </form>

        <p className="text-center text-sm text-text-light mt-4">
          Already have an account?{' '}
          <button
            onClick={onSwitchToLogin}
            className="text-baby-blue font-medium"
          >
            Log In
          </button>
        </p>
      </div>
    </div>
  );
}
