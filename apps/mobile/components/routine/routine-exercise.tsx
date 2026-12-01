import { useRouter } from "expo-router";
import { Pencil } from "lucide-react-native";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import type { Id } from "../../../../packages/convex/convex/_generated/dataModel";
import RoutineMenuModal from "./modals/routine-menu-modals";

type ExerciseProps = {
	_id: string;
	exerciseId: Id<"exercises"> | undefined;
	name: string | undefined;
	muscleGroup: string | null | undefined;
	note: string | undefined;
	isEdit: boolean;
	exercisesLength: number;
	order: number;
	routineId: string;
	/** Position in the grouped list (rounded corners / divider). */
	isFirst: boolean;
	isLast: boolean;
};

export default function RoutineExercise({
	_id,
	exerciseId,
	name,
	muscleGroup,
	note,
	isEdit,
	exercisesLength,
	order,
	routineId,
	isFirst,
	isLast,
}: ExerciseProps) {
	const [editMenu, setEditMenu] = useState(false);
	const router = useRouter();

	const handleNavigateToHistory = () => {
		router.push({
			pathname: "/(auth)/(tabs)/stats/history",
			params: { exerciseId, routineId },
		});
	};

	return (
		<View
			className={`bg-secondary px-4 py-3.5 ${isFirst ? "rounded-t-xl" : ""} ${
				isLast ? "rounded-b-xl" : "border-primary border-b"
			}`}
		>
			<View className="flex-row items-center">
				<View className="flex-1 flex-row items-center">
					<TouchableOpacity onPress={handleNavigateToHistory}>
						<Text className="font-semibold text-lg text-text">{name}</Text>
					</TouchableOpacity>
					{isEdit && (
						<TouchableOpacity
							className="ml-2 rounded-full bg-primary p-1.5"
							onPress={() => setEditMenu(true)}
						>
							<Pencil color="white" size={14} />
						</TouchableOpacity>
					)}
				</View>

				<Text className="rounded-xl border border-muted/25 px-2 py-1 font-light text-muted text-xs">
					{muscleGroup}
				</Text>
			</View>
			{note && <Text className="mt-1 text-muted text-sm">{note}</Text>}
			<RoutineMenuModal
				exerciseId={_id}
				initialNote={note}
				isFirst={order === 0}
				isLast={order === exercisesLength - 1}
				order={order}
				routineId={routineId}
				setSheetVisible={setEditMenu}
				sheetVisible={editMenu}
			/>
		</View>
	);
}
