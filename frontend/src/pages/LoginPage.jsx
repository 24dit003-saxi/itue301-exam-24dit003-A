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
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            SwiftParcel Regional Logistics Platform
          </span>

          <h1 className="hero-title">Ship smarter, track every hub in real time.</h1>
          <p className="hero-copy">
            Instant courier booking with live fare estimation, protected customer portals, and
            role-verified delivery agent status updates.
          </p>
        </div>

        <div className="hero-route-graphic" aria-hidden="true">
          <svg viewBox="0 0 380 86" width="100%" height="86" fill="none">
            <path
              d="M28 58 C 110 12, 260 12, 352 58"
              stroke="url(#routeGrad)"
              strokeWidth="3"
              strokeDasharray="6 6"
              className="dash-animate"
            />
            <defs>
              <linearGradient id="routeGrad" x1="28" y1="58" x2="352" y2="58" gradientUnits="userSpaceOnUse">
                <stop stopColor="#38bdf8" />
                <stop offset="1" stopColor="#818cf8" />
              </linearGradient>
            </defs>
            <circle cx="28" cy="58" r="8" fill="#38bdf8" />
            <circle cx="28" cy="58" r="14" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="2" />
            <circle cx="190" cy="24" r="7" fill="#fbbf24" />
            <circle cx="352" cy="58" r="8" fill="#4ade80" />
            <circle cx="352" cy="58" r="14" stroke="#4ade80" strokeOpacity="0.35" strokeWidth="2" />
            <text x="12" y="80" fill="#cbd5e1" fontSize="10" fontWeight="700">ORIGIN HUB</text>
            <text x="160" y="13" fill="#fde68a" fontSize="10" fontWeight="700">IN-TRANSIT</text>
            <text x="312" y="80" fill="#bbf7d0" fontSize="10" fontWeight="700">DELIVERED</text>
          </svg>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric">
            <strong>60s TTL</strong>
            <span>Cached Hub Queries</span>
          </div>
          <div className="hero-metric">
            <strong>1.5x</strong>
            <span>Express Priority Tier</span>
          </div>
          <div className="hero-metric">
            <strong>JWT + RBAC</strong>
            <span>Role-Verified API</span>
          </div>
        </div>
      </div>

      <div className="card card-elevated" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ marginBottom: '1.15rem' }}>
          <span className="eyebrow">Account Portal</span>
          <h2 className="page-title" style={{ fontSize: '1.55rem' }}>
            {mode === 'login' ? 'Sign in to continue' : 'Create customer account'}
          </h2>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Access your bookings, live tracking, or agent operations.'
              : 'Register in seconds to book and track your shipments.'}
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
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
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
