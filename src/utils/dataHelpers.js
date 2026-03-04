import { THRESHOLDS, getStatusColor, formatPct } from './constants';
export { formatPct, getStatusColor };

export function filterTransactions(data, { countries = [], methods = [], startDate, endDate } = {}) {
  return data.filter(row => {
    if (!row || !row.date) return false;
    if (countries.length && !countries.includes(row.country)) return false;
    if (methods.length && !methods.includes(row.payment_method)) return false;
    if (startDate && row.date < startDate) return false;
    if (endDate && row.date > endDate) return false;
    return true;
  });
}

export function calcApprovalRate(rows) {
  if (!rows || !rows.length) return 0;
  // Exclude pending — approval rate = approved / (approved + declined)
  const completed = rows.filter(r => r.status === 'approved' || r.status === 'declined');
  if (!completed.length) return 0;
  return completed.filter(r => r.status === 'approved').length / completed.length;
}

export function countByStatus(rows) {
  return {
    approved: rows.filter(r => r.status === 'approved').length,
    declined: rows.filter(r => r.status === 'declined').length,
    pending:  rows.filter(r => r.status === 'pending').length,
    total:    rows.length,
  };
}

export function groupBy(data, key) {
  return data.reduce((acc, row) => {
    const val = row[key] ?? 'Unknown';
    if (!acc[val]) acc[val] = [];
    acc[val].push(row);
    return acc;
  }, {});
}

export function getApprovalByCountry(data) {
  const groups = groupBy(data, 'country');
  return Object.entries(groups).map(([country, rows]) => {
    const s = countByStatus(rows);
    return { country, approvalRate: calcApprovalRate(rows), ...s };
  }).sort((a, b) => a.approvalRate - b.approvalRate);
}

export function getApprovalByMethod(data) {
  const groups = groupBy(data, 'payment_method');
  return Object.entries(groups).map(([method, rows]) => {
    const s = countByStatus(rows);
    return { method, approvalRate: calcApprovalRate(rows), ...s };
  }).sort((a, b) => a.approvalRate - b.approvalRate);
}

// Module-scoped helper (used by multiple functions below)
function getWeekKey(dateStr, firstDate) {
  const d = new Date(dateStr + 'T00:00:00Z');
  const start = new Date(firstDate + 'T00:00:00Z');
  const diffDays = Math.floor((d - start) / (1000 * 60 * 60 * 24));
  const weekNum = Math.floor(diffDays / 7) + 1;
  return { key: `W${weekNum}`, weekNum };
}

export function getApprovalByWeek(data) {
  if (!data.length) return [];
  const dates = data.map(r => r.date).filter(Boolean).sort();
  const firstDate = dates[0];
  const weekMap = {};
  data.forEach(row => {
    if (!row.date) return;
    const { key, weekNum } = getWeekKey(row.date, firstDate);
    if (!weekMap[key]) weekMap[key] = { week: key, weekNum, rows: [] };
    weekMap[key].rows.push(row);
  });
  return Object.values(weekMap)
    .sort((a, b) => a.weekNum - b.weekNum)
    .map(({ week, rows }) => ({
      week,
      approvalRate: calcApprovalRate(rows),
      total: rows.length,
    }));
}

export function getApprovalTrendByDay(data) {
  const dayMap = {};
  data.forEach(row => {
    if (!row.date) return;
    if (!dayMap[row.date]) dayMap[row.date] = [];
    dayMap[row.date].push(row);
  });
  const sorted = Object.entries(dayMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, rows]) => ({
      date,
      approvalRate: calcApprovalRate(rows),
      total: rows.length,
    }));
  // 7-day moving average
  return sorted.map((d, i) => {
    const window = sorted.slice(Math.max(0, i - 6), i + 1);
    const ma = window.reduce((s, w) => s + w.approvalRate, 0) / window.length;
    return { ...d, movingAvg: ma };
  });
}

