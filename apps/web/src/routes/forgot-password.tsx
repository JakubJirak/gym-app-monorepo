import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordForm } from "@/components/login/ForgotPasswordForm";

export const Route = createFileRoute("/forgot-password")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{ title: "Zapomenuté heslo | GYM APPLICATION" },
			{ name: "description", content: "Odeslání odkazu pro nastavení nového hesla" },
		],
	}),
});

function RouteComponent() {
	return (
		<div className="mt-10 flex items-center justify-center">
			<ForgotPasswordForm />
		</div>
	);
}
