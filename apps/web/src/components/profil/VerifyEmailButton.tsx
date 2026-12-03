import { LoaderCircle, MailCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { authClient } from "@/lib/auth-client.ts";

/** Where Better Auth sends the user after clicking the verification link. */
export const verifyEmailCallbackURL = () => `${window.location.origin}/profil?email=overen`;

type VerifyEmailButtonProps = {
	email: string;
	label?: string;
	size?: "default" | "sm";
};

/** Sends (or re-sends) the verification email to the signed-in user's current address. */
const VerifyEmailButton = ({ email, label = "Ověřit e-mail", size = "default" }: VerifyEmailButtonProps) => {
	const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

	const handleClick = async () => {
		setStatus("sending");
		const { error } = await authClient.sendVerificationEmail({ email, callbackURL: verifyEmailCallbackURL() });
		setStatus(error ? "error" : "sent");
	};

	return (
		<div className="space-y-2">
			<Button
				disabled={status === "sending" || status === "sent"}
				onClick={handleClick}
				size={size}
				type="button"
				variant="outline"
			>
				{status === "sending" ? <LoaderCircle className="animate-spin" /> : <MailCheck />}
				{status === "sent" ? "E-mail odeslán" : label}
			</Button>
			{status === "sent" && (
				<p className="text-muted-foreground text-sm">
					Ověřovací odkaz jsme poslali na <span className="text-foreground">{email}</span>. Platí 1
					hodinu.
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

export default VerifyEmailButton;
