import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell,
  ResponsiveContainer, ReferenceLine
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
      <p style={{ fontWeight: 700, color: '#282A30', marginBottom: 4 }}>{d.method}</p>
      <p style={{ color: getStatusColor(d.approvalRate), fontWeight: 700 }}>{formatPct(d.approvalRate)}</p>
      {d.drop > 0.03 && (
        <p style={{ color: '#ef4444', fontWeight: 700, fontSize: 12 }}>▼ {(d.drop * 100).toFixed(1)}pp vs baseline</p>
      )}
      <p style={{ color: '#8E95A5', fontSize: 12, marginTop: 3 }}>{d.total?.toLocaleString()} total</p>
    </div>
  );
};

// SVG label — renders delta badge to the right of the bar end
function DeltaBadge(props) {
  const { x, y, width, height, index, data } = props;
  const entry = data?.[index];
  if (!entry || !entry.drop || entry.drop < 0.03) return null;
  return (
    <text
      x={x + width + 6}
      y={y + height / 2 + 4}
      textAnchor="start"
      fontSize={10}
      fontWeight={800}
      fill="#ef4444"
    >
      {`▼ ${(entry.drop * 100).toFixed(1)}pp`}
    </text>
  );
}

export default function PaymentMethodChart({ data, onSelect, selected, anomalies = [] }) {
  if (!data?.length) return null;

  const methodDrops = {};
  anomalies.forEach(a => {
    if (!methodDrops[a.method] || a.drop > methodDrops[a.method]) {
      methodDrops[a.method] = a.drop;
    }
  });
  const enriched = data.map(d => ({ ...d, drop: methodDrops[d.method] || 0 }));

  return (
    <div style={{ background: '#fff', border: '1px solid #BCC0D2', borderRadius: 16, padding: '20px 24px' }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#282A30' }}>By Payment Method</h2>
        <p style={{ fontSize: 12, color: '#8E95A5', marginTop: 2 }}>Worst → best · Red badge = anomaly drop · Click to drill down</p>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={enriched} layout="vertical" margin={{ top: 5, right: 80, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={YUNO.lavender} horizontal={false} />
          <XAxis
            type="number"
            domain={[0.45, 1]}
            tickFormatter={v => `${(v * 100).toFixed(0)}%`}
            tick={{ fontSize: 11, fill: YUNO.secondary }}
          />
          <YAxis type="category" dataKey="method" tick={{ fontSize: 11, fill: YUNO.secondary }} width={72} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine x={0.75} stroke="#10b981" strokeDasharray="4 4" strokeOpacity={0.5} />
          <ReferenceLine x={0.70} stroke="#f97316" strokeDasharray="4 4" strokeOpacity={0.4} />
          <ReferenceLine x={0.60} stroke="#dc2626" strokeDasharray="4 4" strokeOpacity={0.4} />
          <Bar
            dataKey="approvalRate"
            radius={[0, 6, 6, 0]}
            cursor="pointer"
            maxBarSize={32}
            onClick={d => onSelect?.(d)}
            label={<DeltaBadge data={enriched} />}
          >
            {enriched.map((entry, i) => (
              <Cell
                key={i}
                fill={getStatusColor(entry.approvalRate)}
                opacity={selected && selected !== entry.method ? 0.35 : 1}
                stroke={selected === entry.method ? '#3E4FE0' : 'none'}
                strokeWidth={2}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
