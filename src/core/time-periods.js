/**
 * Time period utilities for tracking boundaries
 * Handles daily, weekly, and monthly period calculations
 */

const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const SECONDS_PER_HOUR = SECONDS_PER_MINUTE * MINUTES_PER_HOUR;
const SECONDS_PER_DAY = SECONDS_PER_HOUR * HOURS_PER_DAY;

/**
 * Get the start of today (midnight) as a timestamp
 * @param {Date} date - Optional date to use (defaults to now)
 * @returns {number} Timestamp of start of day
 */
function getStartOfDay(date) {
  const d = date ? new Date(date) : new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Get the start of this week (Monday) as a timestamp
 * @param {Date} date - Optional date to use (defaults to now)
 * @returns {number} Timestamp of start of week
 */
function getStartOfWeek(date) {
  const d = date ? new Date(date) : new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Get the start of this month as a timestamp
 * @param {Date} date - Optional date to use (defaults to now)
 * @returns {number} Timestamp of start of month
 */
function getStartOfMonth(date) {
  const d = date ? new Date(date) : new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Get the end of a period as a timestamp
 * @param {number} startTimestamp - Start of the period
 * @param {string} period - 'day', 'week', or 'month'
 * @returns {number} Timestamp of end of period
 */
function getEndOfPeriod(startTimestamp, period) {
  const start = new Date(startTimestamp);
  const end = new Date(start);

  if (period === 'day') {
    end.setDate(end.getDate() + 1);
  } else if (period === 'week') {
    end.setDate(end.getDate() + 7);
  } else if (period === 'month') {
    end.setMonth(end.getMonth() + 1);
  }

  return end.getTime();
}

/**
 * Get the YYYY-MM-DD date string for a given timestamp
 * @param {number} timestamp - Milliseconds since epoch
 * @returns {string} Date string in YYYY-MM-DD format
 */
function getDateString(timestamp) {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get the hour string (HH) for a given timestamp
 * @param {number} timestamp - Milliseconds since epoch
 * @returns {string} Hour string in HH format
 */
function getHourString(timestamp) {
  const d = new Date(timestamp);
  return String(d.getHours()).padStart(2, '0');
}

/**
 * Check if a timestamp is within a specific period
 * @param {number} timestamp - Milliseconds since epoch
 * @param {string} period - 'day', 'week', or 'month'
 * @returns {boolean} True if timestamp is in the current period
 */
function isInCurrentPeriod(timestamp, period) {
  const now = Date.now();
  let periodStart;

  if (period === 'day') {
    periodStart = getStartOfDay(now);
  } else if (period === 'week') {
    periodStart = getStartOfWeek(now);
  } else if (period === 'month') {
    periodStart = getStartOfMonth(now);
  } else {
    return false;
  }

  const periodEnd = getEndOfPeriod(periodStart, period);
  return timestamp >= periodStart && timestamp < periodEnd;
}

/**
 * Get the next period boundary
 * @param {string} period - 'day', 'week', or 'month'
 * @returns {number} Timestamp of next period start
 */
function getNextPeriodBoundary(period) {
  const now = Date.now();

  if (period === 'day') {
    const next = new Date(getStartOfDay(now));
    next.setDate(next.getDate() + 1);
    return next.getTime();
  } else if (period === 'week') {
    const next = new Date(getStartOfWeek(now));
    next.setDate(next.getDate() + 7);
    return next.getTime();
  } else if (period === 'month') {
    const start = getStartOfMonth(now);
    const next = new Date(start);
    next.setMonth(next.getMonth() + 1);
    return next.getTime();
  }

  return 0;
}

/**
 * Describe a range of days for statistics: every date in it and how many days count towards averages.
 * @param {Date|number} startDate - First day of the range (time of day is ignored)
 * @param {Date|number} endDate - Last day of the range, inclusive
 * @param {Date|number} [now] - Reference "today" (defaults to now)
 * @returns {{dateStrings: string[], elapsedDays: number}}
 *   elapsedDays counts the days in the range up to and including today (future days are not averaged over).
 */
function getDateRangePeriod(startDate, endDate, now) {
  const todayStart = getStartOfDay(now ? new Date(now) : new Date());
  const day = new Date(getStartOfDay(new Date(startDate)));
  const last = getStartOfDay(new Date(endDate));
  const dateStrings = [];
  let elapsedDays = 0;
  while (day.getTime() <= last) {
    dateStrings.push(getDateString(day.getTime()));
    if (day.getTime() <= todayStart) elapsedDays++;
    day.setDate(day.getDate() + 1);
    day.setHours(0, 0, 0, 0); // Back to midnight in case a clock change moved it
  }
  return { dateStrings, elapsedDays };
}

/**
 * Describe one calendar month for statistics (see getDateRangePeriod).
 * @param {number} year - Full year, e.g. 2026
 * @param {number} monthIndex - Month index, 0 (January) to 11 (December)
 * @param {Date|number} [now] - Reference "today" (defaults to now)
 * @returns {{dateStrings: string[], elapsedDays: number}}
 *   elapsedDays is the full month for past months, days so far for the current month, and 0 for future months.
 */
function getMonthPeriod(year, monthIndex, now) {
  return getDateRangePeriod(new Date(year, monthIndex, 1), new Date(year, monthIndex + 1, 0), now);
}

// Exports for Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getStartOfDay,
    getStartOfWeek,
    getStartOfMonth,
    getEndOfPeriod,
    getDateString,
    getHourString,
    isInCurrentPeriod,
    getNextPeriodBoundary,
    getDateRangePeriod,
    getMonthPeriod,
    SECONDS_PER_DAY,
    SECONDS_PER_HOUR,
  };
}
