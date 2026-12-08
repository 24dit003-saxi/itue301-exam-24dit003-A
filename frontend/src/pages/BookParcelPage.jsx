import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const WEIGHT_PRESETS = ['0.5', '1', '2', '5', '10'];

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const { ok, data } = await apiRequest('/api/v1/hubs');
        if (active && ok && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        if (active) {
          setError('Failed to load origin hubs.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  // Derived directly during render from state values (never stored in separate state)
  const numericWeight = Number(weightKg);
  const hasValidWeight = Number.isFinite(numericWeight) && numericWeight >= 0.1;
  const baseFare = hasValidWeight ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = hasValidWeight
    ? Math.round(baseFare * (serviceType === 'express' ? 1.5 : 1))
    : 0;
  const selectedHub = hubs.find((h) => h._id === originHubId);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const { status, ok, data } = await apiRequest('/api/v1/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        },
      });

      if (status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!ok) {
        setError(data.message || 'Unable to book parcel');
        return;
      }

      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('2');
      setServiceType('standard');
    } catch {
      setError('Network error while booking parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="eyebrow">
            <span className="live-dot" aria-hidden="true" />
            Ready to Ship
          </span>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Pick your starting hub, destination city, and see your parcel grow and price live!
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-outline">
          View My Parcels →
        </Link>
      </div>

      <div className="book-grid">
        <div className="card card-elevated">
          {error && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          {bookedParcel && (
            <div className="alert alert-success" role="status" style={{ marginBottom: '1rem' }}>
              <strong>Parcel Booked!</strong> Tracking ID:{' '}
              <code>{bookedParcel.trackingId}</code> · Charge: ₹{bookedParcel.charge}{' '}
              <Link to="/my-parcels" style={{ textDecoration: 'underline', marginLeft: '0.45rem' }}>
                Track parcel →
              </Link>
            </div>
          )}

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="originHub">Origin Hub</label>
              <select
                id="originHub"
                className="select"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                required
              >
                <option value="">
                  {hubsLoading ? 'Loading hubs...' : 'Select an origin hub'}
                </option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.pincode})
                    {!hub.isOperational ? ' [Non-Operational]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="destinationCity">Destination City</label>
              <input
                id="destinationCity"
                className="input"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Mumbai, Bengaluru, Delhi"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="weightKg">Parcel Weight (kg)</label>
              <input
                id="weightKg"
                className="input"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="0.1 - 30 kg"
                required
              />
              <div className="weight-presets">
                {WEIGHT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`preset-chip ${String(weightKg) === preset ? 'active' : ''}`}
                    onClick={() => setWeightKg(preset)}
                  >
                    {preset} kg
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Service Type</label>
              <div className="radio-group">
                <label className={`radio-card ${serviceType === 'standard' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="serviceType"
                    value="standard"
                    checked={serviceType === 'standard'}
                    onChange={(e) => setServiceType(e.target.value)}
                  />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.3">
                        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                      </svg>
                      Standard
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                      1.0× friendly rate
                    </div>
                  </div>
                </label>

                <label className={`radio-card ${serviceType === 'express' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="serviceType"
                    value="express"
                    checked={serviceType === 'express'}
                    onChange={(e) => setServiceType(e.target.value)}
                  />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="#f59e0b">
                        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
                      </svg>
                      Express Rocket
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                      1.5× super speed
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <div className="estimate-box" aria-live="polite">
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.98rem' }}>
                  Estimated charge: ₹{estimatedCharge}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                  (₹50 + ₹20 × {hasValidWeight ? numericWeight : 0} kg)
                  {serviceType === 'express' ? ' × 1.5' : ''}
                </div>
              </div>
              <div className="estimate-value">₹{estimatedCharge}</div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting || hubsLoading}>
              {submitting ? 'Sending Parcel...' : 'Confirm & Book Parcel →'}
            </button>
          </form>
        </div>

        <aside className="card receipt-card">
          <span className="eyebrow">Live Parcel Visualizer</span>
          <h2 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '1.3rem' }}>
            Dispatch Preview
          </h2>

          <div className="route-preview-box" aria-hidden="true">
            <svg viewBox="0 0 320 92" width="100%" height="92" fill="none">
              <path
                d="M28 60 L105 32 L215 44 L292 60"
                stroke="#6ee7b7"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="6 6"
                className="dash-animate"
              />
              <circle cx="28" cy="60" r="6" fill="#9ae68f" />
              <circle cx="292" cy="60" r="6" fill="#6ee7b7" />
              <g transform="translate(142, 16)">
                <polygon points="18,0 36,9 18,18 0,9" fill="#eec995" />
                <polygon points="0,9 18,18 18,34 0,25" fill="#d9aa6e" />
                <polygon points="36,9 18,18 18,34 36,25" fill="#c79558" />
                <polygon points="21,3 29,6 24,8 16,5" fill="#9ae68f" />
              </g>
              <text x="12" y="84" fill="#9ae68f" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                {(selectedHub?.city || 'ORIGIN').toUpperCase().slice(0, 12)}
              </text>
              <text x="308" y="84" textAnchor="end" fill="#ffffff" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                {(destinationCity.trim() || 'DESTINATION').toUpperCase().slice(0, 12)}
              </text>
            </svg>
          </div>

          <div className="cream-ticket">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.7 }}>
                  Estimated Dispatch Fare
                </div>
                <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0e2968' }}>
                  ₹{estimatedCharge}
                </div>
              </div>
              <span
                style={{
                  background: '#091534',
                  color: '#9ae68f',
                  padding: '0.32rem 0.7rem',
                  borderRadius: '999px',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                }}
              >
                {serviceType === 'express' ? '1.5× EXPRESS' : 'STANDARD'}
              </span>
            </div>
          </div>

          <div className="receipt-row">
            <span>Origin Hub</span>
            <strong>{selectedHub ? selectedHub.city : '—'}</strong>
          </div>
          <div className="receipt-row">
            <span>Destination</span>
            <strong>{destinationCity.trim() || '—'}</strong>
          </div>
          <div className="receipt-row">
            <span>Weight</span>
            <strong className="mono">{hasValidWeight ? `${numericWeight} kg` : '—'}</strong>
          </div>
          <div className="receipt-row">
            <span>Base + Weight Fee</span>
            <strong className="mono">₹{Math.round(baseFare)}</strong>
          </div>
          <div className="receipt-row">
            <span>Express Multiplier</span>
            <strong className="mono">{serviceType === 'express' ? '1.5×' : '1.0×'}</strong>
          </div>

          <div className="receipt-total">
            <span style={{ color: 'var(--ink-secondary)', fontWeight: 700 }}>Estimated Total</span>
            <span className="display-font" style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--blue)' }}>
              ₹{estimatedCharge}
            </span>
          </div>

          <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: '1rem', marginBottom: 0 }}>
            Final fare and tracking ID are calculated safely by the Express server on booking.
          </p>
        </aside>
      </div>
    </section>
  );
}
