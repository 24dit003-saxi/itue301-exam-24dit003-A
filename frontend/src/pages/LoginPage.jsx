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

        {/* Clean Isometric Route Arc Graphic (Origin Hub -> Parcel -> Delivered) */}
        <div className="hero-visual-stage" aria-hidden="true">
          <svg viewBox="0 0 440 150" width="100%" height="150" fill="none">
            <defs>
              <linearGradient id="proArc" x1="40" y1="106" x2="400" y2="106" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="50%" stopColor="#9ae68f" />
                <stop offset="100%" stopColor="#6ee7b7" />
              </linearGradient>
              <linearGradient id="cubeTop" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#9ae68f" />
                <stop offset="100%" stopColor="#6ee7b7" />
              </linearGradient>
            </defs>

            <ellipse cx="220" cy="102" rx="165" ry="34" stroke="rgba(147,197,253,0.14)" strokeWidth="1" />

            <path
              d="M44 106 C 130 24, 310 24, 396 106"
              stroke="url(#proArc)"
              strokeWidth="3"
              strokeDasharray="6 6"
              className="dash-animate"
            />

            {/* Clean Centered Isometric Parcel Cube */}
            <g transform="translate(188, 18)">
              <polygon points="32,0 64,16 32,32 0,16" fill="url(#cubeTop)" />
              <polygon points="0,16 32,32 32,68 0,52" fill="#2563eb" />
              <polygon points="64,16 32,32 32,68 64,52" fill="#1e3a8a" />
              <polygon points="24,4 40,12 19,23 3,15" fill="rgba(255,255,255,0.35)" />
            </g>

            <circle cx="44" cy="106" r="6.5" fill="#60a5fa" />
            <circle cx="44" cy="106" r="13" stroke="#60a5fa" strokeOpacity="0.32" strokeWidth="2" />
            <text x="16" y="136" fill="#bfdbfe" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              ORIGIN HUB
            </text>

            <circle cx="396" cy="106" r="6.5" fill="#6ee7b7" />
            <circle cx="396" cy="106" r="13" stroke="#6ee7b7" strokeOpacity="0.32" strokeWidth="2" />
            <text x="342" y="136" fill="#a7f3d0" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              DELIVERED
            </text>
          </svg>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric">
            <strong>4 Regional Hubs</strong>
            <span>City-to-City Dispatch</span>
          </div>
          <div className="hero-metric">
            <strong>1.5× Express</strong>
            <span>Priority Delivery Tier</span>
          </div>
          <div className="hero-metric">
            <strong>Live Tracking</strong>
            <span>Real-Time Updates</span>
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
