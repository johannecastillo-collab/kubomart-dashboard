# KuboMart Payment Approval Dashboard

An interactive diagnostic dashboard for investigating a payment approval rate drop from 78% to 68% over 45 days (~$340K lost revenue).

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Generate the synthetic dataset (creates public/transactions.csv)
node generate-data.js

# 3. Run locally
npm run dev
# App opens at http://localhost:5173

# 4. Build for production
npm run build

# 5. Deploy to Vercel
npx vercel --prod
```

## Project Structure

```
kubomart-dashboard/
├── public/
│   └── transactions.csv           <- generated ~80K row dataset
├── src/
│   ├── App.jsx                    <- main layout, data loading, state
│   ├── components/
│   │   ├── KPICards.jsx           <- overall rate, total txns, trend KPIs
│   │   ├── FilterBar.jsx          <- date range + country/method toggles
│   │   ├── ApprovalTrendChart.jsx <- daily line chart with anomaly markers
│   │   ├── CountryChart.jsx       <- bar chart by country
│   │   ├── PaymentMethodChart.jsx <- horizontal bar chart by method
│   │   ├── HeatmapGrid.jsx        <- country x payment method color grid
│   │   └── DrillDownPanel.jsx     <- decline reasons pie + segment trend
│   └── utils/
│       └── dataHelpers.js         <- filter + aggregate functions
├── generate-data.js               <- synthetic data generator
└── package.json
```

## Tech Stack

| Tool | Purpose |
|------|---------|
| React + Vite | Fast frontend framework |
| Recharts | Bar, line, and pie charts |
| Tailwind CSS v4 | Utility-first styling |
| PapaParse | CSV parsing in-browser |
| Vercel | Zero-config deployment |

## Dashboard Features

### KPI Cards
Three summary cards: overall approval rate (color-coded green/yellow/red), total transactions in the selected period, and week-over-week trend in percentage points.

### Filters
- **Date range picker**: narrow to any sub-period within Jan 1 - Feb 14, 2024
- **Country toggles**: filter to Mexico, Colombia, Peru, Chile (multi-select)
- **Payment method toggles**: filter to card, OXXO, SPEI, PSE, Webpay (multi-select)
- All charts and KPIs react instantly to filter changes

### Anomaly Banner
Automatically appears when the overall approval rate drops more than 5pp versus the 4-week baseline. Flags the affected segments with investigation recommendations.

### Approval Rate Over Time (Line Chart)
Daily granularity with a "Week 7" reference line. Green/yellow/red threshold lines at 75% and 70%.

### Country and Payment Method Bar Charts
Color-coded bars (green >=75%, yellow 70-74%, red <70%). Click any bar to open the Drill-Down Panel.

### Country x Payment Method Heatmap
Color grid showing every combination. Hovering shows exact rate and transaction volume. Click a cell to open the Drill-Down Panel.

### Drill-Down Panel
Opens when a segment is selected:
- Decline reasons pie chart (Insufficient funds, Fraud flag, Technical error, 3DS failure, Other)
- Weekly approval rate trend for the selected segment
- Shows exactly when and how steeply the decline started

## Color Coding (4-Tier)

| Color | Approval Rate | Meaning |
|-------|--------------|---------|
| Green | ≥ 75% | Healthy |
| Amber | 70-74% | Moderate — monitor |
| Orange | 60-69% | Warning — investigate |
| Dark Red | < 60% | Critical — immediate action |

## The Hidden Anomaly

Two anomalies are engineered into the dataset starting day 43 (week 7, ~Feb 12):

1. **Mexico + card**: drops from ~82% to ~61%
2. **Colombia + PSE**: drops from ~75% to ~68%

All other segments remain stable (78-92%). To surface the anomaly:
1. Open the heatmap and click the **Mexico x card** cell
2. The drill-down panel will show a steep weekly decline starting W7
3. Repeat for **Colombia x PSE**

## Generating Data

```bash
node generate-data.js
```

Outputs `public/transactions.csv` with ~85,000 rows over a **60-day** period (Jan 1 – Feb 29, 2024).

Columns: `transaction_id, date, country, payment_method, amount, currency, status, decline_reason`

**Countries:** Mexico 35%, Colombia 30%, Peru 20%, Chile 15%

**Payment methods (11):** card, OXXO, SPEI, PayCash (Mexico) · PSE, Efecty, Nequi (Colombia) · Yape, PagoEfectivo (Peru) · Webpay, Servipag (Chile)

**Statuses:** `approved`, `declined`, `pending` (pending = voucher/redirect flows not yet completed)

**Decline reasons:** Insufficient funds, Fraud flag, Technical error, 3DS failure, Expired card, Other

**Volume pattern:** 30% weekend dip, 1.5%/week growth trend

**Anomaly (hidden puzzle):** Mexico+card drops from ~82% → ~58% at day 43; Colombia+PSE drops from ~75% → ~67%
