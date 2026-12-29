export type Period = '7d' | 'month' | '6m' | 'year';

export const COLORS = {
  BLUE: 'var(--primary)',
  TEAL: 'var(--done)',
  AMBER: 'var(--warn)',
  RED_CLR: 'var(--destructive)',
  GREEN: 'var(--done)',
  PURPLE: 'var(--lab)',
  CORAL: 'var(--destructive)',
  GRAY: 'var(--bar)',
};

export const DIAG_COLORS = [COLORS.BLUE, 'var(--primary)', COLORS.TEAL, COLORS.PURPLE, COLORS.CORAL];

export const STATUS_COLOR: Record<string, string> = {
  COMPLETED:   COLORS.GREEN,
  CANCELLED:   COLORS.AMBER,
  NO_SHOW:     COLORS.RED_CLR,
  IN_PROGRESS: COLORS.BLUE,
  CHECKED_IN:  COLORS.TEAL,
  PENDING:     COLORS.AMBER,
};
