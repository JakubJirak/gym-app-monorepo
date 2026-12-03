import { Pencil, Plus } from "lucide-react-native";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import EditSetModal from "./modals/edit-set";

type ExerciseSetProps = {
	order: number;
	weight: number;
	reps: number;
	isEdit: boolean;
	setId: string;
	/** Edit mode, last set: opens "Přidat sérii". */
	onAdd?: () => void;
};

export default function ExerciseSet({ order, weight, reps, isEdit, setId, onAdd }: ExerciseSetProps) {
	const [edit, setEdit] = useState(false);

	return (
		<View className="my-1 flex-row items-center gap-2">
			<TouchableOpacity
				activeOpacity={isEdit ? 0.7 : 1}
				className="flex-1"
				onPress={() => isEdit && setEdit(true)}
			>
				<View className="flex-row items-center rounded-xl bg-secondary px-4 py-2.5">
					<Text className="flex-1 text-text">{order + 1}. série</Text>
					<Text className="font-semibold text-text">
						{weight}kg × {reps}
					</Text>
					{isEdit && (
						<View className="ml-2 rounded-full bg-secondary">
							<Pencil color="white" size={14} />
						</View>
					)}
				</View>
			</TouchableOpacity>
			{/* Edit mode only: every set keeps the slot so values stay aligned; the last one has "+". */}
			{isEdit &&
				(onAdd ? (
					<TouchableOpacity
						accessibilityLabel="Přidat sérii"
						activeOpacity={0.7}
						className="size-10 items-center justify-center rounded-xl bg-secondary"
						hitSlop={4}
						onPress={onAdd}
					>
						<Plus color={COLORS.accent} size={20} />
					</TouchableOpacity>
				) : (
					<View className="size-10" />
				))}
			<EditSetModal
				defaultReps={reps}
				defaultWeight={weight}
				setId={setId}
				setVisible={setEdit}
				visible={edit}
			/>
		</View>
	);
}
