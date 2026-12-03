import { Ionicons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useQuery } from "convex/react";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Linking, ScrollView, Text, TouchableOpacity, View } from "react-native";
import ComponentHeader from "@/components/component-header";
import { SettingsRow, SettingsSection } from "@/components/settings/settings-row";
import SignOutSheet from "@/components/settings/sign-out-sheet";
import { useExportData } from "@/components/settings/use-export-data";
import { COLORS } from "@/constants/COLORS";
import { LINKS } from "@/constants/links";
import { NAMES } from "@/constants/NAMES";
import { authClient } from "@/src/lib/auth-client";
import { openLink } from "@/src/lib/open-link";
import { api } from "../../../../../../packages/convex/convex/_generated/api";

// Single source of truth: "version" in app.json
const APP_VERSION = Constants.expoConfig?.version ?? "–";

export default function Settings() {
	const router = useRouter();
	const profile = useQuery(api.profile.getProfileOverview);
	const [verifyStatus, setVerifyStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
	const { exportData, isExporting, error: exportError, savedAs } = useExportData();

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

	const { account } = profile;

	const sendVerification = async () => {
		setVerifyStatus("sending");
		const { error } = await authClient.sendVerificationEmail({
			email: account.email,
			callbackURL: LINKS.emailVerified,
		});
		setVerifyStatus(error ? "error" : "sent");
	};

	type Note = { text: string; tone: "muted" | "error" } | undefined;
	let verifyNote: Note;
	if (verifyStatus === "sent") {
		verifyNote = { text: "Odkaz platí 1 hodinu.", tone: "muted" };
	} else if (verifyStatus === "error") {
		verifyNote = { text: "Nepodařilo se odeslat, zkuste to znovu.", tone: "error" };
	}
	let exportNote: Note;
	if (exportError) {
		exportNote = { text: exportError, tone: "error" };
	} else if (savedAs) {
		exportNote = { text: `Uloženo jako ${savedAs}`, tone: "muted" };
	}

	return (
		<View className="flex-1 bg-primary px-4">
			<ComponentHeader fallbackRoute="/profile" text="Účet a soukromí" />
			<ScrollView contentContainerClassName="gap-7 pt-4 pb-10" showsVerticalScrollIndicator={false}>
				<SettingsSection title="Účet">
					<SettingsRow
						icon="person-outline"
						label="Jméno"
						onPress={() => router.push("/profile/edit/jmeno")}
						trailing={{ type: "nav" }}
						value={account.name}
					/>
					<SettingsRow
						icon="text-outline"
						label="Popis"
						onPress={() => router.push("/profile/edit/popis")}
						trailing={{ type: "nav" }}
						value={profile.description?.value ?? "Nenastaveno"}
					/>
					<SettingsRow
						badge={
							account.emailVerified
								? { text: "Ověřeno", tone: "ok" }
								: { text: "Neověřeno", tone: "warn" }
						}
						icon="mail-outline"
						label="E-mail"
						onPress={() => router.push("/profile/edit/email")}
						trailing={{ type: "nav" }}
						value={account.email}
					/>
					{!account.emailVerified && (
						<SettingsRow
							icon="shield-checkmark-outline"
							label="Ověřit e-mail"
							note={verifyNote}
							onPress={sendVerification}
							trailing={{
								type: "action",
								icon: "send-outline",
								loading: verifyStatus === "sending",
								done: verifyStatus === "sent",
							}}
						/>
					)}
					<SettingsRow
						icon="key-outline"
						label="Změnit heslo"
						last
						onPress={() => router.push("/profile/edit/heslo")}
						trailing={{ type: "nav" }}
					/>
				</SettingsSection>

				<SettingsSection title="Moje data">
					<SettingsRow
						icon="download-outline"
						label="Stáhnout moje data"
						note={exportNote}
						onPress={exportData}
						trailing={{ type: "action", icon: "download-outline", loading: isExporting }}
					/>
					<SettingsRow
						destructive
						icon="trash-outline"
						label="Smazat účet"
						last
						onPress={() => router.push("/profile/delete-account")}
						trailing={{ type: "nav" }}
					/>
				</SettingsSection>

				<SettingsSection title="Právní informace">
					<SettingsRow
						icon="document-text-outline"
						label="Podmínky užití"
						onPress={() => openLink(LINKS.terms)}
						trailing={{ type: "external" }}
					/>
					<SettingsRow
						icon="shield-outline"
						label="Ochrana osobních údajů"
						onPress={() => openLink(LINKS.privacy)}
						trailing={{ type: "external" }}
					/>
					<SettingsRow
						icon="chatbubble-ellipses-outline"
						label="Kontakt"
						last
						onPress={() => Linking.openURL(`mailto:${LINKS.contactEmail}`)}
						trailing={{ type: "external" }}
					/>
				</SettingsSection>

				<SettingsSection title="O aplikaci">
					<SettingsRow
						icon="information-circle-outline"
						label="Verze"
						last
						trailing={{ type: "text", text: APP_VERSION }}
					/>
				</SettingsSection>

				<TouchableOpacity
					activeOpacity={0.7}
					className="flex-row items-center justify-center gap-2 rounded-xl bg-secondary py-4"
					onPress={() => TrueSheet.present(NAMES.sheets.signOut)}
				>
					<Ionicons color={COLORS.accent} name="log-out-outline" size={22} />
					<Text className="font-semibold text-lg text-text">Odhlásit se</Text>
				</TouchableOpacity>
			</ScrollView>
			<SignOutSheet />
		</View>
	);
}
