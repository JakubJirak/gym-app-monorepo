import { useIsFocused } from "@react-navigation/native";
import { useQuery } from "convex/react";
import { ChartColumnIncreasing, Trophy } from "lucide-react-native";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import ComponentHeader from "@/components/component-header";
import MuscleGroupStats from "@/components/stats/muscle-group-stats";
import PowerliftingStats from "@/components/stats/powerlifting-stats";
import Statistics from "@/components/stats/statistics";
import { COLORS } from "@/constants/COLORS";
import { getMonthDateRange, toLocalISODateString } from "@/src/utils/date-utils";
import { api } from "../../../../../../packages/convex/convex/_generated/api";

export default function StatsOverview() {
	const isFocused = useIsFocused();
	const currentMonth = toLocalISODateString(new Date()).slice(0, 7);
	const monthRange = getMonthDateRange(currentMonth);
	const overview = useQuery(
		api.stats.getStatsOverview,
		isFocused
			? {
					calendarStartDate: monthRange.startDate,
					calendarEndDate: monthRange.endDate,
				}
			: "skip"
	);

	if (overview === undefined) {
		return (
			<View className="flex-1 items-center justify-center bg-primary">
				<ActivityIndicator color={COLORS.accent} size="large" />
			</View>
		);
	}

	return (
		<View className="flex-1 bg-primary px-4">
			<ComponentHeader fallbackRoute="/(auth)/(tabs)/stats" text="Přehled statistik" />
			<ScrollView showsVerticalScrollIndicator={false}>
				<View className="gap-6 pb-8">
					<View>
						<View className="my-4 flex-row items-center gap-3">
							<ChartColumnIncreasing color={COLORS.accent} size={24} />
							<Text className="font-bold text-text text-xl">Celkové statistiky</Text>
						</View>
						<Statistics stats={overview.overall} />
					</View>

					{overview.overall.workoutCount > 0 ? (
						<View>
							<View className="my-4 flex-row items-center gap-3">
								<ChartColumnIncreasing color={COLORS.accent} size={24} />
								<Text className="font-bold text-text text-xl">
									Podle svalové partie
								</Text>
							</View>
							<MuscleGroupStats stats={overview.muscleGroups} />
						</View>
					) : null}

					<View>
						<View className="my-4 flex-row items-center gap-3">
							<Trophy color={COLORS.accent} size={24} />
							<Text className="font-bold text-text text-xl">Powerlifting PR</Text>
						</View>
						<PowerliftingStats stats={overview.powerlifting} userWeight={overview.userWeight} />
					</View>
				</View>
			</ScrollView>
		</View>
	);
}
