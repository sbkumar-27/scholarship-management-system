export function formatINR(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN')}`;
}

export function formatDate(iso) {
  if (!iso) return '—';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(iso))
    ? new Date(`${iso}T00:00:00`)
    : new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatFileSize(bytes) {
  const size = Number(bytes);
  if (!size || Number.isNaN(size)) return '0 KB';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export function getDaysLeft(deadlineIso) {
  if (!deadlineIso) return 0;
  const target = /^\d{4}-\d{2}-\d{2}$/.test(String(deadlineIso))
    ? new Date(`${deadlineIso}T23:59:59`)
    : new Date(deadlineIso);
  const diff = target.getTime() - Date.now();
  return Math.ceil(diff / (24 * 60 * 60 * 1000));
}

export function timeAgo(iso) {
  if (!iso) return '';
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return String(iso);
  const diffSeconds = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSeconds < 60) return 'Just now';
  const mins = Math.floor(diffSeconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(iso);
}

export function formatYear(year) {
  if (year === null || year === undefined || year === '') return '—';
  const map = {
    1: '1st year',
    2: '2nd year',
    3: '3rd year',
    4: '4th year',
    5: '5th year',
  };
  const num = Number(year);
  if (!Number.isNaN(num) && map[num]) return map[num];
  return String(year).replace(/\bYear\b/i, 'year');
}

export function getInitials(name = '') {
  const parts = name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const VERIFICATION_META = {
  incomplete: { label: 'Incomplete', variant: 'neutral' },
  pending: { label: 'Pending Review', variant: 'warning' },
  ai_verified: { label: 'AI Verified', variant: 'success' },
  ai_flagged: { label: 'Flagged for Review', variant: 'warning' },
  admin_verified: { label: 'Verified', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
};

export const APPLICATION_STATUS_META = {
  submitted: { label: 'Submitted', variant: 'neutral' },
  verified: { label: 'Verified', variant: 'info' },
  reverification_required: { label: 'Re-verification required', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
};

export const CHANCE_VARIANT = {
  High: 'success',
  Medium: 'warning',
  Low: 'neutral',
};
