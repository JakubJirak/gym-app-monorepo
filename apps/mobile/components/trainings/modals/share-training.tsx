import { Ionicons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useMutation } from "convex/react";
import { setStringAsync } from "expo-clipboard";
import { Share2 } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import PrimaryButton from "@/components/primary-button";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { api } from "../../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../../packages/convex/convex/_generated/dataModel";

const SUCCESS = "#22c55e";

type ShareTrainingModalProps = {
	trainingId: string;
	isShared: boolean;
	sheetName?: string;
};

export default function ShareTrainingModal({ trainingId, isShared, sheetName }: ShareTrainingModalProps) {
	const sheetId = sheetName ?? `${NAMES.sheets.trainingShare}-${trainingId}`;
	const shareLink = `https://gymtracker.jirak.dev/shared/${trainingId}`;
	const displayLink = shareLink.replace("https://", "");
	const [copied, setCopied] = useState(false);
	const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	const closeSheet = () => {
		TrueSheet.dismiss(sheetId).catch(() => null);
	};

	const shareWorkout = useMutation(api.workouts.shareWorkout).withOptimisticUpdate((localStore, args) => {
		const queries = localStore.getAllQueries(api.workouts.getWorkoutById);
		for (const query of queries) {
			const current = query.value;
			if (current && query.args.workoutId === args.workoutId) {
				localStore.setQuery(api.workouts.getWorkoutById, query.args, {
					...current,
					isShared: true,
				});
			}
		}
	});

	const disableSharing = useMutation(api.workouts.disableWorkoutSharing).withOptimisticUpdate(
		(localStore, args) => {
			const queries = localStore.getAllQueries(api.workouts.getWorkoutById);
			for (const query of queries) {
				const current = query.value;
				if (current && query.args.workoutId === args.workoutId) {
					localStore.setQuery(api.workouts.getWorkoutById, query.args, {
						...current,
						isShared: false,
					});
				}
			}
		}
	);

	// Turns sharing on and copies the link right away (the sheet switches to the shared state).
	const handleStartSharing = async () => {
		await shareWorkout({ workoutId: trainingId as Id<"workouts"> });
		await handleCopyLink();
	};

	const handleStopSharing = () => {
		disableSharing({ workoutId: trainingId as Id<"workouts"> });
		closeSheet();
	};

	const handleCopyLink = async () => {
		await setStringAsync(shareLink);
		setCopied(true);
		if (copiedTimer.current) {
			clearTimeout(copiedTimer.current);
		}
		copiedTimer.current = setTimeout(() => setCopied(false), 2000);
	};

	useEffect(
		() => () => {
			if (copiedTimer.current) {
				clearTimeout(copiedTimer.current);
			}
		},
		[]
	);

	return (
		<TrueSheet
			backgroundColor={COLORS.darker}
			cornerRadius={24}
			detents={["auto"]}
			dimmedDetentIndex={0.1}
			name={sheetId}
			onDidDismiss={() => setCopied(false)}
		>
			<View className="gap-4 px-4 pt-8 pb-8">
				<View className="flex-row items-center justify-center gap-2.5">
					<Share2 color={COLORS.accent} size={20} />
					<Text className="font-bold text-text text-xl">Sdílet trénink</Text>
				</View>

				{isShared ? (
					<>
						<TouchableOpacity
							accessibilityHint="Zkopíruje odkaz"
							activeOpacity={0.7}
							className="flex-row items-center gap-3 rounded-xl bg-secondary px-4 py-3.5"
							onPress={handleCopyLink}
						>
							<Ionicons color={COLORS.muted} name="link-outline" size={20} />
							<Text
								className="flex-1 text-base text-text"
								ellipsizeMode="middle"
								numberOfLines={1}
							>
								{displayLink}
							</Text>
							{copied ? (
								<View className="flex-row items-center gap-1">
									<Ionicons color={SUCCESS} name="checkmark" size={20} />
									<Text className="text-sm" style={{ color: SUCCESS }}>
										Zkopírováno
									</Text>
								</View>
							) : (
								<Ionicons color="white" name="copy-outline" size={20} />
							)}
						</TouchableOpacity>

						<PrimaryButton
							icon="close-circle-outline"
							label="Přestat sdílet"
							onPress={handleStopSharing}
							variant="destructive"
						/>
					</>
				) : (
					<>
						<Text className="text-center text-base text-muted">
							Kdokoli s odkazem uvidí tento trénink
						</Text>
						<PrimaryButton
							icon="share-social-outline"
							label="Sdílet trénink"
							onPress={handleStartSharing}
						/>
					</>
				)}
			</View>
		</TrueSheet>
	);
}
