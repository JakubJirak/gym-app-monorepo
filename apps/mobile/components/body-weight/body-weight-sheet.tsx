import { Ionicons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useMutation } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import DatePicker from "@/components/forms/date-picker";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { formatDate, toLocalISODateString } from "@/src/utils/date-utils";
import { api } from "../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../packages/convex/convex/_generated/dataModel";

export type BodyWeightEntry = { _id: Id<"bodyWeights">; date: string; weight: number };

type BodyWeightSheetProps = {
	/** Entry being edited, or null when adding a new one. */
	entry: BodyWeightEntry | null;
	/** Last known weight, prefilled when adding. */
	lastWeight: number | null;
	onDismiss: () => void;
	/** Unique sheet name per screen (screens below in the stack stay mounted). */
	sheetName?: string;
};

const parseWeight = (text: string) => Number(text.replace(",", ".").trim());

/** Add or edit a body weight entry (one per day; adding on an existing day overwrites it). */
export default function BodyWeightSheet({ entry, lastWeight, onDismiss, sheetName }: BodyWeightSheetProps) {
	const name = sheetName ?? NAMES.sheets.bodyWeight;
	const upsert = useMutation(api.bodyWeights.upsert);
	const remove = useMutation(api.bodyWeights.remove);
	const inputRef = useRef<TextInput>(null);

	const [weight, setWeight] = useState("");
	const [date, setDate] = useState(new Date());
	const [error, setError] = useState<string | null>(null);
	const [isSaving, setIsSaving] = useState(false);

	// Reset the form whenever the sheet is opened for another entry / for adding.
	useEffect(() => {
		setWeight(
			entry ? entry.weight.toString().replace(".", ",") : (lastWeight?.toString().replace(".", ",") ?? "")
		);
		setDate(entry ? new Date(`${entry.date}T12:00:00`) : new Date());
		setError(null);
	}, [entry, lastWeight]);

	const value = parseWeight(weight);
	const isValid = Number.isFinite(value) && value >= 10 && value <= 500;

	const close = () => TrueSheet.dismiss(name);

	const handleSave = async () => {
		if (!isValid || isSaving) {
			setError(isValid ? null : "Zadejte váhu mezi 10 a 500 kg.");
			return;
		}
		setIsSaving(true);
		try {
			await upsert({ date: entry ? entry.date : toLocalISODateString(date), weight: value });
			close();
		} catch {
			setError("Váhu se nepodařilo uložit.");
		} finally {
			setIsSaving(false);
		}
	};

	const handleDelete = async () => {
		if (!entry) {
			return;
		}
		// Delete first: dismissing the sheet resets `entry` (onDismiss) and the dismiss promise
		// isn't guaranteed to resolve, so waiting for it could skip the delete.
		try {
			await remove({ entryId: entry._id });
			close();
		} catch {
			setError("Záznam se nepodařilo smazat.");
		}
	};

	return (
		<TrueSheet
			backgroundColor={COLORS.darker}
			cornerRadius={24}
			// Same fixed heights as other "add" sheets (e.g. add-filter), leaves room for the keyboard.
			detents={[0.55, 0.8]}
			dimmedDetentIndex={0.1}
			footer={() => (
				<View className="mb-6 flex-row gap-3">
					{entry && (
						<TouchableOpacity
							accessibilityLabel="Smazat záznam"
							className="items-center justify-center rounded-2xl bg-destructive px-4"
							onPress={handleDelete}
						>
							<Ionicons color="white" name="trash-outline" size={24} />
						</TouchableOpacity>
					)}
					<TouchableOpacity
						className="flex-1 flex-row items-center justify-center rounded-2xl px-4 py-3"
						disabled={isSaving}
						onPress={handleSave}
						style={{ backgroundColor: isValid ? COLORS.accent : COLORS.disabled }}
					>
						<Ionicons color="white" name="checkmark" size={24} />
						<Text className="px-2 py-1 font-bold text-lg text-text">
							{entry ? "Uložit" : "Zapsat váhu"}
						</Text>
					</TouchableOpacity>
				</View>
			)}
			footerStyle={{ paddingHorizontal: 16 }}
			name={name}
			onDidDismiss={onDismiss}
			onDidPresent={() => inputRef.current?.focus()}
		>
			<View className="gap-4 px-4 pt-8 pb-24">
				<View className="mt-1 flex-row items-center justify-center gap-2">
					<Ionicons color="white" name="scale-outline" size={20} />
					<Text className="font-bold text-text text-xl">
						{entry ? "Upravit záznam" : "Zapsat váhu"}
					</Text>
				</View>

				<View className="gap-2">
					<Text className="font-semibold text-lg text-text">Datum</Text>
					{entry ? (
						<View className="h-13 flex-row items-center gap-4 rounded-xl bg-secondary px-4">
							<Ionicons color={COLORS.muted} name="calendar-outline" size={20} />
							<Text className="text-base text-muted">{formatDate(date, "dd.MM.yyyy")}</Text>
						</View>
					) : (
						<DatePicker date={date} maximumDate={new Date()} setDate={setDate} />
					)}
				</View>

				<View className="gap-2">
					<Text className="font-semibold text-lg text-text">Váha (kg)</Text>
					<TextInput
						className="h-13 rounded-xl bg-secondary px-4 text-lg text-text"
						cursorColorClassName="accent-text"
						keyboardType="decimal-pad"
						maxLength={5}
						onChangeText={(text) => {
							setWeight(text);
							setError(null);
						}}
						onSubmitEditing={handleSave}
						ref={inputRef}
						returnKeyType="done"
						value={weight}
					/>
					{error && <Text className="text-red-500">{error}</Text>}
				</View>
			</View>
		</TrueSheet>
	);
}
