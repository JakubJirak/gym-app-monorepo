import { useIsFocused } from "@react-navigation/native";
import { useQuery } from "convex/react";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import ComponentHeader from "@/components/component-header";
import type { PopoverAnchor } from "@/components/popover-menu";
import StatsCalendar from "@/components/stats/calendar";
import Training from "@/components/trainings/training";
import TrainingActions, { type ActionWorkout } from "@/components/trainings/training-actions";
import { COLORS } from "@/constants/COLORS";
import { toLocalISODateString } from "@/src/utils/date-utils";
import { api } from "../../../../../../packages/convex/convex/_generated/api";

export default function CalendarSite() {
	const isFocused = useIsFocused();
	const params = useLocalSearchParams<{ selectedDate?: string }>();
	const initialDate = params.selectedDate || toLocalISODateString(new Date());
	const [currentDate, setCurrentDate] = useState(initialDate);
	const [selectedWorkout, setSelectedWorkout] = useState<ActionWorkout | null>(null);
	const [menuVisible, setMenuVisible] = useState(false);
	const [menuAnchor, setMenuAnchor] = useState<PopoverAnchor>({ top: 0, bottom: 0 });
	const workouts = useQuery(api.workouts.getUserWorkoutSummaries, isFocused ? {} : "skip");
	const workoutDates = useMemo(
		() => [...new Set(workouts?.map((workout) => workout.workoutDate) ?? [])],
		[workouts]
	);
	const selectedWorkouts = useMemo(
		() => workouts?.filter((workout) => workout.workoutDate === currentDate) ?? [],
		[currentDate, workouts]
	);
	const closeMenu = useCallback(() => setMenuVisible(false), []);

	return (
		<View className="flex-1 bg-primary px-4">
			<ComponentHeader fallbackRoute="/(auth)/(tabs)/stats" text="Kalendář tréninků" />
			<FlatList
				data={selectedWorkouts}
				ItemSeparatorComponent={() => <View className="h-0.5 w-full bg-secondary" />}
				keyExtractor={(item) => item._id}
				ListEmptyComponent={() => (
					<View className="items-center justify-center py-8">
						{workouts === undefined ? (
							<ActivityIndicator color={COLORS.accent} />
						) : (
							<Text className="text-base text-muted">
								Pro tento den nemáte žádné tréninky
							</Text>
						)}
					</View>
				)}
				ListHeaderComponent={() => (
					<View className="mt-4">
						<StatsCalendar
							initialDate={currentDate}
							setCurrentDate={setCurrentDate}
							workoutDates={workoutDates}
						/>
					</View>
				)}
				renderItem={({ item }) => (
					<Training
						date={item.workoutDate}
						filter={item.filter}
						id={item._id}
						note={item.name}
						onLongPress={(anchor) => {
							setSelectedWorkout({
								_id: item._id,
								name: item.name,
								workoutDate: item.workoutDate,
								filterId: item.filter?._id,
								isShared: item.isShared,
							});
							setMenuAnchor(anchor);
							setMenuVisible(true);
						}}
					/>
				)}
			/>
			<TrainingActions
				anchor={menuAnchor}
				menuVisible={menuVisible}
				onClose={closeMenu}
				scope="calendar"
				workout={
					selectedWorkout && {
						...selectedWorkout,
						// Live sharing state, so the share sheet updates while it is open.
						isShared:
							workouts?.find((item) => item._id === selectedWorkout._id)?.isShared ??
							selectedWorkout.isShared,
					}
				}
			/>
		</View>
	);
}
