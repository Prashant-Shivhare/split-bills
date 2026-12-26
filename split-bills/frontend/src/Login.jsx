import { useState } from 'react';
import { api } from './api.js';
import { useRequest } from './useRequest.jsx';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('amit');
  const [password, setPassword] = useState('');
  const { busy, run, notice } = useRequest();

  function submit(e) {
    e.preventDefault();
    run(async () => {
      const { token, user } = await api('/login', { username, password });
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      onLogin(user);
    });
  }

  return (
    <main className="login-page">
      <section className="login-brand" aria-label="Split Bills introduction">
        <div className="brand-mark"><span>₹</span></div>
        <div>
          <p className="eyebrow light">SMART EXPENSE SHARING</p>
          <h1>Split the cost,<br />keep the memories.</h1>
          <p className="brand-copy">Track group expenses and settle balances in a few simple clicks.</p>
        </div>
        <div className="brand-visual" aria-hidden="true">
          <div className="balance-card">
            <span>Trip balance</span>
            <strong>₹2,450.00</strong>
            <div className="balance-track"><i /></div>
          </div>
          <div className="avatar-stack"><b>A</b><b>R</b><b>N</b><b>+2</b></div>
        </div>
      </section>

      <section className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <div className="mobile-brand"><div className="brand-mark"><span>₹</span></div><strong>Split Bills</strong></div>
          <div>
            <p className="eyebrow">WELCOME BACK</p>
            <h2>Sign in to your account</h2>
            <p className="muted">Enter your details to continue.</p>
          </div>
          <label>
            <span>Username</span>
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter your username" required autoComplete="username" />
          </label>
          <label>
            <span>Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required autoComplete="current-password" />
          </label>
          <button className="primary-button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <span aria-hidden="true">→</span></button>
          {notice}
        </form>
      </section>
    </main>
  );
}
