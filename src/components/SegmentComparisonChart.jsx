import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, Legend
} from 'recharts';
import { getStatusColor } from '../utils/dataHelpers';

// Anomaly segments get vivid colors + thick lines; healthy segments get muted dashed lines
const SEGMENT_STYLE = {
  'Mexico / card':    { color: '#ef4444', width: 3, dash: undefined },
  'Colombia / PSE':   { color: '#f97316', width: 2.5, dash: '6 3' },
  'Mexico / OXXO':    { color: '#94a3b8', width: 1.5, dash: '4 4' },
  'Mexico / SPEI':    { color: '#64748b', width: 1.5, dash: '4 4' },
  'Colombia / card':  { color: '#6366f1', width: 1.5, dash: '4 4' },
  'Peru / card':      { color: '#10b981', width: 1.5, dash: '4 4' },
  'Chile / Webpay':   { color: '#8b5cf6', width: 1.5, dash: '4 4' },
  'Chile / card':     { color: '#a78bfa', width: 1.5, dash: '4 4' },
};

const ANOMALY_SEGS = ['Mexico / card', 'Colombia / PSE'];

function segStyle(seg) {
  return SEGMENT_STYLE[seg] ?? { color: '#BCC0D2', width: 1, dash: '3 3' };
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const valid = payload.filter(p => p.value !== null && p.value !== undefined);
  const sorted = [...valid].sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  return (
    <div style={{
      background: '#fff', border: '1px solid #BCC0D2', borderRadius: 10,
      padding: '10px 14px', fontSize: 12, boxShadow: '0 4px 16px rgba(62,79,224,0.08)',
      minWidth: 190,
    }}>
      <p style={{ fontWeight: 800, color: '#282A30', marginBottom: 6 }}>{label}</p>
      {sorted.map(p => {
        const style = segStyle(p.dataKey);
        const isAnomaly = ANOMALY_SEGS.includes(p.dataKey);
        return (
          <div key={p.dataKey} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 3, alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: style.color, display: 'inline-block', flexShrink: 0 }} />
              <span style={{ color: style.color, fontWeight: isAnomaly ? 800 : 500, fontSize: isAnomaly ? 12 : 11 }}>
                {p.dataKey}
              </span>
            </span>
            <span style={{ fontWeight: 800, color: getStatusColor(p.value / 100) }}>
              {p.value?.toFixed(1)}%
            </span>
          </div>
        );
      })}
    </div>
  );
};

const CustomLegend = ({ segments }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', justifyContent: 'center', marginTop: 8 }}>
    {segments.map(seg => {
      const style = segStyle(seg);
      const isAnomaly = ANOMALY_SEGS.includes(seg);
      return (
        <span key={seg} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
          <span style={{
            width: isAnomaly ? 20 : 14,
            height: isAnomaly ? 3 : 1.5,
            background: style.color,
            display: 'inline-block',
            borderRadius: 2,
            flexShrink: 0,
          }} />
          <span style={{ color: style.color, fontWeight: isAnomaly ? 800 : 500 }}>{seg}</span>
        </span>
      );
    })}
  </div>
);

export default function SegmentComparisonChart({ data, segments }) {
  if (!data?.length || !segments?.length) return null;

  // Anomaly segs first so they render on top
  const ordered = [
    ...segments.filter(s => ANOMALY_SEGS.includes(s)),
    ...segments.filter(s => !ANOMALY_SEGS.includes(s)),
  ];

  // Find the W7 key
  const w7Key = data.find((d, i) => i === 6)?.week || 'W7';

  return (
    <div style={{
      background: '#fff',
      border: '1px solid #BCC0D2',
      borderLeft: '4px solid #ef4444',
      borderRadius: 16,
      padding: '20px 24px',
      marginBottom: 20,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{
              background: '#ef4444', color: '#fff', borderRadius: 6,
              padding: '2px 10px', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
            }}>SEGMENT DIVERGENCE</span>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: '#282A30' }}>
              Weekly Approval Rate — All Segments
            </h2>
          </div>
          <p style={{ fontSize: 12, color: '#8E95A5' }}>
            The red and orange lines break away from the pack at Week 7 — all others stay flat
          </p>
        </div>
        {/* Callout badges — visible without interaction */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flexShrink: 0 }}>
          <span style={{
            background: '#fef2f2', border: '1px solid #fecaca',
            borderRadius: 8, padding: '5px 12px', fontSize: 12, fontWeight: 800, color: '#dc2626',
          }}>
            Mexico / card ▼ ~24pp 🔴 CRITICAL
          </span>
          <span style={{
            background: '#fff7ed', border: '1px solid #fed7aa',
            borderRadius: 8, padding: '5px 12px', fontSize: 12, fontWeight: 800, color: '#f97316',
          }}>
            Colombia / PSE ▼ ~8pp ⚠ WARNING
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E8EAF5" />
          <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#8E95A5' }} />
          <YAxis
            domain={[50, 100]}
            tickFormatter={v => `${v}%`}
            tick={{ fontSize: 11, fill: '#8E95A5' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={75} stroke="#10b981" strokeDasharray="4 4" strokeOpacity={0.5}
            label={{ value: '75% target', fill: '#10b981', fontSize: 9, position: 'insideTopLeft' }}
          />
          <ReferenceLine
            y={70} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.4}
            label={{ value: '70% critical', fill: '#ef4444', fontSize: 9, position: 'insideBottomLeft' }}
          />
          <ReferenceLine
            x={w7Key}
            stroke="#f59e0b"
            strokeDasharray="5 4"
            strokeWidth={2}
            label={{ value: '⚠ W7 anomaly', fill: '#f59e0b', fontSize: 10, fontWeight: 700, position: 'top' }}
          />
          {ordered.map(seg => {
            const s = segStyle(seg);
            return (
              <Line
                key={seg}
                type="monotone"
                dataKey={seg}
                stroke={s.color}
                strokeWidth={s.width}
                strokeDasharray={s.dash}
                dot={ANOMALY_SEGS.includes(seg) ? { r: 3, fill: s.color } : false}
                activeDot={{ r: 5 }}
                connectNulls
                isAnimationActive={false}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>

      <CustomLegend segments={ordered} />
    </div>
  );
}
