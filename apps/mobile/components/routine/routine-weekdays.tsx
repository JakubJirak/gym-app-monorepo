import { useMutation } from "convex/react";
import { useEffect, useState } from "react";
import { Switch, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import { WEEKDAYS } from "@/src/utils/weekdays";
import { api } from "../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../packages/convex/convex/_generated/dataModel";

type RoutineWeekdaysProps = {
	routineId: Id<"routines">;
	weekdays: number[] | undefined;
	hideFromHome: boolean | undefined;
};

/**
 * Home screen quick start settings of a routine: shown there by default (can be hidden),
 * and the weekdays it is usually trained on (on those days a tap creates today's training).
 */
export default function RoutineWeekdays({ routineId, weekdays, hideFromHome }: RoutineWeekdaysProps) {
	const setRoutineWeekdays = useMutation(api.routines.setRoutineWeekdays);
	const setRoutineShowOnHome = useMutation(api.routines.setRoutineShowOnHome);
	// Local state so taps react instantly; synced from the server values.
	const [selected, setSelected] = useState<number[]>(weekdays ?? []);
	const [show, setShow] = useState(!hideFromHome);

	useEffect(() => {
		setSelected(weekdays ?? []);
	}, [weekdays]);
	useEffect(() => {
		setShow(!hideFromHome);
	}, [hideFromHome]);

	const toggleDay = (iso: number) => {
		const next = selected.includes(iso) ? selected.filter((day) => day !== iso) : [...selected, iso];
		setSelected(next);
		setRoutineWeekdays({ routineId, weekdays: next }).catch(() => setSelected(weekdays ?? []));
	};

	const toggleShow = (value: boolean) => {
		setShow(value);
		setRoutineShowOnHome({ routineId, show: value }).catch(() => setShow(!hideFromHome));
	};

	return (
		<View className="mt-4 gap-3">
			<View className="flex-row items-center justify-between">
				<Text className="text-base text-text">Zobrazit v rychlém tréninku</Text>
				<Switch
					onValueChange={toggleShow}
					thumbColor="white"
					trackColor={{ false: COLORS.inactive, true: COLORS.accent }}
					value={show}
				/>
			</View>
			{show && (
				<View className="gap-2">
					<Text className="text-muted text-sm">Dny v týdnu</Text>
					<View className="flex-row gap-1.5">
						{WEEKDAYS.map((day) => {
							const isOn = selected.includes(day.iso);
							return (
								<TouchableOpacity
									accessibilityLabel={`${day.short}${isOn ? ", vybráno" : ""}`}
									activeOpacity={0.7}
									className={`h-10 flex-1 items-center justify-center rounded-lg ${isOn ? "bg-accent" : "bg-secondary"}`}
									key={day.iso}
									onPress={() => toggleDay(day.iso)}
								>
									<Text
										className={`font-semibold ${isOn ? "text-text" : "text-muted"}`}
									>
										{day.short}
									</Text>
								</TouchableOpacity>
							);
						})}
					</View>
				</View>
			)}
		</View>
	);
}
