import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import ComponentHeader from "@/components/component-header";
import { COLORS } from "@/constants/COLORS";
import { LINKS } from "@/constants/links";
import { authClient } from "@/src/lib/auth-client";
import { api } from "../../../../../../../packages/convex/convex/_generated/api";

export default function Heslo() {
	const profile = useQuery(api.profile.getProfileOverview);
	const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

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

	const { email } = profile.account;

	const handleSend = async () => {
		setStatus("sending");
		const { error } = await authClient.requestPasswordReset({ email, redirectTo: LINKS.resetPassword });
		setStatus(error ? "error" : "sent");
	};

	return (
		<View className="flex-1 bg-primary px-6">
			<ComponentHeader text="Změna hesla" />

			{status === "sent" ? (
				<View className="mt-4 gap-3 rounded-2xl bg-secondary p-4">
					<View className="flex-row items-center gap-2">
						<Ionicons color={COLORS.accent} name="mail-unread-outline" size={22} />
						<Text className="font-semibold text-lg text-text">Zkontrolujte e-mail</Text>
					</View>
					<Text className="text-base text-muted leading-6">
						Odkaz pro nastavení nového hesla jsme poslali na {email}. Platí 1 hodinu.
					</Text>
				</View>
			) : (
				<View className="mt-4 gap-3 rounded-2xl bg-secondary p-4">
					<Text className="text-base text-muted leading-6">
						Pošleme vám e-mail s odkazem, přes který si nastavíte nové heslo. Odkaz přijde na{" "}
						<Text className="text-text">{email}</Text> a platí 1 hodinu.
					</Text>
					<Text className="text-base text-muted leading-6">
						Po změně hesla budete odhlášeni na všech zařízeních, včetně tohoto telefonu.
					</Text>
					{status === "error" && (
						<Text className="text-red-500">
							E-mail se nepodařilo odeslat. Zkuste to prosím znovu.
						</Text>
					)}
				</View>
			)}

			{status !== "sent" && (
				<Pressable
					className={`mt-auto mb-4 flex-row items-center justify-center gap-2 rounded-2xl py-3 ${
						status === "sending" ? "bg-disabled" : "bg-accent"
					}`}
					disabled={status === "sending"}
					onPress={handleSend}
				>
					<Ionicons color="white" name="mail-outline" size={22} />
					<Text className="text-center font-medium text-text text-xl">
						{status === "sending" ? "Odesílání..." : "Poslat odkaz"}
					</Text>
				</Pressable>
			)}
		</View>
	);
}
