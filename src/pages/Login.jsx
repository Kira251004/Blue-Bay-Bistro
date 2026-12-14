import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function Login() {
  const { login, register } = useApp();
  const navigate = useNavigate(); // lets us change page from code
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false); // true while we wait for the server

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page

    // Quick check before asking the server
    if (email === '' || password === '' || (mode === 'register' && name === '')) {
      setError('Please fill in all the fields.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      // Sends the form to the backend: POST /api/auth/login or /api/auth/register
      const user = mode === 'login' ? await login(email, password) : await register(name, email, password);
      // Admins go to the dashboard, customers go to the menu
      navigate(user.role === 'admin' ? '/admin' : '/menu');
    } catch (err) {
      setError(err.message); // the backend's message, e.g. "Wrong email or password"
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setMode(mode === 'login' ? 'register' : 'login');
    setError('');
  }

  return (
    <div className="page narrow">
      <div className="card auth-card">
        <h1>{mode === 'login' ? 'Log in' : 'Create an account'}</h1>

        <form className="form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label>
              Name
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>

          {error && <div className="alert alert-error">{error}</div>}

          <button className="btn btn-full btn-large" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Sign up'}
          </button>
        </form>

        <p className="center">
          {mode === 'login' ? 'New here? ' : 'Already have an account? '}
          <button type="button" className="link-button" onClick={switchMode}>
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </button>
        </p>

        {mode === 'login' && (
          <div className="demo-box">
            <strong>Demo accounts (click to fill)</strong>
            <div className="demo-buttons">
              <button type="button" className="btn btn-small btn-outline" onClick={() => { setEmail('alex@srms.com'); setPassword('alex123'); }}>
                🙂 Customer (Alex)
              </button>
              <button type="button" className="btn btn-small btn-outline" onClick={() => { setEmail('admin@srms.com'); setPassword('admin123'); }}>
                👑 Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}