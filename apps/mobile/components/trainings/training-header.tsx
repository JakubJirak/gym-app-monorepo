import { Ionicons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useRouter } from "expo-router";
import { Layers, Pencil } from "lucide-react-native";
import { useRef, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import PopoverMenu from "@/components/popover-menu";
import ShareTrainingModal from "@/components/trainings/modals/share-training";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import type { api } from "../../../../packages/convex/convex/_generated/api";
import DeleteTrainingModal from "./modals/delete-training";
import EditTrainingModal from "./modals/edit-training";
import {
	CreateRoutineFromTrainingSheet,
	createRoutineSheetName,
	UpdateRoutineFromTrainingSheet,
	updateRoutineSheetName,
} from "./modals/routine-from-training";

type Training = NonNullable<typeof api.workouts.getWorkoutById._returnType>;

export default function TrainingHeader({ text, training }: { text: string; training: Training }) {
	const [menuVisible, setMenuVisible] = useState(false);
	const [menuAnchor, setMenuAnchor] = useState({ top: 0, bottom: 0 });
	const menuButtonRef = useRef<View>(null);

	const openMenu = () => {
		// Anchor the menu right below the three-dots button.
		// biome-ignore lint/nursery/useMaxParams: signature of React Native's measure callback
		menuButtonRef.current?.measure((_x, _y, _w, height, _pageX, pageY) => {
			setMenuAnchor({ top: pageY, bottom: pageY + height });
			setMenuVisible(true);
		});
	};
	const router = useRouter();
	const trainingId = training._id;
	const shareSheetName = `${NAMES.sheets.trainingShare}-${trainingId}`;

	const closeMenu = () => setMenuVisible(false);
	const openEdit = () => {
		closeMenu();
		TrueSheet.present(NAMES.sheets.editTraining);
	};
	const openShare = () => {
		closeMenu();
		TrueSheet.present(shareSheetName);
	};
	const openDelete = () => {
		closeMenu();
		TrueSheet.present(NAMES.sheets.deleteTraining);
	};

	return (
		<View className="mt-2 flex-row items-center pr-2 pb-4">
			<TouchableOpacity className="w-8" onPress={() => router.back()}>
				<Ionicons color={COLORS.accent} name="chevron-back" size={24} />
			</TouchableOpacity>
			<Text className="ml-2 flex-1 font-semibold text-text text-xl">{text}</Text>
			<TouchableOpacity
				accessibilityLabel="Menu tréninku"
				className="size-9 items-center justify-center rounded-full"
				hitSlop={8}
				onPress={openMenu}
				ref={menuButtonRef}
			>
				<Ionicons color="white" name="ellipsis-vertical" size={20} />
			</TouchableOpacity>

			<PopoverMenu
				anchor={menuAnchor}
				items={[
					{ label: "Upravit trénink", icon: Pencil, onPress: openEdit },
					{
						label: training?.isShared ? "Přestat sdílet" : "Sdílet trénink",
						icon: "share-social-outline",
						onPress: openShare,
					},
					// Routine from this training: update the one it came from, or create a new one.
					...(training.exercises.length > 0
						? [
								training.routine
									? {
											label: "Aktualizovat rutinu",
											icon: Layers,
											onPress: () =>
												TrueSheet.present(
													updateRoutineSheetName(trainingId)
												),
										}
									: {
											label: "Vytvořit rutinu",
											icon: Layers,
											onPress: () =>
												TrueSheet.present(
													createRoutineSheetName(trainingId)
												),
										},
							]
						: []),
					{
						label: "Smazat trénink",
						icon: "trash-outline",
						onPress: openDelete,
						destructive: true,
					},
				]}
				onClose={closeMenu}
				visible={menuVisible}
			/>

			<EditTrainingModal
				defaultDate={training?.workoutDate}
				defaultFilterId={training?.filter?._id}
				defaultName={training?.name}
				trainingId={trainingId}
			/>
			<DeleteTrainingModal trainingId={trainingId} />
			{training.routine ? (
				<UpdateRoutineFromTrainingSheet
					exerciseCount={training.exercises.length}
					routineName={training.routine.name}
					trainingId={trainingId}
				/>
			) : (
				<CreateRoutineFromTrainingSheet
					defaultFilterId={training.filter?._id}
					defaultName={training.name}
					trainingId={trainingId}
				/>
			)}
			<ShareTrainingModal
				isShared={training?.isShared ?? false}
				sheetName={shareSheetName}
				trainingId={trainingId}
			/>
		</View>
	);
}
