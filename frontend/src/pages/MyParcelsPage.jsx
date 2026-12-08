import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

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

  // Derive filtered array at render time while keeping full parcels array in state
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">
            Track live shipment statuses, inspect charges, or cancel booked parcels.
          </p>
        </div>

        <div className="filter-bar">
          <label htmlFor="statusFilter" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
            Status:
          </label>
          <select
            id="statusFilter"
            className="select"
            style={{ width: 'auto', minWidth: '170px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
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
          <h2 style={{ marginTop: 0, fontSize: '1.15rem', color: 'var(--text)' }}>
            No parcels found
          </h2>
          <p>
            {statusFilter === 'All'
              ? 'You have not booked any parcels yet.'
              : `No parcels currently match status "${statusFilter}".`}
          </p>
          <Link to="/book" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            Book Your First Parcel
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
