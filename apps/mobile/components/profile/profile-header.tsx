import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";

type ProfileHeaderProps = {
	name: string;
	description: string | null;
};

export default function ProfileHeader({ name, description }: ProfileHeaderProps) {
	const router = useRouter();

	return (
		<View className="mt-2 flex-row items-start gap-4 pb-6">
			<View className="flex-1 gap-1">
				<View className="flex-row items-center gap-3">
					<Ionicons color={COLORS.accent} name="person-outline" size={26} />
					<Text className="flex-1 font-bold text-3xl text-text" numberOfLines={2}>
						{name}
					</Text>
				</View>
				{description && <Text className="text-lg text-muted">{description}</Text>}
			</View>

			<TouchableOpacity
				accessibilityLabel="Účet a soukromí"
				activeOpacity={0.6}
				className="size-10 items-center justify-center rounded-full bg-secondary"
				hitSlop={8}
				onPress={() => router.push("/profile/settings")}
			>
				<Ionicons color="white" name="settings-outline" size={22} />
			</TouchableOpacity>
		</View>
	);
}
