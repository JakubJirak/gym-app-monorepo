import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useRouter } from "expo-router";
import { Pencil, Plus } from "lucide-react-native";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import EditMenuModal from "./modals/edit-menu";
import AddSetModal from "./modals/edit-menu-modals/add-set";
import ExerciseHistoryModal from "./modals/exercise-history-modal";
import ExerciseSet from "./set";

type ExerciseProps = {
	_id: string;
	exerciseId: string;
	name: string;
	muscleGroup: string | null;
	note: string | undefined;
	isEdit: boolean;
	exercisesLength: number;
	order: number;
	trainingId: string;
	sets:
		| {
				_id: string;
				reps: number;
				weight: number;
				order: number;
		  }[]
		| null;
};

export default function Exercise({
	_id,
	exerciseId,
	name,
	muscleGroup,
	sets,
	note,
	isEdit,
	exercisesLength,
	order,
	trainingId,
}: ExerciseProps) {
	const [editMenu, setEditMenu] = useState(false);
	const [addSetModal, setAddSetModal] = useState(false);
	const [historyModal, setHistoryModal] = useState(false);
	const router = useRouter();
	const addSetSheetName = `${NAMES.sheets.trainingAddSet}-${_id}`;
	// Last set of this exercise in the training: prefill of the next one.
	const lastSet = sets?.at(-1) ?? null;

	const openAddSet = () => {
		if (addSetModal) {
			// State says "open" but the sheet isn't showing (its present was ignored, e.g. while
			// another sheet was still closing): open it directly instead of doing nothing.
			TrueSheet.present(addSetSheetName).catch(() => setAddSetModal(false));
			return;
		}
		setAddSetModal(true);
	};

	const handleNavigateToHistory = () => {
		router.push({
			pathname: "/(auth)/(tabs)/stats/history",
			params: { exerciseId, trainingId },
		});
	};

	const openHistory = () => {
		setHistoryModal(true);
	};

	return (
		<View className="py-4">
			<View className="mb-2 flex-row items-center">
				<View className="flex-1 flex-row items-center">
					<TouchableOpacity
						activeOpacity={0.7}
						className="shrink"
						// Tap: last results in a sheet; long press: full stats of the exercise.
						onLongPress={handleNavigateToHistory}
						onPress={openHistory}
					>
						{/* Long names wrap to 2 lines, then "…"; the muscle badge keeps its size on the right. */}
						<Text className="font-semibold text-[19px] text-text" numberOfLines={2}>
							{name}
						</Text>
					</TouchableOpacity>
					{isEdit && (
						<TouchableOpacity
							className="ml-2 shrink-0 rounded-full bg-secondary p-1.5"
							onPress={() => setEditMenu(true)}
						>
							<Pencil color="white" size={14} />
						</TouchableOpacity>
					)}
				</View>

				<Text className="ml-3 shrink-0 rounded-xl border border-muted/25 px-2 py-1 font-light text-muted text-xs">
					{muscleGroup}
				</Text>
			</View>
			{sets && sets.length > 0 ? (
				<View>
					{sets.map((item, index) => (
						<ExerciseSet
							isEdit={isEdit}
							key={item._id}
							// Edit mode: "+" next to the last set (the other sets keep the slot, values stay aligned).
							onAdd={isEdit && index === sets.length - 1 ? openAddSet : undefined}
							order={item.order}
							reps={item.reps}
							setId={item._id}
							weight={item.weight}
						/>
					))}
				</View>
			) : (
				<TouchableOpacity
					activeOpacity={0.7}
					className="mt-2 flex-row items-center justify-center gap-2 rounded-xl border border-secondary py-2"
					onPress={openAddSet}
				>
					<Plus color={COLORS.muted} size={20} />
					<Text className="text-base text-muted">Přidat sérii</Text>
				</TouchableOpacity>
			)}
			{note && <Text className="mt-2 text-muted">{note}</Text>}
			<AddSetModal
				closeParent={() => setAddSetModal(false)}
				exerciseId={exerciseId}
				lastSet={lastSet}
				setsLength={sets?.length}
				setVisible={setAddSetModal}
				sheetName={addSetSheetName}
				trainingId={trainingId}
				visible={addSetModal}
				workoutExerciseId={_id}
			/>
			<EditMenuModal
				catalogExerciseId={exerciseId}
				exerciseId={_id}
				initialNote={note}
				isFirst={order === 0}
				isLast={order === exercisesLength - 1}
				lastSet={lastSet}
				order={order}
				setSheetVisible={setEditMenu}
				setsLength={sets?.length}
				sheetVisible={editMenu}
				trainingId={trainingId}
			/>
			<ExerciseHistoryModal
				currentTrainingId={trainingId}
				exerciseId={exerciseId}
				exerciseName={name}
				setVisible={setHistoryModal}
				visible={historyModal}
			/>
		</View>
	);
}
