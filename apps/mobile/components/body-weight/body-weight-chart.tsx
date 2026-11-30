import { useState } from "react";
import { Text, View } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { COLORS } from "@/constants/COLORS";

type Point = { date: string; weight: number };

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

const shortDate = (isoDate: string) =>
	new Date(`${isoDate}T12:00:00`).toLocaleDateString("cs", { day: "numeric", month: "numeric" });

/** Body weight over time. Fits the card width (no horizontal scroll), labels only on a few points. */
export default function BodyWeightChart({ points }: { points: Point[] }) {
	const [width, setWidth] = useState(0);

	if (points.length < 2) {
		return (
			<View className="h-40 items-center justify-center rounded-xl bg-secondary px-6">
				<Text className="text-center text-muted">
					{points.length === 0
						? "V tomto období nemáte žádný záznam."
						: "Graf se zobrazí, až budete mít alespoň dva záznamy."}
				</Text>
			</View>
		);
	}

	// Long periods: one point per week (average), otherwise daily noise hides the trend.
	const series = points.length > WEEKLY_THRESHOLD ? weeklyAverages(points) : points;

	const values = series.map((p) => p.weight);
	const min = Math.min(...values);
	const max = Math.max(...values);
	// Some air around the line (at least 1 kg) and a whole-kg step, so axis labels are even.
	const padding = Math.max((max - min) * 0.15, 1);
	const yMin = Math.floor(min - padding);
	const step = Math.max(1, Math.ceil((max + padding - yMin) / SECTIONS));
	const yMax = yMin + step * SECTIONS;

	// Show ~4 date labels regardless of the number of points.
	const labelEvery = Math.max(1, Math.ceil(series.length / 4));
	const data = series.map((p, index) => ({
		value: p.weight - yMin,
		label: index % labelEvery === 0 ? shortDate(p.date) : "",
	}));

	const yAxisWidth = 34;
	const chartWidth = Math.max(width - yAxisWidth - 24, 100);
	const spacing = series.length > 1 ? chartWidth / (series.length - 1) : chartWidth;

	return (
		<View className="rounded-xl bg-secondary pt-5 pb-2" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
			{width > 0 && (
				<LineChart
					adjustToWidth
					areaChart
					color={COLORS.accent}
					curved
					data={data}
					dataPointsColor={COLORS.accent}
					dataPointsRadius={series.length > 40 ? 0 : 3}
					endFillColor={COLORS.secondary}
					endOpacity={0.1}
					endSpacing={6}
					formatYLabel={(label) => (Number(label) + yMin).toFixed(0)}
					height={180}
					initialSpacing={6}
					maxValue={yMax - yMin}
					noOfSections={SECTIONS}
					rulesColor={COLORS.inactive}
					rulesType="solid"
					spacing={spacing}
					startFillColor={COLORS.accent}
					startOpacity={0.35}
					thickness={2}
					width={chartWidth}
					xAxisColor={COLORS.inactive}
					xAxisLabelTextStyle={{ color: COLORS.muted, fontSize: 10, width: 40 }}
					yAxisColor="transparent"
					yAxisLabelWidth={yAxisWidth}
					yAxisTextStyle={{ color: COLORS.muted, fontSize: 11 }}
				/>
			)}
		</View>
	);
}
