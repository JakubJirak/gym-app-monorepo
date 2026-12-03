import { Text, View } from "react-native";

/** One lift in the goals block: name, "PR / goal kg", percentage and a progress bar. */
export default function Goal({ name, pr, goal, last }: { name: string; pr: number; goal: number; last: boolean }) {
	const progress = goal > 0 ? Math.min(pr / goal, 1) : 0;
	const percent = goal > 0 ? Math.round((pr / goal) * 100) : 0;

	return (
		<View className={`gap-2.5 px-4 py-3.5 ${last ? "" : "border-primary border-b-2"}`}>
			<View className="flex-row items-center">
				<Text className="flex-1 text-base text-text">{name}</Text>
				<Text className="text-muted text-sm">
					{pr} / {goal} kg
				</Text>
				<Text className="ml-3 w-12 text-right font-bold text-accent text-base">{percent} %</Text>
			</View>
			<View className="h-1.5 overflow-hidden rounded-full bg-primary">
				<View className="h-full rounded-full bg-accent" style={{ width: `${progress * 100}%` }} />
			</View>
		</View>
	);
}
