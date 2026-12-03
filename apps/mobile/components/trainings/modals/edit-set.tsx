import { Ionicons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useMutation } from "convex/react";
import { Pencil } from "lucide-react-native";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import PrimaryButton from "@/components/primary-button";
import SetInputs, { isValidSet, parseSetNumber } from "@/components/trainings/set-inputs";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { useControlledTrueSheet } from "@/src/hooks/use-controlled-true-sheet";
import { api } from "../../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../../packages/convex/convex/_generated/dataModel";

type EditSetProps = {
	visible: boolean;
	setVisible: (visible: boolean) => void;
	setId: string;
	defaultWeight: number;
	defaultReps: number;
};

export default function EditSetModal({ visible, setVisible, setId, defaultReps, defaultWeight }: EditSetProps) {
	const name = `${NAMES.sheets.trainingEditSet}-${setId}`;
	const markSheetDismissed = useControlledTrueSheet(name, visible);
	const closeSheet = () => setVisible(false);
	const [weight, setWeight] = useState(String(defaultWeight));
	const [reps, setReps] = useState(String(defaultReps));
	const editSet = useMutation(api.workoutExercises.editSet).withOptimisticUpdate((localStore, args) => {
		const queries = localStore.getAllQueries(api.workouts.getWorkoutById);
		for (const query of queries) {
			const currentData = query.value;
			if (currentData?.exercises) {
				const updatedExercises = currentData.exercises.map((exercise) => ({
					...exercise,
					sets:
						exercise.sets?.map((set) =>
							set._id === args.setId
								? { ...set, reps: args.reps, weight: args.weight }
								: set
						) || null,
				}));
				localStore.setQuery(api.workouts.getWorkoutById, query.args, {
					...currentData,
					exercises: updatedExercises,
				});
			}
		}
	});
	const deleteSet = useMutation(api.workoutExercises.deleteSet).withOptimisticUpdate((localStore, args) => {
		const queries = localStore.getAllQueries(api.workouts.getWorkoutById);
		for (const query of queries) {
			const currentData = query.value;
			if (currentData?.exercises) {
				const updatedExercises = currentData.exercises.map((exercise) => ({
					...exercise,
					sets: exercise.sets?.filter((set) => set._id !== args.setId) || null,
				}));
				localStore.setQuery(api.workouts.getWorkoutById, query.args, {
					...currentData,
					exercises: updatedExercises,
				});
			}
		}
	});
	const unchanged = parseSetNumber(weight) === defaultWeight && parseSetNumber(reps) === defaultReps;
	const disabled = !isValidSet(weight, reps) || unchanged;

	const handleEditSet = () => {
		if (disabled) {
			return;
		}
		editSet({
			setId: setId as Id<"sets">,
			weight: parseSetNumber(weight),
			reps: parseSetNumber(reps),
		});
		closeSheet();
	};

	const handleDeleteSet = () => {
		deleteSet({
			setId: setId as Id<"sets">,
		});
		closeSheet();
	};

	const handleDidDismiss = () => {
		markSheetDismissed();
		setWeight(String(defaultWeight));
		setReps(String(defaultReps));
		setVisible(false);
	};

	return (
		<TrueSheet
			backgroundColor={COLORS.darker}
			cornerRadius={24}
			detents={[0.5, 0.7]}
			dimmedDetentIndex={0.1}
			footer={
				<View className="mx-4 mb-6 flex-row items-center gap-3">
					<TouchableOpacity
						className="h-full w-14 flex-row items-center justify-center rounded-2xl bg-destructive"
						onPress={handleDeleteSet}
					>
						<Ionicons color="white" name="trash-outline" size={18} />
					</TouchableOpacity>
					<PrimaryButton
						className="flex-1"
						disabled={disabled}
						icon={Pencil}
						label="Upravit sérii"
						onPress={handleEditSet}
					/>
				</View>
			}
			name={name}
			onDidDismiss={handleDidDismiss}
		>
			<View className="gap-5 px-4 pt-8 pb-24">
				<View className="mt-2 flex-row items-center gap-3 self-center">
					<Pencil color="white" size={20} />
					<Text className="font-bold text-text text-xl">Upravit sérii</Text>
				</View>

				<SetInputs
					onRepsChange={setReps}
					onSubmit={handleEditSet}
					onWeightChange={setWeight}
					reps={reps}
					weight={weight}
				/>
			</View>
		</TrueSheet>
	);
}
