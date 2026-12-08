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
            SWIFTPARCEL REGIONAL NETWORK
          </span>

          <h1 className="hero-title">
            Good parcels are <span className="hero-gradient-text">on their way.</span>
          </h1>
          <p className="hero-copy">
            Book shipments across operational hubs, preview transparent fares, and track every
            delivery checkpoint in real time.
          </p>
        </div>

        {/* Parcel-Club Inspired Kraft Parcel + Volt-Lime Map Illustration */}
        <div className="hero-visual-stage" aria-hidden="true">
          <svg viewBox="0 0 460 175" width="100%" height="175" fill="none">
            {/* Subtle Map Grid Lines */}
            <path d="M0 44 H460 M0 88 H460 M0 132 H460 M92 0 V175 M184 0 V175 M276 0 V175 M368 0 V175" stroke="rgba(147,197,253,0.09)" strokeWidth="1" />

            {/* Volt Lime Zigzag Delivery Path (Left Map Card style) */}
            <path
              d="M36 128 L96 86 L152 104 L214 54"
              stroke="#dcff3a"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="7 6"
              className="dash-animate"
            />
            <circle cx="36" cy="128" r="7" fill="#dcff3a" />
            <circle cx="36" cy="128" r="13" stroke="#dcff3a" strokeOpacity="0.35" strokeWidth="2" />

            {/* Kraft Cardboard Box with Neon Volt Label (Centerpiece) */}
            <g transform="translate(230, 22)">
              <polygon points="62,0 130,22 68,46 0,24" fill="#eec995" stroke="#b98b4e" strokeWidth="1.4" />
              <polygon points="0,24 68,46 68,112 0,90" fill="#d9aa6e" stroke="#a67942" strokeWidth="1.4" />
              <polygon points="68,46 130,22 130,88 68,112" fill="#c79558" stroke="#996d38" strokeWidth="1.4" />
              {/* Volt-Lime Sticker */}
              <polygon points="84,8 108,16 92,22 68,14" fill="#dcff3a" />
              {/* Brand Stamp */}
              <text x="16" y="72" transform="skewY(18)" fill="#0e2968" fontFamily="Outfit, sans-serif" fontWeight="800" fontSize="13">
                SWIFTPARCEL
              </text>
              {/* Action Sparks */}
              <line x1="-18" y1="32" x2="-6" y2="38" stroke="#dcff3a" strokeWidth="3" strokeLinecap="round" />
              <line x1="-22" y1="52" x2="-8" y2="52" stroke="#dcff3a" strokeWidth="3" strokeLinecap="round" />
              <line x1="-16" y1="70" x2="-5" y2="64" stroke="#dcff3a" strokeWidth="3" strokeLinecap="round" />
            </g>

            {/* Cream Pickup Code Mini Card (Right) */}
            <g transform="translate(375, 22)">
              <rect x="0" y="0" width="72" height="86" rx="10" fill="#fff8e6" stroke="#dcff3a" strokeWidth="2" />
              <rect x="14" y="12" width="44" height="44" rx="4" fill="#091534" fillOpacity="0.08" stroke="#091534" strokeWidth="1.5" />
              <rect x="20" y="18" width="12" height="12" fill="#0e2968" />
              <rect x="40" y="18" width="12" height="12" fill="#0e2968" />
              <rect x="20" y="38" width="12" height="12" fill="#0e2968" />
              <rect x="38" y="36" width="14" height="14" fill="#0e2968" />
              <text x="36" y="74" textAnchor="middle" fill="#091534" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="11">
                SP-7K3
              </text>
            </g>
          </svg>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric">
            <strong>60s Cache</strong>
            <span>In-Memory Hub Reads</span>
          </div>
          <div className="hero-metric">
            <strong>1.5× Tier</strong>
            <span>Express Priority</span>
          </div>
          <div className="hero-metric">
            <strong>JWT + RBAC</strong>
            <span>Protected API</span>
          </div>
        </div>
      </div>

      <div className="card card-elevated" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ marginBottom: '1.15rem' }}>
          <span className="eyebrow">
            <span className="live-dot" aria-hidden="true" />
            Account Portal
          </span>
          <h2 className="page-title" style={{ fontSize: '1.65rem' }}>
            {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create customer account'}
          </h2>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Access parcel booking, shipment tracking, or agent tools.'
              : 'Register to book shipments and track deliveries live.'}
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
            {loading ? 'Signing in...' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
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
