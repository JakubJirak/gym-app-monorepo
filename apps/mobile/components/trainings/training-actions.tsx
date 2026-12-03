import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { Pencil } from "lucide-react-native";
import PopoverMenu, { type PopoverAnchor } from "@/components/popover-menu";
import { NAMES } from "@/constants/NAMES";
import DeleteTrainingModal from "./modals/delete-training";
import EditTrainingModal from "./modals/edit-training";
import ShareTrainingModal from "./modals/share-training";

export type ActionWorkout = {
	_id: string;
	name: string;
	workoutDate: string;
	filterId: string | undefined;
	isShared: boolean;
};

type TrainingActionsProps = {
	anchor: PopoverAnchor;
	menuVisible: boolean;
	onClose: () => void;
	workout: ActionWorkout | null;
	/** Screen using the menu ("list", "calendar"): keeps sheet names unique across mounted tabs. */
	scope: string;
};

/** Long-press menu of a training row: edit, share, delete. */
export default function TrainingActions({ anchor, menuVisible, onClose, workout, scope }: TrainingActionsProps) {
	const suffix = workout ? `${scope}-${workout._id}` : scope;
	const editSheetName = `${NAMES.sheets.editTraining}-${suffix}`;
	const shareSheetName = `${NAMES.sheets.trainingShare}-${suffix}`;
	const deleteSheetName = `${NAMES.sheets.deleteTraining}-${suffix}`;

	return (
		<>
			<PopoverMenu
				anchor={anchor}
				items={[
					{
						label: "Upravit trénink",
						icon: Pencil,
						onPress: () => TrueSheet.present(editSheetName),
					},
					{
						label: workout?.isShared ? "Sdílení tréninku" : "Sdílet trénink",
						icon: "share-social-outline",
						onPress: () => TrueSheet.present(shareSheetName),
					},
					{
						label: "Smazat trénink",
						icon: "trash-outline",
						onPress: () => TrueSheet.present(deleteSheetName),
						destructive: true,
					},
				]}
				onClose={onClose}
				visible={menuVisible}
			/>

			{workout ? (
				<>
					<EditTrainingModal
						defaultDate={workout.workoutDate}
						defaultFilterId={workout.filterId}
						defaultName={workout.name}
						sheetName={editSheetName}
						trainingId={workout._id}
					/>
					<ShareTrainingModal
						isShared={workout.isShared}
						sheetName={shareSheetName}
						trainingId={workout._id}
					/>
					<DeleteTrainingModal sheetName={deleteSheetName} trainingId={workout._id} />
				</>
			) : null}
		</>
	);
}
