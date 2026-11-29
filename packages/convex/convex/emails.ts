import { Resend } from "@convex-dev/resend";
import { v } from "convex/values";
import { components } from "./_generated/api";
import { internalMutation, type MutationCtx } from "./_generated/server";
import { rateLimiter } from "./rateLimit";

/**
 * Transactional emails sent via Resend (domain jirak.dev).
 * Needs RESEND_API_KEY in the Convex deployment env.
 *
 * Every email goes through `queueEmail`, which enforces the rate limits from rateLimit.ts:
 * - emailPerRecipient: protects a single inbox from being spammed (e.g. "forgot password")
 * - emailPerUser: one account can't send to many different addresses (e.g. "change email")
 * - emailGlobal: daily cap below the Resend plan quota
 * When a limit is hit the email is skipped silently, so the forms don't leak anything.
 */
export const resend = new Resend(components.resend, {
	testMode: false,
});

const FROM = "Gym Tracker <gymtracker@jirak.dev>";
const REPLY_TO = ["jakub@jirak.dev"];

const escapeHtml = (value: string) =>
	value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");

type Layout = {
	title: string;
	paragraphs: string[];
	button?: { label: string; url: string };
	footer: string;
};

// Minimal, inline-styled layout (email clients ignore <style> blocks and external CSS).
const renderHtml = ({ title, paragraphs, button, footer }: Layout) => `<!doctype html>
<html lang="cs">
<body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b;">
	<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:32px 16px;">
		<tr><td align="center">
			<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;padding:32px;">
				<tr><td>
					<p style="margin:0 0 24px;font-size:14px;font-weight:bold;letter-spacing:0.5px;">GYM TRACKER</p>
					<h1 style="margin:0 0 16px;font-size:22px;">${escapeHtml(title)}</h1>
					${paragraphs.map((p) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.5;">${p}</p>`).join("\n")}
					${
						button
							? `<p style="margin:24px 0;"><a href="${escapeHtml(button.url)}" style="display:inline-block;background:#ed782b;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px;">${escapeHtml(button.label)}</a></p>
					<p style="margin:0 0 16px;font-size:13px;line-height:1.5;color:#71717a;">Pokud tlačítko nefunguje, zkopírujte do prohlížeče tento odkaz:<br><a href="${escapeHtml(button.url)}" style="color:#71717a;word-break:break-all;">${escapeHtml(button.url)}</a></p>`
							: ""
					}
					<p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#71717a;">${footer}</p>
				</td></tr>
			</table>
		</td></tr>
	</table>
