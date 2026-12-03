import { Ionicons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import type { OptimisticLocalStore } from "convex/browser";
import { useMutation } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import DatePicker from "@/components/forms/date-picker";
import PrimaryButton from "@/components/primary-button";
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

/** Placeholder id of an optimistically added entry (replaced by the server's id). */
const tempId = (date: string) => `temp-${date}` as Id<"bodyWeights">;

type SavedWeight = { date: string; weight: number };

function upsertIntoLists(store: OptimisticLocalStore, saved: SavedWeight) {
	for (const query of store.getAllQueries(api.bodyWeights.list)) {
		const { from, to } = query.args;
		const outside = (from !== undefined && saved.date < from) || (to !== undefined && saved.date > to);
		if (!query.value || outside) {
			continue;
		}
		const existing = query.value.find((item) => item.date === saved.date);
		const next = [
			...query.value.filter((item) => item.date !== saved.date),
			{ ...saved, _id: existing?._id ?? tempId(saved.date) },
		].sort((a, b) => a.date.localeCompare(b.date));
		store.setQuery(api.bodyWeights.list, query.args, next);
	}
}

function applyOptimisticUpsert(store: OptimisticLocalStore, args: SavedWeight) {
	const saved = { date: args.date, weight: Math.round(args.weight * 10) / 10 };
	upsertIntoLists(store, saved);

	const latest = store.getQuery(api.bodyWeights.latest, {});
	if (latest !== undefined && (latest === null || saved.date >= latest.date)) {
		const id = latest?.date === saved.date ? latest._id : tempId(saved.date);
		store.setQuery(api.bodyWeights.latest, {}, { ...saved, _id: id });
	}
	const earliest = store.getQuery(api.bodyWeights.earliestDate, {});
	if (earliest !== undefined && (earliest === null || saved.date < earliest)) {
		store.setQuery(api.bodyWeights.earliestDate, {}, saved.date);
	}
}

function applyOptimisticRemove(store: OptimisticLocalStore, { entryId }: { entryId: Id<"bodyWeights"> }) {
	const remaining: BodyWeightEntry[] = [];
	for (const query of store.getAllQueries(api.bodyWeights.list)) {
		if (!query.value) {
			continue;
		}
		const next = query.value.filter((item) => item._id !== entryId);
		remaining.push(...next);
		store.setQuery(api.bodyWeights.list, query.args, next);
	}
	const latest = store.getQuery(api.bodyWeights.latest, {});
	if (latest && latest._id === entryId) {
		// Newest entry still known on this device; the server answer replaces it shortly.
		const newest = remaining.sort((a, b) => b.date.localeCompare(a.date))[0] ?? null;
		store.setQuery(api.bodyWeights.latest, {}, newest);
	}
}

/** Add or edit a body weight entry (one per day; adding on an existing day overwrites it). */
export default function BodyWeightSheet({ entry, lastWeight, onDismiss, sheetName }: BodyWeightSheetProps) {
	const name = sheetName ?? NAMES.sheets.bodyWeight;
	// Optimistic: the weight screens / home reminder update right away, the server catches up.
	const upsert = useMutation(api.bodyWeights.upsert).withOptimisticUpdate(applyOptimisticUpsert);
	const remove = useMutation(api.bodyWeights.remove).withOptimisticUpdate(applyOptimisticRemove);
	const inputRef = useRef<TextInput>(null);

	const [weight, setWeight] = useState("");
	const [date, setDate] = useState(new Date());
	const [error, setError] = useState<string | null>(null);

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

	const close = () => {
		TrueSheet.dismiss(name).catch(() => null);
	};

	const handleSave = () => {
		if (!isValid) {
			setError("Zadejte váhu mezi 10 a 500 kg.");
			return;
		}
		// Not awaited: the optimistic update shows the value at once (rolled back if the server refuses).
		upsert({ date: entry ? entry.date : toLocalISODateString(date), weight: value }).catch(() => null);
		close();
	};

	const handleDelete = () => {
		if (!entry) {
			return;
		}
		// Fire the delete before dismissing: dismissing resets `entry` (onDismiss).
		remove({ entryId: entry._id }).catch(() => null);
		close();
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
					<PrimaryButton
						className="flex-1"
						disabled={!isValid}
						icon="checkmark"
						label={entry ? "Uložit" : "Zapsat váhu"}
						onPress={handleSave}
					/>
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
