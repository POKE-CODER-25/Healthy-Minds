export function getLocalDateKey(daysFromToday = 0, timezone?: string) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);

  if (!timezone) {
    return date.toISOString().slice(0, 10);
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${values.year}-${values.month}-${values.day}`;
}

export function isCompletedLocalDate(dateKey: string, timezone?: string) {
  return dateKey < getLocalDateKey(0, timezone);
}

export function getStartOfLocalDate(dateKey: string, timezone?: string) {
  const [year, month, day] = dateKey.split('-').map(Number);

  if (!timezone) {
    return new Date(year, month - 1, day, 0, 0, 0, 0);
  }

  const utcGuess = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
  const offset = getTimezoneOffsetMs(new Date(utcGuess), timezone);
  return new Date(utcGuess - offset);
}

function getTimezoneOffsetMs(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const asUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );

  return asUtc - date.getTime();
}
