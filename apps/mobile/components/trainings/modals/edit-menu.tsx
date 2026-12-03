import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useMutation } from "convex/react";
import { ChevronDown, ChevronUp, NotebookPen, Pencil, Plus } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import SheetMenu from "@/components/sheet-menu";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { useControlledTrueSheet } from "@/src/hooks/use-controlled-true-sheet";
import { api } from "../../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../../packages/convex/convex/_generated/dataModel";
import AddSetModal from "./edit-menu-modals/add-set";
import EditExerciseModal from "./edit-menu-modals/edit-exercise";
import EditNoteModal from "./edit-menu-modals/edit-note";

type EditMenuProps = {
	sheetVisible: boolean;
	setSheetVisible: (visible: boolean) => void;
	exerciseId: string;
	setsLength: number | undefined;
	/** For the add-set prefill (see AddSetModal). */
	catalogExerciseId: string;
	lastSet: { weight: number; reps: number } | null;
	isFirst: boolean;
	isLast: boolean;
	order: number;
	trainingId: string;
	initialNote: string | undefined;
};

export default function EditMenuModal({
	sheetVisible,
	setSheetVisible,
	exerciseId,
	setsLength,
	catalogExerciseId,
	lastSet,
	isFirst,
	isLast,
	order,
	trainingId,
	initialNote,
}: EditMenuProps) {
	const [set, setSet] = useState(false);
	const [edit, setEdit] = useState(false);
	const [note, setNote] = useState(false);
	const sheetName = `${NAMES.sheets.trainingEditMenu}-${exerciseId}`;
	const markSheetDismissed = useControlledTrueSheet(sheetName, sheetVisible);
	const closeSheet = () => setSheetVisible(false);

	const deleteWorkoutExercise = useMutation(api.workoutExercises.deleteWorkoutExercise).withOptimisticUpdate(
		(localStore, args) => {
			const queries = localStore.getAllQueries(api.workouts.getWorkoutById);
			for (const query of queries) {
				const currentData = query.value;
				if (currentData?.exercises && query.args.workoutId === args.workoutId) {
					const updatedExercises = currentData.exercises
						.filter((exercise) => exercise._id !== args.workoutExerciseId)
						.map((exercise) => ({
							...exercise,
							order: exercise.order > args.order ? exercise.order - 1 : exercise.order,
						}));
					localStore.setQuery(api.workouts.getWorkoutById, query.args, {
						...currentData,
						exercises: updatedExercises,
					});
				}
			}
		}
	);
	const moveUp = useMutation(api.workoutExercises.moveUp).withOptimisticUpdate((localStore, args) => {
		const queries = localStore.getAllQueries(api.workouts.getWorkoutById);
		for (const query of queries) {
			const currentData = query.value;
			if (currentData?.exercises && query.args.workoutId === args.workoutId) {
				const exercises = [...currentData.exercises];
				const currentIndex = exercises.findIndex((e) => e.order === args.order);
				if (currentIndex > 0) {
					[exercises[currentIndex - 1], exercises[currentIndex]] = [
						{ ...exercises[currentIndex], order: args.order - 1 },
						{ ...exercises[currentIndex - 1], order: args.order },
					];
					localStore.setQuery(api.workouts.getWorkoutById, query.args, {
						...currentData,
						exercises: exercises.sort((a, b) => a.order - b.order),
					});
				}
			}
		}
	});
	const moveDown = useMutation(api.workoutExercises.moveDown).withOptimisticUpdate((localStore, args) => {
		const queries = localStore.getAllQueries(api.workouts.getWorkoutById);
		for (const query of queries) {
			const currentData = query.value;
			if (currentData?.exercises && query.args.workoutId === args.workoutId) {
				const exercises = [...currentData.exercises];
				const currentIndex = exercises.findIndex((e) => e.order === args.order);
				if (currentIndex < exercises.length - 1) {
					[exercises[currentIndex], exercises[currentIndex + 1]] = [
						{ ...exercises[currentIndex + 1], order: args.order },
						{ ...exercises[currentIndex], order: args.order + 1 },
					];
					localStore.setQuery(api.workouts.getWorkoutById, query.args, {
						...currentData,
						exercises: exercises.sort((a, b) => a.order - b.order),
					});
				}
			}
		}
	});

	const handleMoveUp = () => {
		if (!isFirst) {
			moveUp({
				workoutExerciseId: exerciseId as Id<"workoutExercises">,
				workoutId: trainingId as Id<"workouts">,
				order,
			});
			closeSheet();
		}
	};

	const handleMoveDown = () => {
		if (!isLast) {
			moveDown({
				workoutExerciseId: exerciseId as Id<"workoutExercises">,
				workoutId: trainingId as Id<"workouts">,
				order,
			});
			closeSheet();
		}
	};

	const handleDeleteExercise = () => {
		deleteWorkoutExercise({
			workoutExerciseId: exerciseId as Id<"workoutExercises">,
			workoutId: trainingId as Id<"workouts">,
			order,
		});
		closeSheet();
	};

	return (
		<TrueSheet
			backgroundColor={COLORS.darker}
			cornerRadius={24}
			detents={["auto"]}
			dimmedDetentIndex={0.1}
			name={sheetName}
			onDidDismiss={() => {
				markSheetDismissed();
				closeSheet();
			}}
		>
			<View className="px-4 pt-8 pb-10">
				<SheetMenu
					items={[
						{ label: "Přidat sérii", icon: Plus, onPress: () => setSet(true) },
						{ label: "Změnit cvik", icon: Pencil, onPress: () => setEdit(true) },
						{ label: "Upravit poznámku", icon: NotebookPen, onPress: () => setNote(true) },
						{
							label: "Posunout nahoru",
							icon: ChevronUp,
							onPress: handleMoveUp,
							disabled: isFirst,
						},
						{
							label: "Posunout dolů",
							icon: ChevronDown,
							onPress: handleMoveDown,
							disabled: isLast,
						},
						{
							label: "Odstranit cvik",
							icon: "trash-outline",
							onPress: handleDeleteExercise,
							destructive: true,
						},
					]}
				/>
			</View>

			<AddSetModal
				closeParent={closeSheet}
				exerciseId={catalogExerciseId}
				lastSet={lastSet}
				setsLength={setsLength}
				setVisible={setSet}
				sheetName={`${NAMES.sheets.trainingAddSet}-menu-${exerciseId}`}
				trainingId={trainingId}
				visible={set}
				workoutExerciseId={exerciseId}
			/>

			<EditExerciseModal
				closeParent={closeSheet}
				setVisible={setEdit}
				visible={edit}
				workoutExerciseId={exerciseId}
			/>

			<EditNoteModal
				closeParent={closeSheet}
				initialNote={initialNote}
				setVisible={setNote}
				visible={note}
				workoutExerciseId={exerciseId}
			/>
		</TrueSheet>
	);
}
