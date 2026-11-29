import { v } from "convex/values";
import { components, internal } from "./_generated/api";
import { internalMutation } from "./_generated/server";

/**
 * Data retention jobs (see crons.ts). Keeps what the privacy policy promises:
 * - expired sessions (with IP address and user agent) are deleted at most 1 day after expiry
 * - expired verification records (password reset / email verification) likewise
 * - sent emails (address, content incl. links) are kept for 7 days only
 */

const BATCH_SIZE = 200;
const DAY_MS = 24 * 60 * 60 * 1000;
export const SENT_EMAIL_RETENTION_MS = 7 * DAY_MS;

const authModel = v.union(v.literal("session"), v.literal("verification"));

/** Deletes expired rows of a Better Auth table in batches, re-scheduling itself until done. */
export const deleteExpiredAuthRecords = internalMutation({
	args: { model: authModel },
	handler: async (ctx, { model }) => {
		const result = await ctx.runMutation(components.betterAuth.adapter.deleteMany, {
			input: {
				model,
				where: [{ field: "expiresAt", operator: "lt", value: Date.now() }],
			},
			paginationOpts: { numItems: BATCH_SIZE, cursor: null },
		});

		if (result.count === BATCH_SIZE) {
			await ctx.scheduler.runAfter(0, internal.maintenance.deleteExpiredAuthRecords, { model });
		}
		if (result.count > 0) {
			console.log(`Deleted ${result.count} expired ${model} record(s)`);
		}
	},
});

export const dailyCleanup = internalMutation({
	args: {},
	handler: async (ctx) => {
		await ctx.scheduler.runAfter(0, internal.maintenance.deleteExpiredAuthRecords, { model: "session" });
		await ctx.scheduler.runAfter(0, internal.maintenance.deleteExpiredAuthRecords, { model: "verification" });
		// `cleanupOldEmails` only removes emails "finalized" by the Resend delivery webhook, which
		// we don't use, so sent emails would stay forever. `cleanupAbandonedEmails` deletes every
		// email older than the given age regardless of its status, which is what we want.
		await ctx.scheduler.runAfter(0, components.resend.lib.cleanupAbandonedEmails, {
			olderThan: SENT_EMAIL_RETENTION_MS,
		});
	},
});
