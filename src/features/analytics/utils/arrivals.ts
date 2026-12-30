const FIRST_HOUR = 7;
const LAST_HOUR = 18;

/** The hours of the clinic, and any other hour somebody arrived in. Rows are hours, from 0. */
export const hoursToShow = (matrix: readonly number[][]) =>
  matrix.flatMap((days, hour) =>
    (hour >= FIRST_HOUR && hour <= LAST_HOUR) || days.some((count) => count > 0) ? [hour] : [],
  );

/** How dark a cell is: 0 for nobody, 3 for the busiest hours. */
export const shadeOf = (count: number, most: number): 0 | 1 | 2 | 3 =>
  count === 0 ? 0 : count >= most / 2 ? 3 : count >= most / 4 ? 2 : 1;
