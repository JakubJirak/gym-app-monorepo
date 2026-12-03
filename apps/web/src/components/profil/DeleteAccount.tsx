import { LoaderCircle } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client.ts";

const DeleteAccount = () => {
	const [open, setOpen] = useState(false);
	const [password, setPassword] = useState("");
	const [isDeleting, setIsDeleting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleOpenChange = (nextOpen: boolean) => {
		if (isDeleting) {
			return;
		}
		setOpen(nextOpen);
		if (!nextOpen) {
			setPassword("");
			setError(null);
		}
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!password || isDeleting) {
			return;
		}

		setIsDeleting(true);
		setError(null);
		const { error: deleteError } = await authClient.deleteUser({ password });

		if (deleteError) {
			setIsDeleting(false);
			setError(
				deleteError.code === "INVALID_PASSWORD"
					? "Zadané heslo není správné."
					: "Účet se nepodařilo smazat. Zkuste to prosím znovu."
			);
			return;
		}

		// Full reload so no cached data or auth state of the deleted account survives.
		window.location.href = "/";
	};

	return (
		<div className="space-y-3 p-2">
			<div className="space-y-1">
				<p className="font-medium">Smazání účtu</p>
				<p className="text-muted-foreground text-sm">
					Trvale smaže váš účet a všechna data: tréninky, cviky, rutiny, kategorie a údaje v
					profilu. Tuto akci nelze vrátit.
				</p>
			</div>

			<Dialog onOpenChange={handleOpenChange} open={open}>
				<DialogTrigger asChild>
					<Button type="button" variant="destructive">
						Smazat účet
					</Button>
				</DialogTrigger>
				<DialogContent>
					<form className="space-y-4" onSubmit={handleSubmit}>
						<DialogHeader>
							<DialogTitle>Opravdu smazat účet?</DialogTitle>
							<DialogDescription>
								Váš účet a všechna data budou trvale smazána a nepůjde je obnovit.
								Sdílené tréninky přestanou být dostupné. Pro potvrzení zadejte své
								heslo.
							</DialogDescription>
						</DialogHeader>

						<div className="space-y-2">
							<Label htmlFor="delete-account-password">Heslo</Label>
							<Input
								autoComplete="current-password"
								autoFocus
								id="delete-account-password"
								onChange={(event) => setPassword(event.target.value)}
								required
								type="password"
								value={password}
							/>
							{error && <p className="text-destructive text-sm">{error}</p>}
						</div>

						<DialogFooter>
							<DialogClose asChild>
								<Button disabled={isDeleting} type="button" variant="outline">
									Zrušit
								</Button>
							</DialogClose>
							<Button
								disabled={isDeleting || !password}
								type="submit"
								variant="destructive"
							>
								{isDeleting && <LoaderCircle className="animate-spin" />}
								Trvale smazat účet
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default DeleteAccount;
