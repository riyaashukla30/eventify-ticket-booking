import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import Message from '../components/Message.jsx';

const COPY = {
  login: { title: 'Welcome back', button: 'Log in', other: '/register', prompt: 'New here? Create an account' },
  register: { title: 'Join Eventify', button: 'Create account', other: '/login', prompt: 'Have an account? Log in' },
};

export default function AuthPage({ mode }) {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const copy = COPY[mode];

  if (user) return <Navigate to="/" replace />;

  const bind = (name) => ({
    id: name,
    required: true,
    className: 'field',
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      login(await api[mode](form));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="grid items-center gap-10 py-6 md:grid-cols-2">
      <section>
        <h1 className="font-display text-5xl leading-tight font-extrabold sm:text-6xl">
          Your next <span className="bg-gradient-to-r from-fuchsia-400 to-orange-300 bg-clip-text text-transparent">unforgettable</span> night starts here.
        </h1>
        <p className="mt-5 max-w-md text-lg text-slate-400">Concerts, conferences, match days and theatre. Pick your seats in seconds.</p>
        <p className="mt-6 text-4xl" aria-hidden="true">🎸 🏏 🎭 🎤 💡</p>
      </section>

      <form onSubmit={submit} className="panel w-full max-w-md space-y-4 justify-self-center p-7">
        <h2 className="font-display text-2xl font-extrabold">{copy.title}</h2>
        <Message>{error}</Message>
        {mode === 'register' && (
          <div><label className="label" htmlFor="name">Name</label><input {...bind('name')} autoComplete="name" /></div>
        )}
        <div><label className="label" htmlFor="email">Email</label><input {...bind('email')} type="email" autoComplete="email" /></div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input {...bind('password')} type="password" minLength={mode === 'register' ? 6 : undefined} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} />
        </div>
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : copy.button}</button>
        <Link to={copy.other} className="block text-center text-sm text-fuchsia-300 hover:underline">{copy.prompt}</Link>
      </form>
    </div>
  );
}
