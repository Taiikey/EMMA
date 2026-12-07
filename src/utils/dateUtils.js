const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Extracts a clean YYYY-MM-DD string from an ISO datetime or date string.
 */
export function formatDateInput(value) {
  if (!value) {
    return '';
  }
  const str = String(value).trim();
  const isoMatch = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) {
    return isoMatch[1];
  }
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) {
    return str;
  }
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a string is a valid calendar date in YYYY-MM-DD format.
 */
export function isValidDateString(value) {
  if (!value || typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  const match = trimmed.match(DATE_PATTERN);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const candidate = new Date(Date.UTC(year, month - 1, day));
  return (
    candidate.getUTCFullYear() === year &&
    candidate.getUTCMonth() === month - 1 &&
    candidate.getUTCDate() === day
  );
}

/**
 * Formats a YYYY-MM-DD or ISO date string for readable UI display without timezone drift.
 */
export function formatDateDisplay(value) {
  const normalized = formatDateInput(value);
  const match = normalized.match(DATE_PATTERN);
  if (!match) {
    return normalized || 'No date';
  }
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTH_NAMES[monthIndex];
  if (!monthName) {
    return normalized;
  }
  return `${monthName} ${day}, ${year}`;
}

/**
 * Returns today's date in YYYY-MM-DD format.
 */
export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a YYYY-MM-DD date string into ISO 8601 datetime expected by the .NET 8 API.
 */
export function toApiIsoDate(value) {
  const datePart = formatDateInput(value);
  if (!datePart) {
    return '';
  }
  return `${datePart}T00:00:00`;
}
