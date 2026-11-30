import { useConvex } from "convex/react";
import { Directory, File, Paths } from "expo-file-system";
import { isAvailableAsync, shareAsync } from "expo-sharing";
import { useState } from "react";
import { Platform } from "react-native";
import { api } from "../../../../packages/convex/convex/_generated/api";

/**
 * GDPR export: fetches all user data (same query as the web) as a JSON file.
 * - Android: the user picks a folder (e.g. Downloads) and the file is saved there.
 *   The Android share sheet has no "save to device" option, so sharing isn't enough.
 * - iOS: system share sheet, which offers "Save to Files".
 */
// Folder picker starts in "Documents". Android 11+ doesn't allow picking the root of
// "Download" (or the storage root), so Documents is the closest sensible default.
const ANDROID_DOCUMENTS_URI = "content://com.android.externalstorage.documents/document/primary%3ADocuments";

export function useExportData() {
	const convex = useConvex();
	const [isExporting, setIsExporting] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [savedAs, setSavedAs] = useState<string | null>(null);

	const exportData = async () => {
		setIsExporting(true);
		setError(null);
		setSavedAs(null);
		try {
			// One-off fetch instead of a subscription: the export can be large.
			const data = await convex.query(api.userData.exportMyData, {});
			if (!data) {
				throw new Error("Not signed in");
			}
			const fileName = `gym-tracker-data-${data.exportedAt.slice(0, 10)}.json`;
			const json = JSON.stringify(data, null, 2);

			if (Platform.OS === "android") {
				let directory: Awaited<ReturnType<typeof Directory.pickDirectoryAsync>>;
				try {
					directory = await Directory.pickDirectoryAsync(ANDROID_DOCUMENTS_URI);
				} catch {
					// User closed the folder picker – not an error.
					return;
				}
				const file = directory.createFile(fileName, "application/json");
				file.write(json);
				setSavedAs(fileName);
				return;
			}

			const file = new File(Paths.cache, fileName);
			if (file.exists) {
				file.delete();
			}
			file.create();
			file.write(json);
			if (!(await isAvailableAsync())) {
				throw new Error("Sharing not available");
			}
			await shareAsync(file.uri, {
				dialogTitle: "Moje data – Gym Tracker",
				mimeType: "application/json",
				UTI: "public.json",
			});
		} catch {
			setError("Data se nepodařilo uložit. Zkuste to prosím znovu.");
		} finally {
			setIsExporting(false);
		}
	};

	return { exportData, isExporting, error, savedAs };
}
