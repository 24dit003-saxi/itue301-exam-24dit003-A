const STATUS_COLOR_MAP = {
  booked: {
    bg: 'rgba(59, 130, 246, 0.16)',
    text: '#93c5fd',
    border: 'rgba(59, 130, 246, 0.45)',
    label: 'Booked',
    step: 1,
  },
  'in-transit': {
    bg: 'rgba(249, 115, 22, 0.16)',
    text: '#fdba74',
    border: 'rgba(249, 115, 22, 0.45)',
    label: 'In Transit',
    step: 2,
  },
  'out-for-delivery': {
    bg: 'rgba(168, 85, 247, 0.18)',
    text: '#d8b4fe',
    border: 'rgba(168, 85, 247, 0.45)',
    label: 'Out for Delivery',
    step: 3,
  },
  delivered: {
    bg: 'rgba(34, 197, 94, 0.16)',
    text: '#86efac',
    border: 'rgba(34, 197, 94, 0.45)',
    label: 'Delivered',
    step: 4,
  },
  cancelled: {
    bg: 'rgba(148, 163, 184, 0.14)',
    text: '#cbd5e1',
    border: 'rgba(148, 163, 184, 0.35)',
    label: 'Cancelled',
    step: 0,
  },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.booked;

  return (
    <article className="card parcel-card">
      <div className="parcel-top">
        <div>
          <span className="meta-label">Airway Bill / Tracking ID</span>
          <div className="tracking-id">{trackingId}</div>
        </div>

        <div className="badges-row">
          {serviceType === 'express' && (
            <span className="express-tag">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
              EXPRESS
            </span>
          )}
          <span
            className="status-pill"
            style={{
              backgroundColor: statusStyle.bg,
              color: statusStyle.text,
              borderColor: statusStyle.border,
            }}
          >
            <span className="status-dot" aria-hidden="true" />
            {statusStyle.label}
          </span>
        </div>
      </div>

      <div className="progress-track" aria-label={`Shipment progress: ${statusStyle.label}`}>
        {[1, 2, 3, 4].map((index) => (
          <span
            key={index}
            className={`progress-step ${
              status === 'cancelled'
                ? 'cancelled'
                : index <= statusStyle.step
                  ? 'done'
                  : ''
            }`}
          />
        ))}
      </div>

      <div className="parcel-meta">
        <div>
          <span className="meta-label">Destination</span>
          <span className="meta-value">{destinationCity}</span>
        </div>
        <div>
          <span className="meta-label">Weight</span>
          <span className="meta-value mono">{weightKg} kg</span>
        </div>
        <div>
          <span className="meta-label">Service Tier</span>
          <span className="meta-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div>
          <span className="meta-label">Current State</span>
          <span className="meta-value" style={{ textTransform: 'capitalize' }}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-footer">
        <div>
          <span className="meta-label">Total Charge</span>
          <span className="charge-amount">₹{charge}</span>
        </div>

        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
