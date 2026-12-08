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
            SWIFTPARCEL ADVENTURE EXPRESS
          </span>

          <h1 className="hero-title">
            Send happy parcels, <span className="hero-gradient-text">zooming</span> hub to home!
          </h1>
          <p className="hero-copy">
            Move your cursor to fly a parcel! Book shipments across bright regional hubs, see
            instant pricing, and watch every delivery step live.
          </p>
        </div>

        {/* Vibrant Playful Daytime Courier Illustration */}
        <div className="hero-visual-stage" aria-hidden="true">
          <svg viewBox="0 0 460 185" width="100%" height="185" fill="none">
            <defs>
              <linearGradient id="skyBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e0f2fe" />
                <stop offset="100%" stopColor="#f0f9ff" />
              </linearGradient>
            </defs>

            <rect width="460" height="185" rx="14" fill="url(#skyBg)" />

            {/* Sun & Fluffy Clouds */}
            <circle cx="408" cy="36" r="22" fill="#fde047" />
            <circle cx="408" cy="36" r="30" fill="#fef08a" fillOpacity="0.45" />
            <g className="cloud-float">
              <ellipse cx="95" cy="36" rx="28" ry="12" fill="#ffffff" />
              <circle cx="85" cy="30" r="12" fill="#ffffff" />
              <circle cx="105" cy="31" r="10" fill="#ffffff" />
            </g>
            <g className="cloud-float">
              <ellipse cx="268" cy="28" rx="22" ry="9" fill="#ffffff" />
              <circle cx="262" cy="23" r="9" fill="#ffffff" />
            </g>

            {/* Mint Hills */}
            <path d="M0 142 Q 115 102 240 140 T 460 132 L 460 185 L 0 185 Z" fill="#6ee7b7" />
            <path d="M0 155 Q 150 125 320 154 T 460 148 L 460 185 L 0 185 Z" fill="#34d399" />

            {/* Winding Road */}
            <rect x="0" y="152" width="460" height="24" fill="#334155" />
            <line x1="0" y1="164" x2="460" y2="164" stroke="#fde047" strokeWidth="3" strokeDasharray="14 10" className="dash-animate" />

            {/* Origin Hub Warehouse (Left) */}
            <g transform="translate(22, 82)">
              <rect x="0" y="18" width="66" height="52" rx="6" fill="#2563eb" />
              <polygon points="-4,18 33,0 70,18" fill="#ff6b35" />
              <rect x="18" y="38" width="30" height="32" rx="4" fill="#dbeafe" />
              <text x="33" y="31" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="800">HUB</text>
            </g>

            {/* Flying Dashed Rainbow Route */}
            <path
              d="M92 98 C 165 36, 295 36, 368 98"
              stroke="#ec4899"
              strokeWidth="3"
              strokeDasharray="6 6"
              className="dash-animate"
            />

            {/* Cute Delivery Truck on the Road */}
            <g transform="translate(185, 114)" className="truck-ride">
              <rect x="0" y="6" width="58" height="32" rx="7" fill="#ff6b35" />
              <path d="M58 14 H76 L84 24 V38 H58 V14 Z" fill="#fbbf24" />
              <rect x="63" y="18" width="13" height="8" rx="2" fill="#e0f2fe" />
              <rect x="10" y="13" width="38" height="16" rx="4" fill="#fff7ed" />
              <text x="29" y="24" textAnchor="middle" fill="#ea580c" fontSize="8" fontWeight="800">SWIFT</text>
              <circle cx="17" cy="40" r="8" fill="#0f172a" />
              <circle cx="17" cy="40" r="3.5" fill="#e2e8f0" />
              <circle cx="70" cy="40" r="8" fill="#0f172a" />
              <circle cx="70" cy="40" r="3.5" fill="#e2e8f0" />
            </g>

            {/* Destination Home (Right) */}
            <g transform="translate(366, 86)">
              <rect x="4" y="22" width="58" height="44" rx="6" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
              <polygon points="-2,22 33,-2 68,22" fill="#ec4899" />
              <rect x="24" y="40" width="18" height="26" rx="3" fill="#0ea5e9" />
              <circle cx="38" cy="53" r="2" fill="#fde047" />
            </g>
          </svg>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric">
            <strong>Super Fast</strong>
            <span>60s Cached Hubs</span>
          </div>
          <div className="hero-metric">
            <strong>1.5× Zoom</strong>
            <span>Express Priority</span>
          </div>
          <div className="hero-metric">
            <strong>Safe & Live</strong>
            <span>Instant Tracking</span>
          </div>
        </div>
      </div>

      <div className="card card-elevated" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ marginBottom: '1.15rem' }}>
          <span className="eyebrow">
            <span className="live-dot" aria-hidden="true" />
            Welcome Aboard
          </span>
          <h2 className="page-title" style={{ fontSize: '1.75rem' }}>
            {mode === 'login' ? 'Sign in to SwiftParcel' : 'Create your account'}
          </h2>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Jump in to send parcels or check live delivery progress!'
              : 'Sign up in seconds and ship your first parcel today.'}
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
            {loading ? 'Zooming in...' : mode === 'login' ? 'Sign In & Go →' : 'Create Account →'}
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
