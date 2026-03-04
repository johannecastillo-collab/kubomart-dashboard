// KuboMart Synthetic Transaction Data Generator
// Generates ~85,000 transactions over 60 days with hidden anomalies
// Run: node generate-data.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TOTAL_ROWS  = 90000;  // target base; actual ~85K after weekend dip & growth
const TOTAL_DAYS  = 60;     // Jan 1 – Feb 29, 2024 (leap year = 60 days)
const ANOMALY_DAY = 43;     // day 43 = ~week 7 — anomaly starts here

// ── Countries & currencies ──────────────────────────────────────────────────
const countries = [
  { name: 'Mexico',   share: 0.35, currency: 'MXN' },
  { name: 'Colombia', share: 0.30, currency: 'COP' },
  { name: 'Peru',     share: 0.20, currency: 'PEN' },
  { name: 'Chile',    share: 0.15, currency: 'CLP' },
];

// ── Payment method mix per country (11 unique methods total) ─────────────────
const methodDistribution = {
  Mexico:   { card: 0.40, OXXO: 0.25, SPEI: 0.20, PayCash: 0.15 },
  Colombia: { card: 0.40, PSE:  0.28, Efecty: 0.20, Nequi: 0.12 },
  Peru:     { card: 0.50, Yape: 0.30, PagoEfectivo: 0.20 },
  Chile:    { card: 0.45, Webpay: 0.35, Servipag: 0.20 },
};

// ── Pending probability per method (cash-voucher & bank-redirect flows) ──────
const pendingRate = {
  card: 0.01, OXXO: 0.07, SPEI: 0.01, PayCash: 0.07,
  PSE: 0.05, Efecty: 0.08, Nequi: 0.03,
  Yape: 0.02, PagoEfectivo: 0.06,
  Webpay: 0.02, Servipag: 0.04,
};

// ── Decline reasons (6 categories) ───────────────────────────────────────────
const declineReasons = [
  { reason: 'Insufficient funds', weight: 0.30 },
  { reason: 'Fraud flag',         weight: 0.26 },
  { reason: 'Technical error',    weight: 0.16 },
  { reason: '3DS failure',        weight: 0.14 },
  { reason: 'Expired card',       weight: 0.10 },
  { reason: 'Other',              weight: 0.04 },
];

// ── Base approval rates (completed txns only; excludes pending) ───────────────
const baseApprovalRates = {
  'Mexico_card':       0.82,  // ← drops to ~0.58 at day 43 (CRITICAL anomaly)
  'Mexico_OXXO':       0.88,
  'Mexico_SPEI':       0.91,
  'Mexico_PayCash':    0.84,
  'Colombia_card':     0.85,
  'Colombia_PSE':      0.75,  // ← drops to ~0.67 at day 43 (secondary anomaly)
  'Colombia_Efecty':   0.79,
  'Colombia_Nequi':    0.90,
  'Peru_card':         0.86,
  'Peru_Yape':         0.92,
  'Peru_PagoEfectivo': 0.80,
  'Chile_card':        0.83,
  'Chile_Webpay':      0.89,
  'Chile_Servipag':    0.82,
};

// ── RNG (seeded for reproducibility) ─────────────────────────────────────────
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}
const rng = seededRandom(42);

function weightedRandom(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

// ── Approval rate with anomaly + daily noise ──────────────────────────────────
function getCompletedApprovalRate(country, method, day) {
  const key = `${country}_${method}`;
  let base = baseApprovalRates[key] ?? 0.80;

  if (day >= ANOMALY_DAY) {
    if (country === 'Mexico'   && method === 'card') base = 0.58;
    if (country === 'Colombia' && method === 'PSE')  base = 0.67;
  }

  const noise = (rng() - 0.5) * 0.04;
  return Math.max(0.35, Math.min(0.99, base + noise));
}

function getDeclineReason(method) {
  // Cards are more susceptible to fraud/3DS; cash to "Other"
  const items   = declineReasons.map(d => d.reason);
  const weights = declineReasons.map(d => {
    if (d.reason === 'Expired card' && !['card', 'Webpay'].includes(method)) return 0;
    if (d.reason === '3DS failure'  && !['card', 'Webpay', 'PSE'].includes(method)) return 0;
    return d.weight;
  });
  return weightedRandom(items, weights);
}

function pickMethod(country) {
  const dist    = methodDistribution[country];
  const items   = Object.keys(dist);
  const weights = Object.values(dist);
  return weightedRandom(items, weights);
}

function pickCountry() {
  return weightedRandom(countries.map(c => c.name), countries.map(c => c.share));
}

function randomDate(dayOfPeriod) {
  const msPerDay = 86400000;
  const base = Date.UTC(2024, 0, 1);
  const d = new Date(base + dayOfPeriod * msPerDay);
  const yyyy = d.getUTCFullYear();
  const mm   = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd   = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function randomAmount(country) {
  const ranges = {
    Mexico: [50, 5000], Colombia: [10000, 500000],
    Peru: [20, 800], Chile: [1000, 80000],
  };
  const [min, max] = ranges[country];
  return (min + rng() * (max - min)).toFixed(2);
}

// Jan 1 2024 = Monday → day % 7 === 5 = Sat, 6 = Sun
function isWeekend(day) { const d = day % 7; return d === 5 || d === 6; }

function getVolumeMultiplier(day) {
  return (isWeekend(day) ? 0.70 : 1.0) * Math.pow(1.015, Math.floor(day / 7));
}

// ── Build CSV ──────────────────────────────────────────────────────────────────
const rows = ['transaction_id,date,country,payment_method,amount,currency,status,decline_reason'];
const basePerDay = Math.floor(TOTAL_ROWS / TOTAL_DAYS);

let txId = 1;
for (let day = 0; day < TOTAL_DAYS; day++) {
  const dayRows = Math.max(1, Math.round(basePerDay * getVolumeMultiplier(day)));

  for (let i = 0; i < dayRows; i++) {
    const country     = pickCountry();
    const method      = pickMethod(country);
    const currency    = countries.find(c => c.name === country).currency;
    const pRate       = pendingRate[method] ?? 0.02;
    const roll        = rng();
    let status, declineReason;

    if (roll < pRate) {
      status        = 'pending';
      declineReason = '';
    } else {
      const approvalRate = getCompletedApprovalRate(country, method, day);
      const approved     = rng() < approvalRate;
      status             = approved ? 'approved' : 'declined';
      declineReason      = approved ? '' : getDeclineReason(method);
    }

    const txIdStr = `TX${String(txId).padStart(8, '0')}`;
    const date    = randomDate(day);
    const amount  = randomAmount(country);
    rows.push(`${txIdStr},${date},${country},${method},${amount},${currency},${status},"${declineReason}"`);
    txId++;
  }
}

const outputPath = path.join(__dirname, 'public', 'transactions.csv');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, rows.join('\n'), 'utf8');

const endDate = randomDate(TOTAL_DAYS - 1);
console.log(`Generated ${rows.length - 1} transactions → ${outputPath}`);
console.log(`Date range: 2024-01-01 to ${endDate} (${TOTAL_DAYS} days)`);
console.log(`Payment methods: card, OXXO, SPEI, PayCash, PSE, Efecty, Nequi, Yape, PagoEfectivo, Webpay, Servipag`);
console.log(`Anomaly: Mexico+card drops to ~58% at day ${ANOMALY_DAY}, Colombia+PSE drops to ~67%`);