</body>
</html>`;

const greeting = (name: string) => `Dobrý den${name ? `, ${escapeHtml(name)}` : ""},`;

/**
 * Which daily budget an email draws from (see rateLimit.ts). "security" emails only count
 * towards emailGlobal, so floods of the other categories can't starve them.
 */
type EmailCategory = "passwordReset" | "verification" | "security";

const CATEGORY_LIMIT = {
	passwordReset: "emailPasswordReset",
	verification: "emailVerification",
	security: undefined,
} as const;

type QueueEmailArgs = {
	to: string;
	category: EmailCategory;
	subject: string;
	html: string;
	text: string;
	/** Account that triggered the email; enables the per-user limit. */
	userId?: string;
	/**
	 * Security notifications (e.g. "password changed") must not be blocked by the
	 * per-recipient limit. They still count towards the global cap.
	 */
	skipRecipientLimit?: boolean;
};

/**
 * Rate limit key for an address: SHA-256 hash instead of the plain email, so the rate limiter
 * tables don't store email addresses (also of people who never signed up).
 */
async function recipientKey(email: string) {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email.trim().toLowerCase()));
	return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Checks all applicable limits first and only then consumes them, so a rejected email doesn't use up quota. */
async function queueEmail(
	ctx: MutationCtx,
	{ to, category, subject, html, text, userId, skipRecipientLimit }: QueueEmailArgs
) {
	const categoryLimit = CATEGORY_LIMIT[category];
	const limits = [
		{ name: "emailGlobal" as const, key: undefined },
		...(categoryLimit ? [{ name: categoryLimit, key: undefined }] : []),
		...(skipRecipientLimit ? [] : [{ name: "emailPerRecipient" as const, key: await recipientKey(to) }]),
		...(userId ? [{ name: "emailPerUser" as const, key: userId }] : []),
	];

	for (const { name, key } of limits) {
		const { ok } = await rateLimiter.check(ctx, name, { key });
		if (!ok) {
			console.warn(`Email "${subject}" skipped: rate limit ${name} exceeded`);
			return false;
		}
	}
	for (const { name, key } of limits) {
		await rateLimiter.limit(ctx, name, { key });
	}

	await resend.sendEmail(ctx, { from: FROM, to, replyTo: REPLY_TO, subject, html, text });
	return true;
}

export const sendPasswordReset = internalMutation({
	args: { to: v.string(), name: v.string(), url: v.string() },
	handler: async (ctx, { to, name, url }) => {
		await queueEmail(ctx, {
			category: "passwordReset",
			to,
			subject: "Změna hesla – Gym Tracker",
			html: renderHtml({
				title: "Změna hesla",
				paragraphs: [
					greeting(name),
					"obdrželi jsme žádost o změnu hesla k vašemu účtu v aplikaci Gym Tracker. Nové heslo nastavíte kliknutím na tlačítko níže.",
					"Odkaz platí 1 hodinu a lze ho použít jen jednou. Po změně hesla budete odhlášeni na všech zařízeních.",
				],
				button: { label: "Nastavit nové heslo", url },
				footer: "Pokud jste o změnu hesla nežádali, tento e-mail ignorujte. Vaše heslo zůstane beze změny.",
			}),
			text: `Dobrý den,\n\nobdrželi jsme žádost o změnu hesla k vašemu účtu v aplikaci Gym Tracker. Nové heslo nastavíte na tomto odkazu (platí 1 hodinu):\n\n${url}\n\nPokud jste o změnu hesla nežádali, tento e-mail ignorujte.`,
		});
	},
});

export const sendPasswordChanged = internalMutation({
	args: { to: v.string(), name: v.string() },
	handler: async (ctx, { to, name }) => {
		await queueEmail(ctx, {
			category: "security",
			to,
			skipRecipientLimit: true,
			subject: "Heslo bylo změněno – Gym Tracker",
			html: renderHtml({
				title: "Heslo bylo změněno",
				paragraphs: [
					greeting(name),
					"heslo k vašemu účtu v aplikaci Gym Tracker bylo právě změněno a všechna zařízení byla odhlášena.",
				],
				footer: `Pokud jste heslo neměnili vy, odpovězte prosím na tento e-mail nebo napište na <a href="mailto:${REPLY_TO[0]}" style="color:#71717a;">${REPLY_TO[0]}</a>.`,
			}),
			text: "Dobrý den,\n\nheslo k vašemu účtu v aplikaci Gym Tracker bylo právě změněno a všechna zařízení byla odhlášena.\n\nPokud jste heslo neměnili vy, odpovězte prosím na tento e-mail.",
		});
	},
});

/**
 * Verification link for an email address. Better Auth sends it after sign-up, when a user
 * requests it from the profile, and when changing email (to the NEW address).
 */
export const sendVerifyEmail = internalMutation({
	args: { to: v.string(), name: v.string(), url: v.string(), userId: v.string() },
	handler: async (ctx, { to, name, url, userId }) => {
		await queueEmail(ctx, {
			category: "verification",
			to,
			userId,
			subject: "Potvrďte e-mailovou adresu – Gym Tracker",
			html: renderHtml({
				title: "Potvrďte e-mailovou adresu",
				paragraphs: [
					greeting(name),
					`kliknutím na tlačítko níže potvrdíte, že adresa <strong>${escapeHtml(to)}</strong> patří vám a je e-mailem vašeho účtu v aplikaci Gym Tracker.`,
					"Odkaz platí 1 hodinu.",
				],
				button: { label: "Potvrdit e-mail", url },
				footer: "Pokud jste si účet nezakládali ani o nic nežádali, tento e-mail ignorujte. Nic se nezmění.",
			}),
			text: `Dobrý den,\n\npotvrďte prosím, že adresa ${to} patří vám, na tomto odkazu (platí 1 hodinu):\n\n${url}\n\nPokud jste si účet nezakládali ani o nic nežádali, tento e-mail ignorujte.`,
		});
	},
});

/** Sent to the CURRENT address of a verified account, which has to approve the change first. */
export const sendChangeEmailConfirmation = internalMutation({
	args: { to: v.string(), name: v.string(), newEmail: v.string(), url: v.string(), userId: v.string() },
	handler: async (ctx, { to, name, newEmail, url, userId }) => {
		await queueEmail(ctx, {
			category: "security",
			to,
			userId,
			subject: "Potvrďte změnu e-mailu – Gym Tracker",
			html: renderHtml({
				title: "Změna e-mailu",
				paragraphs: [
					greeting(name),
					`obdrželi jsme žádost o změnu e-mailu vašeho účtu na <strong>${escapeHtml(newEmail)}</strong>. Pokud jste to byli vy, potvrďte změnu tlačítkem níže. Poté vám pošleme ještě ověřovací odkaz na novou adresu.`,
					"Odkaz platí 1 hodinu.",
				],
				button: { label: "Potvrdit změnu e-mailu", url },
				footer: `Pokud jste o změnu nežádali, tento e-mail ignorujte a zvažte změnu hesla. Při podezření na zneužití účtu napište na <a href="mailto:${REPLY_TO[0]}" style="color:#71717a;">${REPLY_TO[0]}</a>.`,
			}),
			text: `Dobrý den,\n\nobdrželi jsme žádost o změnu e-mailu vašeho účtu na ${newEmail}. Pokud jste to byli vy, potvrďte změnu na tomto odkazu (platí 1 hodinu):\n\n${url}\n\nPokud jste o změnu nežádali, tento e-mail ignorujte.`,
		});
	},
});
