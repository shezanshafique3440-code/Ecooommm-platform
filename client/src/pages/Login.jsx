import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';

export default function Login() {
  const { user, loading, login, register } = useAuth();
  const location = useLocation();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({
    email: 'kapoorriya22@gmail.com',
    password: 'seller123',
    name: '',
    shopName: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (user) return <Navigate to={location.state?.from || '/'} replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'login') await login({ email: form.email, password: form.password });
      else await register(form);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-[380px]">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-white">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M5 7h14M5 12h14M5 17h9" />
            </svg>
          </div>
          <h1 className="mt-3 text-[20px] font-semibold text-ink">Esellerstore</h1>
          <p className="text-[12.5px] text-ink-mute">Seller panel</p>
        </div>

        <div className="card p-6">
          <div className="mb-5 flex rounded-md bg-canvas p-1">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError('');
                }}
                className={`flex-1 rounded px-3 py-1.5 text-[12.5px] font-medium capitalize transition ${
                  mode === m ? 'bg-white text-brand-600 shadow-card' : 'text-ink-soft'
                }`}
              >
                {m === 'login' ? 'Sign in' : 'Create shop'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <label className="block">
                  <span className="label">Your name</span>
                  <input className="field" value={form.name} onChange={set('name')} required />
                </label>
                <label className="block">
                  <span className="label">Shop name</span>
                  <input className="field" value={form.shopName} onChange={set('shopName')} required />
                </label>
              </>
            )}

            <label className="block">
              <span className="label">Email</span>
              <input className="field" type="email" value={form.email} onChange={set('email')} required />
            </label>

            <label className="block">
              <span className="label">Password</span>
              <input
                className="field"
                type="password"
                value={form.password}
                onChange={set('password')}
                required
              />
            </label>

            {error && <p className="text-[12px] text-danger">{error}</p>}

            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create shop'}
            </button>
          </form>

          {mode === 'login' && (
            <p className="mt-4 text-center text-[11.5px] text-ink-mute">
              Demo seller: kapoorriya22@gmail.com / seller123
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
