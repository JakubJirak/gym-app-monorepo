import { Ionicons } from "@expo/vector-icons";
import type { RefObject } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

const REPS_STEP = 1;

/** Accepts "102,5" as well as "102.5". */
export const parseSetNumber = (value: string) => Number(value.replace(",", "."));

/** Rounds away float noise and drops trailing zeros. */
export const formatSetNumber = (value: number) => String(Math.round(value * 100) / 100);

/** True when both values are filled in and are valid numbers. */
export const isValidSet = (weight: string, reps: string) =>
	weight !== "" && reps !== "" && Number.isFinite(parseSetNumber(weight)) && Number.isFinite(parseSetNumber(reps));

type SetInputsProps = {
	weight: string;
	reps: string;
	onWeightChange: (value: string) => void;
	onRepsChange: (value: string) => void;
	onSubmit: () => void;
	weightRef?: RefObject<TextInput | null>;
};

/**
 * Weight + reps of a set side by side (add / edit set sheets). Weight is typed (every machine has
 * different steps), reps also have − / + by one.
 */
export default function SetInputs({ weight, reps, onWeightChange, onRepsChange, onSubmit, weightRef }: SetInputsProps) {
	const changeReps = (direction: 1 | -1) => {
		const current = parseSetNumber(reps);
		const base = Number.isFinite(current) ? current : 0;
		onRepsChange(formatSetNumber(Math.max(0, base + direction * REPS_STEP)));
	};

	return (
		<View className="flex-row gap-4">
			<View className="flex-1">
				<Text className="mb-2 font-semibold text-lg text-text">Váha</Text>
				<TextInput
					className="h-13 rounded-xl bg-secondary px-3 text-center text-lg text-text"
					cursorColorClassName="accent-text"
					keyboardType="decimal-pad"
					maxLength={5}
					onChangeText={onWeightChange}
					onSubmitEditing={onSubmit}
					ref={weightRef}
					returnKeyType="done"
					selectTextOnFocus
					value={weight}
				/>
			</View>
			<View>
				<Text className="mb-2 font-semibold text-lg text-text">Opakování</Text>
				<View className="flex-row items-center gap-2">
					<TouchableOpacity
						accessibilityLabel="Opakování −1"
						activeOpacity={0.7}
						className="size-13 items-center justify-center rounded-xl bg-secondary"
						onPress={() => changeReps(-1)}
					>
						<Ionicons color="white" name="remove" size={24} />
					</TouchableOpacity>
					<TextInput
						className="h-13 w-14 rounded-xl bg-secondary text-center text-lg text-text"
						cursorColorClassName="accent-text"
						keyboardType="number-pad"
						maxLength={2}
						onChangeText={onRepsChange}
						onSubmitEditing={onSubmit}
						returnKeyType="done"
						selectTextOnFocus
						value={reps}
					/>
					<TouchableOpacity
						accessibilityLabel="Opakování +1"
						activeOpacity={0.7}
						className="size-13 items-center justify-center rounded-xl bg-secondary"
						onPress={() => changeReps(1)}
					>
						<Ionicons color="white" name="add" size={24} />
					</TouchableOpacity>
				</View>
			</View>
		</View>
	);
}
