import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import type React from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { formatKg } from "@/components/body-weight/format";
import ProfileHeader from "@/components/profile/profile-header";
import { SettingsRow, SettingsSection } from "@/components/settings/settings-row";
import { COLORS } from "@/constants/COLORS";
import { toLocalISODateString } from "@/src/utils/date-utils";
import { api } from "../../../../../../packages/convex/convex/_generated/api";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

function Stat({
	icon,
	value,
	label,
	onPress,
}: {
	icon: IoniconName;
	value: string;
	label: string;
	onPress?: () => void;
}) {
	return (
		<TouchableOpacity
			activeOpacity={0.7}
			className="flex-1 items-center gap-2 rounded-xl bg-secondary px-3 py-3.5"
			disabled={!onPress}
			onPress={onPress}
		>
			<View className="flex-row items-center justify-center gap-1.5">
				<Ionicons color={COLORS.accent} name={icon} size={16} />
				<Text className="text-muted text-sm" numberOfLines={1}>
					{label}
				</Text>
			</View>
			<Text className="font-bold text-2xl text-text" numberOfLines={1}>
				{value}
			</Text>
		</TouchableOpacity>
	);
}

export default function Profile() {
	const isFocused = useIsFocused();
	const router = useRouter();

	// Dates from the device so "this month" / streak follow the user's time zone.
	const now = new Date();
	const today = toLocalISODateString(now);
	const monthStart = `${today.slice(0, 8)}01`;

	const overview = useQuery(api.profile.getMobileProfileOverview, isFocused ? { today, monthStart } : "skip");

	if (overview === undefined) {
		return (
			<View className="flex-1 items-center justify-center bg-primary">
				<ActivityIndicator color={COLORS.accent} size="large" />
			</View>
		);
	}

	if (!overview) {
		return null;
	}

	return (
		<View className="flex-1 bg-primary px-4">
			<ScrollView contentContainerClassName="pb-8" showsVerticalScrollIndicator={false}>
				<ProfileHeader description={overview.description} name={overview.name} />

				<View className="mb-8 flex-row gap-3">
					<Stat icon="barbell-outline" label="Tréninky" value={overview.workoutCount.toString()} />
					<Stat
						icon="calendar-outline"
						label="Tento měsíc"
						value={overview.workoutsThisMonth.toString()}
					/>
					<Stat
						icon="scale-outline"
						label="Váha"
						onPress={() => router.push("/profile/telesna-vaha")}
						value={overview.weight ? formatKg(Number(overview.weight)) : "–"}
					/>
				</View>

				<View className="gap-7">
					<SettingsSection title="Trénink">
						<SettingsRow
							icon="barbell-outline"
							label="Cviky"
							onPress={() => router.push("/profile/exercises")}
							trailing={{ type: "nav" }}
						/>
						<SettingsRow
							icon="layers-outline"
							label="Rutiny"
							onPress={() => router.push("/profile/rutiny")}
							trailing={{ type: "nav" }}
						/>
						<SettingsRow
							icon="funnel-outline"
							label="Kategorie"
							last
							onPress={() => router.push("/profile/filtry")}
							trailing={{ type: "nav" }}
						/>
					</SettingsSection>

					<SettingsSection title="Cíle a pokrok">
						<SettingsRow
							icon="trophy-outline"
							label="Powerlifting cíle"
							onPress={() => router.push("/profile/goals")}
							trailing={{ type: "nav" }}
						/>
						<SettingsRow
							icon="scale-outline"
							label="Tělesná váha"
							last
							onPress={() => router.push("/profile/telesna-vaha")}
							trailing={{ type: "nav" }}
						/>
					</SettingsSection>
				</View>
			</ScrollView>
		</View>
	);
}
