import { LoaderCircle, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { authClient } from "@/lib/auth-client.ts";

const ChangePassword = ({ email }: { email: string }) => {
	const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

	const handleClick = async () => {
		setStatus("sending");
		const { error } = await authClient.requestPasswordReset({
			email,
			redirectTo: `${window.location.origin}/reset-password`,
		});
		setStatus(error ? "error" : "sent");
	};

	return (
		<div className="space-y-3 p-2">
			<div className="space-y-1">
				<p className="font-medium">Heslo</p>
				<p className="text-muted-foreground text-sm">
					Pošleme vám e-mail s odkazem pro nastavení nového hesla. Po změně budete odhlášeni na
					všech zařízeních.
				</p>
			</div>
			<Button
				disabled={status === "sending" || status === "sent"}
				onClick={handleClick}
				type="button"
				variant="outline"
			>
				{status === "sending" ? <LoaderCircle className="animate-spin" /> : <Mail />}
				{status === "sent" ? "E-mail odeslán" : "Změnit heslo"}
			</Button>
			{status === "sent" && (
				<p className="text-muted-foreground text-sm">
					Odkaz jsme poslali na <span className="text-foreground">{email}</span>. Platí 1 hodinu.
				</p>
			)}
			{status === "error" && (
				<p className="text-destructive text-sm">
					E-mail se nepodařilo odeslat. Zkuste to prosím znovu.
				</p>
			)}
		</div>
	);
};

export default ChangePassword;
