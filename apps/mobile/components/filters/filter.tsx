import { Pencil } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";

type FilterProps = {
	name: string;
	color: string;
	usageCount: number;
	onPress: () => void;
	/** Position in the list: all rows form one rounded block divided by lines. */
	isFirst: boolean;
	isLast: boolean;
};

export default function Filter({ name, color, usageCount, onPress, isFirst, isLast }: FilterProps) {
	return (
		<TouchableOpacity
			activeOpacity={0.7}
			className={`flex-row items-center gap-4 bg-secondary px-4 py-3.5 ${isFirst ? "rounded-t-xl" : ""} ${
				isLast ? "rounded-b-xl" : "border-primary border-b"
			}`}
			onPress={onPress}
		>
			<View className="size-4 rounded-full" style={{ backgroundColor: color }} />
			<Text className="flex-1 text-base text-text">{name}</Text>
			<Text className="text-base text-muted">{usageCount}x</Text>
			<View className="ml-2">
				<Pencil color="white" size={18} />
			</View>
		</TouchableOpacity>
	);
}
