import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell,
  ResponsiveContainer, ReferenceLine, LabelList
} from 'recharts';
import { getStatusColor, formatPct } from '../utils/dataHelpers';

const YUNO = { secondary: '#8E95A5', dark: '#282A30', lavender: '#E8EAF5', border: '#BCC0D2' };

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div style={{
      background: '#fff', border: '1px solid #BCC0D2', borderRadius: 10,
      padding: '10px 14px', fontSize: 13, boxShadow: '0 4px 16px rgba(62,79,224,0.08)',
    }}>
      <p style={{ fontWeight: 700, color: '#282A30', marginBottom: 4 }}>{d.country}</p>
      <p style={{ color: getStatusColor(d.approvalRate), fontWeight: 700 }}>{formatPct(d.approvalRate)}</p>
      {d.drop > 0.03 && (
        <p style={{ color: '#ef4444', fontWeight: 700, fontSize: 12 }}>▼ {(d.drop * 100).toFixed(1)}pp vs baseline</p>
      )}
      <p style={{ color: '#8E95A5', fontSize: 12, marginTop: 3 }}>{d.total?.toLocaleString()} total</p>
    </div>
  );
};

// Custom SVG label rendered above each bar
function DeltaBadge(props) {
  const { x, y, width, index, data } = props;
  const entry = data?.[index];
  if (!entry || !entry.drop || entry.drop < 0.03) return null;
  const cx = x + width / 2;
  return (
    <text x={cx} y={y - 7} textAnchor="middle" fontSize={10} fontWeight={800} fill="#ef4444">
      {`▼ ${(entry.drop * 100).toFixed(1)}pp`}
    </text>
  );
}

export default function CountryChart({ data, onSelect, selected, anomalies = [] }) {
  if (!data?.length) return null;

  // Attach drop value to each entry so DeltaBadge can read it
  const countryDrops = {};
  anomalies.forEach(a => {
    if (!countryDrops[a.country] || a.drop > countryDrops[a.country]) {
      countryDrops[a.country] = a.drop;
    }
  });
  const enriched = data.map(d => ({ ...d, drop: countryDrops[d.country] || 0 }));

  return (
    <div style={{ background: '#fff', border: '1px solid #BCC0D2', borderRadius: 16, padding: '20px 24px' }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#282A30' }}>By Country</h2>
        <p style={{ fontSize: 12, color: '#8E95A5', marginTop: 2 }}>Worst → best · Red badge = anomaly drop · Click to drill down</p>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={enriched} margin={{ top: 24, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={YUNO.lavender} />
          <XAxis dataKey="country" tick={{ fontSize: 12, fill: YUNO.secondary }} />
          <YAxis
            domain={[0.45, 1]}
            tickFormatter={v => `${(v * 100).toFixed(0)}%`}
            tick={{ fontSize: 11, fill: YUNO.secondary }}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0.75} stroke="#10b981" strokeDasharray="4 4" strokeOpacity={0.5}
            label={{ value: '75%', fill: '#10b981', fontSize: 9, position: 'insideTopRight' }} />
          <ReferenceLine y={0.70} stroke="#f97316" strokeDasharray="4 4" strokeOpacity={0.4} />
          <ReferenceLine y={0.60} stroke="#dc2626" strokeDasharray="4 4" strokeOpacity={0.4}
            label={{ value: '60%', fill: '#dc2626', fontSize: 9, position: 'insideBottomRight' }} />
          <Bar
            dataKey="approvalRate"
            radius={[6, 6, 0, 0]}
            cursor="pointer"
            maxBarSize={60}
            onClick={d => onSelect?.(d)}
            label={<DeltaBadge data={enriched} />}
          >
            {enriched.map((entry, i) => (
              <Cell
                key={i}
                fill={getStatusColor(entry.approvalRate)}
                opacity={selected && selected !== entry.country ? 0.35 : 1}
                stroke={selected === entry.country ? '#3E4FE0' : 'none'}
                strokeWidth={2}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
