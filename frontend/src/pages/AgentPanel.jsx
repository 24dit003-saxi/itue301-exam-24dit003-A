import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAgentData() {
      setLoading(true);
      try {
        const [hubsRes, parcelsRes] = await Promise.all([
          apiRequest('/api/v1/hubs'),
          apiRequest('/api/v1/parcels', { token }),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (active) {
          if (hubsRes.ok) setHubs(hubsRes.data.hubs || []);
          if (parcelsRes.ok) setParcels(parcelsRes.data.parcels || []);
        }
      } catch {
        if (active) setMessage('Unable to load agent operations data.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAgentData();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function toggleHub(hubId) {
    setMessage('');
    const { ok, data } = await apiRequest(`/api/v1/hubs/${hubId}`, {
      method: 'PATCH',
      token,
    });
    if (ok && data.hub) {
      setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
      setMessage(`Updated ${data.hub.name} operational status (hub cache invalidated).`);
    } else {
      setMessage(data.message || 'Failed to update hub status.');
    }
  }

  async function advanceParcelStatus(parcel) {
    const idx = FLOW.indexOf(parcel.status);
    if (idx === -1 || idx >= FLOW.length - 1) return;
    const nextStatus = FLOW[idx + 1];

    setMessage('');
    const { ok, data } = await apiRequest(`/api/v1/parcels/${parcel._id}/status`, {
      method: 'PATCH',
      token,
      body: { status: nextStatus },
    });

    if (ok && data.parcel) {
      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? { ...p, status: data.parcel.status } : p))
      );
      setMessage(`Parcel ${parcel.trackingId} moved to ${data.parcel.status}.`);
    } else {
      setMessage(data.message || 'Failed to advance parcel status.');
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="eyebrow">
            <span className="live-dot" aria-hidden="true" />
            Lazy-Loaded Command Center
          </span>
          <h1 className="page-title">Agent Operations Panel</h1>
          <p className="page-subtitle">
            Control regional hub availability (with cache invalidation) and advance shipment stages.
          </p>
        </div>
      </div>

      {message && (
        <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
          {message}
        </div>
      )}

      {loading ? (
        <div className="card loading-state">
          <div className="spinner" />
          <p>Loading agent tools...</p>
        </div>
      ) : (
        <div className="form-stack">
          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Regional Hub Network</h2>
            <div className="parcels-grid">
              {hubs.map((hub) => (
                <div
                  key={hub._id}
                  className="card"
                  style={{ padding: '1.15rem', background: 'rgba(6, 9, 19, 0.55)' }}
                >
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{hub.name}</div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginBottom: '0.85rem' }}>
                    {hub.city} · <span className="mono">{hub.pincode}</span>
                  </div>
                  <div className="parcel-footer">
                    <span
                      className="status-pill"
                      style={{
                        backgroundColor: hub.isOperational
                          ? 'rgba(34, 197, 94, 0.16)'
                          : 'rgba(239, 68, 68, 0.16)',
                        color: hub.isOperational ? '#86efac' : '#fca5a5',
                        borderColor: hub.isOperational
                          ? 'rgba(34, 197, 94, 0.45)'
                          : 'rgba(239, 68, 68, 0.45)',
                      }}
                    >
                      <span className="status-dot" aria-hidden="true" />
                      {hub.isOperational ? 'Operational' : 'Maintenance'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => toggleHub(hub._id)}
                    >
                      Toggle Hub
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Parcel Status Updates</h2>
            {parcels.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)', marginBottom: 0 }}>
                Status update queue placeholder: no customer parcels have been booked yet.
              </p>
            ) : (
              <div className="parcels-grid">
                {parcels.map((parcel) => {
                  const idx = FLOW.indexOf(parcel.status);
                  const canAdvance = idx >= 0 && idx < FLOW.length - 1;
                  const nextStatus = canAdvance ? FLOW[idx + 1] : null;
                  return (
                    <div
                      key={parcel._id}
                      className="card"
                      style={{ padding: '1.15rem', background: 'rgba(6, 9, 19, 0.55)' }}
                    >
                      <div className="tracking-id">{parcel.trackingId}</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', margin: '0.35rem 0 0.85rem' }}>
                        To <strong style={{ color: 'var(--ink)' }}>{parcel.destinationCity}</strong> ·{' '}
                        {parcel.weightKg} kg · Current:{' '}
                        <strong style={{ color: '#67e8f9' }}>{parcel.status}</strong>
                      </div>
                      {canAdvance ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => advanceParcelStatus(parcel)}
                        >
                          Move to {nextStatus} →
                        </button>
                      ) : (
                        <span className="role-chip">Final State</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
