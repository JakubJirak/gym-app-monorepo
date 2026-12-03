import { MaterialCommunityIcons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useMutation } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import PrimaryButton from "@/components/primary-button";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { api } from "../../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../../packages/convex/convex/_generated/dataModel";

const LOCKER_NUMBER_REGEX = /^\d{1,3}$/;
const NON_DIGITS_REGEX = /\D/g;

type LockerSheetProps = {
	trainingId: string;
	lockerNumber: string | null;
};

/** Set / change / remove the gym locker number of a training (1–3 digits). */
export default function LockerSheet({ trainingId, lockerNumber }: LockerSheetProps) {
	const name = `${NAMES.sheets.trainingLocker}-${trainingId}`;
	const setLocker = useMutation(api.workouts.setWorkoutLocker);
	const inputRef = useRef<TextInput>(null);
	const [value, setValue] = useState(lockerNumber ?? "");
	const [isSaving, setIsSaving] = useState(false);

	useEffect(() => {
		setValue(lockerNumber ?? "");
	}, [lockerNumber]);

	const save = async (next: string | null) => {
		setIsSaving(true);
		try {
			await setLocker({ workoutId: trainingId as Id<"workouts">, lockerNumber: next });
			TrueSheet.dismiss(name).catch(() => null);
		} finally {
			setIsSaving(false);
		}
	};

	const isValid = LOCKER_NUMBER_REGEX.test(value);

	return (
		<TrueSheet
			backgroundColor={COLORS.darker}
			cornerRadius={24}
			detents={[0.45, 0.7]}
			dimmedDetentIndex={0.1}
			footer={() => (
				<View className="mb-6 flex-row gap-3">
					{lockerNumber && (
						<TouchableOpacity
							accessibilityLabel="Odebrat číslo skříňky"
							className="items-center justify-center rounded-2xl bg-destructive px-4"
							disabled={isSaving}
							onPress={() => save(null)}
						>
							<MaterialCommunityIcons color="white" name="trash-can-outline" size={24} />
						</TouchableOpacity>
					)}
					<PrimaryButton
						className="flex-1"
						disabled={!isValid}
						icon="checkmark"
						label="Uložit"
						loading={isSaving}
						onPress={() => save(value)}
					/>
				</View>
			)}
			footerStyle={{ paddingHorizontal: 16 }}
			name={name}
			onDidDismiss={() => setValue(lockerNumber ?? "")}
			onDidPresent={() => inputRef.current?.focus()}
		>
			<View className="gap-4 px-4 pt-8 pb-24">
				<View className="mt-1 flex-row items-center justify-center gap-2">
					<MaterialCommunityIcons color="white" name="locker" size={22} />
					<Text className="font-bold text-text text-xl">Číslo skříňky</Text>
				</View>
				<TextInput
					className="h-13 rounded-xl bg-secondary px-4 text-center text-2xl text-text"
					cursorColorClassName="accent-text"
					keyboardType="number-pad"
					maxLength={3}
					onChangeText={(text) => setValue(text.replace(NON_DIGITS_REGEX, ""))}
					onSubmitEditing={() => isValid && save(value)}
					ref={inputRef}
					returnKeyType="done"
					value={value}
				/>
			</View>
		</TrueSheet>
	);
}
