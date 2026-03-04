import { formatPct, getStatusColor } from '../utils/dataHelpers';

const YUNO = { secondary: '#8E95A5', dark: '#282A30', border: '#BCC0D2', lavender: '#E8EAF5' };

function textOnColor(rate) {
  if (rate < 0.70 || rate >= 0.80) return '#fff';
  return '#282A30'; // dark text on amber/yellow
}

export default function HeatmapGrid({ data, onSelect, selected }) {
  if (!data?.cells?.length) return null;
  const { countries, methods, cells } = data;

  function getCell(country, method) {
    return cells.find(c => c.country === country && c.method === method);
  }

  // Column totals
  function methodTotal(method) {
    const mc = cells.filter(c => c.method === method);
    if (!mc.length) return null;
    const total = mc.reduce((s, c) => s + c.total, 0);
    const approved = mc.reduce((s, c) => s + Math.round(c.approvalRate * c.total), 0);
    return { approvalRate: approved / total, total };
  }

  // Row totals
  function countryTotal(country) {
    const cc = cells.filter(c => c.country === country);
    if (!cc.length) return null;
    const total = cc.reduce((s, c) => s + c.total, 0);
    const approved = cc.reduce((s, c) => s + Math.round(c.approvalRate * c.total), 0);
    return { approvalRate: approved / total, total };
  }

  return (
    <div style={{ background: '#fff', border: '1px solid #BCC0D2', borderRadius: 16, padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#282A30' }}>Country × Payment Method Heatmap</h2>
          <p style={{ fontSize: 12, color: '#8E95A5', marginTop: 2 }}>Click any cell to drill down · Rate + transaction count shown</p>
        </div>
        <div style={{ display: 'flex', gap: 10, fontSize: 11, alignItems: 'center', flexWrap: 'wrap' }}>
          {[
            { color: '#10b981', label: '≥75%' },
            { color: '#f59e0b', label: '70-74%' },
            { color: '#f97316', label: '60-69%' },
            { color: '#dc2626', label: '<60% critical' },
          ].map(({ color, label }) => (
            <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: color, display: 'inline-block' }} />
              <span style={{ color: YUNO.secondary }}>{label}</span>
            </span>
          ))}
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '4px' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '4px 8px', fontSize: 11, fontWeight: 700, color: YUNO.secondary, textTransform: 'uppercase' }}>Country</th>
              {methods.map(m => (
                <th key={m} style={{ textAlign: 'center', padding: '4px 6px', fontSize: 11, fontWeight: 700, color: YUNO.secondary, whiteSpace: 'nowrap', textTransform: 'uppercase' }}>
                  {m}
                </th>
              ))}
              <th style={{ textAlign: 'center', padding: '4px 6px', fontSize: 11, fontWeight: 700, color: YUNO.secondary, textTransform: 'uppercase' }}>All</th>
            </tr>
          </thead>
          <tbody>
            {countries.map(country => {
              const rowTotal = countryTotal(country);
              return (
                <tr key={country}>
                  <td style={{ padding: '4px 8px', fontWeight: 700, color: YUNO.dark, fontSize: 13, whiteSpace: 'nowrap' }}>{country}</td>
                  {methods.map(method => {
                    const cell = getCell(country, method);
                    const isSelected = selected?.country === country && selected?.method === method;
                    if (!cell) {
                      return (
                        <td key={method} style={{ padding: 4 }}>
                          <div style={{ borderRadius: 8, height: 52, background: YUNO.lavender, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: YUNO.border, fontSize: 12 }}>—</span>
                          </div>
                        </td>
                      );
                    }
                    const bg = getStatusColor(cell.approvalRate);
                    const tc = textOnColor(cell.approvalRate);
                    return (
                      <td key={method} style={{ padding: 4 }}>
                        <button
                          onClick={() => onSelect?.(cell)}
                          title={`${country} × ${method}: ${formatPct(cell.approvalRate)} (${cell.total.toLocaleString()} txns)`}
                          style={{
                            borderRadius: 8,
                            height: 52,
                            width: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: bg,
                            color: tc,
                            border: isSelected ? '3px solid #3E4FE0' : '2px solid transparent',
                            cursor: 'pointer',
                            transition: 'transform 0.1s',
                            outline: 'none',
                          }}
                          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
                          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                        >
                          <span style={{ fontWeight: 800, fontSize: 13 }}>{formatPct(cell.approvalRate)}</span>
                          <span style={{ fontSize: 10, opacity: 0.85 }}>{cell.total.toLocaleString()}</span>
                        </button>
                      </td>
                    );
                  })}
                  {/* Row total */}
                  {rowTotal && (
                    <td style={{ padding: 4 }}>
                      <div style={{
                        borderRadius: 8, height: 52, display: 'flex', flexDirection: 'column',
                        alignItems: 'center', justifyContent: 'center',
                        background: '#F3F4FF', border: '1px solid #DBDFF1',
                      }}>
                        <span style={{ fontWeight: 700, fontSize: 12, color: getStatusColor(rowTotal.approvalRate) }}>{formatPct(rowTotal.approvalRate)}</span>
                        <span style={{ fontSize: 10, color: YUNO.secondary }}>{rowTotal.total.toLocaleString()}</span>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
            {/* Column totals row */}
            <tr>
              <td style={{ padding: '4px 8px', fontWeight: 700, fontSize: 11, color: YUNO.secondary, textTransform: 'uppercase' }}>All</td>
              {methods.map(method => {
                const ct = methodTotal(method);
                if (!ct) return <td key={method}><div style={{ height: 36 }} /></td>;
                return (
                  <td key={method} style={{ padding: 4 }}>
                    <div style={{
                      borderRadius: 8, height: 36, display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center',
                      background: '#F3F4FF', border: '1px solid #DBDFF1',
                    }}>
                      <span style={{ fontWeight: 700, fontSize: 11, color: getStatusColor(ct.approvalRate) }}>{formatPct(ct.approvalRate)}</span>
                    </div>
                  </td>
                );
              })}
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
