/**
 * Date and Fine Calculation Utilities for BookSpace - PIET Library
 */

export const FINE_RATE_PER_DAY = 1.0; // $1 fine added each passing day

/**
 * Format ISO date string into readable format (e.g., "Nov 03, 2026")
 */
export function formatDate(isoString) {
  if (!isoString) return '—';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

/**
 * Format date with time
 */
export function formatDateTime(isoString) {
  if (!isoString) return '—';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

/**
 * Calculate the number of overdue days for an active loan or returned record.
 * Only triggers if currentDate > dueDate (end of due date day).
 */
export function calculateOverdueDays(dueDateStr, returnDateStr = null) {
  if (!dueDateStr) return 0;

  const due = new Date(dueDateStr);
  due.setHours(23, 59, 59, 999);

  const compareDate = returnDateStr ? new Date(returnDateStr) : new Date();

  if (compareDate <= due) {
    return 0;
  }

  const diffTime = compareDate.getTime() - due.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/**
 * Calculate fine amount based on overdue days ($1 per passing day)
 */
export function calculateFine(dueDateStr, returnDateStr = null) {
  const days = calculateOverdueDays(dueDateStr, returnDateStr);
  return days * FINE_RATE_PER_DAY;
}

/**
 * Get days remaining until due date.
 * If negative, book is overdue.
 */
export function getDaysRemaining(dueDateStr) {
  if (!dueDateStr) return 0;
  const due = new Date(dueDateStr);
  due.setHours(23, 59, 59, 999);
  const now = new Date();

  const diffTime = due.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Helper to get an ISO date string for N days in future from today
 */
export function getDateNDaysAhead(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

/**
 * Get relative time string ("5 mins ago", "2 hours ago", "Yesterday")
 */
export function getRelativeTime(isoString) {
  if (!isoString) return '';
  const now = new Date();
  const past = new Date(isoString);
  const diffSec = Math.floor((now - past) / 1000);

  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatDate(isoString);
}
