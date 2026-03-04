import { formatPct, getStatusColor } from '../utils/dataHelpers';

const YUNO = { primary: '#3E4FE0', border: '#BCC0D2', secondary: '#8E95A5', dark: '#282A30', lavender: '#E8EAF5' };

export default function SegmentsAtRisk({ anomalies, onSelect }) {
  if (!anomalies?.length) return null;

  return (
    <div style={{
      background: '#fff',
      border: `1px solid #fecaca`,
      borderLeft: `4px solid #ef4444`,
      borderRadius: 12,
      padding: '14px 18px',
      marginBottom: 24,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span style={{ fontSize: 16 }}>⚠️</span>
        <p style={{ fontSize: 13, fontWeight: 800, color: '#ef4444' }}>
          {anomalies.length} segment{anomalies.length > 1 ? 's' : ''} flagged — approval rate dropped &gt;5pp vs 4-week baseline
        </p>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {anomalies.map((a, i) => (
          <button
            key={i}
            onClick={() => onSelect?.({ country: a.country, method: a.method })}
            style={{
              display: 'flex', flexDirection: 'column', gap: 2,
              background: '#fef2f2', border: '1.5px solid #fecaca',
              borderRadius: 10, padding: '8px 14px', cursor: 'pointer',
              textAlign: 'left', transition: 'border-color 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#ef4444'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#fecaca'; }}
          >
            <span style={{ fontSize: 12, fontWeight: 800, color: '#282A30' }}>
              {a.country} + {a.method}
            </span>
            <span style={{ fontSize: 11, color: '#8E95A5' }}>
              <span style={{ color: '#ef4444', fontWeight: 700 }}>▼ {(a.drop * 100).toFixed(1)}pp</span>
              {' '}{formatPct(a.baseline)} → {formatPct(a.recent)}
            </span>
          </button>
        ))}
      </div>
      <p style={{ fontSize: 11, color: YUNO.secondary, marginTop: 8 }}>
        Click any segment to drill down. All other segments are stable.
      </p>
    </div>
  );
}
