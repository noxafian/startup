export const STATUS_LABELS = {
  pending: 'Pending Review',
  reviewing: 'Under Review',
  accepted: 'Accepted',
  rejected: 'Rejected',
  in_progress: 'In Progress',
  completed: 'Completed',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export function StatusBadge({ status }) {
  const label = STATUS_LABELS[status] || status
  return <span className={`badge badge-${status}`}>{label}</span>
}

export const CATEGORIES = [
  'Full-Stack Development',
  'MERN Stack Projects',
  'Backend Development',
  'Machine Learning Projects',
  'AI Projects',
  'Python Automation',
  'Cybersecurity Tools',
  'Web Applications',
  'Mobile Apps',
  'API Development',
  'College/Academic Projects',
  'Bug Fixing & Debugging',
  'Custom Software Solutions',
]

export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatAmount(amt) {
  if (!amt) return '—'
  return `₹${Number(amt).toLocaleString('en-IN')}`
}
