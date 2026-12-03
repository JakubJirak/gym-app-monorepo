import { Trophy } from "lucide-react-native";
import { Text, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import { formatDate } from "@/src/utils/date-utils";

type HistoryEntry = {
	date: string;
	sets: { weight: number; reps: number }[];
};

type RecordSet = { weight: number; reps: number; date: string };

/**
 * Best sets of an exercise: heaviest weight (ties: more reps) and most reps (ties: heavier).
 * Remaining ties go to the earlier date, i.e. when the record was first reached.
 */
export function findPersonalRecords(entries: HistoryEntry[]) {
	let heaviest: RecordSet | null = null;
	let mostReps: RecordSet | null = null;

	for (const entry of entries) {
		for (const set of entry.sets) {
			const candidate = { weight: set.weight, reps: set.reps, date: entry.date };
			if (
				!heaviest ||
				set.weight > heaviest.weight ||
				(set.weight === heaviest.weight && set.reps > heaviest.reps) ||
				(set.weight === heaviest.weight && set.reps === heaviest.reps && entry.date < heaviest.date)
			) {
				heaviest = candidate;
			}
			if (
				!mostReps ||
				set.reps > mostReps.reps ||
				(set.reps === mostReps.reps && set.weight > mostReps.weight) ||
				(set.reps === mostReps.reps && set.weight === mostReps.weight && entry.date < mostReps.date)
			) {
				mostReps = candidate;
			}
		}
	}
	return { heaviest, mostReps };
}

function RecordCard({ label, record }: { label: string; record: RecordSet }) {
	return (
		<View className="flex-1 gap-1 rounded-xl bg-secondary px-4 py-3">
			<View className="flex-row items-center gap-1.5">
				<Trophy color={COLORS.accent} size={14} />
				<Text className="text-muted text-sm">{label}</Text>
			</View>
			<Text className="font-bold text-lg text-text">
				{record.weight} kg × {record.reps}
			</Text>
			<Text className="text-muted text-xs">{formatDate(new Date(record.date), "d. M. yyyy")}</Text>
		</View>
	);
}

/** Personal records of an exercise, shown on its history page. */
export default function PersonalRecords({ entries }: { entries: HistoryEntry[] }) {
	const { heaviest, mostReps } = findPersonalRecords(entries);
	if (!(heaviest && mostReps)) {
		return null;
	}

	return (
		<View className="flex-row gap-3">
			<RecordCard label="Nejvyšší váha" record={heaviest} />
			<RecordCard label="Nejvíc opakování" record={mostReps} />
		</View>
	);
}
