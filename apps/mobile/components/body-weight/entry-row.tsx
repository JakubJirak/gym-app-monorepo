import { Text, TouchableOpacity } from "react-native";
import type { BodyWeightEntry } from "./body-weight-sheet";
import { diffColorClass, formatDiff, formatEntryDate, formatKg } from "./format";

type EntryRowProps = {
	entry: BodyWeightEntry;
	/** Older neighbouring entry, for the difference. */
	previous?: BodyWeightEntry;
	isFirst: boolean;
	isLast: boolean;
	onPress: (entry: BodyWeightEntry) => void;
};

/** One row of the body weight history (used inline on the main screen and on the history screen). */
export default function EntryRow({ entry, previous, isFirst, isLast, onPress }: EntryRowProps) {
	const diff = previous ? entry.weight - previous.weight : null;
	return (
		<TouchableOpacity
			activeOpacity={0.7}
			className={`flex-row items-center bg-secondary px-4 py-3.5 ${isFirst ? "rounded-t-xl" : ""} ${
				isLast ? "rounded-b-xl" : "border-primary border-b"
			}`}
			onPress={() => onPress(entry)}
		>
			<Text className="flex-1 text-base text-text">{formatEntryDate(entry.date)}</Text>
			{diff !== null && Math.round(diff * 10) !== 0 && (
				<Text className={`mr-3 text-sm ${diffColorClass(diff)}`}>{formatDiff(diff)}</Text>
			)}
			<Text className="font-semibold text-lg text-text">{formatKg(entry.weight)}</Text>
		</TouchableOpacity>
	);
}
