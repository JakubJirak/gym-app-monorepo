import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useMutation, useQuery } from "convex/react";
import { Plus } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Text, type TextInput, View } from "react-native";
import PrimaryButton from "@/components/primary-button";
import SetInputs, { formatSetNumber, isValidSet, parseSetNumber } from "@/components/trainings/set-inputs";
import { COLORS } from "@/constants/COLORS";
import { api } from "../../../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../../../packages/convex/convex/_generated/dataModel";

type SetValues = { weight: number; reps: number };

type AddSetProps = {
	visible: boolean;
	setVisible: (visible: boolean) => void;
	workoutExerciseId: string;
	closeParent: () => void;
	setsLength: number | undefined;
	/** Unique per instance: the same exercise renders this sheet in the row and in its edit menu. */
	sheetName: string;
	/** Last set of this exercise in the current training (prefill source no. 1). */
	lastSet: SetValues | null;
	/** Catalog exercise + current training: used to prefill from the previous training. */
	exerciseId: string;
	trainingId: string;
};

/**
 * Add a set. Prefilled with the last set of this exercise in the training, or the first set from
 * the previous training with this exercise. Weight is typed, reps also have − / +.
 */
export default function AddSetModal({
	visible,
	setVisible,
	workoutExerciseId,
	closeParent,
	setsLength,
	sheetName: name,
	lastSet,
	exerciseId,
	trainingId,
}: AddSetProps) {
	const closeSheet = () => setVisible(false);
	const [weight, setWeight] = useState("");
	const [reps, setReps] = useState("");
	const inputRef = useRef<TextInput>(null);
	const sheetWasVisibleRef = useRef(false);
	// Once the user changes a value, late prefill data must not overwrite it.
	const touchedRef = useRef(false);

	// Previous training is only needed when this training has no set of the exercise yet.
	const previous = useQuery(
		api.stats.getExerciseHistoryDetails,
		visible && !lastSet
			? {
					exerciseId: exerciseId as Id<"exercises">,
					excludeWorkoutId: trainingId as Id<"workouts">,
					limit: 1,
				}
			: "skip"
	);
	const previousFirstSet = previous?.entries[0]?.sets.slice().sort((a, b) => a.order - b.order)[0] ?? null;
	const prefill: SetValues | null = lastSet ?? previousFirstSet;

	const addSet = useMutation(api.workoutExercises.addSet).withOptimisticUpdate((localStore, args) => {
		// Get the current workout data from all possible queries
		const queries = localStore.getAllQueries(api.workouts.getWorkoutById);

		for (const query of queries) {
			const currentData = query.value;

			// biome-ignore lint/complexity/useOptionalChain: logic of the app
			if (currentData && currentData.exercises) {
				// Find the exercise that this set belongs to
				const updatedExercises = currentData.exercises.map((exercise) => {
					if (exercise._id === args.workoutExerciseId) {
						// Add optimistic set
						const optimisticSet = {
							_id: `temp-${Date.now()}` as Id<"sets">,
							reps: args.reps,
							weight: args.weight,
							order: args.order,
						};

						return {
							...exercise,
							sets: exercise.sets ? [...exercise.sets, optimisticSet] : [optimisticSet],
						};
					}
					return exercise;
				});

				// Update the query with optimistic data
				localStore.setQuery(api.workouts.getWorkoutById, query.args, {
					...currentData,
					exercises: updatedExercises,
				});
			}
		}
	});

	useEffect(() => {
		let cancelled = false;

		if (visible) {
			sheetWasVisibleRef.current = true;
			TrueSheet.present(name).catch(() => {
				if (!cancelled) {
					sheetWasVisibleRef.current = false;
					setVisible(false);
				}
			});
		} else if (sheetWasVisibleRef.current) {
			sheetWasVisibleRef.current = false;
			TrueSheet.dismiss(name).catch(() => null);
		}

		return () => {
			cancelled = true;
		};
	}, [name, setVisible, visible]);

	// Prefill when the sheet opens, or when the previous training arrives a moment later.
	const prefillWeight = prefill?.weight;
	const prefillReps = prefill?.reps;
	useEffect(() => {
		if (!visible || prefillWeight === undefined || prefillReps === undefined || touchedRef.current) {
			return;
		}
		setWeight(formatSetNumber(prefillWeight));
		setReps(formatSetNumber(prefillReps));
	}, [visible, prefillWeight, prefillReps]);

	const disabled = !isValidSet(weight, reps);

	const changeWeight = (value: string) => {
		touchedRef.current = true;
		setWeight(value);
	};
	const changeReps = (value: string) => {
		touchedRef.current = true;
		setReps(value);
	};

	const handleAddSet = () => {
		if (disabled) {
			return;
		}
		addSet({
			workoutExerciseId: workoutExerciseId as Id<"workoutExercises">,
			weight: parseSetNumber(weight),
			reps: parseSetNumber(reps),
			order: setsLength ? setsLength : 0,
		});
		closeSheet();
		closeParent();
	};

	const handleDidDismiss = () => {
		sheetWasVisibleRef.current = false;
		touchedRef.current = false;
		setWeight("");
		setReps("");
		setVisible(false);
	};
	// Keyboard only when there is nothing to prefill; with a prefill one tap on the button is enough.
	const handlePresent = () => {
		if (!prefill) {
			inputRef.current?.focus();
		}
	};

	return (
		<TrueSheet
			backgroundColor={COLORS.darker}
			cornerRadius={24}
			detents={[0.5, 0.7]}
			dimmedDetentIndex={0.1}
			footer={
				<PrimaryButton
					className="mx-4 mb-6"
					disabled={disabled}
					icon="add"
					label="Přidat sérii"
					onPress={handleAddSet}
				/>
			}
			name={name}
			onDidDismiss={handleDidDismiss}
			onDidPresent={handlePresent}
		>
			<View className="gap-5 px-4 pt-8 pb-24">
				<View className="mt-2 flex-row items-center gap-3 self-center">
					<Plus color="white" size={24} />
					<Text className="font-bold text-text text-xl">Přidat sérii</Text>
				</View>

				<SetInputs
					onRepsChange={changeReps}
					onSubmit={handleAddSet}
					onWeightChange={changeWeight}
					reps={reps}
					weight={weight}
					weightRef={inputRef}
				/>
			</View>
		</TrueSheet>
	);
}
