import { useQuery } from "convex/react";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Pressable, Text, TextInput, View } from "react-native";
import ComponentHeader from "@/components/component-header";
import { COLORS } from "@/constants/COLORS";
import { LINKS } from "@/constants/links";
import { authClient } from "@/src/lib/auth-client";
import { api } from "../../../../../../../packages/convex/convex/_generated/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Email() {
	const profile = useQuery(api.profile.getProfileOverview);
	const [value, setValue] = useState("");
	const [isSending, setIsSending] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [sentTo, setSentTo] = useState<string | null>(null);

	if (profile === undefined) {
		return (
			<View className="flex-1 items-center justify-center bg-primary">
				<ActivityIndicator color={COLORS.accent} size="large" />
			</View>
		);
	}
	if (!profile) {
		return null;
	}

	const { email, emailVerified } = profile.account;
	const newEmail = value.trim().toLowerCase();

	const handleSubmit = async () => {
		if (isSending || !newEmail) {
			return;
		}
		if (!EMAIL_REGEX.test(newEmail)) {
			setError("Zadejte platný e-mail.");
			return;
		}
		if (newEmail === email.toLowerCase()) {
			setError("Toto je váš současný e-mail.");
			return;
		}
		setIsSending(true);
		setError(null);
		const { error: changeError } = await authClient.changeEmail({ newEmail, callbackURL: LINKS.emailChanged });
		setIsSending(false);
		if (changeError) {
			setError("Žádost se nepodařilo odeslat. Zkuste to prosím znovu.");
			return;
		}
		setSentTo(newEmail);
	};

	if (sentTo) {
		return (
			<View className="flex-1 bg-primary px-6">
				<ComponentHeader text="Změna e-mailu" />
				<View className="mt-4 gap-3 rounded-2xl bg-secondary p-4">
					<Text className="font-semibold text-lg text-text">Zkontrolujte e-mail</Text>
					<Text className="text-base text-muted leading-6">
						{emailVerified
							? `Na současný e-mail ${email} jsme poslali odkaz pro potvrzení změny. Po potvrzení vám pošleme ještě ověřovací odkaz na ${sentTo}.`
							: `Na ${sentTo} jsme poslali ověřovací odkaz. E-mail se změní, až na něj kliknete.`}{" "}
						Odkaz platí 1 hodinu.
					</Text>
				</View>
			</View>
		);
	}

	return (
		<KeyboardAvoidingView behavior="padding" className="flex-1 bg-primary px-6" keyboardVerticalOffset={60}>
			<View className="gap-5">
				<ComponentHeader text="Změna e-mailu" />
				<View className="gap-1">
					<Text className="text-muted text-sm">Současný e-mail</Text>
					<Text className="text-lg text-text">{email}</Text>
				</View>
				<TextInput
					autoCapitalize="none"
					autoComplete="email"
					autoFocus
					className="w-full rounded-2xl bg-secondary p-4 text-lg text-text caret-text"
					keyboardType="email-address"
					maxLength={60}
					onChangeText={setValue}
					onSubmitEditing={handleSubmit}
					placeholder="Nový e-mail"
					placeholderTextColor={COLORS.muted}
					returnKeyType="send"
					value={value}
				/>
				<Text className="text-muted text-sm leading-5">
					{emailVerified
						? "Změnu nejdřív potvrdíte odkazem na současném e-mailu, poté ověříte novou adresu."
						: "Na novou adresu pošleme ověřovací odkaz. E-mail se změní až po kliknutí na něj."}
				</Text>
				{error && <Text className="text-red-500">{error}</Text>}
			</View>
			<Pressable
				className={`mt-auto mb-4 rounded-2xl py-3 ${newEmail && !isSending ? "bg-accent" : "bg-disabled"}`}
				disabled={!newEmail || isSending}
				onPress={handleSubmit}
			>
				<Text className="text-center font-medium text-2xl text-text">
					{isSending ? "Odesílání..." : "Odeslat odkaz"}
				</Text>
			</Pressable>
		</KeyboardAvoidingView>
	);
}
