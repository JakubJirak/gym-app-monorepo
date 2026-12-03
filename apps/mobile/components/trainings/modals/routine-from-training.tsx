import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useMutation } from "convex/react";
import { useRouter } from "expo-router";
import { Layers } from "lucide-react-native";
import { useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";
import FilterDropdown from "@/components/forms/filters-dropdown";
import PrimaryButton from "@/components/primary-button";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { api } from "../../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../../packages/convex/convex/_generated/dataModel";

export const createRoutineSheetName = (trainingId: string) => `${NAMES.sheets.routineFromTraining}-${trainingId}`;
export const updateRoutineSheetName = (trainingId: string) => `${NAMES.sheets.updateRoutineFromTraining}-${trainingId}`;

type CreateProps = {
	trainingId: string;
	defaultName: string;
	defaultFilterId: string | undefined;
};

/** New routine with the exercises of this training (name + category, opens the routine afterwards). */
export function CreateRoutineFromTrainingSheet({ trainingId, defaultName, defaultFilterId }: CreateProps) {
	const sheetName = createRoutineSheetName(trainingId);
	const router = useRouter();
	const createRoutine = useMutation(api.routines.createRoutineFromWorkout);
	const inputRef = useRef<TextInput>(null);
	const [name, setName] = useState(defaultName);
	const [filterId, setFilterId] = useState(defaultFilterId);
	const [isSaving, setIsSaving] = useState(false);

	const disabled = name.trim() === "" || filterId === undefined;

	const handleCreate = async () => {
		if (disabled || isSaving) {
			return;
		}
		setIsSaving(true);
		try {
			const { routineId } = await createRoutine({
				workoutId: trainingId as Id<"workouts">,
				name: name.trim(),
				filterId: filterId as Id<"filters">,
			});
			TrueSheet.dismiss(sheetName).catch(() => null);
			router.navigate({ pathname: "/rutiny/[id]", params: { id: routineId } });
		} finally {
			setIsSaving(false);
		}
	};

	const handleDidDismiss = () => {
		setName(defaultName);
		setFilterId(defaultFilterId);
	};

	return (
		<TrueSheet
			backgroundColor={COLORS.darker}
			cornerRadius={24}
			detents={[0.6, 1]}
			dimmedDetentIndex={0.1}
			footer={
				<PrimaryButton
					className="mx-4 mb-6"
					disabled={disabled}
					icon={Layers}
					label="Vytvořit rutinu"
					loading={isSaving}
					onPress={handleCreate}
				/>
			}
			name={sheetName}
			onDidDismiss={handleDidDismiss}
			onDidPresent={() => inputRef.current?.focus()}
		>
			<View className="gap-4 px-4 pt-8 pb-24">
				<View className="mt-2 flex-row items-center gap-3 self-center">
					<Layers color={COLORS.accent} size={22} />
					<Text className="font-bold text-text text-xl">Vytvořit rutinu</Text>
				</View>
				<View>
					<Text className="mb-2 font-semibold text-lg text-text">Název</Text>
					<TextInput
						className="h-13 rounded-xl bg-secondary px-3 py-3 text-lg text-text"
						cursorColorClassName="accent-text"
						maxLength={20}
						onChangeText={setName}
						onSubmitEditing={handleCreate}
						ref={inputRef}
						returnKeyType="done"
						value={name}
					/>
				</View>
				<View>
					<Text className="mb-2 font-semibold text-lg text-text">Kategorie</Text>
					<FilterDropdown onChange={setFilterId} value={filterId} />
				</View>
			</View>
		</TrueSheet>
	);
}

type UpdateProps = {
	trainingId: string;
	routineName: string;
	exerciseCount: number;
};

/** Confirms replacing the exercises of the training's routine with the exercises of this training. */
export function UpdateRoutineFromTrainingSheet({ trainingId, routineName, exerciseCount }: UpdateProps) {
	const sheetName = updateRoutineSheetName(trainingId);
	const updateRoutine = useMutation(api.routines.updateRoutineFromWorkout);
	const [isSaving, setIsSaving] = useState(false);

	const handleUpdate = async () => {
		setIsSaving(true);
		try {
			await updateRoutine({ workoutId: trainingId as Id<"workouts"> });
			TrueSheet.dismiss(sheetName).catch(() => null);
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<TrueSheet
			backgroundColor={COLORS.darker}
			cornerRadius={24}
			detents={["auto"]}
			dimmedDetentIndex={0.1}
			name={sheetName}
		>
			<View className="gap-4 px-4 pt-8 pb-8">
				<View className="flex-row items-center justify-center gap-3">
					<Layers color={COLORS.accent} size={22} />
					<Text className="font-bold text-text text-xl">Aktualizovat rutinu</Text>
				</View>
				<Text className="text-center text-base text-muted">
					Rutina „{routineName}“ dostane cviky tohoto tréninku ({exerciseCount}) ve stejném pořadí.
				</Text>
				<PrimaryButton
					icon="sync-outline"
					label="Aktualizovat rutinu"
					loading={isSaving}
					onPress={handleUpdate}
				/>
			</View>
		</TrueSheet>
	);
}
