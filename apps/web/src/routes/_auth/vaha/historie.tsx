import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, usePaginatedQuery } from "convex/react";
import { ChevronLeft, LoaderCircle } from "lucide-react";
import { useState } from "react";
import Header from "@/components/Header.tsx";
import { Button } from "@/components/ui/button.tsx";
import BodyWeightForm, { type EditTarget } from "@/components/vaha/BodyWeightForm";
import EntryList from "@/components/vaha/EntryList";
import { api } from "../../../../../../packages/convex/convex/_generated/api";

export const Route = createFileRoute("/_auth/vaha/historie")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{ title: "Historie váhy | GYM APPLICATION" },
			{ name: "description", content: "Všechny záznamy tělesné váhy" },
		],
	}),
});

const PAGE_SIZE = 30;

/** Full history, newest first, loaded page by page. */
function RouteComponent() {
	const { results, status, loadMore } = usePaginatedQuery(
		api.bodyWeights.listPage,
		{},
		{ initialNumItems: PAGE_SIZE }
	);
	const upsert = useMutation(api.bodyWeights.upsert);
	const [editTarget, setEditTarget] = useState<EditTarget>(null);

	return (
		<>
			<Header page="HISTORIE VÁHY" />
			<div className="mx-auto w-[90%] max-w-125 space-y-4 pb-10">
				<Link
					className="inline-flex items-center gap-1 text-muted-foreground text-sm hover:underline"
					to="/vaha"
				>
					<ChevronLeft size={16} />
					Zpět na tělesnou váhu
				</Link>

				{editTarget && (
					<BodyWeightForm
						editTarget={editTarget}
						existingWeightFor={(date) => results.find((entry) => entry.date === date)?.weight}
						onCancelEdit={() => setEditTarget(null)}
						onSave={async (date, weight) => {
							await upsert({ date, weight });
						}}
					/>
				)}

				{status === "LoadingFirstPage" && (
					<div className="flex justify-center py-6">
						<LoaderCircle className="animate-spin text-muted-foreground" />
					</div>
				)}
				{status !== "LoadingFirstPage" && results.length === 0 && (
					<p className="text-muted-foreground">Zatím tu nic není.</p>
				)}
				{results.length > 0 && (
					<EntryList
						entries={results}
						onEdit={(entry) => {
							setEditTarget({ date: entry.date, weight: entry.weight });
							window.scrollTo({ top: 0, behavior: "smooth" });
						}}
					/>
				)}
				{status === "CanLoadMore" && (
					<Button
						className="w-full"
						onClick={() => loadMore(PAGE_SIZE)}
						type="button"
						variant="outline"
					>
						Načíst další
					</Button>
				)}
				{status === "LoadingMore" && (
					<div className="flex justify-center py-2">
						<LoaderCircle className="animate-spin text-muted-foreground" />
					</div>
				)}
			</div>
		</>
	);
}
