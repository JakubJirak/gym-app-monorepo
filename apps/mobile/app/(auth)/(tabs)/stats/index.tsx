import { ScrollView, Text, View } from "react-native";
import ProfileLink from "@/components/profile/profile-link";

const sections = [
	{
		href: "/(auth)/(tabs)/stats/overview",
		title: "Přehled statistik",
		icon: "stats-chart-outline",
	},
	{
		href: "/(auth)/(tabs)/stats/history",
		title: "Historie cviků",
		icon: "time-outline",
	},
	{
		href: "/(auth)/(tabs)/stats/calendar",
		title: "Kalendář tréninků",
		icon: "calendar-outline",
	},
] as const;

export default function Stats() {
	return (
		<ScrollView className="flex-1 bg-primary px-4" showsVerticalScrollIndicator={false}>
			<View className="gap-3 pt-6 pb-8">
				<Text className="mb-2 font-bold text-3xl text-text">Statistiky</Text>
				{sections.map((section) => (
					<ProfileLink
						href={section.href}
						icon={section.icon}
						key={section.href}
						text={section.title}
					/>
				))}
			</View>
		</ScrollView>
	);
}
