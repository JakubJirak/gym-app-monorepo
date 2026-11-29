import { Link } from "@tanstack/react-router";
import VerifyEmailButton from "@/components/profil/VerifyEmailButton";

/** Gentle reminder for accounts with an unverified email. Verification is optional, nothing is blocked. */
const VerifyEmailBanner = ({ email }: { email: string }) => (
	<div className="mx-auto mb-4 w-[90%] max-w-125 space-y-3 rounded-md border border-orange/50 p-3 text-sm">
		<p>
			Ověřte prosím svůj e-mail <strong>{email}</strong>. Po registraci jsme vám poslali odkaz, případně si
			můžete poslat nový. Ověření pomůže při obnově hesla a ochraně účtu.
		</p>
		<div className="flex flex-wrap items-start gap-3">
			<VerifyEmailButton email={email} label="Poslat odkaz znovu" size="sm" />
			<Link className="py-1.5 text-muted-foreground underline underline-offset-4" to="/profil">
				Změnit e-mail v profilu
			</Link>
		</div>
	</div>
);

export default VerifyEmailBanner;
