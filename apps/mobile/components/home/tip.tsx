import { Link } from "expo-router";
import { ChevronRight, Lightbulb } from "lucide-react-native";
import { useMemo } from "react";
import { Text, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import { TIPS } from "@/constants/TIPS";

/** One random tip per home screen mount, linking to the screen it is about. */
export default function Tip() {
	const tip = useMemo(() => TIPS[Math.floor(Math.random() * TIPS.length)], []);

	return (
		<Link className="-my-4" href={tip.link}>
			<View className="w-full flex-row items-center gap-4 rounded-xl bg-secondary px-4 py-3.5">
				<View className="rounded-lg bg-accent/20 p-2">
					<Lightbulb color={COLORS.accent} size={20} />
				</View>
				<Text className="flex-1 text-text">{tip.content}</Text>
				<ChevronRight color={COLORS.muted} size={20} />
			</View>
		</Link>
	);
}
