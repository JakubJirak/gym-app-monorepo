import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { ChevronRight, Scale } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import BodyWeightSheet from "@/components/body-weight/body-weight-sheet";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { toLocalISODateString } from "@/src/utils/date-utils";
import type { api } from "../../../../packages/convex/convex/_generated/api";

const SHEET_NAME = `${NAMES.sheets.bodyWeight}-home`;

type WeightReminderProps = {
	latest: typeof api.bodyWeights.latest._returnType;
};

/** Reminder on the home screen until today's body weight is logged; opens the add sheet in place. */
export default function WeightReminder({ latest }: WeightReminderProps) {
	if (latest?.date === toLocalISODateString(new Date())) {
		return null;
	}

	return (
		<>
			<TouchableOpacity activeOpacity={0.7} className="-my-4" onPress={() => TrueSheet.present(SHEET_NAME)}>
				<View className="w-full flex-row items-center gap-4 rounded-xl bg-secondary px-4 py-3.5">
					<View className="rounded-lg bg-accent/20 p-2">
						<Scale color={COLORS.accent} size={20} />
					</View>
					<View className="flex-1">
						<Text className="text-text">Dnes jste si ještě nezapsali váhu</Text>
						<Text className="text-muted text-sm">Klepnutím ji zapíšete</Text>
					</View>
					<ChevronRight color={COLORS.muted} size={20} />
				</View>
			</TouchableOpacity>
			<BodyWeightSheet
				entry={null}
				lastWeight={latest?.weight ?? null}
				onDismiss={() => null}
				sheetName={SHEET_NAME}
			/>
		</>
	);
}
