// Yuno brand colors
export const YUNO = {
  primary:      '#3E4FE0',
  primaryLight: '#DBDFF1',
  primaryDark:  '#2A38B8',
  bg:           '#F3F4FF',
  surface:      '#FFFFFF',
  lavender:     '#E8EAF5',
  dark:         '#282A30',
  secondary:    '#8E95A5',
  border:       '#BCC0D2',
};

// 4-tier approval rate thresholds (per requirement: <70% = warning, <60% = critical)
export const THRESHOLDS = {
  good:     0.75,  // ≥75%: healthy
  moderate: 0.70,  // 70-74%: moderate
  warning:  0.60,  // 60-69%: warning
  // <60%: critical
};

export const STATUS_COLORS = {
  good:     '#10b981',  // emerald green
  moderate: '#f59e0b',  // amber
  warning:  '#f97316',  // orange
  critical: '#dc2626',  // dark red
};

export const STATUS_LABELS = {
  good:     'Healthy',
  moderate: 'Moderate',
  warning:  'Warning',
  critical: 'Critical',
};

export function getStatusTier(rate) {
  if (rate >= THRESHOLDS.good)     return 'good';
  if (rate >= THRESHOLDS.moderate) return 'moderate';
  if (rate >= THRESHOLDS.warning)  return 'warning';
  return 'critical';
}

export function getStatusColor(rate) {
  return STATUS_COLORS[getStatusTier(rate)];
}

export function getStatusLabel(rate) {
  return STATUS_LABELS[getStatusTier(rate)];
}

export function formatPct(rate) {
  return (rate * 100).toFixed(1) + '%';
}
