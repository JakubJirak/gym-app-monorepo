import {
	createMaterialTopTabNavigator,
	type MaterialTopTabNavigationEventMap,
	type MaterialTopTabNavigationOptions,
} from "@react-navigation/material-top-tabs";
import type { ParamListBase, TabNavigationState } from "@react-navigation/native";
import { useQuery } from "convex/react";
import { Stack, useLocalSearchParams, withLayoutContext } from "expo-router";
import { createContext } from "react";
import { ActivityIndicator, View } from "react-native";
import RoutineHeader from "@/components/routine/routine-header";
import { COLORS } from "@/constants/COLORS";
import { api } from "../../../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../../../packages/convex/convex/_generated/dataModel";

const { Navigator } = createMaterialTopTabNavigator();

export const MaterialTopTabs = withLayoutContext<
	MaterialTopTabNavigationOptions,
	typeof Navigator,
	TabNavigationState<ParamListBase>,
	MaterialTopTabNavigationEventMap
>(Navigator);

type Routine = NonNullable<typeof api.routines.getRoutineById._returnType>;

export const RoutineContext = createContext<Routine | null>(null);

export default function RoutineIdLayout() {
	const { id } = useLocalSearchParams();
	const routineId = Array.isArray(id) ? id[0] : id;
	const routine = useQuery(
		api.routines.getRoutineById,
		routineId ? { routineId: routineId as Id<"routines"> } : "skip"
	);

	const filterColor = routine?.filter?.color || COLORS.accent;

	if (routine === undefined) {
		return (
			<>
				<Stack.Screen options={{ headerShown: false }} />
				<View className="flex-1 items-center justify-center bg-primary">
					<ActivityIndicator color={COLORS.accent} size="large" />
				</View>
			</>
		);
	}

	if (!routine) {
		return <Stack.Screen options={{ headerShown: false }} />;
	}

	return (
		<>
			<Stack.Screen options={{ headerShown: false }} />
			<RoutineContext.Provider value={routine}>
				<View className="flex-1 bg-primary">
					<View className="px-4">
						<RoutineHeader
							defaultFilterId={routine.filterId}
							routineId={routine._id}
							text={routine.name}
						/>
					</View>

					<MaterialTopTabs
						initialRouteName="index"
						screenOptions={{
							lazy: true,
							lazyPreloadDistance: 1,
							swipeEnabled: true,
							animationEnabled: false,
							tabBarStyle: {
								backgroundColor: COLORS.primary,
								marginTop: -12,
								elevation: 0,
								height: 48,
							},
							tabBarActiveTintColor: filterColor,
							tabBarInactiveTintColor: "#999",
							tabBarIndicatorStyle: {
								backgroundColor: filterColor,
								height: 2,
							},
							tabBarLabelStyle: {
								fontSize: 18,
								textTransform: "none",
								fontWeight: "600",
							},
							tabBarPressColor: "transparent",
							tabBarBounces: false,
						}}
					>
						<MaterialTopTabs.Screen name="index" options={{ title: "Cviky" }} />
						<MaterialTopTabs.Screen name="stats" options={{ title: "Statistiky" }} />
					</MaterialTopTabs>
				</View>
			</RoutineContext.Provider>
		</>
	);
}
