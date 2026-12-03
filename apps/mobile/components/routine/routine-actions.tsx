import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { Pencil } from "lucide-react-native";
import PopoverMenu, { type PopoverAnchor } from "@/components/popover-menu";
import { NAMES } from "@/constants/NAMES";
import DeleteRoutineModal from "./modals/delete-routine";
import EditRoutineModal from "./modals/edit-routine-modal";

export type ActionRoutine = {
	_id: string;
	name: string;
	filterId: string;
};

type RoutineActionsProps = {
	anchor: PopoverAnchor;
	menuVisible: boolean;
	onClose: () => void;
	routine: ActionRoutine | null;
};

/** Long-press menu of a routine row: edit, delete. */
export default function RoutineActions({ anchor, menuVisible, onClose, routine }: RoutineActionsProps) {
	const editSheetName = routine ? `${NAMES.sheets.editRoutine}-${routine._id}` : "";
	const deleteSheetName = routine ? `${NAMES.sheets.deleteRoutine}-${routine._id}` : "";

	return (
		<>
			<PopoverMenu
				anchor={anchor}
				items={[
					{
						label: "Upravit rutinu",
						icon: Pencil,
						onPress: () => TrueSheet.present(editSheetName),
					},
					{
						label: "Smazat rutinu",
						icon: "trash-outline",
						onPress: () => TrueSheet.present(deleteSheetName),
						destructive: true,
					},
				]}
				onClose={onClose}
				visible={menuVisible}
			/>

			{routine ? (
				<>
					<EditRoutineModal
						defaultFilterId={routine.filterId}
						defaultName={routine.name}
						routineId={routine._id}
						sheetName={editSheetName}
					/>
					<DeleteRoutineModal routineId={routine._id} sheetName={deleteSheetName} />
				</>
			) : null}
		</>
	);
}
