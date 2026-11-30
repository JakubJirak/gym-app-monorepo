import { toLocalISODateString } from "@/src/utils/date-utils";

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

export type PeriodWindow = {
	/** Inclusive "YYYY-MM-DD" bounds; undefined = unbounded. */
	from?: string;
	to?: string;
	/** Shown in the month switcher (only for 1M / 3M). */
	title?: string;
	/** Used in the summary, e.g. "−1,2 kg za listopad". */
	description: string;
	/** 1M / 3M can be moved back and forth like a calendar. */
	navigable: boolean;
};

/**
 * 1M = one calendar month, 3M = three calendar months ending with the selected one;
 * `offset` moves the window back (1 = previous month / previous three months).
 * 1R = last 12 months, Vše = everything.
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
			from: toLocalISODateString(start),
			to: toLocalISODateString(end),
			title,
			description: span === 1 ? `za ${endName}` : `za ${startName} – ${endName}`,
			navigable: true,
		};
	}
	if (key === "1r") {
		const from = new Date(now);
		from.setFullYear(from.getFullYear() - 1);
		return { from: toLocalISODateString(from), description: "za poslední rok", navigable: false };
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
	return "text-muted";
};

export const formatEntryDate = (isoDate: string) =>
	new Date(`${isoDate}T12:00:00`).toLocaleDateString("cs", {
		weekday: "short",
		day: "numeric",
		month: "long",
		year: "numeric",
	});
