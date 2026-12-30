/** Some date on that day of the week (Sunday is 0), to get its short name. */
export const weekdayDate = (day: number) => new Date(Date.UTC(2023, 0, 1 + day, 5));
