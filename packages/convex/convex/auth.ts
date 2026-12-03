import { expo } from "@better-auth/expo";
import { type AuthFunctions, createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { requireRunMutationCtx } from "@convex-dev/better-auth/utils";
import { betterAuth } from "better-auth";
import { components, internal } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import { query } from "./_generated/server";
import authConfig from "./auth.config";
import authSchema from "./betterAuth/schema";

const siteUrl = process.env.SITE_URL as string;

// The component client has methods needed for integrating Convex with Better Auth,
// as well as helper methods for general use.
const authFunctions: AuthFunctions = internal.auth;

export const authComponent = createClient<DataModel, typeof authSchema>(components.betterAuth, {
	local: {
		schema: authSchema,
	},
	authFunctions,
	triggers: {
		user: {
			// Account deleted (Better Auth already removed user, sessions and accounts) ->
			// delete all app data of the user in the background.
			onDelete: async (ctx, user) => {
				await ctx.scheduler.runAfter(0, internal.userData.deleteAllUserData, { userId: user._id });
			},
		},
	},
});

export const { onCreate, onUpdate, onDelete } = authComponent.triggersApi();

export const createAuth = (ctx: GenericCtx<DataModel>, { optionsOnly } = { optionsOnly: false }) => {
	return betterAuth({
		// disable logging when createAuth is called just to generate options.
		// this is not required, but there's a lot of noise in logs without it.
		logger: {
			disabled: optionsOnly,
		},
		trustedOrigins: [
			siteUrl,
			"gymappmobile://",
			"expo://",
			"mobile://",
			"exp://",
			"http://localhost:3000",
			"http://localhost:8081",
		],
		baseURL: siteUrl,
		database: authComponent.adapter(ctx),
		emailAndPassword: {
			enabled: true,
			requireEmailVerification: false,
			resetPasswordTokenExpiresIn: 60 * 60, // 1 hour
			// A password reset (also used for "change password" in the profile) logs out all devices.
			revokeSessionsOnPasswordReset: true,
			sendResetPassword: async ({ user, url }) => {
				await requireRunMutationCtx(ctx).runMutation(internal.emails.sendPasswordReset, {
					to: user.email,
					name: user.name,
					url,
				});
			},
			onPasswordReset: async ({ user }) => {
				await requireRunMutationCtx(ctx).runMutation(internal.emails.sendPasswordChanged, {
					to: user.email,
					name: user.name,
				});
			},
		},
		emailVerification: {
			expiresIn: 60 * 60, // 1 hour
			// New users get a verification email right after sign-up. Verification is NOT required
			// to use the app (requireEmailVerification: false), it only marks the account as verified.
			// Existing users can request it from their profile. Also used for email changes.
			sendOnSignUp: true,
			autoSignInAfterVerification: true,
			sendVerificationEmail: async ({ user, url }) => {
				await requireRunMutationCtx(ctx).runMutation(internal.emails.sendVerifyEmail, {
					to: user.email,
					name: user.name,
					url,
					userId: user.id,
				});
			},
		},
		user: {
			deleteUser: {
				enabled: true,
			},
			changeEmail: {
				enabled: true,
				// Never enable `updateEmailWithoutVerification`: the new address must always be verified.
				// Verified accounts additionally have to approve the change from their current address.
				sendChangeEmailConfirmation: async ({ user, newEmail, url }) => {
					await requireRunMutationCtx(ctx).runMutation(
						internal.emails.sendChangeEmailConfirmation,
						{
							to: user.email,
							name: user.name,
							newEmail,
							url,
							userId: user.id,
						}
					);
				},
			},
		},
		plugins: [
			// The mobile app sends `expo-origin` instead of `Origin`; this maps it so Better Auth's
			// origin check (CSRF protection) passes for authenticated requests from the app
			// (update user, change email, delete account, ...). `gymappmobile://` is a trusted origin.
			expo(),
			convex({ authConfig }),
		],
	});
};

export const getCurrentUser = query({
	args: {},
	handler: async (ctx) => authComponent.safeGetAuthUser(ctx),
});
