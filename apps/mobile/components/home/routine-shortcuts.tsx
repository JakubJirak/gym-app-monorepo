import { Ionicons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useMutation } from "convex/react";
import { useRouter } from "expo-router";
import { Layers } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import CreateFromRoutineDialog from "@/components/create/create-from-routine-dialog";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { toLocalISODateString } from "@/src/utils/date-utils";
import { isoWeekday } from "@/src/utils/weekdays";
import { api } from "../../../../packages/convex/convex/_generated/api";

const SHEET_NAME = `${NAMES.sheets.createFromRoutine}-home`;

type HomeRoutine = (typeof api.routines.getHomeRoutines._returnType)[number];

type RoutineShortcutsProps = {
	routines: HomeRoutine[];
};

/**
 * Quick start of a training from a routine (all routines unless hidden in the routine detail).
 * Routine planned for today (weekdays in the routine detail) → today's training is created right away;
 * otherwise the date is picked first.
 */
export default function RoutineShortcuts({ routines }: RoutineShortcutsProps) {
	const router = useRouter();
	const createWorkout = useMutation(api.routines.createWorkoutFromRoutine);
	const [picked, setPicked] = useState<HomeRoutine | null>(null);
	const [creatingId, setCreatingId] = useState<string | null>(null);

	if (routines.length === 0) {
		return null;
	}

	const today = isoWeekday(new Date());
	// Today's routines first, then the rest by name.
	const sorted = [...routines].sort(
		(a, b) =>
			Number(b.weekdays.includes(today)) - Number(a.weekdays.includes(today)) ||
			a.name.localeCompare(b.name, "cs")
	);

	const handlePress = async (routine: HomeRoutine) => {
		if (!routine.weekdays.includes(today)) {
			setPicked(routine);
			TrueSheet.present(SHEET_NAME);
			return;
		}
		setCreatingId(routine._id);
		try {
			const result = await createWorkout({
				routineId: routine._id,
				name: "",
				workoutDate: toLocalISODateString(new Date()),
			});
			if (result?.workoutId) {
				router.navigate({ pathname: "/(auth)/training/[id]", params: { id: result.workoutId } });
			}
		} finally {
			setCreatingId(null);
		}
	};

	return (
		<View className="gap-3">
			<View className="mb-1 flex-row items-center gap-2">
				<Layers color={COLORS.accent} size={20} />
				<Text className="font-semibold text-text text-xl">Rychlý trénink</Text>
			</View>

			<View className="overflow-hidden rounded-xl bg-secondary">
				{sorted.map((routine, index) => {
					// Planned for today: orange plus, tap creates today's training right away.
					const isToday = routine.weekdays.includes(today);
					const isLast = index === sorted.length - 1;
					return (
						<TouchableOpacity
							activeOpacity={0.7}
							className={`flex-row items-center gap-3 px-4 py-3 ${isLast ? "" : "border-primary border-b"}`}
							disabled={creatingId !== null}
							key={routine._id}
							onPress={() => handlePress(routine)}
						>
							<View
								className="size-2.5 rounded-full"
								style={{ backgroundColor: routine.filter?.color ?? COLORS.muted }}
							/>
							<Text className="flex-1 text-base text-text" numberOfLines={1}>
								{routine.name}
							</Text>
							{creatingId === routine._id ? (
								<ActivityIndicator color={COLORS.accent} size="small" />
							) : (
								<Ionicons
									color={isToday ? COLORS.accent : COLORS.muted}
									name="add"
									size={22}
								/>
							)}
						</TouchableOpacity>
					);
				})}
			</View>

			<CreateFromRoutineDialog
				routineColor={picked?.filter?.color ?? null}
				routineId={picked?._id ?? null}
				routineName={picked?.name ?? null}
				sheetName={SHEET_NAME}
			/>
		</View>
	);
}
