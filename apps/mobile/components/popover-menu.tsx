import { Ionicons } from "@expo/vector-icons";
import type { LucideIcon } from "lucide-react-native";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Modal, Pressable, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

export type PopoverMenuItem = {
	label: string;
	icon: IoniconName | LucideIcon;
	onPress: () => void;
	/** Red item (e.g. delete). */
	destructive?: boolean;
};

type PopoverMenuProps = {
	visible: boolean;
	onClose: () => void;
	items: PopoverMenuItem[];
	/** Distance from the top of the screen in px (below the trigger button, see measureInWindow). */
	top?: number;
};

const DURATION = 160;
const DESTRUCTIVE = "#ef4444";

function ItemIcon({ icon, color }: { icon: IoniconName | LucideIcon; color: string }) {
	if (typeof icon === "string") {
		return <Ionicons color={color} name={icon} size={20} />;
	}
	const Icon = icon;
	return <Icon color={color} size={19} />;
}

/**
 * Small menu anchored to the top-right (three-dots buttons). Fades the backdrop and scales the
 * menu out of the corner; closing plays the animation in reverse before unmounting.
 */
export default function PopoverMenu({ visible, onClose, items, top = 56 }: PopoverMenuProps) {
	const progress = useRef(new Animated.Value(0)).current;
	// Keep the Modal mounted while the closing animation runs.
	const [mounted, setMounted] = useState(visible);
	// Action of the tapped item, run once the menu is gone (so a sheet doesn't open under the Modal).
	const pendingAction = useRef<(() => void) | null>(null);

	useEffect(() => {
		if (visible) {
			setMounted(true);
			Animated.timing(progress, {
				toValue: 1,
				duration: DURATION,
				easing: Easing.out(Easing.cubic),
				useNativeDriver: true,
			}).start();
		} else if (mounted) {
			Animated.timing(progress, {
				toValue: 0,
				duration: DURATION - 40,
				easing: Easing.in(Easing.cubic),
				useNativeDriver: true,
			}).start(({ finished }) => {
				if (!finished) {
					return;
				}
				setMounted(false);
				const action = pendingAction.current;
				pendingAction.current = null;
				if (action) {
					setTimeout(action, 0);
				}
			});
		}
	}, [visible, mounted, progress]);

	const renderItem = (item: PopoverMenuItem, isLast: boolean) => {
		const color = item.destructive ? DESTRUCTIVE : COLORS.accent;
		return (
			<TouchableOpacity
				activeOpacity={0.6}
				className={`flex-row items-center gap-3 px-4 py-3.5 ${isLast ? "" : "border-primary border-b"}`}
				key={item.label}
				onPress={() => {
					pendingAction.current = item.onPress;
					onClose();
				}}
			>
				<ItemIcon color={color} icon={item.icon} />
				<Text className={`text-base ${item.destructive ? "text-red-500" : "text-text"}`}>
					{item.label}
				</Text>
			</TouchableOpacity>
		);
	};

	return (
		<Modal animationType="none" onRequestClose={onClose} transparent visible={mounted}>
			<Animated.View className="absolute inset-0 bg-black/40" style={{ opacity: progress }}>
				<Pressable accessibilityLabel="Zavřít menu" className="flex-1" onPress={onClose} />
			</Animated.View>

			<Animated.View
				className="absolute right-4 min-w-56"
				style={{
					top,
					opacity: progress,
					transformOrigin: "top right",
					transform: [
						{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
						{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] }) },
					],
				}}
			>
				<View className="overflow-hidden rounded-2xl bg-secondary" style={{ elevation: 12 }}>
					{items.map((item, index) => renderItem(item, index === items.length - 1))}
				</View>
			</Animated.View>
		</Modal>
	);
}
