import { Target } from "lucide-react-native";
import { Text, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import type { api } from "../../../../packages/convex/convex/_generated/api";
import Goal from "./goal";

export default function UserGoals({
	goals,
	stats,
}: {
	goals: NonNullable<typeof api.profile.getProfileOverview._returnType>["goals"];
	stats: typeof api.powerlifting.getPowerliftingStats._returnType;
}) {
	if (!goals) {
		return null;
	}

	return (
		<View className="mt-10 gap-4">
			<View className="mb-0 flex flex-row items-center gap-3 font-bold text-lg">
				<Target color={COLORS.accent} size={24} />
				<Text className="font-bold text-text text-xl">Vaše PR cíle</Text>
			</View>
			{/* One block, lifts divided by lines (same as the PR block above). */}
			<View className="overflow-hidden rounded-xl bg-secondary">
				<Goal goal={Number(goals.squat)} last={false} name="Squat" pr={stats.squatPR} />
				<Goal goal={Number(goals.bench)} last={false} name="Bench" pr={stats.benchPR} />
				<Goal goal={Number(goals.deadlift)} last name="Deadlift" pr={stats.deadliftPR} />
			</View>
		</View>
	);
}
