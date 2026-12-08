import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) {
      navigate(role === 'agent' ? '/agent' : '/my-parcels', { replace: true });
    }
  }, [token, role, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, password, phone };

      const { ok, data } = await apiRequest(endpoint, {
        method: 'POST',
        body: payload,
      });

      if (!ok) {
        setError(data.message || 'Authentication failed');
        return;
      }

      login({ customer: data.customer, token: data.token });
      navigate(data.customer?.role === 'agent' ? '/agent' : '/my-parcels', { replace: true });
    } catch {
      setError('Unable to reach server. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail, demoPassword) {
    setMode('login');
    setError('');
    setEmail(demoEmail);
    setPassword(demoPassword);
  }

  return (
    <section className="auth-split">
      <div className="hero-showcase">
        <div>
          <span className="hero-badge">SWIFTPARCEL LOGISTICS PLATFORM</span>

          <h1 className="hero-title">
            Reliable courier booking & <span className="hero-gradient-text">real-time</span> hub tracking.
          </h1>
          <p className="hero-copy">
            Book shipments across operational regional hubs, view transparent pricing before
            dispatch, and track every transit milestone seamlessly.
          </p>
        </div>

        <div className="hero-visual-stage" aria-hidden="true">
          <svg viewBox="0 0 440 130" width="100%" height="130" fill="none">
            <defs>
              <linearGradient id="proRoute" x1="36" y1="90" x2="404" y2="90" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#4ade80" />
              </linearGradient>
            </defs>

            <path
              d="M36 90 C 125 22, 315 22, 404 90"
              stroke="url(#proRoute)"
              strokeWidth="2.8"
              strokeDasharray="6 6"
              className="dash-animate"
            />

            {/* Minimalist Isometric Parcel Box */}
            <g transform="translate(192, 16)">
              <polygon points="28,0 56,14 28,28 0,14" fill="#60a5fa" />
              <polygon points="0,14 28,28 28,58 0,44" fill="#2563eb" />
              <polygon points="56,14 28,28 28,58 56,44" fill="#1e40af" />
              <polygon points="21,4 35,11 17,20 3,13" fill="rgba(255,255,255,0.28)" />
            </g>

            <circle cx="36" cy="90" r="6" fill="#38bdf8" />
            <circle cx="36" cy="90" r="12" stroke="#38bdf8" strokeOpacity="0.3" strokeWidth="2" />
            <text x="16" y="118" fill="#bae6fd" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              ORIGIN HUB
            </text>

            <circle cx="404" cy="90" r="6" fill="#4ade80" />
            <circle cx="404" cy="90" r="12" stroke="#4ade80" strokeOpacity="0.3" strokeWidth="2" />
            <text x="352" y="118" fill="#bbf7d0" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              DELIVERED
            </text>
          </svg>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric">
            <strong>60s TTL</strong>
            <span>Cached Hub Queries</span>
          </div>
          <div className="hero-metric">
            <strong>1.5× Tier</strong>
            <span>Express Priority</span>
          </div>
          <div className="hero-metric">
            <strong>JWT + RBAC</strong>
            <span>Role-Verified API</span>
          </div>
        </div>
      </div>

      <div className="card card-elevated" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ marginBottom: '1.15rem' }}>
          <span className="eyebrow">
            <span className="live-dot" aria-hidden="true" />
            Account Portal
          </span>
          <h2 className="page-title" style={{ fontSize: '1.6rem' }}>
            {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create customer account'}
          </h2>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Access parcel booking, shipment tracking, or agent tools.'
              : 'Register to book shipments and track deliveries online.'}
          </p>
        </div>

        <div className="tabs" role="tablist">
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                className="input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sakshi Bechara"
                required
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@swiftparcel.in"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
          </div>

          {mode === 'register' && (
            <div className="field">
              <label htmlFor="phone">Phone (10 digits)</label>
              <input
                id="phone"
                className="input"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="demo-box">
          <span className="meta-label">Quick Demo Accounts (Seeded)</span>
          <div className="demo-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fillDemo('sakshi@swiftparcel.in', 'customer123')}
            >
              Fill Customer Account
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fillDemo('agent@swiftparcel.in', 'agent123')}
            >
              Fill Agent Account
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
