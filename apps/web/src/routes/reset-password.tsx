import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ResetPasswordForm } from "@/components/login/ResetPasswordForm";

// Better Auth redirects here from the emailed link with ?token=… (or ?error=INVALID_TOKEN).
const searchSchema = z.object({
	token: z.string().optional(),
	error: z.string().optional(),
});

export const Route = createFileRoute("/reset-password")({
	validateSearch: searchSchema,
	component: RouteComponent,
	head: () => ({
		meta: [
			{ title: "Nové heslo | GYM APPLICATION" },
			{ name: "description", content: "Nastavení nového hesla" },
		],
	}),
});

function RouteComponent() {
	const { token, error } = Route.useSearch();
	return (
		<div className="mt-10 flex items-center justify-center">
			<ResetPasswordForm token={error ? undefined : token} />
		</div>
	);
}
