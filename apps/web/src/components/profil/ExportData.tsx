import { useConvex } from "convex/react";
import { Download, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { api } from "../../../../../packages/convex/convex/_generated/api";

const ExportData = () => {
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
			const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
			const url = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = `gym-tracker-data-${data.exportedAt.slice(0, 10)}.json`;
			link.click();
			URL.revokeObjectURL(url);
		} catch {
			setError("Data se nepodařilo stáhnout. Zkuste to prosím znovu.");
		} finally {
			setIsExporting(false);
		}
	};

	return (
		<div className="space-y-3 p-2">
			<div className="space-y-1">
				<p className="font-medium">Moje data</p>
				<p className="text-muted-foreground text-sm">
					Stáhněte si kopii všech svých dat (účet, tréninky, cviky, rutiny, kategorie a údaje v
					profilu) ve formátu JSON.
				</p>
			</div>
			<Button disabled={isExporting} onClick={handleExport} type="button" variant="outline">
				{isExporting ? <LoaderCircle className="animate-spin" /> : <Download />}
				Stáhnout moje data
			</Button>
			{error && <p className="text-destructive text-sm">{error}</p>}
		</div>
	);
};

export default ExportData;
