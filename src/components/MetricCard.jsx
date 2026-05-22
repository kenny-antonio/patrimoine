export default function MetricCard({ label, value, sub, trend, variant = '' }) {
  return (
    <div className={`metric-card ${variant}`}>
      <div className="metric-label">{label}</div>
      <div className={`metric-value ${variant}`}>{value}</div>
      {sub && (
        <div className={`metric-sub ${trend}`}>
          <i className={`ti ti-${trend === 'up' ? 'trending-up' : trend === 'dn' ? 'trending-down' : 'minus'}`} />
          {sub}
        </div>
      )}
    </div>
  )
}
