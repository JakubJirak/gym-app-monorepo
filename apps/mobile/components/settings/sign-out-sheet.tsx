import { Ionicons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { authClient } from "@/src/lib/auth-client";

/** Confirmation sheet for signing out, same style as DeleteTrainingModal. */
export default function SignOutSheet() {
	const name = NAMES.sheets.signOut;

	const handleSignOut = async () => {
		await TrueSheet.dismiss(name);
		// The root layout's Stack.Protected guard then switches to the welcome screen.
		await authClient.signOut();
	};

	return (
		<TrueSheet
			backgroundColor={COLORS.darker}
			cornerRadius={24}
			detents={["auto"]}
			dimmedDetentIndex={0.1}
			footer={() => (
				<TouchableOpacity
					className="mb-6 flex-row items-center justify-center rounded-2xl bg-accent px-4 py-3"
					onPress={handleSignOut}
				>
					<Ionicons color="white" name="log-out-outline" size={26} />
					<Text className="px-2 py-1 text-center font-bold text-lg text-text">Odhlásit se</Text>
				</TouchableOpacity>
			)}
			footerStyle={{ paddingHorizontal: 16 }}
			name={name}
		>
			<View className="px-4 pt-8 pb-18">
				<View className="mt-1 mb-4 flex-row items-center justify-center gap-2">
					<Ionicons color="white" name="log-out-outline" size={20} />
					<Text className="font-bold text-text text-xl">Odhlásit se?</Text>
				</View>

				<Text className="mb-8 px-4 text-center text-muted">
					Pro další používání aplikace se budete muset znovu přihlásit. Vaše data zůstanou uložená.
				</Text>
			</View>
		</TrueSheet>
	);
}
