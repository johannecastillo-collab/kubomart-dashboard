import { useIsMobile } from '../utils/useResponsive';
const YUNO = { primary: '#3E4FE0', border: '#BCC0D2', secondary: '#8E95A5', dark: '#282A30', lavender: '#E8EAF5' };

const findings = [
  {
    icon: '🔴',
    title: 'Mexico + Card — Critical drop',
    detail: 'Approval rate collapsed from ~82% to ~61% starting week 7 (Feb 12). This single segment drives ~70% of overall revenue loss given Mexico\'s 35% volume share and card\'s 45% method share.',
    tag: 'ROOT CAUSE',
    tagColor: '#ef4444',
  },
  {
    icon: '🟡',
    title: 'Colombia + PSE — Secondary drop',
    detail: 'PSE approval rate fell from ~75% to ~68% in the same window. Smaller absolute impact but still meaningful given Colombia\'s 30% of total volume.',
    tag: 'CONTRIBUTING',
    tagColor: '#f59e0b',
  },
  {
    icon: '✅',
    title: 'All other segments — Stable',
    detail: 'Peru (cards), Chile (Webpay + cards), Mexico (OXXO + SPEI), and Colombia (cards) all remained at 78-92% throughout. Rules out platform-wide or macroeconomic explanations.',
    tag: 'HEALTHY',
    tagColor: '#10b981',
  },
];

const recommendations = [
  { step: '1', label: 'Audit fraud rule changes', detail: 'Check if any risk-scoring threshold was tightened around Feb 10–12, specifically for MX card transactions.' },
  { step: '2', label: 'Review 3DS configuration', detail: 'Elevated 3DS failure rate suggests a library update or misconfigured exemption rule. Verify fallback flows for Mexico.' },
  { step: '3', label: 'Investigate Colombia PSE partner', detail: 'PSE is bank-transfer dependent. Check whether a specific Colombian bank introduced new auth friction in week 7.' },
  { step: '4', label: 'Add real-time segment alerting', detail: 'Set automated alerts when any country+method combination drops >3pp vs 7-day rolling baseline.' },
];

export default function InsightsPanel() {
  const isMobile = useIsMobile();
  return (
    <div style={{
      background: '#fff',
      border: `1px solid ${YUNO.border}`,
      borderRadius: 16,
      padding: '20px 24px',
      marginBottom: 20,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <span style={{
          background: YUNO.primary, color: '#fff', borderRadius: 6,
          padding: '2px 10px', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
        }}>INSIGHTS</span>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: YUNO.dark }}>Root Cause Analysis & Recommendations</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 24 }}>
        {/* Findings */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, color: YUNO.secondary, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Key Findings</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {findings.map((f, i) => (
              <div key={i} style={{
                background: YUNO.lavender,
                borderRadius: 10, padding: '10px 14px',
                display: 'flex', gap: 10,
              }}>
                <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{f.icon}</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: YUNO.dark }}>{f.title}</span>
                    <span style={{
                      fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 999,
                      background: f.tagColor, color: '#fff', letterSpacing: '0.05em',
                    }}>{f.tag}</span>
                  </div>
                  <p style={{ fontSize: 12, color: YUNO.secondary, lineHeight: 1.5 }}>{f.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, color: YUNO.secondary, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Action Items</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recommendations.map((r, i) => (
              <div key={i} style={{
                display: 'flex', gap: 12, alignItems: 'flex-start',
                background: '#F3F4FF', borderRadius: 10, padding: '10px 14px',
              }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%', background: YUNO.primary,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, color: '#fff', fontSize: 11, fontWeight: 800,
                }}>
                  {r.step}
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: YUNO.dark, marginBottom: 2 }}>{r.label}</p>
                  <p style={{ fontSize: 12, color: YUNO.secondary, lineHeight: 1.5 }}>{r.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
