import { Ionicons } from "@expo/vector-icons";
import { useConvex } from "convex/react";
import { File, Paths } from "expo-file-system";
import { isAvailableAsync, shareAsync } from "expo-sharing";
import { useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "@/constants/COLORS";
import { api } from "../../../../packages/convex/convex/_generated/api";

/**
 * GDPR export: fetches all user data (same query as the web), writes it to a JSON file
 * and opens the system share sheet (save to Files / Drive, send by email, ...).
 */
export default function ExportDataButton() {
	const convex = useConvex();
	const [isExporting, setIsExporting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleExport = async () => {
		setIsExporting(true);
		setError(null);
		try {
			// One-off fetch instead of a subscription: the export can be large.
			const data = await convex.query(api.userData.exportMyData, {});
			if (!data) {
				throw new Error("Not signed in");
			}
			const file = new File(Paths.cache, `gym-tracker-data-${data.exportedAt.slice(0, 10)}.json`);
			if (file.exists) {
				file.delete();
			}
			file.create();
			file.write(JSON.stringify(data, null, 2));

			if (!(await isAvailableAsync())) {
				throw new Error("Sharing not available");
			}
			await shareAsync(file.uri, {
				dialogTitle: "Moje data – Gym Tracker",
				mimeType: "application/json",
				UTI: "public.json",
			});
		} catch {
			setError("Data se nepodařilo připravit. Zkuste to prosím znovu.");
		} finally {
			setIsExporting(false);
		}
	};

	return (
		<TouchableOpacity
			activeOpacity={0.7}
			className="flex-row items-center gap-4 border-primary border-b px-4 py-4"
			disabled={isExporting}
			onPress={handleExport}
		>
			<Ionicons color={COLORS.accent} name="download-outline" size={22} />
			<View className="flex-1 gap-0.5">
				<Text className="text-lg text-text">Stáhnout moje data</Text>
				<Text className={`text-sm ${error ? "text-red-500" : "text-muted"}`}>
					{error ?? "Kopie všech dat ve formátu JSON"}
				</Text>
			</View>
			{isExporting ? (
				<ActivityIndicator color={COLORS.accent} size="small" />
			) : (
				<Ionicons color={COLORS.muted} name="share-outline" size={18} />
			)}
		</TouchableOpacity>
	);
}
