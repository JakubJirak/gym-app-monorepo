import { useMutation } from "convex/react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { api } from "../../../../../packages/convex/convex/_generated/api";
import type { Id } from "../../../../../packages/convex/convex/_generated/dataModel";
import { diffColorClass, formatDiff, formatEntryDate, formatKg } from "./period";

type Entry = { _id: Id<"bodyWeights">; date: string; weight: number };

/** Entries newest first, with the difference to the older neighbour, edit and delete. */
export default function EntryList({ entries, onEdit }: { entries: Entry[]; onEdit: (entry: Entry) => void }) {
	const remove = useMutation(api.bodyWeights.remove);

	return (
		<ul className="divide-y rounded-xl border">
			{entries.map((entry, index) => {
				const previous = entries[index + 1];
				const diff = previous ? entry.weight - previous.weight : null;
				return (
					<li className="flex items-center gap-2 px-4 py-2" key={entry._id}>
						<span className="flex-1">{formatEntryDate(entry.date)}</span>
						{diff !== null && Math.round(diff * 10) !== 0 && (
							<span className={`text-sm ${diffColorClass(diff)}`}>{formatDiff(diff)}</span>
						)}
						<span className="w-20 text-right font-semibold">{formatKg(entry.weight)}</span>
						<Button
							aria-label={`Upravit záznam ${formatEntryDate(entry.date)}`}
							onClick={() => onEdit(entry)}
							size="icon"
							type="button"
							variant="ghost"
						>
							<Pencil />
						</Button>
						<Button
							aria-label={`Smazat záznam ${formatEntryDate(entry.date)}`}
							onClick={() => remove({ entryId: entry._id })}
							size="icon"
							type="button"
							variant="ghost"
						>
							<Trash2 />
						</Button>
					</li>
				);
			})}
		</ul>
	);
}
