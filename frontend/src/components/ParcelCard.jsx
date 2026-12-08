const STATUS_COLOR_MAP = {
  booked: {
    bg: '#dbeafe',
    text: '#1d4ed8',
    border: '#93c5fd',
    label: 'Booked',
  },
  'in-transit': {
    bg: '#ffedd5',
    text: '#c2410c',
    border: '#fdba74',
    label: 'In Transit',
  },
  'out-for-delivery': {
    bg: '#f3e8ff',
    text: '#7e22ce',
    border: '#d8b4fe',
    label: 'Out for Delivery',
  },
  delivered: {
    bg: '#dcfce7',
    text: '#15803d',
    border: '#86efac',
    label: 'Delivered',
  },
  cancelled: {
    bg: '#f1f5f9',
    text: '#475569',
    border: '#cbd5e1',
    label: 'Cancelled',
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
          <span className="meta-label">Tracking ID</span>
          <div className="tracking-id">{trackingId}</div>
        </div>

        <div className="badges-row">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span
            className="status-pill"
            style={{
              backgroundColor: statusStyle.bg,
              color: statusStyle.text,
              borderColor: statusStyle.border,
            }}
          >
            {statusStyle.label}
          </span>
        </div>
      </div>

      <div className="parcel-meta">
        <div>
          <span className="meta-label">Destination</span>
          <span className="meta-value">{destinationCity}</span>
        </div>
        <div>
          <span className="meta-label">Weight</span>
          <span className="meta-value">{weightKg} kg</span>
        </div>
        <div>
          <span className="meta-label">Service</span>
          <span className="meta-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div>
          <span className="meta-label">Status</span>
          <span className="meta-value" style={{ textTransform: 'capitalize' }}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-footer">
        <div>
          <span className="meta-label">Charge</span>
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
