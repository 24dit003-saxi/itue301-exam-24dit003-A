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
          <span className="eyebrow">New Dispatch</span>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Select an operational hub, set weight & priority tier, and review live fare calculation.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-outline">
          View My Parcels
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
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Standard</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                      1.0× base rate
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
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Express Priority</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                      1.5× priority rate
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <div className="estimate-box" aria-live="polite">
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                  Estimated charge: ₹{estimatedCharge}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  (₹50 + ₹20 × {hasValidWeight ? numericWeight : 0} kg)
                  {serviceType === 'express' ? ' × 1.5' : ''}
                </div>
              </div>
              <div className="estimate-value">₹{estimatedCharge}</div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting || hubsLoading}>
              {submitting ? 'Booking Parcel...' : 'Confirm & Book Parcel'}
            </button>
          </form>
        </div>

        <aside className="card receipt-card">
          <span className="eyebrow" style={{ color: '#7dd3fc' }}>
            Live Fare Summary
          </span>
          <h2 style={{ marginTop: 0, marginBottom: '0.9rem', fontSize: '1.2rem' }}>
            Dispatch Preview
          </h2>

          <div className="route-preview-box" aria-hidden="true">
            <svg viewBox="0 0 300 68" width="100%" height="68" fill="none">
              <path
                d="M26 42 Q 150 6 274 42"
                stroke={serviceType === 'express' ? '#fbbf24' : '#38bdf8'}
                strokeWidth="2.5"
                strokeDasharray="5 5"
                className="dash-animate"
              />
              <circle cx="26" cy="42" r="6" fill="#38bdf8" />
              <circle cx="274" cy="42" r="6" fill="#4ade80" />
              <g transform="translate(136, 12)">
                <rect x="0" y="0" width="28" height="18" rx="4" fill={serviceType === 'express' ? '#f59e0b' : '#2563eb'} />
                <path d="M5 9h18M18 5l5 4-5 4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <text x="8" y="62" fill="#cbd5e1" fontSize="9.5" fontWeight="700">
                {(selectedHub?.city || 'ORIGIN').toUpperCase().slice(0, 12)}
              </text>
              <text x="292" y="62" textAnchor="end" fill="#bbf7d0" fontSize="9.5" fontWeight="700">
                {(destinationCity.trim() || 'DESTINATION').toUpperCase().slice(0, 12)}
              </text>
            </svg>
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
            <span style={{ color: '#94a3b8', fontWeight: 700 }}>Estimated Total</span>
            <span className="mono" style={{ fontSize: '1.65rem', fontWeight: 700, color: '#38bdf8' }}>
              ₹{estimatedCharge}
            </span>
          </div>

          <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '1.1rem', marginBottom: 0 }}>
            Final charge and unique tracking ID are computed authoritatively on the server upon
            booking.
          </p>
        </aside>
      </div>
    </section>
  );
}
