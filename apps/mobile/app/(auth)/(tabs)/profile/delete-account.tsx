import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import ComponentHeader from "@/components/component-header";
import { COLORS } from "@/constants/COLORS";
import { authClient } from "@/src/lib/auth-client";

export default function DeleteAccount() {
	const [password, setPassword] = useState("");
	const [isDeleting, setIsDeleting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleDelete = async () => {
		if (!password || isDeleting) {
			return;
		}
		setIsDeleting(true);
		setError(null);
		const { error: deleteError } = await authClient.deleteUser({ password });

		if (deleteError) {
			setIsDeleting(false);
			setError(
				deleteError.code === "INVALID_PASSWORD"
					? "Zadané heslo není správné."
					: "Účet se nepodařilo smazat. Zkuste to prosím znovu."
			);
			return;
		}
		// The server already removed the session; clear the locally stored one too.
		// The (auth) layout then redirects to the sign-in screen.
		await authClient.signOut();
	};

	return (
		<KeyboardAvoidingView behavior="padding" className="flex-1 bg-primary px-6" keyboardVerticalOffset={60}>
			<ComponentHeader text="Smazat účet" />
			<ScrollView contentContainerClassName="gap-5 pt-4" keyboardShouldPersistTaps="handled">
				<View className="gap-3 rounded-2xl bg-secondary p-4">
					<View className="flex-row items-center gap-2">
						<Ionicons color="#ef4444" name="warning-outline" size={22} />
						<Text className="font-semibold text-lg text-text">Tuto akci nelze vrátit</Text>
					</View>
					<Text className="text-base text-muted leading-6">
						Trvale smažeme váš účet a všechna data: tréninky, cviky, rutiny, kategorie a údaje v
						profilu. Sdílené tréninky přestanou být dostupné. Pokud si chcete data ponechat,
						stáhněte si je předem v sekci Účet a soukromí → Stáhnout moje data.
					</Text>
				</View>

				<View className="gap-2">
					<Text className="font-medium text-base text-text">Pro potvrzení zadejte své heslo</Text>
					<TextInput
						autoComplete="current-password"
						className="w-full rounded-2xl bg-secondary p-4 text-lg text-text caret-text"
						onChangeText={setPassword}
						onSubmitEditing={handleDelete}
						placeholder="Heslo"
						placeholderTextColor={COLORS.muted}
						returnKeyType="done"
						secureTextEntry
						value={password}
					/>
					{error && <Text className="text-red-500">{error}</Text>}
				</View>
			</ScrollView>
			<Pressable
				className={`mb-4 flex-row items-center justify-center gap-2 rounded-2xl py-3 ${
					password && !isDeleting ? "bg-destructive" : "bg-disabled"
				}`}
				disabled={!password || isDeleting}
				onPress={handleDelete}
			>
				<Ionicons color="white" name="trash-outline" size={22} />
				<Text className="text-center font-medium text-text text-xl">
					{isDeleting ? "Mazání..." : "Trvale smazat účet"}
				</Text>
			</Pressable>
		</KeyboardAvoidingView>
	);
}
