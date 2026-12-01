import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useMutation } from "convex/react";
import { Pencil } from "lucide-react-native";
import { useState } from "react";
import { TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { api } from "../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../packages/convex/convex/_generated/dataModel";
import { ExercisePicker } from "../forms/exercise-picker";
import LockerSheet from "./modals/locker-sheet";

type TrainingFooterProps = {
	id: string;
	exercises: number;
	isEdit: boolean;
	setIsEdit: (isEdit: boolean) => void;
	lockerNumber: string | null;
};

export default function TrainingFooter({ id, exercises, isEdit, setIsEdit, lockerNumber }: TrainingFooterProps) {
	const [addExerciseModal, setAddExerciseModal] = useState(false);
	const addExercise = useMutation(api.workoutExercises.addWorkoutExercise);

	const handleExerciseSelect = (exerciseId: string) => {
		addExercise({
			workoutId: id as Id<"workouts">,
			exerciseId: exerciseId as Id<"exercises">,
			order: exercises,
		});
	};

	return (
		<View className="h-18 flex-row items-center border-secondary border-t bg-darker pr-2 pb-8">
			{/* <TouchableOpacity className="flex w-1/4 items-center pt-2">
				<Ionicons color="white" name="share-social-outline" size={24} />
			</TouchableOpacity> */}
			<TouchableOpacity
				accessibilityLabel="Číslo skříňky"
				className="flex w-1/3 items-center pt-2"
				onPress={() => TrueSheet.present(`${NAMES.sheets.trainingLocker}-${id}`)}
			>
				<MaterialCommunityIcons color="white" name="locker" size={26} />
			</TouchableOpacity>
			<TouchableOpacity className="flex w-1/3 items-center pt-2" onPress={() => setAddExerciseModal(true)}>
				<Ionicons color="white" name="add-outline" size={32} />
			</TouchableOpacity>
			<TouchableOpacity className="flex w-1/3 items-center pt-2" onPress={() => setIsEdit(!isEdit)}>
				<Pencil color={isEdit ? COLORS.accent : "white"} size={22} />
			</TouchableOpacity>

			<LockerSheet lockerNumber={lockerNumber} trainingId={id} />
			<ExercisePicker
				onSelect={handleExerciseSelect}
				setVisible={setAddExerciseModal}
				sheetName={`${NAMES.sheets.exercisePicker}-training-footer-${id}`}
				standalone
				visible={addExerciseModal}
			/>
		</View>
	);
}
