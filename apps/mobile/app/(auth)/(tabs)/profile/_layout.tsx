import { Stack } from "expo-router";
import { COLORS } from "@/constants/COLORS";

export default function ProfileLayout() {
	return (
		<Stack
			screenOptions={{
				animation: "ios_from_right",
				headerShown: false,
				contentStyle: {
					backgroundColor: COLORS.primary,
				},
			}}
		/>
	);
}
