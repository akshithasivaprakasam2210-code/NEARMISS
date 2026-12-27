export const STATUS_OPTIONS = [
  'PENDING',
  'UNDER_REVIEW',
  'VERIFIED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'REJECTED',
];

export const RISK_OPTIONS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export const SEVERITY_OPTIONS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export const IMPACT_OPTIONS = ['MINOR', 'MODERATE', 'MAJOR', 'SEVERE'];

export const EXPOSURE_OPTIONS = ['LOW', 'MEDIUM', 'HIGH', 'VERY_HIGH'];

export const DEPARTMENTS = [
  'Public Works & Roads Department',
  'Municipal Electrical Safety Division',
  'Water & Stormwater Management',
  'Structural Safety & Building Control',
  'Fire & Emergency Prevention Bureau',
  'Street Lighting & Traffic Engineering',
  'Civic Infrastructure Maintenance',
  'General Municipal Response Unit',
];

export function formatEnum(value) {
  if (!value) return '—';
  return String(value)
    .toLowerCase()
    .split('_')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getInitials(name) {
  if (!name) return 'NM';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
}

export function getRiskColor(riskLevel) {
  switch (String(riskLevel || '').toUpperCase()) {
    case 'CRITICAL':
      return '#DC2626';
    case 'HIGH':
      return '#EA580C';
    case 'MEDIUM':
      return '#D97706';
    default:
      return '#0F766E';
  }
}

export function getApiError(err, fallback = 'Something went wrong. Please try again.') {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    fallback
  );
}
