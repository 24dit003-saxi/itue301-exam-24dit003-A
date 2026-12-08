import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];
const ACTIVE_STATUSES = ['booked', 'in-transit', 'out-for-delivery'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [statTab, setStatTab] = useState('total');

  useEffect(() => {
    let active = true;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');
      try {
        const { status, ok, data } = await apiRequest('/api/v1/parcels/my', {
          token,
        });

        if (status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!ok) {
          throw new Error(data.message || 'Request failed');
        }

        if (active) {
          setParcels(Array.isArray(data.parcels) ? data.parcels : []);
        }
      } catch {
        if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    setError('');
    try {
      const { status, ok, data } = await apiRequest(`/api/v1/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });

      if (status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!ok) {
        setError(data.message || 'Could not cancel parcel.');
        return;
      }

      // Update single parcel in state directly from API response (no full re-fetch)
      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
    } catch {
      setError('Failed to cancel parcel. Please try again.');
    }
  }

  function handleDropdownChange(value) {
    setStatusFilter(value);
    if (value === 'All') setStatTab('total');
    else if (value === 'delivered') setStatTab('delivered');
    else setStatTab('custom');
  }

  function handleStatClick(tab) {
    setStatTab(tab);
    if (tab === 'total') setStatusFilter('All');
    else if (tab === 'delivered') setStatusFilter('delivered');
    else if (tab === 'active') setStatusFilter('All');
    else if (tab === 'spend') setStatusFilter('All');
  }

  // Derive filtered array and summary metrics at render time while keeping full array in state
  let filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  if (statTab === 'active') {
    filteredParcels = parcels.filter((parcel) => ACTIVE_STATUSES.includes(parcel.status));
  } else if (statTab === 'spend') {
    filteredParcels = [...parcels]
      .filter((parcel) => parcel.status !== 'cancelled')
      .sort((a, b) => (b.charge || 0) - (a.charge || 0));
  }

  const activeCount = parcels.filter((p) => ACTIVE_STATUSES.includes(p.status)).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const totalSpend = parcels
    .filter((p) => p.status !== 'cancelled')
    .reduce((sum, p) => sum + (p.charge || 0), 0);

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="eyebrow">
            <span className="live-dot" aria-hidden="true" />
            Parcel Tracker
          </span>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">
            Click any summary card or use the filter dropdown to view specific shipments.
          </p>
        </div>

        <div className="filter-bar">
          <label htmlFor="statusFilter" style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--ink-soft)' }}>
            Status Filter:
          </label>
          <select
            id="statusFilter"
            className="select"
            style={{ width: 'auto', minWidth: '175px' }}
            value={statusFilter}
            onChange={(e) => handleDropdownChange(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <Link to="/book" className="btn btn-primary">
            + Book Parcel
          </Link>
        </div>
      </div>

      {!loading && parcels.length > 0 && (
        <div className="stats-strip" role="tablist" aria-label="Parcel view filters">
          <button
            type="button"
            role="tab"
            aria-selected={statTab === 'total'}
            className={`stat-card ${statTab === 'total' ? 'active' : ''}`}
            onClick={() => handleStatClick('total')}
          >
            <div>
              <span className="stat-label">Total Parcels</span>
              <span className="stat-value">{parcels.length}</span>
            </div>
            <span className="stat-icon" style={{ background: 'rgba(110,231,183,0.16)', color: '#9ae68f' }} aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
              </svg>
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={statTab === 'active'}
            className={`stat-card ${statTab === 'active' ? 'active' : ''}`}
            onClick={() => handleStatClick('active')}
          >
            <div>
              <span className="stat-label">On The Way</span>
              <span className="stat-value" style={{ color: '#fdba74' }}>
                {activeCount}
              </span>
            </div>
            <span className="stat-icon" style={{ background: 'rgba(249,115,22,0.18)', color: '#fdba74' }} aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
                <path d="M15 18H9" />
                <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
                <circle cx="17" cy="18" r="2" />
                <circle cx="7" cy="18" r="2" />
              </svg>
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={statTab === 'delivered'}
            className={`stat-card ${statTab === 'delivered' ? 'active' : ''}`}
            onClick={() => handleStatClick('delivered')}
          >
            <div>
              <span className="stat-label">Delivered</span>
              <span className="stat-value" style={{ color: '#86efac' }}>
                {deliveredCount}
              </span>
            </div>
            <span className="stat-icon" style={{ background: 'rgba(34,197,94,0.18)', color: '#86efac' }} aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <path d="m9 11 3 3L22 4" />
              </svg>
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={statTab === 'spend'}
            className={`stat-card ${statTab === 'spend' ? 'active' : ''}`}
            onClick={() => handleStatClick('spend')}
          >
            <div>
              <span className="stat-label">Total Spend</span>
              <span className="stat-value" style={{ color: '#9ae68f' }}>
                ₹{totalSpend}
              </span>
            </div>
            <span className="stat-icon" style={{ background: 'rgba(147,197,253,0.16)', color: '#93c5fd' }} aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a4 4 0 0 0 0-8" />
              </svg>
            </span>
          </button>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="card loading-state" aria-live="polite">
          <div className="spinner" />
          <p>Loading your parcels...</p>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <svg
            width="68"
            height="68"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#6ee7b7"
            strokeWidth="1.7"
            style={{ marginBottom: '0.85rem' }}
            aria-hidden="true"
          >
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
          </svg>
          <h2 style={{ marginTop: 0, fontSize: '1.3rem', color: 'var(--ink)' }}>
            No parcels found
          </h2>
          <p>
            {statTab === 'active'
              ? 'No parcels are currently on the way.'
              : statusFilter === 'All'
                ? 'You have not booked any parcels yet.'
                : `No parcels currently match status "${statusFilter}".`}
          </p>
          <Link to="/book" className="btn btn-primary" style={{ marginTop: '0.6rem' }}>
            Book Your First Parcel →
          </Link>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
