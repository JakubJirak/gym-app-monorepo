import { useMemo } from "react";
import { Text, View } from "react-native";
import { RadarChart } from "react-native-gifted-charts";
import { COLORS } from "@/constants/COLORS";
import type { api } from "../../../../packages/convex/convex/_generated/api";

type MuscleGroupStatsProps = {
	stats: typeof api.stats.getStatsOverview._returnType.muscleGroups;
};

function MuscleGroupStats({ stats }: MuscleGroupStatsProps) {
	const chartData = useMemo(() => stats.map((item) => item.exerciseCount), [stats]);
	const labels = useMemo(() => stats.map((item) => item.name), [stats]);

	if (chartData.length === 0) {
		return null;
	}

	const maxValue = Math.max(...chartData);

	const polygonConfig = {
		stroke: COLORS.accent,
		strokeWidth: 2,
		fill: COLORS.accent,
		opacity: 0.5,
		isAnimated: false,
		animationDuration: 0,
	};

	const gridConfig = { strokeWidth: 0, opacity: 0.3, fill: COLORS.primary, showGradient: false };

	const asterLinesConfig = {
		stroke: COLORS.inactive,
		strokeWidth: 1,
		strokeDashArray: [2, 5],
	};

	const labelConfig = {
		fontSize: 12,
		stroke: "#ffffff",
	};

	// Separate list under the chart: most trained first, bar = share of the most trained group.
	const sorted = [...stats].sort((a, b) => b.exerciseCount - a.exerciseCount);

	return (
		// One block: chart on top, then one compact row per group, divided by lines.
		<View className="overflow-hidden rounded-xl bg-secondary">
			<View className="items-center border-primary border-b py-2">
				<RadarChart
					asterLinesConfig={asterLinesConfig}
					chartSize={320}
					data={chartData}
					dataLabelsConfig={labelConfig}
					dataLabelsPositionOffset={15}
					gridConfig={gridConfig}
					labelConfig={labelConfig}
					labels={labels}
					maxValue={maxValue * 1.2}
					noOfSections={1}
					polygonConfig={polygonConfig}
				/>
			</View>
			{sorted.map((item, index) => (
				<View
					className={`flex-row items-center gap-3 px-4 py-2 ${index === sorted.length - 1 ? "" : "border-primary border-b"}`}
					key={item.name}
				>
					<Text className="w-24 text-sm text-text" numberOfLines={1}>
						{item.name}
					</Text>
					<View className="h-1 flex-1 overflow-hidden rounded-full bg-primary">
						<View
							className="h-full rounded-full bg-accent"
							style={{
								width: `${maxValue > 0 ? (item.exerciseCount / maxValue) * 100 : 0}%`,
							}}
						/>
					</View>
					<Text className="w-9 text-right text-muted text-sm">{item.exerciseCount}x</Text>
				</View>
			))}
		</View>
	);
}

export default MuscleGroupStats;
