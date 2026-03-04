import { formatPct, getStatusColor } from '../utils/dataHelpers';
import { useIsMobile } from '../utils/useResponsive';

function KPICard({ label, value, sub, color, loading, accent }) {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #BCC0D2',
      borderTop: accent ? `3px solid ${accent}` : '1px solid #BCC0D2',
      borderRadius: 12,
      padding: '16px 20px',
      display: 'flex', flexDirection: 'column', gap: 4,
    }}>
      <p style={{ color: '#8E95A5', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{label}</p>
      {loading ? (
        <div style={{ height: 36, width: 96, borderRadius: 8, background: '#E8EAF5' }} className="animate-pulse" />
      ) : (
        <p style={{ fontSize: 30, fontWeight: 800, color: color || '#282A30', lineHeight: 1.1 }}>{value}</p>
      )}
      <p style={{ color: '#8E95A5', fontSize: 12 }}>{sub}</p>
    </div>
  );
}

export default function KPICards({ totalTransactions, approvalRate, trend, loading, pendingCount }) {
  const isMobile = useIsMobile();
  const rateColor = getStatusColor(approvalRate);
  const trendColor = trend > 0 ? '#10b981' : trend < 0 ? '#ef4444' : '#8E95A5';
  const trendLabel = trend === 0 ? '— Flat' : `${trend > 0 ? '▲' : '▼'} ${Math.abs(trend * 100).toFixed(1)}pp`;

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(3, 1fr)',
      gap: 16,
      marginBottom: 24,
    }}>
      <KPICard
        label="Overall Approval Rate"
        value={loading ? '—' : formatPct(approvalRate)}
        sub="Filtered transactions"
        color={rateColor}
        accent={rateColor}
        loading={loading}
      />
      <KPICard
        label="Total Transactions"
        value={loading ? '—' : totalTransactions.toLocaleString()}
        sub={pendingCount ? `${pendingCount.toLocaleString()} pending` : 'In selected period'}
        loading={loading}
      />
      <KPICard
        label="Week-over-Week"
        value={loading ? '—' : trendLabel}
        sub="vs prior week"
        color={trendColor}
        accent="#3E4FE0"
        loading={loading}
      />
    </div>
  );
}
