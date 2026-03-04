# KuboMart Payment Dashboard — Findings & Recommendations

## What the Dashboard Reveals

The KuboMart dashboard analyzes ~85,000 transactions across Mexico, Colombia, Peru, and Chile over 60 days (Jan 1 – Feb 29, 2024). The overall approval rate sits at roughly 71% for the full period — well below the 78% historical benchmark and consistent with the CFO's $340K revenue-loss estimate.

The segment comparison chart makes the root cause immediately visible: six of eight country+method combinations hold steady at 78–92% throughout the period. Two lines break sharply downward at week 7.

## Root Cause: Two Specific Segments

**Mexico + Card (primary culprit):** Card approval in Mexico collapsed from ~82% to ~58% starting February 12 (day 43). This is a "critical" rate — below the 60% threshold. Because Mexico is 35% of volume and cards are 40% of Mexican transactions, this single segment drives roughly 70% of the overall revenue loss. The drill-down shows fraud flags and 3DS failures surged simultaneously, pointing to a rule change or configuration event rather than organic customer behavior.

**Colombia + PSE (secondary factor):** PSE bank-transfer approval fell from ~75% to ~67%, crossing the 70% warning threshold. Colombia is 30% of volume, and PSE handles 28% of Colombian transactions. The pattern suggests a bank-partner authentication issue introduced around the same date.

All other segments — Mexico OXXO/SPEI/PayCash, Colombia Efecty/Nequi/Card, Peru (Yape, PagoEfectivo, Card), Chile (Webpay, Servipag, Card) — remained stable. This rules out any platform-wide, macroeconomic, or seasonal explanation.

## Recommendations

1. **Immediate — audit the Feb 12 deployment window.** Check for any fraud-rule threshold tightening, 3DS library update, or routing change applied to Mexico card processing.

2. **Investigate Colombia PSE partner.** PSE is a bank-redirect flow; check whether a specific Colombian bank changed its authentication requirements or suffered downtime starting week 7.

3. **Add real-time segment alerting.** Set automated alerts when any country+method combination drops more than 3pp versus its 7-day rolling baseline. The current incident went undetected for ~17 days.

4. **Diversify Mexico card routing.** Onboard a secondary acquirer for Mexico cards to eliminate single-point-of-failure exposure. Fixing Mexico+card alone recovers ~70% of the lost revenue.
