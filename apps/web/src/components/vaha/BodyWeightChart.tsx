import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart.tsx";
import { formatKg } from "./period";

/** Drops the leading zero of the day in "05. 12. 2026". */
const LEADING_ZERO_REGEX = /^0/;

type Point = { date: string; weight: number };

const ACCENT = "#ed782b";
const SECTIONS = 4;
const WEEKLY_THRESHOLD = 60;

/** Average per week (Monday–Sunday); the point is dated by the week's first entry. */
const weeklyAverages = (points: Point[]) => {
	const weeks = new Map<string, { date: string; sum: number; count: number }>();
	for (const point of points) {
		const date = new Date(`${point.date}T12:00:00`);
		date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
		const key = date.toDateString();
		const week = weeks.get(key) ?? { date: point.date, sum: 0, count: 0 };
		week.sum += point.weight;
		week.count += 1;
		weeks.set(key, week);
	}
	return [...weeks.values()].map((week) => ({ date: week.date, weight: week.sum / week.count }));
};

const chartConfig = {
	weight: { label: "Váha (kg)", color: ACCENT },
} satisfies ChartConfig;

// "2026-11-30" -> "30. 11." without locale/time zone surprises
const shortDate = (isoDate: string) => {
	const [, month, day] = isoDate.split("-").map(Number);
	return `${day}. ${month}.`;
};

const BodyWeightChart = ({ points }: { points: Point[] }) => {
	if (points.length < 2) {
		return (
			<div className="flex h-48 items-center justify-center rounded-xl border p-6 text-center text-muted-foreground">
				{points.length === 0
					? "V tomto období nemáte žádný záznam."
					: "Graf se zobrazí, až budete mít alespoň dva záznamy."}
			</div>
		);
	}

	// Long periods: one point per week (average), otherwise daily noise hides the trend.
	const series = points.length > WEEKLY_THRESHOLD ? weeklyAverages(points) : points;
	const values = series.map((p) => p.weight);
	const min = Math.min(...values);
	const max = Math.max(...values);
	// Some air around the line (at least 1 kg) and a whole-kg step, so axis ticks are even.
	const padding = Math.max((max - min) * 0.15, 1);
	const yMin = Math.floor(min - padding);
	const step = Math.max(1, Math.ceil((max + padding - yMin) / SECTIONS));
	const ticks = Array.from({ length: SECTIONS + 1 }, (_, i) => yMin + i * step);

	return (
		<div className="rounded-xl border p-3 pt-5">
			<ChartContainer className="h-56 w-full" config={chartConfig}>
				<AreaChart data={series} margin={{ left: -12, right: 8 }}>
					<defs>
						<linearGradient id="bodyWeightFill" x1="0" x2="0" y1="0" y2="1">
							<stop offset="5%" stopColor={ACCENT} stopOpacity={0.4} />
							<stop offset="95%" stopColor={ACCENT} stopOpacity={0.02} />
						</linearGradient>
					</defs>
					<CartesianGrid vertical={false} />
					<XAxis
						axisLine={false}
						dataKey="date"
						minTickGap={24}
						tickFormatter={shortDate}
						tickLine={false}
						tickMargin={8}
					/>
					<YAxis
						axisLine={false}
						domain={[ticks[0], ticks.at(-1) ?? yMin]}
						tickLine={false}
						ticks={ticks}
						width={40}
					/>
					<ChartTooltip
						content={
							<ChartTooltipContent
								formatter={(value) => formatKg(Number(value))}
								labelFormatter={(_, payload) => {
									const date = payload?.[0]?.payload?.date as string | undefined;
									return date
										? date
												.split("-")
												.reverse()
												.join(". ")
												.replace(LEADING_ZERO_REGEX, "")
										: "";
								}}
							/>
						}
					/>
					<Area
						dataKey="weight"
						dot={series.length <= 40}
						fill="url(#bodyWeightFill)"
						stroke={ACCENT}
						strokeWidth={2}
						type="monotone"
					/>
				</AreaChart>
			</ChartContainer>
		</div>
	);
};

export default BodyWeightChart;
