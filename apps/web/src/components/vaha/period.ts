// Same logic as apps/mobile/components/body-weight/format.ts – keep both in sync.

export const PERIODS = [
	{ key: "1m", label: "1M" },
	{ key: "3m", label: "3M" },
	{ key: "1r", label: "1R" },
	{ key: "all", label: "Vše" },
] as const;

export type PeriodKey = (typeof PERIODS)[number]["key"];

const MONTHS = [
	"leden",
	"únor",
	"březen",
	"duben",
	"květen",
	"červen",
	"červenec",
	"srpen",
	"září",
	"říjen",
	"listopad",
	"prosinec",
];

/** Local "YYYY-MM-DD" (not UTC), so late-evening entries land on the right day. */
export const localIsoDate = (date: Date) => {
	const offset = date.getTimezoneOffset() * 60_000;
	return new Date(date.getTime() - offset).toISOString().slice(0, 10);
};

export type PeriodWindow = {
	from?: string;
	to?: string;
	title?: string;
	description: string;
	navigable: boolean;
};

/**
 * 1M = one calendar month, 3M = three calendar months ending with the selected one;
 * `offset` moves the window back. 1R = last 12 months, Vše = everything.
 */
export const periodWindow = (key: PeriodKey, offset: number): PeriodWindow => {
	const now = new Date();
	if (key === "1m" || key === "3m") {
		const span = key === "1m" ? 1 : 3;
		const end = new Date(now.getFullYear(), now.getMonth() - offset * span + 1, 0);
		const start = new Date(end.getFullYear(), end.getMonth() - span + 1, 1);
		const startName = MONTHS[start.getMonth()];
		const endName = MONTHS[end.getMonth()];
		const sameYear = start.getFullYear() === end.getFullYear();
		const title =
			span === 1
				? `${endName} ${end.getFullYear()}`
				: `${startName}${sameYear ? "" : ` ${start.getFullYear()}`} – ${endName} ${end.getFullYear()}`;
		return {
			from: localIsoDate(start),
			to: localIsoDate(end),
			title,
			description: span === 1 ? `za ${endName}` : `za ${startName} – ${endName}`,
			navigable: true,
		};
	}
	if (key === "1r") {
		const from = new Date(now);
		from.setFullYear(from.getFullYear() - 1);
		return { from: localIsoDate(from), description: "za poslední rok", navigable: false };
	}
	return { description: "celkem", navigable: false };
};

// Always one decimal (81,0 kg), so values line up in lists.
export const formatKg = (value: number) =>
	`${value.toLocaleString("cs", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`;

export const formatDiff = (diff: number) => {
	const rounded = Math.round(diff * 10) / 10;
	if (rounded === 0) {
		return "beze změny";
	}
	return `${rounded > 0 ? "+" : "−"}${formatKg(Math.abs(rounded))}`;
};

/** Text color class for a weight difference: plus green, minus red, no change stays muted. */
export const diffColorClass = (diff: number) => {
	const rounded = Math.round(diff * 10) / 10;
	if (rounded > 0) {
		return "text-green-500";
	}
	if (rounded < 0) {
		return "text-red-500";
	}
	return "text-muted-foreground";
};

export const formatEntryDate = (isoDate: string) => {
	const [year, month, day] = isoDate.split("-").map(Number);
	return `${day}. ${month}. ${year}`;
};
