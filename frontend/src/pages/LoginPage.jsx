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
          <span className="hero-badge">
            <span className="live-dot" aria-hidden="true" />
            SWIFTPARCEL OS · LIVE TELEMETRY
          </span>

          <h1 className="hero-title">
            Courier logistics, <span className="hero-gradient-text">re-engineered</span> for speed.
          </h1>
          <p className="hero-copy">
            Book shipments across operational regional hubs, compute live express fares, and track
            every transit checkpoint in real time.
          </p>
        </div>

        <div className="hero-visual-stage" aria-hidden="true">
          <svg viewBox="0 0 460 175" width="100%" height="175" fill="none">
            <defs>
              <linearGradient id="isoTop" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#818cf8" />
              </linearGradient>
              <linearGradient id="isoLeft" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1d4ed8" />
                <stop offset="100%" stopColor="#1e1b4b" />
              </linearGradient>
              <linearGradient id="isoRight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#312e81" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="arcGrad" x1="40" y1="125" x2="420" y2="125" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="50%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#4ade80" />
              </linearGradient>
            </defs>

            {/* Subtle grid rings */}
            <ellipse cx="230" cy="116" rx="180" ry="42" stroke="rgba(148,163,184,0.14)" strokeWidth="1" />
            <ellipse cx="230" cy="116" rx="115" ry="26" stroke="rgba(56,189,248,0.18)" strokeWidth="1" />

            {/* Route arc */}
            <path
              d="M48 124 C 125 32, 335 32, 412 124"
              stroke="url(#arcGrad)"
              strokeWidth="2.8"
              strokeDasharray="6 6"
              className="dash-animate"
            />

            {/* Isometric 3D Parcel Cube at Center */}
            <g transform="translate(185, 22)">
              <polygon points="45,0 90,24 45,48 0,24" fill="url(#isoTop)" />
              <polygon points="0,24 45,48 45,96 0,72" fill="url(#isoLeft)" />
              <polygon points="90,24 45,48 45,96 90,72" fill="url(#isoRight)" />
              {/* Ribbon tape */}
              <polygon points="36,5 54,14 27,29 9,19" fill="rgba(255,255,255,0.28)" />
              <polygon points="18,33 27,38 27,68 18,63" fill="rgba(255,255,255,0.2)" />
            </g>

            {/* Hub Nodes */}
            <circle cx="48" cy="124" r="7" fill="#22d3ee" />
            <circle cx="48" cy="124" r="14" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="2" />
            <text x="20" y="154" fill="#bae6fd" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              HUB: AMD
            </text>

            <circle cx="230" cy="54" r="5" fill="#fbbf24" />
            <rect x="190" y="128" width="80" height="22" rx="11" fill="rgba(251,191,36,0.15)" stroke="rgba(251,191,36,0.45)" />
            <text x="230" y="142" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              EXPRESS 1.5X
            </text>

            <circle cx="412" cy="124" r="7" fill="#4ade80" />
            <circle cx="412" cy="124" r="14" stroke="#4ade80" strokeOpacity="0.35" strokeWidth="2" />
            <text x="368" y="154" fill="#bbf7d0" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              DELIVERED
            </text>
          </svg>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric">
            <strong>60s Cache</strong>
            <span>In-Memory Hub Reads</span>
          </div>
          <div className="hero-metric">
            <strong>Async SMS</strong>
            <span>EventEmitter Queue</span>
          </div>
          <div className="hero-metric">
            <strong>JWT + RBAC</strong>
            <span>Protected Pipelines</span>
          </div>
        </div>
      </div>

      <div className="card card-elevated" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ marginBottom: '1.2rem' }}>
          <span className="eyebrow">
            <span className="live-dot" aria-hidden="true" />
            Access Console
          </span>
          <h2 className="page-title" style={{ fontSize: '1.65rem' }}>
            {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create customer account'}
          </h2>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Authenticate to book shipments, cancel parcels, or manage hubs.'
              : 'Register for instant courier booking and real-time parcel tracking.'}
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
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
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
