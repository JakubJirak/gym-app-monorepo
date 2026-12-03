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
		// One cell of the stats block: icon + label on one line, big value below.
		<TouchableOpacity
			activeOpacity={0.7}
			className="flex-1 items-center gap-2 p-5"
			disabled={!onPress}
			onPress={onPress}
		>
			<View className="flex-row items-center justify-center gap-1.5">
				<Ionicons color={COLORS.accent} name={icon} size={18} />
				<Text className="text-base text-muted" numberOfLines={1}>
					{label}
				</Text>
			</View>
			<Text className="font-bold text-3xl text-text" numberOfLines={1}>
				{value}
			</Text>
		</TouchableOpacity>
	);
}

export default function Profile() {
	const isFocused = useIsFocused();
	const router = useRouter();

	const overview = useQuery(api.profile.getMobileProfileOverview, isFocused ? {} : "skip");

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

				<View className="mb-8 flex-row overflow-hidden rounded-xl bg-secondary">
					<Stat icon="barbell-outline" label="Tréninky" value={overview.workoutCount.toString()} />
					<View className="w-0.5 bg-primary" />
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
							size="lg"
							trailing={{ type: "nav" }}
						/>
						<SettingsRow
							icon="layers-outline"
							label="Rutiny"
							onPress={() => router.push("/profile/rutiny")}
							size="lg"
							trailing={{ type: "nav" }}
						/>
						<SettingsRow
							icon="funnel-outline"
							label="Kategorie"
							last
							onPress={() => router.push("/profile/filtry")}
							size="lg"
							trailing={{ type: "nav" }}
						/>
					</SettingsSection>

					<SettingsSection title="Cíle a pokrok">
						<SettingsRow
							icon="trophy-outline"
							label="Powerlifting cíle"
							onPress={() => router.push("/profile/goals")}
							size="lg"
							trailing={{ type: "nav" }}
						/>
						<SettingsRow
							icon="scale-outline"
							label="Tělesná váha"
							last
							onPress={() => router.push("/profile/telesna-vaha")}
							size="lg"
							trailing={{ type: "nav" }}
						/>
					</SettingsSection>
				</View>
			</ScrollView>
		</View>
	);
}
