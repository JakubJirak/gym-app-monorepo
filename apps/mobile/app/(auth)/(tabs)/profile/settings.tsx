import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import type React from "react";
import { useState } from "react";
import { ActivityIndicator, Linking, ScrollView, Text, TouchableOpacity, View } from "react-native";
import ComponentHeader from "@/components/component-header";
import ExportDataButton from "@/components/settings/export-data-button";
import { COLORS } from "@/constants/COLORS";
import { LINKS } from "@/constants/links";
import { authClient } from "@/src/lib/auth-client";
import { openLink } from "@/src/lib/open-link";
import { api } from "../../../../../../packages/convex/convex/_generated/api";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];
type Status = "idle" | "sending" | "sent" | "error";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<View className="gap-2">
			<Text className="px-1 font-semibold text-muted text-sm uppercase tracking-wider">{title}</Text>
			<View className="overflow-hidden rounded-xl bg-secondary">{children}</View>
		</View>
	);
}

type RowProps = {
	icon: IoniconName;
	label: string;
	value?: string;
	badge?: { text: string; tone: "ok" | "warn" };
	onPress?: () => void;
	destructive?: boolean;
	external?: boolean;
	last?: boolean;
	loading?: boolean;
};

function Row({ icon, label, value, badge, onPress, destructive, external, last, loading }: RowProps) {
	return (
		<TouchableOpacity
			activeOpacity={0.7}
			className={`flex-row items-center gap-4 px-4 py-4 ${last ? "" : "border-primary border-b"}`}
			disabled={!onPress || loading}
			onPress={onPress}
		>
			<Ionicons color={destructive ? "#ef4444" : COLORS.accent} name={icon} size={22} />
			<View className="flex-1 gap-0.5">
				<View className="flex-row items-center gap-2">
					<Text className={`text-lg ${destructive ? "text-red-500" : "text-text"}`}>{label}</Text>
					{badge && (
						<View
							className={`rounded-full px-2 py-0.5 ${badge.tone === "ok" ? "bg-green-900" : "bg-disabled"}`}
						>
							<Text
								className={`text-xs ${badge.tone === "ok" ? "text-green-400" : "text-accent"}`}
							>
								{badge.text}
							</Text>
						</View>
					)}
				</View>
				{value && <Text className="text-muted text-sm">{value}</Text>}
			</View>
			{loading ? (
				<ActivityIndicator color={COLORS.accent} size="small" />
			) : (
				onPress && (
					<Ionicons
						color={COLORS.muted}
						name={external ? "open-outline" : "chevron-forward"}
						size={18}
					/>
				)
			)}
		</TouchableOpacity>
	);
}

export default function Settings() {
	const router = useRouter();
	const profile = useQuery(api.profile.getProfileOverview);
	const [passwordStatus, setPasswordStatus] = useState<Status>("idle");
	const [verifyStatus, setVerifyStatus] = useState<Status>("idle");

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

	const sendPasswordReset = async () => {
		setPasswordStatus("sending");
		const { error } = await authClient.requestPasswordReset({
			email: account.email,
			redirectTo: LINKS.resetPassword,
		});
		setPasswordStatus(error ? "error" : "sent");
	};

	const sendVerification = async () => {
		setVerifyStatus("sending");
		const { error } = await authClient.sendVerificationEmail({
			email: account.email,
			callbackURL: LINKS.emailVerified,
		});
		setVerifyStatus(error ? "error" : "sent");
	};

	const statusText = (status: Status, sent: string) => {
		if (status === "sent") {
			return sent;
		}
		if (status === "error") {
			return "E-mail se nepodařilo odeslat, zkuste to znovu.";
		}
		return;
	};

	return (
		<View className="flex-1 bg-primary px-4">
			<ComponentHeader fallbackRoute="/profile" text="Účet a soukromí" />
			<ScrollView contentContainerClassName="gap-7 pt-4 pb-10" showsVerticalScrollIndicator={false}>
				<Section title="Účet">
					<Row
						icon="person-outline"
						label="Jméno"
						onPress={() => router.push("/profile/edit/jmeno")}
						value={account.name}
					/>
					<Row
						badge={
							account.emailVerified
								? { text: "Ověřeno", tone: "ok" }
								: { text: "Neověřeno", tone: "warn" }
						}
						icon="mail-outline"
						label="E-mail"
						onPress={() => router.push("/profile/edit/email")}
						value={account.email}
					/>
					{!account.emailVerified && (
						<Row
							icon="checkmark-circle-outline"
							label={verifyStatus === "sent" ? "Ověřovací e-mail odeslán" : "Ověřit e-mail"}
							loading={verifyStatus === "sending"}
							onPress={verifyStatus === "sent" ? undefined : sendVerification}
							value={statusText(
								verifyStatus,
								`Odkaz jsme poslali na ${account.email}. Platí 1 hodinu.`
							)}
						/>
					)}
					<Row
						icon="key-outline"
						label={passwordStatus === "sent" ? "Odkaz odeslán" : "Změnit heslo"}
						last
						loading={passwordStatus === "sending"}
						onPress={passwordStatus === "sent" ? undefined : sendPasswordReset}
						value={
							statusText(
								passwordStatus,
								`Odkaz pro nové heslo jsme poslali na ${account.email}.`
							) ??
							"Pošleme vám e-mail s odkazem. Po změně budete odhlášeni na všech zařízeních."
						}
					/>
				</Section>

				<Section title="Moje data">
					<ExportDataButton />
					<Row
						destructive
						icon="trash-outline"
						label="Smazat účet"
						last
						onPress={() => router.push("/profile/delete-account")}
						value="Trvale smaže účet a všechna data"
					/>
				</Section>

				<Section title="Právní informace">
					<Row
						external
						icon="document-text-outline"
						label="Podmínky užití"
						onPress={() => openLink(LINKS.terms)}
					/>
					<Row
						external
						icon="shield-checkmark-outline"
						label="Ochrana osobních údajů"
						onPress={() => openLink(LINKS.privacy)}
					/>
					<Row
						external
						icon="chatbubble-ellipses-outline"
						label="Kontakt"
						last
						onPress={() => Linking.openURL(`mailto:${LINKS.contactEmail}`)}
						value={LINKS.contactEmail}
					/>
				</Section>
			</ScrollView>
		</View>
	);
}
