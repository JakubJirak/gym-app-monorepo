import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useMutation } from "convex/react";
import { NotebookPen } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { useControlledTrueSheet } from "@/src/hooks/use-controlled-true-sheet";
import { api } from "../../../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../../../packages/convex/convex/_generated/dataModel";

type EditNoteProps = {
	visible: boolean;
	setVisible: (visible: boolean) => void;
	workoutExerciseId: string;
	closeParent: () => void;
	initialNote: string | undefined;
};

export default function EditNoteModal({
	visible,
	setVisible,
	workoutExerciseId,
	closeParent,
	initialNote,
}: EditNoteProps) {
	const name = `${NAMES.sheets.trainingEditNote}-${workoutExerciseId}`;
	const markSheetDismissed = useControlledTrueSheet(name, visible);
	const closeSheet = () => {
		setVisible(false);
	};
	const [note, setNote] = useState<string | undefined>(initialNote);
	const inputRef = useRef<TextInput>(null);
	const editNote = useMutation(api.workoutExercises.editNote).withOptimisticUpdate((localStore, args) => {
		const queries = localStore.getAllQueries(api.workouts.getWorkoutById);
		for (const query of queries) {
			const currentData = query.value;
			if (currentData?.exercises) {
				const updatedExercises = currentData.exercises.map((exercise) =>
					exercise._id === args.workoutExerciseId ? { ...exercise, note: args.note } : exercise
				);
				localStore.setQuery(api.workouts.getWorkoutById, query.args, {
					...currentData,
					exercises: updatedExercises,
				});
			}
		}
	});

	useEffect(() => {
		if (visible) {
			setNote(initialNote);
		}
	}, [initialNote, visible]);

	const disabled = note === initialNote;

	const handleEditNote = () => {
		editNote({
			workoutExerciseId: workoutExerciseId as Id<"workoutExercises">,
			note,
		});
		closeSheet();
		closeParent();
	};
	const handlePresent = () => inputRef.current?.focus();

	return (
		<TrueSheet
			backgroundColor={COLORS.darker}
			cornerRadius={24}
			detents={[0.5, 0.7]}
			dimmedDetentIndex={0.1}
			footer={
				<TouchableOpacity
					className="mx-4 mb-6 flex-row items-center justify-center rounded-2xl px-4 py-3"
					disabled={disabled}
					onPress={handleEditNote}
					style={{
						backgroundColor: disabled ? COLORS.disabled : COLORS.accent,
					}}
				>
					<NotebookPen color="white" size={20} />
					<Text className="px-2 py-1 font-bold text-lg text-text">Upravit poznámku</Text>
				</TouchableOpacity>
			}
			name={name}
			onDidDismiss={() => {
				markSheetDismissed();
				closeSheet();
			}}
			onDidPresent={handlePresent}
		>
			<View className="px-4 pt-8 pb-4">
				<View className="mt-2 mb-4 flex-row items-center gap-2 self-center">
					<NotebookPen color={COLORS.accent} size={20} />
					<Text className="font-bold text-text text-xl">Upravit poznámku</Text>
				</View>

				<View>
					<Text className="mb-2 font-semibold text-lg text-text">Poznámka</Text>
					<TextInput
						className="h-13 rounded-xl bg-secondary px-3 py-3 text-lg text-text"
						cursorColorClassName="accent-text"
						maxLength={50}
						onChangeText={setNote}
						onSubmitEditing={() => {
							if (!disabled) {
								handleEditNote();
							}
						}}
						ref={inputRef}
						returnKeyType="done"
						value={note}
					/>
				</View>
			</View>
		</TrueSheet>
	);
}