export function getHeatmapData(data) {
  const countries = [...new Set(data.map(r => r.country).filter(Boolean))].sort();
  const methods   = [...new Set(data.map(r => r.payment_method).filter(Boolean))].sort();
  const cells = [];
  countries.forEach(country => {
    methods.forEach(method => {
      const rows = data.filter(r => r.country === country && r.payment_method === method);
      if (rows.length > 0) {
        cells.push({ country, method, approvalRate: calcApprovalRate(rows), total: rows.length });
      }
    });
  });
  return { countries, methods, cells };
}

export function getDeclineReasons(data) {
  const declined = data.filter(r => r.status === 'declined');
  const groups = groupBy(declined, 'decline_reason');
  return Object.entries(groups)
    .map(([reason, rows]) => ({ reason: reason || 'Unknown', count: rows.length }))
    .sort((a, b) => b.count - a.count);
}

export function getUniqueDates(data) {
  return [...new Set(data.map(r => r.date).filter(Boolean))].sort();
}

// Returns segments where approval rate dropped >5pp vs 4-week baseline
export function detectSegmentAnomalies(allData) {
  if (!allData.length) return [];
  const countries = [...new Set(allData.map(r => r.country).filter(Boolean))];
  const methods   = [...new Set(allData.map(r => r.payment_method).filter(Boolean))];
  const anomalies = [];
  countries.forEach(country => {
    methods.forEach(method => {
      const rows = allData.filter(r => r.country === country && r.payment_method === method);
      if (rows.length < 50) return;
      const weekly = getApprovalByWeek(rows);
      if (weekly.length < 6) return;
      const baseline = weekly.slice(0, 4).reduce((s, w) => s + w.approvalRate, 0) / 4;
      const recent   = weekly.slice(-2).reduce((s, w) => s + w.approvalRate, 0) / 2;
      const drop = baseline - recent;
      if (drop > 0.05) anomalies.push({ country, method, baseline, recent, drop });
    });
  });
  return anomalies.sort((a, b) => b.drop - a.drop);
}

// Multi-line weekly trend data for SegmentComparisonChart
export function getSegmentWeeklyTrends(allData) {
  if (!allData.length) return { data: [], segments: [] };
  const dates = allData.map(r => r.date).filter(Boolean).sort();
  const firstDate = dates[0];

  // Collect all segments with sufficient volume
  const segmentVol = {};
  allData.forEach(row => {
    if (!row.country || !row.payment_method) return;
    const key = `${row.country} / ${row.payment_method}`;
    segmentVol[key] = (segmentVol[key] || 0) + 1;
  });
  const validSegments = Object.keys(segmentVol).filter(k => segmentVol[k] >= 100);

  // Build week buckets per segment
  const weekBuckets = {};
  allData.forEach(row => {
    if (!row.date || !row.country || !row.payment_method) return;
    const { key: weekKey } = getWeekKey(row.date, firstDate);
    const segKey = `${row.country} / ${row.payment_method}`;
    if (!validSegments.includes(segKey)) return;
    if (!weekBuckets[weekKey]) weekBuckets[weekKey] = {};
    if (!weekBuckets[weekKey][segKey]) weekBuckets[weekKey][segKey] = { approved: 0, total: 0 };
    weekBuckets[weekKey][segKey].total++;
    if (row.status === 'approved') weekBuckets[weekKey][segKey].approved++;
  });

  const weekKeys = Object.keys(weekBuckets).sort((a, b) => {
    const na = parseInt(a.slice(1)), nb = parseInt(b.slice(1));
    return na - nb;
  });

  const data = weekKeys.map(weekKey => {
    const row = { week: weekKey };
    validSegments.forEach(seg => {
      const b = weekBuckets[weekKey]?.[seg];
      row[seg] = b && b.total > 0
        ? parseFloat(((b.approved / b.total) * 100).toFixed(1))
        : null;
    });
    return row;
  });

  return { data, segments: validSegments };
}

// Browser-side CSV export of filtered data
export function exportFilteredCsv(rows) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map(row =>
      headers.map(h => {
        const val = row[h] ?? '';
        return String(val).includes(',') ? `"${val}"` : val;
      }).join(',')
    ),
  ].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `kubomart_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getApprovalColorHex(rate) {
  return getStatusColor(rate);
}
