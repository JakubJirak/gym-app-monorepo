import { type AuthFunctions, createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth";
import { components, internal } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import { query } from "./_generated/server";
import authConfig from "./auth.config";
import authSchema from "./betterAuth/schema";

const siteUrl = process.env.SITE_URL as string;

// const logAuthMessage = (message: string) => {
// 	globalThis.console?.log(message);
// };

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
		// Configure simple, non-verified email/password to get started
		emailAndPassword: {
			enabled: true,
			requireEmailVerification: false,
			// sendResetPassword: ({ user, url, token }) => {
			// 	logAuthMessage(
			// 		[
			// 			"[auth] Password reset requested",
			// 			`email: ${user.email}`,
			// 			`token: ${token}`,
			// 			`resetUrl: ${url}`,
			// 		].join("\n")
			// 	);
			// },
			// onPasswordReset: ({ user }) => {
			// 	logAuthMessage(`[auth] Password updated for ${user.email}`);
			// },
		},
		user: {
			deleteUser: {
				enabled: true,
			},
		},
		plugins: [convex({ authConfig })],
	});
};

export const getCurrentUser = query({
	args: {},
	handler: async (ctx) => authComponent.getAuthUser(ctx),
});
