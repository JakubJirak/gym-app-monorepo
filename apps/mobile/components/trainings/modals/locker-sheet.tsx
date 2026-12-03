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
	// Optimistic: the number shows in the training right away, the server catches up.
	const setLocker = useMutation(api.workouts.setWorkoutLocker).withOptimisticUpdate((store, args) => {
		const nextNumber = args.lockerNumber?.trim() || null;
		for (const query of store.getAllQueries(api.workouts.getWorkoutById)) {
			if (query.value && query.args.workoutId === args.workoutId) {
				store.setQuery(api.workouts.getWorkoutById, query.args, {
					...query.value,
					lockerNumber: nextNumber,
				});
			}
		}
	});
	const inputRef = useRef<TextInput>(null);
	const [value, setValue] = useState(lockerNumber ?? "");
	// Number the open sheet was opened with. The optimistic update changes `lockerNumber` right
	// after saving, while the sheet is still closing: without this the delete button and the new
	// value would flash in. Synced from the prop only while the sheet is closed.
	const [shownNumber, setShownNumber] = useState(lockerNumber);
	const isOpenRef = useRef(false);

	useEffect(() => {
		if (!isOpenRef.current) {
			setShownNumber(lockerNumber);
			setValue(lockerNumber ?? "");
		}
	}, [lockerNumber]);

	const handleDidPresent = () => {
		isOpenRef.current = true;
		inputRef.current?.focus();
	};

	const handleDidDismiss = () => {
		isOpenRef.current = false;
		setShownNumber(lockerNumber);
		setValue(lockerNumber ?? "");
	};

	const save = (next: string | null) => {
		isOpenRef.current = true;
		// Not awaited: shown at once via the optimistic update (rolled back if the server refuses).
		setLocker({ workoutId: trainingId as Id<"workouts">, lockerNumber: next }).catch(() => null);
		TrueSheet.dismiss(name).catch(() => null);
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
					{shownNumber && (
						<TouchableOpacity
							accessibilityLabel="Odebrat číslo skříňky"
							className="items-center justify-center rounded-2xl bg-destructive px-4"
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
						onPress={() => save(value)}
					/>
				</View>
			)}
			footerStyle={{ paddingHorizontal: 16 }}
			name={name}
			onDidDismiss={handleDidDismiss}
			onDidPresent={handleDidPresent}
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
