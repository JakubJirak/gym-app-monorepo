import { createFileRoute } from "@tanstack/react-router";
import Header from "@/components/Header.tsx";
import Navigation from "@/components/menu/Navigation";
import VerifyEmailBanner from "@/components/menu/VerifyEmailBanner";
import { authClient } from "@/lib/auth-client.ts";

export const Route = createFileRoute("/_auth/menu/")({
	component: RouteComponent,
	head: () => ({
		meta: [{ title: "Menu | GYM APPLICATION" }, { name: "description", content: "Menu s funkcemi aplikace" }],
	}),
});

function RouteComponent() {
	const { data: session } = authClient.useSession();
	if (!session) {
		return null;
	}

	return (
		<>
			<Header page="MENU" />
			{!session.user.emailVerified && <VerifyEmailBanner email={session.user.email} />}
			<Navigation />
		</>
	);
}
