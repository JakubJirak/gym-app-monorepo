import { Check, LoaderCircle, Pencil, X } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator.tsx";
import { authClient } from "@/lib/auth-client.ts";

// Same limit as in the registration form
const NAME_MAX_LENGTH = 30;

type UserAccInfoProps = {
	account: {
		name: string;
		email: string;
		createdAt: number;
	};
};

const UserName = ({ name }: { name: string }) => {
	const [value, setValue] = useState(name);
	const [isEditing, setIsEditing] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const normalizedValue = value.trim();
		if (!normalizedValue || isSaving) {
			return;
		}
		if (normalizedValue === name) {
			setIsEditing(false);
			return;
		}

		setIsSaving(true);
		setError(null);
		const { error: updateError } = await authClient.updateUser({ name: normalizedValue });
		setIsSaving(false);

		if (updateError) {
			setError("Jméno se nepodařilo uložit.");
			return;
		}
		setIsEditing(false);
	};

	if (isEditing) {
		return (
			<form className="flex flex-wrap items-end gap-2" onSubmit={handleSubmit}>
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<Label htmlFor="profile-name">Uživatelské jméno</Label>
					<Input
						autoFocus
						id="profile-name"
						maxLength={NAME_MAX_LENGTH}
						onChange={(event) => setValue(event.target.value)}
						required
						value={value}
					/>
				</div>
				<Button
					aria-label="Zrušit úpravu jména"
					disabled={isSaving}
					onClick={() => setIsEditing(false)}
					size="icon"
					type="button"
					variant="outline"
				>
					<X />
				</Button>
				<Button aria-label="Uložit jméno" disabled={isSaving || !value.trim()} size="icon" type="submit">
					{isSaving ? <LoaderCircle className="animate-spin" /> : <Check />}
				</Button>
				{error && <p className="w-full text-destructive text-sm">{error}</p>}
			</form>
		);
	}

	return (
		<div className="flex items-center gap-2">
			<div className="min-w-0 flex-1 space-y-1">
				<p className="text-muted-foreground">Uživatelské jméno</p>
				<p className="wrap-break-word">{name}</p>
			</div>
			<Button
				aria-label="Upravit jméno"
				onClick={() => {
					setValue(name);
					setError(null);
					setIsEditing(true);
				}}
				size="icon"
				type="button"
			>
				<Pencil />
			</Button>
		</div>
	);
};

const UserAccInfo = ({ account }: UserAccInfoProps) => {
	const createdDate = new Intl.DateTimeFormat("cs-CZ", {
		dateStyle: "medium",
		timeZone: "Europe/Prague",
	}).format(new Date(account.createdAt));

	return (
		<div className="p-2">
			<div className="space-y-3">
				<UserName name={account.name} />
				<Separator />
				<div className="space-y-1">
					<p className="text-muted-foreground">Email</p>
					<p>{account.email}</p>
				</div>
				<Separator />
				<div className="space-y-1">
					<p className="text-muted-foreground">Založení účtu</p>
					<p>{createdDate}</p>
				</div>
			</div>
		</div>
	);
};

export default UserAccInfo;
