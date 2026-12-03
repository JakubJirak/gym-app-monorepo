import { format } from "date-fns";
import { cs } from "date-fns/locale";
import { CalendarIcon, LoaderCircle, Plus, X } from "lucide-react";
import type React from "react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatEntryDate, formatKg, localIsoDate } from "./period";

export type EditTarget = { date: string; weight: number } | null;

type BodyWeightFormProps = {
	/** Entry picked for editing in the list (fills the form), or null. */
	editTarget: EditTarget;
	onCancelEdit: () => void;
	/** Weight already saved for the picked date, if known (shows the overwrite hint). */
	existingWeightFor: (date: string) => number | undefined;
	onSave: (date: string, weight: number) => Promise<void>;
};

export default function BodyWeightForm({ editTarget, onCancelEdit, existingWeightFor, onSave }: BodyWeightFormProps) {
	const [date, setDate] = useState<Date>(new Date());
	const [weight, setWeight] = useState("");
	const [openPicker, setOpenPicker] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (editTarget) {
			setDate(new Date(`${editTarget.date}T12:00:00`));
			setWeight(editTarget.weight.toString().replace(".", ","));
			setError(null);
		}
	}, [editTarget]);

	const isoDate = localIsoDate(date);
	const existing = existingWeightFor(isoDate);

	const reset = () => {
		setDate(new Date());
		setWeight("");
		setError(null);
		onCancelEdit();
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const value = Number(weight.replace(",", "."));
		if (!Number.isFinite(value) || value < 10 || value > 500) {
			setError("Zadejte váhu mezi 10 a 500 kg.");
			return;
		}
		setIsSaving(true);
		setError(null);
		try {
			await onSave(isoDate, value);
			reset();
		} catch {
			setError("Váhu se nepodařilo uložit.");
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<form className="space-y-3 rounded-xl border p-4" onSubmit={handleSubmit}>
			<div className="flex items-center justify-between">
				<p className="font-semibold">{editTarget ? "Upravit záznam" : "Zapsat váhu"}</p>
				{editTarget && (
					<Button
						aria-label="Zrušit úpravu"
						onClick={reset}
						size="icon"
						type="button"
						variant="ghost"
					>
						<X />
					</Button>
				)}
			</div>
			<div className="flex flex-wrap items-end gap-3">
				<div className="flex flex-col gap-2">
					<Label>Datum</Label>
					<Popover onOpenChange={setOpenPicker} open={openPicker}>
						<PopoverTrigger asChild>
							<Button
								className="w-44 justify-start text-left font-normal"
								type="button"
								variant="outline"
							>
								<CalendarIcon className="mr-2 h-4 w-4" />
								{format(date, "d. M. yyyy", { locale: cs })}
							</Button>
						</PopoverTrigger>
						<PopoverContent align="start" className="w-auto p-0">
							<Calendar
								className="bg-secondary"
								disabled={{ after: new Date() }}
								locale={cs}
								mode="single"
								onSelect={(selected) => {
									if (selected) {
										setDate(selected);
									}
									setOpenPicker(false);
								}}
								selected={date}
							/>
						</PopoverContent>
					</Popover>
				</div>
				<div className="flex min-w-28 flex-1 flex-col gap-2">
					<Label htmlFor="weight-value">Váha (kg)</Label>
					<Input
						id="weight-value"
						inputMode="decimal"
						maxLength={5}
						onChange={(event) => {
							setWeight(event.target.value);
							setError(null);
						}}
						required
						value={weight}
					/>
				</div>
				<Button disabled={isSaving || !weight} type="submit">
					{isSaving ? <LoaderCircle className="animate-spin" /> : <Plus />}
					{existing !== undefined ? "Uložit" : "Zapsat"}
				</Button>
			</div>
			{existing !== undefined && !editTarget && (
				<p className="text-muted-foreground text-sm">
					Pro {formatEntryDate(isoDate)} už máte zapsáno {formatKg(existing)}, uložením ho
					přepíšete.
				</p>
			)}
			{error && <p className="text-destructive text-sm">{error}</p>}
		</form>
	);
}
