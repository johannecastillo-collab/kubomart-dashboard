const ALL_COUNTRIES = ['Mexico', 'Colombia', 'Peru', 'Chile'];
// All 11 payment methods matching the generated dataset
const ALL_METHODS = ['card', 'OXXO', 'SPEI', 'PayCash', 'PSE', 'Efecty', 'Nequi', 'Yape', 'PagoEfectivo', 'Webpay', 'Servipag'];

const YUNO = {
  primary: '#3E4FE0', primaryLight: '#DBDFF1',
  border: '#BCC0D2', secondary: '#8E95A5', dark: '#282A30', lavender: '#E8EAF5',
};

// Color each method by its country to give visual grouping
const METHOD_COUNTRY_COLOR = {
  card: '#3E4FE0',       // global — Yuno blue
  OXXO: '#ef4444',       // Mexico
  SPEI: '#f97316',       // Mexico
  PayCash: '#f59e0b',    // Mexico
  PSE: '#10b981',        // Colombia
  Efecty: '#059669',     // Colombia
  Nequi: '#34d399',      // Colombia
  Yape: '#8b5cf6',       // Peru
  PagoEfectivo: '#7c3aed', // Peru
  Webpay: '#0ea5e9',     // Chile
  Servipag: '#0284c7',   // Chile
};

function ToggleChip({ label, active, onClick, color }) {
  const c = color || YUNO.primary;
  return (
    <button
      onClick={onClick}
      style={{
        padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700,
        cursor: 'pointer', whiteSpace: 'nowrap',
        border: `1.5px solid ${active ? c : YUNO.border}`,
        background: active ? c : '#fff',
        color: active ? '#fff' : YUNO.secondary,
        transition: 'all 0.13s',
      }}
    >
      {label}
    </button>
  );
}

export default function FilterBar({ filters, onChange, minDate, maxDate }) {
  function toggleItem(key, item) {
    const updated = filters[key].includes(item)
      ? filters[key].filter(x => x !== item)
      : [...filters[key], item];
    onChange({ ...filters, [key]: updated });
  }

  function resetAll() {
    onChange({ countries: [], methods: [], startDate: minDate, endDate: maxDate });
  }

  function setPreset(key) {
    if (key === 'all')    resetAll();
    if (key === 'early')  onChange({ ...filters, startDate: minDate, endDate: '2024-02-12' });
    if (key === 'week7')  onChange({ ...filters, startDate: '2024-02-13', endDate: maxDate });
  }

  const countryActive = c => !filters.countries.length || filters.countries.includes(c);
  const methodActive  = m => !filters.methods.length  || filters.methods.includes(m);
  const activeCount = filters.countries.length + filters.methods.length
    + (filters.startDate !== minDate || filters.endDate !== maxDate ? 1 : 0);

  return (
    <div style={{
      background: '#fff', border: `1px solid ${YUNO.border}`,
      borderRadius: 16, padding: '16px 20px', marginBottom: 24,
    }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>

        {/* Date range */}
        <div style={{ minWidth: 220 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: YUNO.secondary, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            Date Range
          </p>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
            <input type="date" value={filters.startDate} min={minDate} max={filters.endDate || maxDate}
              onChange={e => onChange({ ...filters, startDate: e.target.value })}
              style={{ border: `1px solid ${YUNO.border}`, borderRadius: 8, padding: '5px 8px', fontSize: 12, color: YUNO.dark, outline: 'none' }}
            />
            <span style={{ color: YUNO.secondary, fontSize: 12 }}>→</span>
            <input type="date" value={filters.endDate} min={filters.startDate || minDate} max={maxDate}
              onChange={e => onChange({ ...filters, endDate: e.target.value })}
              style={{ border: `1px solid ${YUNO.border}`, borderRadius: 8, padding: '5px 8px', fontSize: 12, color: YUNO.dark, outline: 'none' }}
            />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { label: 'All 60 days', key: 'all' },
              { label: 'Pre-anomaly', key: 'early' },
              { label: '⚠ Anomaly period', key: 'week7' },
            ].map(p => (
              <button key={p.key} onClick={() => setPreset(p.key)} style={{
                fontSize: 10, padding: '3px 8px', borderRadius: 999,
                border: `1px solid ${YUNO.border}`, background: YUNO.lavender,
                color: p.key === 'week7' ? '#dc2626' : YUNO.primary, fontWeight: 700, cursor: 'pointer',
              }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Countries */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, color: YUNO.secondary, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            Countries
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {ALL_COUNTRIES.map(c => (
              <ToggleChip key={c} label={c} active={countryActive(c) && filters.countries.includes(c)} onClick={() => toggleItem('countries', c)} />
            ))}
          </div>
        </div>

        {/* Payment Methods — all 11, grouped by country */}
        <div style={{ flex: 1, minWidth: 280 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: YUNO.secondary, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            Payment Methods <span style={{ color: YUNO.border, fontWeight: 400 }}>(11)</span>
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {ALL_METHODS.map(m => (
              <ToggleChip
                key={m} label={m}
                active={methodActive(m) && filters.methods.includes(m)}
                onClick={() => toggleItem('methods', m)}
                color={METHOD_COUNTRY_COLOR[m]}
              />
            ))}
          </div>
        </div>

        {/* Reset */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: 2 }}>
          {activeCount > 0 && (
            <span style={{ fontSize: 11, color: YUNO.primary, fontWeight: 700, marginBottom: 4 }}>
              {activeCount} filter{activeCount > 1 ? 's' : ''} active
            </span>
          )}
          <button onClick={resetAll} style={{
            fontSize: 12, color: YUNO.secondary, background: 'none',
            border: 'none', cursor: 'pointer', textDecoration: 'underline', padding: 0,
          }}>
            Reset all
          </button>
        </div>
      </div>
    </div>
  );
}
