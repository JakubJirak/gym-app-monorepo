import { Ionicons } from "@expo/vector-icons";
import { type Href, Link } from "expo-router";
import { Calendar, History } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";

const quickLinks = [
	{
		title: "Powerlifting cíle",
		icon: () => <Ionicons color={COLORS.accent} name="trophy-outline" size={26} />,
		href: "/(auth)/(tabs)/profile/goals",
	},
	{
		title: "Historie cviků",
		icon: History,
		href: "/(auth)/(tabs)/stats/history",
	},
	{
		title: "Kalendář",
		icon: Calendar,
		href: "/(auth)/(tabs)/stats/calendar",
	},
	{
		title: "Přidat cvik",
		icon: () => <Ionicons color={COLORS.accent} name="barbell-outline" size={26} />,
		href: "/(auth)/(tabs)/profile/exercises",
	},
];

type QuickLink = (typeof quickLinks)[number];

function QuickLinkCell({ link }: { link: QuickLink }) {
	return (
		<Link asChild href={link.href as Href}>
			<TouchableOpacity activeOpacity={0.7} className="flex-1 items-center gap-2 p-4">
				{/* Fixed box: Ionicons and lucide icons differ in size, labels stay on one line. */}
				<View className="h-8 items-center justify-center">
					<link.icon color={COLORS.accent} size={26} />
				</View>
				<Text className="text-center text-muted text-sm">{link.title}</Text>
			</TouchableOpacity>
		</Link>
	);
}

/** Shortcuts on the home screen: one 2×2 block divided by lines (same as the stats blocks). */
export default function QuickLinks() {
	const [first, second, third, fourth] = quickLinks;
	return (
		<View className="gap-3">
			<View className="mb-1 flex-row items-center gap-2">
				<Calendar color={COLORS.accent} size={20} />
				<Text className="font-semibold text-text text-xl">Rychlé odkazy</Text>
			</View>
			<View className="overflow-hidden rounded-xl bg-secondary">
				<View className="flex-row border-primary border-b-2">
					<QuickLinkCell link={first} />
					<View className="w-0.5 bg-primary" />
					<QuickLinkCell link={second} />
				</View>
				<View className="flex-row">
					<QuickLinkCell link={third} />
					<View className="w-0.5 bg-primary" />
					<QuickLinkCell link={fourth} />
				</View>
			</View>
		</View>
	);
}
