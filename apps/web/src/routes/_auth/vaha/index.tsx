import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { ChevronLeft, ChevronRight, List, LoaderCircle } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import Header from "@/components/Header.tsx";
import { Button } from "@/components/ui/button.tsx";
import BodyWeightChart from "@/components/vaha/BodyWeightChart";
import BodyWeightForm, { type EditTarget } from "@/components/vaha/BodyWeightForm";
import EntryList from "@/components/vaha/EntryList";
import { diffColorClass, formatDiff, formatKg, PERIODS, type PeriodKey, periodWindow } from "@/components/vaha/period";
import { cn } from "@/lib/utils";
import { api } from "../../../../../../packages/convex/convex/_generated/api";

export const Route = createFileRoute("/_auth/vaha/")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{ title: "Tělesná váha | GYM APPLICATION" },
			{ name: "description", content: "Graf a záznamy tělesné váhy" },
		],
	}),
});

function RouteComponent() {
	return (
		<>
			<Header page="VÁHA" />
			<Suspense
				fallback={
					<div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
						<LoaderCircle className="animate-spin" />
						<span>Načítám…</span>
					</div>
				}
			>
				<BodyWeightContent />
			</Suspense>
		</>
	);
}

function BodyWeightContent() {
	const { data: latest } = useSuspenseQuery(convexQuery(api.bodyWeights.latest, {}));
	const earliestDate = useQuery(api.bodyWeights.earliestDate);
	const upsert = useMutation(api.bodyWeights.upsert);

	const [periodKey, setPeriodKey] = useState<PeriodKey>("1m");
	// 0 = current month (or last three months), 1 = one step back, ...
	const [offset, setOffset] = useState(0);
	const [editTarget, setEditTarget] = useState<EditTarget>(null);

	const range = useMemo(() => periodWindow(periodKey, offset), [periodKey, offset]);
	// Only the selected window is loaded (index range on the server), not the whole history.
	const entries = useQuery(api.bodyWeights.list, { from: range.from, to: range.to });

	const first = entries?.[0];
	const last = entries?.at(-1);
	const change = first && last && entries.length >= 2 ? last.weight - first.weight : null;
	const canGoBack = Boolean(earliestDate && range.from && earliestDate < range.from);
	const newestFirst = entries ? [...entries].reverse() : [];

	const selectPeriod = (key: PeriodKey) => {
		setPeriodKey(key);
		setOffset(0);
	};

	return (
		<div className="mx-auto w-[90%] max-w-125 space-y-6 pb-10">
			<div className="space-y-1 rounded-xl border p-4">
				<p className="text-muted-foreground text-sm">Aktuální váha</p>
				<p className="font-bold text-4xl">{latest ? formatKg(latest.weight) : "–"}</p>
				{/* Always rendered (empty when there's no change), so the card keeps its height while switching. */}
				<p className="mt-1.5 min-h-6 text-muted-foreground">
					{change !== null && (
						<>
							<span className={diffColorClass(change)}>{formatDiff(change)}</span>{" "}
							{range.description}
						</>
					)}
				</p>
			</div>

			<BodyWeightForm
				editTarget={editTarget}
				existingWeightFor={(date) => entries?.find((entry) => entry.date === date)?.weight}
				onCancelEdit={() => setEditTarget(null)}
				onSave={async (date, weight) => {
					await upsert({ date, weight });
				}}
			/>

			<div className="space-y-3">
				<div className="flex gap-1 rounded-xl border p-1">
					{PERIODS.map((p) => (
						<button
							className={cn(
								"flex-1 cursor-pointer rounded-lg py-1.5 font-semibold text-sm transition-colors",
								p.key === periodKey
									? "bg-orange text-white"
									: "text-muted-foreground hover:text-foreground"
							)}
							key={p.key}
							onClick={() => selectPeriod(p.key)}
							type="button"
						>
							{p.label}
						</button>
					))}
				</div>

				{range.navigable && (
					<div className="flex items-center justify-between">
						<Button
							aria-label="Předchozí období"
							disabled={!canGoBack}
							onClick={() => setOffset((value) => value + 1)}
							size="icon"
							variant="ghost"
						>
							<ChevronLeft />
						</Button>
						<p className="font-semibold text-lg">{range.title}</p>
						<Button
							aria-label="Další období"
							disabled={offset === 0}
							onClick={() => setOffset((value) => Math.max(0, value - 1))}
							size="icon"
							variant="ghost"
						>
							<ChevronRight />
						</Button>
					</div>
				)}

				{entries === undefined ? (
					<div className="flex h-56 items-center justify-center rounded-xl border">
						<LoaderCircle className="animate-spin text-muted-foreground" />
					</div>
				) : (
					<BodyWeightChart points={entries} />
				)}
			</div>

			<div className="space-y-2">
				<p className="font-semibold text-muted-foreground text-sm uppercase tracking-wider">Záznamy</p>
				{range.navigable && newestFirst.length > 0 && (
					<EntryList
						entries={newestFirst}
						onEdit={(entry) => {
							setEditTarget({ date: entry.date, weight: entry.weight });
							window.scrollTo({ top: 0, behavior: "smooth" });
						}}
					/>
				)}
				{!range.navigable && (
					<Link
						className="flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors hover:bg-accent/50"
						to="/vaha/historie"
					>
						<List className="text-orange" size={20} />
						<span className="flex-1">Historie</span>
						<ChevronRight className="text-muted-foreground" size={18} />
					</Link>
				)}
			</div>
		</div>
	);
}
