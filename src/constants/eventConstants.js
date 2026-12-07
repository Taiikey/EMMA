export const EVENT_STATUSES = ['Upcoming', 'Completed', 'Cancelled'];

export const STATUS_FILTER_OPTIONS = ['All', ...EVENT_STATUSES];

export const FIELD_LIMITS = {
  eventName: 100,
  location: 100,
  description: 300,
};

export const STATUS_META = {
  Upcoming: {
    label: 'Upcoming',
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    textColor: '#1D4ED8',
    dotColor: '#2563EB',
  },
  Completed: {
    label: 'Completed',
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    textColor: '#047857',
    dotColor: '#10B981',
  },
  Cancelled: {
    label: 'Cancelled',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    textColor: '#B91C1C',
    dotColor: '#EF4444',
  },
};

export const COLORS = {
  primary: '#1E40AF',
  primaryLight: '#2563EB',
  primarySoft: '#EFF6FF',
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  success: '#047857',
  successSoft: '#ECFDF5',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
  warning: '#B45309',
  warningSoft: '#FFFBEB',
  white: '#FFFFFF',
};
