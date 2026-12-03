import { Pencil } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";

type ExerciseProps = {
	name: string;
	usageCount: number;
	editable: boolean;
	onPress: () => void;
	/** Last row of the group: no divider below. */
	isLast: boolean;
};

/** One row of a muscle-group list (rows share one rounded block, divided by lines). */
export default function Exercise({ name, usageCount, editable, onPress, isLast }: ExerciseProps) {
	const rowClass = `flex-row items-center justify-between px-4 py-3.5 ${isLast ? "" : "border-primary border-b"}`;

	if (editable) {
		return (
			<TouchableOpacity activeOpacity={0.7} className={rowClass} onPress={onPress}>
				<Text className="flex-1 text-base text-text">{name}</Text>
				<Text className="text-base text-muted">{usageCount}x</Text>
				<View className="ml-4">
					<Pencil color="white" size={18} />
				</View>
			</TouchableOpacity>
		);
	}

	return (
		<View className={rowClass}>
			<Text className="flex-1 text-base text-text">{name}</Text>
			<Text className="text-base text-muted">{usageCount}x</Text>
		</View>
	);
}
