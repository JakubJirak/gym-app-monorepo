import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SettingsRow, SettingsSection } from "@/components/settings/settings-row";
import { COLORS } from "@/constants/COLORS";

export default function Stats() {
	const router = useRouter();

	return (
		<View className="flex-1 bg-primary px-4">
			<ScrollView contentContainerClassName="pb-8" showsVerticalScrollIndicator={false}>
				{/* Same header as the profile screen */}
				<View className="mt-2 flex-row items-center gap-3 pb-6">
					<Ionicons color={COLORS.accent} name="stats-chart-outline" size={26} />
					<Text className="font-bold text-3xl text-text">Statistiky</Text>
				</View>

				<SettingsSection>
					<SettingsRow
						icon="stats-chart-outline"
						label="Přehled statistik"
						onPress={() => router.push("/stats/overview")}
						size="lg"
						trailing={{ type: "nav" }}
					/>
					<SettingsRow
						icon="time-outline"
						label="Historie cviků"
						onPress={() => router.push("/stats/history")}
						size="lg"
						trailing={{ type: "nav" }}
					/>
					<SettingsRow
						icon="calendar-outline"
						label="Kalendář tréninků"
						last
						onPress={() => router.push("/stats/calendar")}
						size="lg"
						trailing={{ type: "nav" }}
					/>
				</SettingsSection>
			</ScrollView>
		</View>
	);
}
