import { Text, View } from "react-native";
import type { api } from "../../../../packages/convex/convex/_generated/api";

type PowerliftingStatsProps = {
	stats: typeof api.stats.getStatsOverview._returnType.powerlifting;
	userWeight: string | null;
};

/** "1.85x BW" relative to the current body weight; null without a lift or a known body weight. */
function bodyWeightRatio(value: number, userWeight: string | null) {
	const weight = Number(userWeight);
	if (value <= 0 || !(userWeight && Number.isFinite(weight) && weight > 0)) {
		return null;
	}
	return `${(value / weight).toFixed(2)}x BW`;
}

function Lift({ label, value, userWeight }: { label: string; value: number; userWeight: string | null }) {
	const ratio = bodyWeightRatio(value, userWeight);
	return (
		<View className="flex-1 items-center gap-1 px-2 py-4">
			<Text className="text-muted text-sm">{label}</Text>
			{/* No record yet: a dash instead of "0 kg / 0.00x BW". */}
			<Text className={`font-bold text-xl ${value > 0 ? "text-text" : "text-muted"}`}>
				{value > 0 ? `${value} kg` : "–"}
			</Text>
			{ratio && <Text className="text-muted text-xs">{ratio}</Text>}
		</View>
	);
}

/** Squat / bench / deadlift side by side and the total below, in one block divided by lines. */
export default function PowerliftingStats({ stats, userWeight }: PowerliftingStatsProps) {
	const { squatPR, benchPR, deadliftPR } = stats;
	const total = squatPR + benchPR + deadliftPR;

	if (total === 0) {
		return null;
	}

	const totalRatio = bodyWeightRatio(total, userWeight);

	return (
		// One block: the three lifts divided by lines, total centered below.
		<View className="-mt-2 overflow-hidden rounded-xl bg-secondary">
			<View className="flex-row border-primary border-b-2">
				<Lift label="Squat" userWeight={userWeight} value={squatPR} />
				<View className="w-0.5 bg-primary" />
				<Lift label="Bench" userWeight={userWeight} value={benchPR} />
				<View className="w-0.5 bg-primary" />
				<Lift label="Deadlift" userWeight={userWeight} value={deadliftPR} />
			</View>
			<View className="items-center gap-0.5 py-5">
				<Text className="text-base text-muted">Total</Text>
				<Text className="font-bold text-3xl text-accent">{total} kg</Text>
				{totalRatio && <Text className="text-muted text-sm">{totalRatio}</Text>}
			</View>
		</View>
	);
}
