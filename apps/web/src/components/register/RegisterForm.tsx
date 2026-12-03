import { useForm } from "@tanstack/react-form";
import { Link, linkOptions, useRouter } from "@tanstack/react-router";
import type React from "react";
import { useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { authClient } from "@/lib/auth-client.ts";
import { cn } from "@/lib/utils.ts";

const registerSchema = z
	.object({
		name: z.string().min(1, "Zadejte svoje jméno").max(30, "Jméno je příliš dlouhé"),
		email: z.email("Zadejte platný email").min(1, "Zadejte email").max(60, "Email je příliš dlouhý"),
		password: z.string().min(8, "Heslo musí mít alespoň 8 znamků").max(100, "Heslo je příliš dlouhé"),
		confirmPassword: z.string().min(8, "Potvrďte svoje heslo"),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Hesla se neshodují",
		path: ["confirmPassword"],
	});

export function RegisterForm({ className, ...props }: React.ComponentProps<"div">) {
	const [error, setError] = useState("");
	const router = useRouter();

	const form = useForm({
		defaultValues: {
			name: "",
			email: "",
			password: "",
			confirmPassword: "",
		},
		validators: {
			onChange: registerSchema,
		},
		onSubmit: async ({ value }) => {
			await authClient.signUp.email(
				{
					name: value.name,
					email: value.email,
					password: value.password,
					// Verification email is sent right after sign-up; the link leads back to the profile.
					callbackURL: `${window.location.origin}/profil?email=overen`,
				},
				{
					onSuccess: async () => {
						await router.invalidate();
						router.navigate({ to: linkOptions({ to: "/login" }).to });
					},
					onError: (ctx) => {
						setError(ctx.error.message);
					},
				}
			);
		},
	});

	return (
		<div className={cn("m flex w-[min(480px,90%)] flex-col gap-6", className)} {...props}>
			<Card>
				<CardHeader>
					<CardTitle className="text-center text-xl md:text-2xl">Vytvořit účet</CardTitle>
				</CardHeader>
				<CardContent>
					<form
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
					>
						<div className="flex flex-col gap-6">
							<form.Field name="name">
								{(field) => (
									<div className="grid gap-2">
										<Label className="text-base" htmlFor={field.name}>
											Uživatelské jméno
										</Label>
										<Input
											id={field.name}
											name={field.name}
											onChange={(e) => field.handleChange(e.target.value)}
											required
											type="text"
											value={field.state.value}
										/>
										{field.state.meta.isTouched && !field.state.meta.isValid ? (
											<p className="text-destructive-foreground text-sm">
												{field.state.meta.errors[0]?.message}
											</p>
										) : null}
									</div>
								)}
							</form.Field>
							<form.Field name="email">
								{(field) => (
									<div className="grid gap-2">
										<Label className="text-base" htmlFor={field.name}>
											Email
										</Label>
										<Input
											id={field.name}
											name={field.name}
											onChange={(e) => field.handleChange(e.target.value)}
											required
											type="text"
											value={field.state.value}
										/>
										{field.state.meta.isTouched && !field.state.meta.isValid ? (
											<p className="text-destructive-foreground text-sm">
												{field.state.meta.errors[0]?.message}
											</p>
										) : null}
									</div>
								)}
							</form.Field>
							<form.Field name="password">
								{(field) => (
									<div className="grid gap-2">
										<Label className="text-base" htmlFor={field.name}>
											Heslo
										</Label>
										<Input
											id={field.name}
											name={field.name}
											onChange={(e) => field.handleChange(e.target.value)}
											required
											type="password"
											value={field.state.value}
										/>
										{field.state.meta.isTouched && !field.state.meta.isValid ? (
											<p className="text-destructive-foreground text-sm">
												{field.state.meta.errors[0]?.message}
											</p>
										) : null}
									</div>
								)}
							</form.Field>
							<form.Field name="confirmPassword">
								{(field) => (
									<div className="grid gap-2">
										<Label className="text-base" htmlFor={field.name}>
											Potvrďte svoje heslo
										</Label>
										<Input
											id={field.name}
											name={field.name}
											onChange={(e) => field.handleChange(e.target.value)}
											required
											type="password"
											value={field.state.value}
										/>
										{field.state.meta.isTouched && !field.state.meta.isValid ? (
											<p className="text-destructive-foreground text-sm">
												{field.state.meta.errors[0]?.message}
											</p>
										) : null}
									</div>
								)}
							</form.Field>

							<form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
								{([canSubmit, isSubmitting]) => (
									<div className="flex flex-col gap-2">
										<Button
											className="w-full cursor-pointer text-base"
											disabled={!canSubmit}
											type="submit"
										>
											{isSubmitting ? "Vytváření účtu..." : "Vytvořit účet"}
										</Button>
										<p className="text-center text-muted-foreground text-xs">
											Vytvořením účtu souhlasíte s{" "}
											<Link
												className="underline underline-offset-4"
												to="/podminky-uziti"
											>
												podmínkami užití
											</Link>{" "}
											a berete na vědomí{" "}
											<Link
												className="underline underline-offset-4"
												to="/ochrana-osobnich-udaju"
											>
												zásady ochrany osobních údajů
											</Link>
											.
										</p>
									</div>
								)}
							</form.Subscribe>
						</div>
						<div className="mt-4 text-center text-sm">
							<a className="underline underline-offset-4" href="/login">
								Zpět na přihlášení
							</a>
						</div>
					</form>
					{error !== "" && <p className="mt-5 text-center text-destructive-foreground">{error}</p>}
				</CardContent>
			</Card>
		</div>
	);
}
