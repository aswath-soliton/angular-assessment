export const REFRESH_INTERVAL_OPTIONS = [
  { label: '5 sec', value: 5000 },
  { label: '10 sec', value: 10000 },
  { label: '30 sec', value: 30000 }
] as const;

export const DEFAULT_REFRESH_INTERVAL_MS = REFRESH_INTERVAL_OPTIONS[0].value;

export const STATUS_LABELS = {
  alumni: 'Alumni',
  recentPassOut: 'Recent Pass out',
  currentStudent: 'Current Student',
  upcoming: 'Upcoming'
} as const;

export const STATUS_OPTIONS = [
  { label: 'Use enrolment date', value: '' },
  { label: 'Alumni', value: 'alumni' },
  { label: 'Recent Pass out', value: 'recentPassOut' },
  { label: 'Current Student', value: 'currentStudent' },
  { label: 'Upcoming', value: 'upcoming' }
] as const;

export const TEXT_FILTER_OPERATORS = [
  { label: 'Equals', value: 'equals' },
  { label: 'Does not equal', value: 'notEquals' }
] as const;

export const DATE_FILTER_OPERATORS = [
  { label: 'Before', value: 'before' },
  { label: 'After', value: 'after' }
] as const;
