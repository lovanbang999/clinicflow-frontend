import type { ClinicalFigures } from '../api/analytics';

export const PERIODS = ['7d', 'month', '6m', 'year'] as const;
export type Period = (typeof PERIODS)[number];

/** "+12%". Null when there was nothing before to compare with. */
export const signed = (delta: number, before: number) =>
  before === 0 ? null : `${delta > 0 ? '+' : ''}${delta}%`;

const PERCENTAGES = ['returnRate', 'newPatientRate', 'labOrderRate', 'icdUsageRate', 'followUpRate'] as const;

export const figureRows = (figures: ClinicalFigures) =>
  PERCENTAGES.map((key) => ({ key, percent: figures[key] }));

/** A part of the whole, 0 when there is no whole. */
export const partOf = (count: number, whole: number) => (whole ? count / whole : 0);
