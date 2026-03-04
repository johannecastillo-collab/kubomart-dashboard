import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine } from 'recharts';
import {
  filterTransactions, getDeclineReasons, calcApprovalRate,
  formatPct, getApprovalByWeek, getStatusColor
} from '../utils/dataHelpers';
import { useIsMobile } from '../utils/useResponsive';

const YUNO = { primary: '#3E4FE0', border: '#BCC0D2', secondary: '#8E95A5', dark: '#282A30', lavender: '#E8EAF5' };
const PIE_COLORS = ['#ef4444', '#f97316', '#f59e0b', '#3E4FE0', '#8b5cf6'];

const REASON_ICONS = {
  'Insufficient funds': '💳',
  'Fraud flag':         '🚨',
  'Technical error':    '⚙️',
  '3DS failure':        '🔐',
  'Expired card':       '📅',
  'Other':              '❓',
};

export default function DrillDownPanel({ selection, allData, onClose }) {
  const isMobile = useIsMobile();
  if (!selection || !allData?.length) return null;
  const { country, method } = selection;

  const segmentData = allData.filter(r =>
    (!country || r.country === country) &&
    (!method  || r.payment_method === method)
  );

  const rate = calcApprovalRate(segmentData);
  const reasons = getDeclineReasons(segmentData);
  const weeklyTrend = getApprovalByWeek(segmentData);
  const label = [country, method].filter(Boolean).join(' + ');

  const trendData = weeklyTrend.map(w => ({
    ...w,
    approvalRate: parseFloat((w.approvalRate * 100).toFixed(2)),
  }));

  // Compute drop vs baseline
  let baselineRate = null;
  let recentRate = null;
  let drop = null;
  if (weeklyTrend.length >= 6) {
    baselineRate = weeklyTrend.slice(0, 4).reduce((s, w) => s + w.approvalRate, 0) / 4;
    recentRate = weeklyTrend.slice(-2).reduce((s, w) => s + w.approvalRate, 0) / 2;
    drop = baselineRate - recentRate;
  }

  // Estimated revenue impact: each 1pp drop ≈ proportional to segment size
  const totalInSegment = segmentData.length;
  const lostTxns = drop ? Math.round(totalInSegment * drop) : null;

  const totalDeclined = segmentData.filter(r => r.status === 'declined').length;

  return (
    <div className="panel-enter" style={{
      background: '#fff',
      border: `2px solid ${YUNO.primary}`,
      borderRadius: 16,
      padding: '20px 24px',
      marginBottom: 24,
      position: 'relative',
    }}>
      {/* Close */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute', top: 14, right: 16,
          background: 'none', border: 'none', fontSize: 20,
          color: YUNO.secondary, cursor: 'pointer', lineHeight: 1,
        }}
        aria-label="Close"
      >×</button>

      {/* Header */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <span style={{
            background: YUNO.primary, color: '#fff', borderRadius: 6,
            padding: '2px 10px', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em'
          }}>DRILL-DOWN</span>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: YUNO.dark }}>{label}</h2>
        </div>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, color: YUNO.secondary }}>
            <b style={{ color: YUNO.dark }}>{totalInSegment.toLocaleString()}</b> transactions
          </span>
          <span style={{ fontSize: 13, color: YUNO.secondary }}>
            Approval rate: <b style={{ color: getStatusColor(rate) }}>{formatPct(rate)}</b>
          </span>
          {drop !== null && drop > 0.01 && (
            <span style={{
              fontSize: 13, fontWeight: 700,
              color: '#ef4444',
              background: '#fef2f2', border: '1px solid #fecaca',
              borderRadius: 6, padding: '1px 8px',
            }}>
              ▼ {(drop * 100).toFixed(1)}pp drop vs baseline
            </span>
          )}
          {lostTxns !== null && lostTxns > 0 && (
            <span style={{
              fontSize: 13, fontWeight: 700,
              color: '#f59e0b',
              background: '#fffbeb', border: '1px solid #fde68a',
              borderRadius: 6, padding: '1px 8px',
            }}>
              ~{lostTxns.toLocaleString()} extra declines from drop
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 24 }}>
        {/* Decline reasons */}
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: YUNO.dark, marginBottom: 12 }}>
            Decline Reasons
            <span style={{ fontWeight: 400, color: YUNO.secondary, marginLeft: 6 }}>
              ({totalDeclined.toLocaleString()} declined)
            </span>
          </h3>
          {reasons.length === 0 ? (
            <p style={{ color: YUNO.secondary, fontSize: 13 }}>No declines in this segment.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'center' }}>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={reasons}
                    dataKey="count"
                    nameKey="reason"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={30}
                  >
                    {reasons.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v.toLocaleString(), n]} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {reasons.map((r, i) => (
                  <div key={r.reason} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                    <span style={{ fontSize: 11, color: YUNO.secondary }}>
                      {REASON_ICONS[r.reason] || ''} {r.reason}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: YUNO.dark, marginLeft: 'auto' }}>
                      {r.count.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Weekly trend */}
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: YUNO.dark, marginBottom: 12 }}>Weekly Approval Trend</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={trendData} margin={{ top: 5, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={YUNO.lavender} />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: YUNO.secondary }} />
              <YAxis
                domain={['auto', 'auto']}
                tickFormatter={v => `${v.toFixed(0)}%`}
                tick={{ fontSize: 11, fill: YUNO.secondary }}
              />
              <Tooltip formatter={v => [`${v.toFixed(1)}%`, 'Approval Rate']} />
              <ReferenceLine y={75} stroke="#10b981" strokeDasharray="4 4" strokeOpacity={0.5} />
              <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.5} />
              {weeklyTrend.length >= 6 && (
                <ReferenceLine
                  x={weeklyTrend[5]?.week}
                  stroke="#f59e0b"
                  strokeDasharray="5 4"
                  label={{ value: '⚠', fill: '#f59e0b', fontSize: 12 }}
                />
              )}
              <Line
                type="monotone"
                dataKey="approvalRate"
                stroke={YUNO.primary}
                strokeWidth={2.5}
                dot={{ r: 4, fill: YUNO.primary }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recommendations */}
      {drop !== null && drop > 0.05 && (
        <div style={{
          marginTop: 16,
          background: '#F3F4FF',
          border: '1px solid #DBDFF1',
          borderRadius: 10,
          padding: '12px 16px',
        }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: YUNO.primary, marginBottom: 6 }}>Investigation Checklist</p>
          <ul style={{ fontSize: 12, color: YUNO.secondary, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <li>Check for fraud rule or risk-score threshold changes deployed around day 43 (Feb 12)</li>
            <li>Verify acquirer / bank partner routing changes for this country-method combination</li>
            {(method === 'card' || method === 'Webpay') && <li>Audit 3DS config — library version, exemption rules, fallback flow</li>}
            {method === 'PSE' && <li>Review Colombian bank partner uptime and authentication API changes in week 7</li>}
            {['OXXO', 'Efecty', 'PayCash'].includes(method) && <li>Check voucher generation service and cash-payment network outages</li>}
            {['Nequi', 'Yape'].includes(method) && <li>Review mobile wallet API rate limits and token expiry settings</li>}
            <li>Compare decline reasons W1–6 vs W7+ to isolate the primary failure mode</li>
            <li>Elevated expired card rate suggests issuer-side rule changes rather than platform issues</li>
          </ul>
        </div>
      )}
    </div>
  );
}
