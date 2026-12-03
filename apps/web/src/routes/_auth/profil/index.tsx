import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";
import { Suspense } from "react";
import { z } from "zod";
import Header from "@/components/Header.tsx";
import ChangePassword from "@/components/profil/ChangePassword";
import DeleteAccount from "@/components/profil/DeleteAccount";
import ExportData from "@/components/profil/ExportData";
import UserAccInfo from "@/components/profil/UserAccInfo";
import UserDescription from "@/components/profil/UserDescription";
import UserSetGoals from "@/components/profil/UserSetGoals";
import UserWeightLink from "@/components/profil/UserWeightLink";
import { Separator } from "@/components/ui/separator";
import { api } from "../../../../../../packages/convex/convex/_generated/api";

// Set by Better Auth when the user comes back from an email verification / confirmation link.
const searchSchema = z.object({
	email: z.enum(["zmenen", "overen"]).optional(),
	error: z.string().optional(),
});

export const Route = createFileRoute("/_auth/profil/")({
	validateSearch: searchSchema,
	component: RouteComponent,
	head: () => ({
		meta: [
			{ title: "Profil | GYM APPLICATION" },
			{ name: "description", content: "Informace o profilu uživatele" },
		],
	}),
});

function RouteComponent() {
	return (
		<>
			<Header page="PROFIL" />
			<Suspense fallback={<ProfileLoading />}>
				<ProfileContent />
			</Suspense>
		</>
	);
}

function ProfileContent() {
	const { data: profile } = useSuspenseQuery(convexQuery(api.profile.getProfileOverview, {}));

	if (!profile) {
		return <p className="py-8 text-center text-muted-foreground">Profil se nepodařilo načíst.</p>;
	}

	return (
		<div className="mx-auto w-[90%] max-w-125 space-y-4 pb-8">
			<EmailLinkResult email={profile.account.email} />
			<Separator />
			<UserAccInfo account={profile.account} />
			<Separator />
			<ChangePassword email={profile.account.email} />
			<Separator />
			<UserDescription description={profile.description} />
			<Separator />
			<UserWeightLink weight={profile.weight?.value ?? null} />
			<Separator />
			<UserSetGoals goals={profile.goals} />
			<Separator />
			<ExportData />
			<Separator />
			<DeleteAccount />
		</div>
	);
}

function EmailLinkResult({ email }: { email: string }) {
	const search = Route.useSearch();
	if (search.error) {
		return (
			<p className="rounded-md border border-destructive/50 p-3 text-destructive text-sm">
				Odkaz je neplatný nebo vypršel. Požádejte o změnu e-mailu znovu.
			</p>
		);
	}
	if (search.email === "overen") {
		return (
			<p className="rounded-md border border-green-600/50 p-3 text-sm">
				Hotovo, e-mail <strong>{email}</strong> je ověřený.
			</p>
		);
	}
	if (search.email === "zmenen") {
		return (
			<p className="rounded-md border border-orange/50 p-3 text-sm">
				Odkaz byl potvrzen. E-mail vašeho účtu je nyní <strong>{email}</strong>. Pokud jste právě
				schvalovali změnu ze současné adresy, dokončete ji odkazem, který jsme poslali na nový e-mail.
			</p>
		);
	}
	return null;
}

function ProfileLoading() {
	return (
		<div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
			<LoaderCircle className="animate-spin" />
			<span>Načítám profil…</span>
		</div>
	);
}
