import { NotebookPen } from "lucide-react-native";
import { useContext, useState } from "react";
import { FlatList, Text, View } from "react-native";
import RoutineExercise from "@/components/routine/routine-exercise";
import RoutineFooter from "@/components/routine/routine-footer";
import RoutineWeekdays from "@/components/routine/routine-weekdays";
import { COLORS } from "@/constants/COLORS";
import { RoutineContext } from "./_layout";

export default function TrainingById() {
	const [isEdit, setIsEdit] = useState(false);
	const routine = useContext(RoutineContext);

	if (!routine) {
		return null;
	}

	return (
		<>
			<View className="flex-1 bg-primary px-5 pt-2">
				<FlatList
					className="flex-1"
					data={routine.exercises}
					keyExtractor={(item) => item._id}
					ListHeaderComponent={() => (
						<>
							<View className="mt-3 flex-row items-center gap-2">
								<View className="max-w-1/2 flex-row items-center gap-2">
									<NotebookPen color={COLORS.muted} size={16} />
									<Text className="text-muted text-sm">{routine.name}</Text>
								</View>

								<Text className="ml-auto rounded-full bg-secondary px-3 py-2 text-text">
									Cviky: {routine.exercises.length}
								</Text>
								<Text
									className="mb-1 rounded-xl border px-2.5 py-1.5 text-base text-text"
									style={{
										borderColor: `${routine?.filter?.color}CC`,
										color: "white",
										borderRadius: 1200,
										paddingHorizontal: 10,
										paddingVertical: 4,
										borderWidth: 1,
										opacity: 0.9,
										fontSize: 14,
										fontWeight: "300",
									}}
								>
									{routine.filter?.name}
								</Text>
							</View>
							<RoutineWeekdays
								hideFromHome={routine.hideFromHome}
								routineId={routine._id}
								weekdays={routine.weekdays}
							/>
							{/* Space between the quick start settings and the exercise list */}
							<View className="h-8" />
						</>
					)}
					renderItem={({ item, index }) => (
						<RoutineExercise
							_id={item._id}
							exerciseId={item.exercise?._id}
							exercisesLength={routine.exercises.length}
							isEdit={isEdit}
							isFirst={index === 0}
							isLast={index === routine.exercises.length - 1}
							muscleGroup={item.exercise?.muscleGroup}
							name={item.exercise?.name}
							note={item.note}
							order={item.order}
							routineId={routine._id}
						/>
					)}
					showsHorizontalScrollIndicator={false}
					showsVerticalScrollIndicator={false}
				/>
			</View>
			<RoutineFooter
				exercises={routine.exercises.length}
				id={routine._id}
				isEdit={isEdit}
				setIsEdit={setIsEdit}
			/>
		</>
	);
}
