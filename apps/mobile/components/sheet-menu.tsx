import { Ionicons } from "@expo/vector-icons";
import type { LucideIcon } from "lucide-react-native";
import type React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

export type SheetMenuItem = {
	label: string;
	icon: IoniconName | LucideIcon;
	onPress: () => void;
	disabled?: boolean;
	/** Red item (e.g. delete), in the same block as the others. */
	destructive?: boolean;
};

const DESTRUCTIVE = "#ef4444";

function ItemIcon({ icon, color }: { icon: IoniconName | LucideIcon; color: string }) {
	if (typeof icon === "string") {
		return <Ionicons color={color} name={icon} size={21} />;
	}
	const Icon = icon;
	return <Icon color={color} size={20} />;
}

/**
 * Action list inside a sheet: an optional title and the items (centered) as rows of one rounded
 * block divided by lines (same look as the popover menu and the profile lists).
 */
export default function SheetMenu({ title, items }: { title?: string; items: SheetMenuItem[] }) {
	return (
		<View className="gap-4">
			{title && (
				<Text className="text-center font-bold text-text text-xl" numberOfLines={2}>
					{title}
				</Text>
			)}
			<View className="overflow-hidden rounded-2xl bg-secondary">
				{items.map((item, index) => {
					const isLast = index === items.length - 1;
					let color: string = COLORS.accent;
					if (item.disabled) {
						color = COLORS.inactive;
					} else if (item.destructive) {
						color = DESTRUCTIVE;
					}
					let textClass = "text-text";
					if (item.disabled) {
						textClass = "text-muted";
					} else if (item.destructive) {
						textClass = "text-red-500";
					}
					return (
						<TouchableOpacity
							activeOpacity={0.6}
							className={`flex-row items-center justify-center px-4 py-4 ${isLast ? "" : "border-primary border-b"}`}
							disabled={item.disabled}
							key={item.label}
							onPress={item.onPress}
						>
							{/* Fixed-width column, nudged right of center (labels are left-aligned, so this looks centered); icons stay aligned. */}
							<View className="ml-10 w-52 flex-row items-center gap-3">
								<ItemIcon color={color} icon={item.icon} />
								<Text className={`text-lg ${textClass}`}>{item.label}</Text>
							</View>
						</TouchableOpacity>
					);
				})}
			</View>
		</View>
	);
}
