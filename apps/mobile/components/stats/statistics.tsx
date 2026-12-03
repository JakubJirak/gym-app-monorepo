import { useRouter } from "expo-router";
import { Calendar, type LucideIcon, Repeat, TrendingUp, Weight } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import type { api } from "../../../../packages/convex/convex/_generated/api";

type StatisticsProps = {
	stats: typeof api.stats.getStatsOverview._returnType.overall;
};

/** One cell: accent icon on top, big value in the middle, label below. */
function StatCard({
	icon: Icon,
	label,
	value,
	onPress,
}: {
	icon: LucideIcon;
	label: string;
	value: string;
	onPress?: () => void;
}) {
	return (
		<TouchableOpacity
			activeOpacity={0.7}
			className="flex-1 items-center gap-1 p-5"
			disabled={!onPress}
			onPress={onPress}
		>
			<View className="mb-1.5">
				<Icon color={COLORS.accent} size={22} />
			</View>
			<Text className="font-bold text-3xl text-text" numberOfLines={1}>
				{value}
			</Text>
			<Text className="text-base text-muted" numberOfLines={1}>
				{label}
			</Text>
		</TouchableOpacity>
	);
}

export default function Statistics({ stats }: StatisticsProps) {
	const router = useRouter();
	const totalWeight = (stats.volumeKg / 1000).toFixed(1);

	return (
		// One block 2×2, cells divided by lines (same as the other blocks on this page).
		<View className="overflow-hidden rounded-xl bg-secondary">
			<View className="flex-row border-primary border-b-2">
				<StatCard
					icon={Calendar}
					label="Tréninky"
					onPress={() => router.push("/(auth)/(tabs)/trainings")}
					value={String(stats.workoutCount)}
				/>
				<View className="w-0.5 bg-primary" />
				<StatCard icon={TrendingUp} label="Série" value={String(stats.setCount)} />
			</View>
			<View className="flex-row">
				<StatCard icon={Weight} label="Váha" value={`${totalWeight} t`} />
				<View className="w-0.5 bg-primary" />
				<StatCard icon={Repeat} label="Opakování" value={String(stats.repCount)} />
			</View>
		</View>
	);
}
