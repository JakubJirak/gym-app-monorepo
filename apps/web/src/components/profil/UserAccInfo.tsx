import { Check, LoaderCircle, Pencil, X } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator.tsx";
import { authClient } from "@/lib/auth-client.ts";
import VerifyEmailButton from "./VerifyEmailButton";

// Same limit as in the registration form
const NAME_MAX_LENGTH = 30;

type UserAccInfoProps = {
	account: {
		name: string;
		email: string;
		emailVerified: boolean;
		createdAt: number;
	};
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const UserEmail = ({ email, emailVerified }: { email: string; emailVerified: boolean }) => {
	const [value, setValue] = useState("");
	const [isEditing, setIsEditing] = useState(false);
	const [isSending, setIsSending] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [sentTo, setSentTo] = useState<string | null>(null);

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const newEmail = value.trim().toLowerCase();
		if (isSending) {
			return;
		}
		if (!EMAIL_REGEX.test(newEmail)) {
			setError("Zadejte platný e-mail.");
			return;
		}
		if (newEmail === email.toLowerCase()) {
			setError("Toto je váš současný e-mail.");
			return;
		}

		setIsSending(true);
		setError(null);
		const { error: changeError } = await authClient.changeEmail({
			newEmail,
			callbackURL: `${window.location.origin}/profil?email=zmenen`,
		});
		setIsSending(false);

		if (changeError) {
			setError("Žádost se nepodařilo odeslat. Zkuste to prosím znovu.");
			return;
		}
		setSentTo(newEmail);
		setIsEditing(false);
	};

	if (isEditing) {
		return (
			<form className="flex flex-wrap items-end gap-2" onSubmit={handleSubmit}>
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<Label htmlFor="profile-email">Nový e-mail</Label>
					<Input
						autoComplete="email"
						autoFocus
						id="profile-email"
						maxLength={60}
						onChange={(event) => setValue(event.target.value)}
						required
						type="email"
						value={value}
					/>
				</div>
				<Button
					aria-label="Zrušit změnu e-mailu"
					disabled={isSending}
					onClick={() => setIsEditing(false)}
					size="icon"
					type="button"
					variant="outline"
				>
					<X />
				</Button>
				<Button
					aria-label="Odeslat změnu e-mailu"
					disabled={isSending || !value.trim()}
					size="icon"
					type="submit"
				>
					{isSending ? <LoaderCircle className="animate-spin" /> : <Check />}
				</Button>
				<p className="w-full text-muted-foreground text-sm">
					{emailVerified
						? "Změnu nejdřív potvrdíte odkazem na současném e-mailu, poté ověříte novou adresu."
						: "Na novou adresu pošleme ověřovací odkaz. E-mail se změní až po kliknutí na něj."}
				</p>
				{error && <p className="w-full text-destructive text-sm">{error}</p>}
			</form>
		);
	}

	return (
		<div className="space-y-2">
			<div className="flex items-center gap-2">
				<div className="min-w-0 flex-1 space-y-1">
					<p className="flex items-center gap-2 text-muted-foreground">
						Email
						{emailVerified ? (
							<span className="rounded-full bg-green-600/15 px-2 py-0.5 text-green-600 text-xs">
								Ověřeno
							</span>
						) : (
							<span className="rounded-full bg-orange/15 px-2 py-0.5 text-orange text-xs">
								Neověřeno
							</span>
						)}
					</p>
					<p className="wrap-break-word">{email}</p>
				</div>
				<Button
					aria-label="Změnit e-mail"
					onClick={() => {
						setValue("");
						setError(null);
						setSentTo(null);
						setIsEditing(true);
					}}
					size="icon"
					type="button"
				>
					<Pencil />
				</Button>
			</div>
			{!(emailVerified || sentTo) && <VerifyEmailButton email={email} size="sm" />}
			{sentTo && (
				<p className="text-muted-foreground text-sm">
					{emailVerified ? (
						<>
							Na současný e-mail <span className="text-foreground">{email}</span> jsme
							poslali odkaz pro potvrzení změny.
						</>
					) : (
						<>
							Na <span className="text-foreground">{sentTo}</span> jsme poslali ověřovací
							odkaz.
						</>
					)}{" "}
					Odkaz platí 1 hodinu.
				</p>
			)}
		</div>
	);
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
				<Button
					aria-label="Uložit jméno"
					disabled={isSaving || !value.trim()}
					size="icon"
					type="submit"
				>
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
				<UserEmail email={account.email} emailVerified={account.emailVerified} />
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
