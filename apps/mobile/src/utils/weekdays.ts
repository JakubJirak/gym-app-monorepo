/** ISO weekdays used for routine scheduling: 1 = Monday … 7 = Sunday. */
export const WEEKDAYS = [
	{ iso: 1, short: "Po" },
	{ iso: 2, short: "Út" },
	{ iso: 3, short: "St" },
	{ iso: 4, short: "Čt" },
	{ iso: 5, short: "Pá" },
	{ iso: 6, short: "So" },
	{ iso: 7, short: "Ne" },
] as const;

/** ISO weekday (1–7) of a date in the device's time zone. */
export const isoWeekday = (date: Date) => ((date.getDay() + 6) % 7) + 1;
