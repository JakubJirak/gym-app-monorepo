import { Ionicons } from "@expo/vector-icons";
import type React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

export function SettingsSection({ title, children }: { title?: string; children: React.ReactNode }) {
	return (
		<View className="gap-2">
			{title && (
				<Text className="px-1 font-semibold text-muted text-sm uppercase tracking-wider">{title}</Text>
			)}
			<View className="overflow-hidden rounded-xl bg-secondary">{children}</View>
		</View>
	);
}

/**
 * What the right side of a row shows, so it's clear what tapping does:
 * - nav: opens another screen (chevron)
 * - external: opens a web page / email app
 * - action: does something right here (accent-colored icon, e.g. send / download)
 * - text: just a value, not tappable (e.g. app version)
 */
type Trailing =
	| { type: "nav" }
	| { type: "external"; text?: string }
	| { type: "action"; icon: IoniconName; done?: boolean; loading?: boolean }
	| { type: "text"; text: string };

type SettingsRowProps = {
	icon: IoniconName;
	label: string;
	/** Current value shown under the label (name, email, ...). */
	value?: string;
	/** Short feedback under the label, e.g. after an action. */
	note?: { text: string; tone: "muted" | "error" };
	badge?: { text: string; tone: "ok" | "warn" };
	trailing: Trailing;
	onPress?: () => void;
	destructive?: boolean;
	last?: boolean;
	/** "lg" = taller row (profile navigation), default = settings list. */
	size?: "default" | "lg";
};

function TrailingView({ trailing }: { trailing: Trailing }) {
	switch (trailing.type) {
		case "nav":
			return <Ionicons color={COLORS.muted} name="chevron-forward" size={18} />;
		case "external":
			return (
				<View className="flex-row items-center gap-2">
					{trailing.text && <Text className="text-base text-muted">{trailing.text}</Text>}
					<Ionicons color={COLORS.muted} name="open-outline" size={17} />
				</View>
			);
		case "text":
			return <Text className="text-base text-muted">{trailing.text}</Text>;
		case "action":
			if (trailing.loading) {
				return <ActivityIndicator color={COLORS.accent} size="small" />;
			}
			return (
				<Ionicons
					color={trailing.done ? "#4ade80" : COLORS.accent}
					name={trailing.done ? "checkmark-circle" : trailing.icon}
					size={19}
				/>
			);
		default:
			return null;
	}
}

export function SettingsRow({
	icon,
	label,
	value,
	note,
	badge,
	trailing,
	onPress,
	destructive,
	last,
	size = "default",
}: SettingsRowProps) {
	const disabled =
		!onPress || trailing.type === "text" || (trailing.type === "action" && (trailing.done || trailing.loading));

	// "lg" rows (profile / stats menus) get the thicker divider of the stat blocks.
	let divider = "";
	if (!last) {
		divider = size === "lg" ? "border-primary border-b-2" : "border-primary border-b";
	}

	return (
		<TouchableOpacity
			activeOpacity={0.7}
			className={`flex-row items-center gap-4 ${size === "lg" ? "p-5" : "p-4"} ${divider}`}
			disabled={disabled}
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
				{value && (
					<Text className="text-muted text-sm" numberOfLines={1}>
						{value}
					</Text>
				)}
				{note && (
					<Text className={`text-sm ${note.tone === "error" ? "text-red-500" : "text-muted"}`}>
						{note.text}
					</Text>
				)}
			</View>
			<TrailingView trailing={trailing} />
		</TouchableOpacity>
	);
}
