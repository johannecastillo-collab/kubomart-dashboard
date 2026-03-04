import { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import KPICards from './components/KPICards';
import FilterBar from './components/FilterBar';
import ApprovalTrendChart from './components/ApprovalTrendChart';
import CountryChart from './components/CountryChart';
import PaymentMethodChart from './components/PaymentMethodChart';
import HeatmapGrid from './components/HeatmapGrid';
import DrillDownPanel from './components/DrillDownPanel';
import SegmentsAtRisk from './components/SegmentsAtRisk';
import SegmentComparisonChart from './components/SegmentComparisonChart';
import InsightsPanel from './components/InsightsPanel';
import { useIsMobile } from './utils/useResponsive';
import {
  filterTransactions,
  calcApprovalRate,
  getApprovalByCountry,
  getApprovalByMethod,
  getApprovalTrendByDay,
  getHeatmapData,
  getUniqueDates,
  getApprovalByWeek,
  detectSegmentAnomalies,
  getSegmentWeeklyTrends,
  exportFilteredCsv,
} from './utils/dataHelpers';

const YUNO = {
  primary: '#3E4FE0',
  bg: '#F3F4FF',
  surface: '#FFFFFF',
  lavender: '#E8EAF5',
  dark: '#282A30',
  secondary: '#8E95A5',
  border: '#BCC0D2',
};

export default function App() {
  const isMobile = useIsMobile();
  const [allData, setAllData]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [filters, setFilters]   = useState({
    countries: [], methods: [],
    startDate: '2024-01-01', endDate: '2024-02-29',
  });
  const [drillDown, setDrillDown] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    Papa.parse('/transactions.csv', {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete(results) {
        setAllData(results.data);
        setLoading(false);
      },
      error(err) {
        setError(err.message);
        setLoading(false);
      },
    });
  }, []);

  const dates   = useMemo(() => getUniqueDates(allData), [allData]);
  const minDate = dates[0] || '2024-01-01';
  const maxDate = dates[dates.length - 1] || '2024-02-14';

  useEffect(() => {
    if (dates.length) {
      setFilters(f => ({ ...f, startDate: minDate, endDate: maxDate }));
    }
  }, [minDate, maxDate]);

  const filtered = useMemo(() => filterTransactions(allData, {
    countries: filters.countries,
    methods:   filters.methods,
    startDate: filters.startDate,
    endDate:   filters.endDate,
  }), [allData, filters]);

  const approvalRate   = useMemo(() => calcApprovalRate(filtered), [filtered]);
  const weeklyData     = useMemo(() => getApprovalByWeek(filtered), [filtered]);
  const trend = useMemo(() => {
    if (weeklyData.length < 2) return 0;
    return weeklyData[weeklyData.length - 1].approvalRate
         - weeklyData[weeklyData.length - 2].approvalRate;
  }, [weeklyData]);
  const trendDaily     = useMemo(() => getApprovalTrendByDay(filtered), [filtered]);
  const countryData    = useMemo(() => getApprovalByCountry(filtered), [filtered]);
  const methodData     = useMemo(() => getApprovalByMethod(filtered),   [filtered]);
  const heatmapData    = useMemo(() => getHeatmapData(filtered),        [filtered]);
  const anomalies      = useMemo(() => detectSegmentAnomalies(allData), [allData]);
  const pendingCount   = useMemo(() => filtered.filter(r => r.status === 'pending').length, [filtered]);
  const segmentTrends  = useMemo(() => getSegmentWeeklyTrends(allData), [allData]);

  function handleHeatmapSelect(cell) {
    setDrillDown(prev =>
      prev?.country === cell.country && prev?.method === cell.method
        ? null : { country: cell.country, method: cell.method }
    );
  }
  function handleCountrySelect(d) {
    setDrillDown(prev =>
      prev?.country === d.country && !prev?.method
        ? null : { country: d.country, method: null }
    );
  }
  function handleMethodSelect(d) {
    setDrillDown(prev =>
      prev?.method === d.method && !prev?.country
        ? null : { country: null, method: d.method }
    );
  }

  function handleExport() {
    setExporting(true);
    setTimeout(() => {
      exportFilteredCsv(filtered);
      setExporting(false);
    }, 50);
  }

  return (
    <div style={{ minHeight: '100vh', background: YUNO.bg }}>

      {/* ── Header ── */}
      <header style={{
        background: YUNO.dark,
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto',
          padding: isMobile ? '12px 16px' : '0 24px',
          minHeight: 60,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: 8,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #3E4FE0 0%, #6B7AEC 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(62,79,224,0.4)', flexShrink: 0,
            }}>
              <span style={{ color: '#fff', fontWeight: 900, fontSize: 14 }}>YP</span>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ color: '#fff', fontWeight: 800, fontSize: 16 }}>KuboMart</span>
                {!isMobile && (
                  <span style={{
                    background: 'rgba(255,255,255,0.12)', color: '#DBDFF1',
                    fontSize: 10, fontWeight: 700, padding: '1px 7px', borderRadius: 999,
                    letterSpacing: '0.05em',
                  }}>PAYMENT INTELLIGENCE</span>
                )}
              </div>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11, marginTop: 1 }}>
                Approval Rate Dashboard · {minDate} – {maxDate}
              </p>
            </div>
          </div>

          {!loading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{
                background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)',
                fontSize: 12, padding: '4px 12px', borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.1)',
              }}>
                {(allData.length / 1000).toFixed(0)}K txns
              </span>
              {anomalies.length > 0 && (
                <span style={{
                  background: '#ef4444', color: '#fff',
                  fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 999,
                }}>
                  ⚠ {anomalies.length} anomal{anomalies.length === 1 ? 'y' : 'ies'}
                </span>
              )}
            </div>
          )}
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '16px 12px' : '28px 24px' }}>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '12px 16px', marginBottom: 20, color: '#dc2626', fontSize: 13 }}>
            Failed to load data: {error}
          </div>
        )}

        {loading && (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{
              width: 44, height: 44, border: `4px solid ${YUNO.lavender}`,
              borderTopColor: YUNO.primary, borderRadius: '50%',
              animation: 'spin 0.8s linear infinite', margin: '0 auto 16px',
            }} />
            <p style={{ color: YUNO.secondary, fontSize: 14 }}>Loading transactions...</p>
          </div>
        )}

        {!loading && (
          <div className="fade-in">
            {/* KPI Cards */}
            <KPICards
              totalTransactions={filtered.length}
              approvalRate={approvalRate}
              trend={trend}
              loading={false}
              pendingCount={pendingCount}
            />

            {/* Filter bar + Export button row */}
            <FilterBar filters={filters} onChange={setFilters} minDate={minDate} maxDate={maxDate} />

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: -16, marginBottom: 24 }}>
              <button
                onClick={handleExport}
                disabled={exporting || !filtered.length}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: YUNO.primary, color: '#fff',
                  border: 'none', borderRadius: 8,
                  padding: '7px 16px', fontSize: 12, fontWeight: 700,
                  cursor: exporting ? 'wait' : 'pointer',
                  boxShadow: '0 2px 8px rgba(62,79,224,0.25)',
                  opacity: exporting ? 0.7 : 1,
                  transition: 'background 0.15s, opacity 0.15s',
                }}
                onMouseEnter={e => { if (!exporting) e.currentTarget.style.background = '#2A38B8'; }}
                onMouseLeave={e => { e.currentTarget.style.background = YUNO.primary; }}
                title={`Export ${filtered.length.toLocaleString()} filtered transactions`}
              >
                {exporting ? '⏳ Exporting…' : `↓ Export CSV (${(filtered.length / 1000).toFixed(1)}K rows)`}
              </button>
            </div>

            {/* Anomaly banners */}
            <SegmentsAtRisk anomalies={anomalies} onSelect={(seg) => {
              setDrillDown(prev =>
                prev?.country === seg.country && prev?.method === seg.method ? null : seg
              );
            }} />

            {/* Drill-down panel */}
            {drillDown && (
              <DrillDownPanel
                selection={drillDown}
                allData={allData}
                onClose={() => setDrillDown(null)}
              />
            )}

            {/* Segment comparison — KEY CHART: all segments, no interaction needed */}
            <SegmentComparisonChart
              data={segmentTrends.data}
              segments={segmentTrends.segments}
            />

            {/* Daily trend + MA */}
            <div style={{ marginBottom: 20 }}>
              <ApprovalTrendChart data={trendDaily} />
            </div>

            {/* Country + Method */}
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <CountryChart
                data={countryData}
                onSelect={handleCountrySelect}
                selected={drillDown?.country}
                anomalies={anomalies}
              />
              <PaymentMethodChart
                data={methodData}
                onSelect={handleMethodSelect}
                selected={drillDown?.method}
                anomalies={anomalies}
              />
            </div>

            {/* Heatmap */}
            <div style={{ marginBottom: 20 }}>
              <HeatmapGrid
                data={heatmapData}
                onSelect={handleHeatmapSelect}
                selected={drillDown}
              />
            </div>

            {/* Insights + Recommendations */}
            <InsightsPanel />
          </div>
        )}
      </main>

      <footer style={{
        textAlign: 'center', padding: '16px 24px',
        borderTop: `1px solid ${YUNO.border}`,
        color: YUNO.secondary, fontSize: 11,
        background: YUNO.surface,
      }}>
        KuboMart Payment Intelligence · Powered by Yuno · Synthetic data for diagnostic purposes
      </footer>
    </div>
  );
}
