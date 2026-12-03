import { Ionicons } from "@expo/vector-icons";
import type { LucideIcon } from "lucide-react-native";
import type React from "react";
import { ActivityIndicator, Text, TouchableOpacity } from "react-native";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

type PrimaryButtonProps = {
	label: string;
	onPress?: () => void;
	/** Ionicons name, or a lucide icon component (e.g. Pencil, same as the sheet headings). */
	icon?: IoniconName | LucideIcon;
	disabled?: boolean;
	loading?: boolean;
	/** "destructive" = red (delete actions). */
	variant?: "accent" | "destructive";
	/** Layout only (margins, flex), e.g. "mx-4 mb-6" or "mt-auto mb-4" – not colors or padding. */
	className?: string;
};

function ButtonIcon({ icon }: { icon: IoniconName | LucideIcon }) {
	if (typeof icon === "string") {
		return <Ionicons color="white" name={icon} size={22} />;
	}
	const Icon = icon;
	return <Icon color="white" size={20} />;
}

/**
 * The one big orange (or red) action button used across the app: sheet footers,
 * bottom of form screens, sign-in / sign-up. Keep every primary action on this component.
 */
export default function PrimaryButton({
	label,
	onPress,
	icon,
	disabled = false,
	loading = false,
	variant = "accent",
	className = "",
}: PrimaryButtonProps) {
	const isDisabled = disabled || loading;
	const background = variant === "destructive" ? "bg-destructive" : "bg-accent";

	return (
		<TouchableOpacity
			accessibilityRole="button"
			activeOpacity={0.8}
			className={`flex-row items-center justify-center gap-2 rounded-2xl px-4 py-3.5 ${
				isDisabled ? "bg-disabled" : background
			} ${className}`}
			disabled={isDisabled}
			onPress={onPress}
		>
			{loading ? <ActivityIndicator color="white" size="small" /> : icon && <ButtonIcon icon={icon} />}
			{/*
			 * One line + "simple" break strategy: Android sometimes measures the bold label too narrow
			 * (e.g. inside TrueSheet footers), wraps the last word and the 2nd line gets clipped.
			 */}
			<Text
				className="text-center font-bold text-lg text-text"
				numberOfLines={1}
				textBreakStrategy="simple"
			>
				{label}
			</Text>
		</TouchableOpacity>
	);
}
