import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Pressable, Text, TextInput, View } from "react-native";
import ComponentHeader from "@/components/component-header";
import { COLORS } from "@/constants/COLORS";
import { authClient } from "@/src/lib/auth-client";
import { api } from "../../../../../../../packages/convex/convex/_generated/api";

// Same limit as the registration form
const NAME_MAX_LENGTH = 30;

export default function Jmeno() {
	const router = useRouter();
	const profile = useQuery(api.profile.getProfileOverview);
	const [value, setValue] = useState("");
	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (profile) {
			setValue(profile.account.name);
		}
	}, [profile]);

	const trimmed = value.trim();
	const canSave = !isSaving && trimmed.length > 0 && trimmed !== profile?.account.name;

	const handleSave = async () => {
		if (!canSave) {
			return;
		}
		setIsSaving(true);
		setError(null);
		const { error: updateError } = await authClient.updateUser({ name: trimmed });
		setIsSaving(false);
		if (updateError) {
			setError("Jméno se nepodařilo uložit.");
			return;
		}
		router.back();
	};

	return (
		<KeyboardAvoidingView behavior="padding" className="flex-1 bg-primary px-6" keyboardVerticalOffset={60}>
			<View className="gap-5">
				<ComponentHeader text="Změna jména" />
				{profile === undefined ? (
					<ActivityIndicator color={COLORS.accent} />
				) : (
					<TextInput
						autoFocus
						className="w-full rounded-2xl bg-secondary p-4 text-lg text-text caret-text"
						maxLength={NAME_MAX_LENGTH}
						onChangeText={setValue}
						onSubmitEditing={handleSave}
						placeholder="Vaše jméno"
						placeholderTextColor={COLORS.muted}
						returnKeyType="done"
						submitBehavior="blurAndSubmit"
						value={value}
					/>
				)}
				{error && <Text className="text-red-500">{error}</Text>}
			</View>
			<Pressable
				className={`mt-auto mb-4 rounded-2xl py-3 ${canSave ? "bg-accent" : "bg-disabled"}`}
				disabled={!canSave}
				onPress={handleSave}
			>
				<Text className="text-center font-medium text-2xl text-text">
					{isSaving ? "Ukládání..." : "Uložit"}
				</Text>
			</Pressable>
		</KeyboardAvoidingView>
	);
}
