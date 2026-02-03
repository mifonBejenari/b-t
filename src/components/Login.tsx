import { useState } from 'react';
import { findUserByEmail, validatePin } from '../store/storage';

interface Props {
  onLogin: (userId: string) => void;
  onSwitchToSignup: () => void;
}

export function Login({ onLogin, onSwitchToSignup }: Props) {
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const user = findUserByEmail(email.trim().toLowerCase());
    if (!user) {
      setError('No account found with that email');
      return;
    }

    if (!validatePin(user.profile.id, pin)) {
      setError('Incorrect PIN');
      return;
    }

    onLogin(user.profile.id);
  };

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full bg-card rounded-2xl p-6 shadow-sm border border-border">
        <div className="text-center mb-6">
          <span className="text-4xl">👶</span>
          <h1 className="text-xl font-bold mt-2">Baby Tracker</h1>
          <p className="text-sm text-text-light mt-1">Log in to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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

          {error && (
            <p className="text-sm text-red-500 text-center">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-baby-blue text-white rounded-lg font-semibold"
          >
            Log In
          </button>
        </form>

        <p className="text-center text-sm text-text-light mt-4">
          Don't have an account?{' '}
          <button
            onClick={onSwitchToSignup}
            className="text-baby-blue font-medium"
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
}
