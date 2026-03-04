import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, Legend
} from 'recharts';
import { formatPct, getStatusColor } from '../utils/dataHelpers';

const YUNO_BLUE = '#3E4FE0';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const rate = payload[0]?.value;
  const ma = payload[1]?.value;
  const total = payload[0]?.payload?.total;
  return (
    <div style={{
      background: '#fff', border: '1px solid #BCC0D2', borderRadius: 10,
      padding: '10px 14px', fontSize: 13, boxShadow: '0 4px 16px rgba(62,79,224,0.08)'
    }}>
      <p style={{ fontWeight: 700, color: '#282A30', marginBottom: 4 }}>{label}</p>
      <p style={{ color: getStatusColor(rate / 100), fontWeight: 700 }}>
        Daily rate: {rate?.toFixed(1)}%
      </p>
      {ma !== undefined && (
        <p style={{ color: YUNO_BLUE, fontSize: 12 }}>7-day avg: {ma?.toFixed(1)}%</p>
      )}
      <p style={{ color: '#8E95A5', fontSize: 12 }}>{total?.toLocaleString()} transactions</p>
    </div>
  );
};

export default function ApprovalTrendChart({ data, allData }) {
  const [showMA, setShowMA] = useState(true);

  if (!data?.length) return null;

  const chartData = data.map(d => ({
    ...d,
    approvalRate: parseFloat((d.approvalRate * 100).toFixed(2)),
    movingAvg: d.movingAvg !== undefined ? parseFloat((d.movingAvg * 100).toFixed(2)) : undefined,
  }));

  // Find week 7 start dynamically — first date where anomaly segments show rate < 70%
  // We mark it at day 43 from the start of data
  const firstDate = data[0]?.date;
  let week7Date = null;
  if (firstDate) {
    const d = new Date(firstDate + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + 42); // day 43 = index 42
    week7Date = d.toISOString().split('T')[0];
  }

  return (
    <div style={{ background: '#fff', border: '1px solid #BCC0D2', borderRadius: 16, padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#282A30' }}>Approval Rate Over Time</h2>
          <p style={{ fontSize: 12, color: '#8E95A5', marginTop: 2 }}>Daily rate with 7-day moving average · Click chart area to filter</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 11, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', color: '#8E95A5' }}>
            <input type="checkbox" checked={showMA} onChange={e => setShowMA(e.target.checked)} style={{ accentColor: YUNO_BLUE }} />
            7-day avg
          </label>
          {[
            { color: '#10b981', label: '≥75% healthy' },
            { color: '#f59e0b', label: '70-74%' },
            { color: '#f97316', label: '60-69% warning' },
            { color: '#dc2626', label: '<60% critical' },
          ].map(({ color, label }) => (
            <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: color, display: 'inline-block' }} />
              <span style={{ color: '#8E95A5' }}>{label}</span>
            </span>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={270}>
        <LineChart data={chartData} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E8EAF5" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#8E95A5' }}
            tickFormatter={d => d.slice(5)}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[45, 100]}
            tick={{ fontSize: 11, fill: '#8E95A5' }}
            tickFormatter={v => `${v}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          {week7Date && (
            <ReferenceLine
              x={week7Date}
              stroke="#f59e0b"
              strokeDasharray="5 4"
              strokeWidth={2}
              label={{ value: '⚠ Week 7', fill: '#f59e0b', fontSize: 11, fontWeight: 700 }}
            />
          )}
          <ReferenceLine y={75} stroke="#10b981" strokeDasharray="4 4" strokeOpacity={0.6}
            label={{ value: '75%', fill: '#10b981', fontSize: 9, position: 'insideTopLeft' }} />
          <ReferenceLine y={70} stroke="#f97316" strokeDasharray="4 4" strokeOpacity={0.6}
            label={{ value: '70%', fill: '#f97316', fontSize: 9, position: 'insideTopLeft' }} />
          <ReferenceLine y={60} stroke="#dc2626" strokeDasharray="4 4" strokeOpacity={0.6}
            label={{ value: '60% critical', fill: '#dc2626', fontSize: 9, position: 'insideBottomLeft' }} />
          <Line
            type="monotone"
            dataKey="approvalRate"
            stroke="#BCC0D2"
            strokeWidth={1.5}
            dot={false}
            name="Daily rate"
          />
          {showMA && (
            <Line
              type="monotone"
              dataKey="movingAvg"
              stroke={YUNO_BLUE}
              strokeWidth={2.5}
              dot={false}
              name="7-day avg"
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
