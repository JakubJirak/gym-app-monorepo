import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, type MutationCtx, mutation, query } from "./_generated/server";
import { authComponent } from "./auth";
import { rateLimiter } from "./rateLimit";

/**
 * Body weight history: one entry per user and day (a second entry for the same day
 * overwrites it). The latest entry is mirrored into the legacy `userWeights` table, which
 * the released mobile app and the "x BW" calculations still read. Legacy writes to
 * `userWeights` (addUserWeight / updateUserWeight / profile.setUserWeight) record an entry
 * for today via `recordLegacyWeight`, so both stay in sync.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MIN_WEIGHT = 10;
const MAX_WEIGHT = 500;
const BATCH_SIZE = 200;

const isoDate = (timestamp: number) => new Date(timestamp).toISOString().slice(0, 10);

const validateDate = (date: string) => {
	if (!ISO_DATE_REGEX.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
		throw new ConvexError("Neplatné datum");
	}
	// The client sends its local date; allow one day ahead for time zones east of UTC.
	if (date > isoDate(Date.now() + DAY_MS)) {
		throw new ConvexError("Váhu nelze zapsat do budoucnosti");
	}
};

const normalizeWeight = (weight: number) => {
	if (!Number.isFinite(weight) || weight < MIN_WEIGHT || weight > MAX_WEIGHT) {
		throw new ConvexError(`Váha musí být mezi ${MIN_WEIGHT} a ${MAX_WEIGHT} kg`);
	}
	return Math.round(weight * 10) / 10;
};

/** Mirrors the latest history entry into the legacy `userWeights` row (or removes it). */
async function syncLegacyWeight(ctx: MutationCtx, userId: string) {
	const [latestEntry, legacy] = await Promise.all([
		ctx.db
			.query("bodyWeights")
			.withIndex("by_userId_date", (q) => q.eq("userId", userId))
			.order("desc")
			.first(),
		ctx.db
			.query("userWeights")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.first(),
	]);

	if (!latestEntry) {
		if (legacy) {
			await ctx.db.delete(legacy._id);
		}
		return;
	}
	const weight = latestEntry.weight.toString();
	if (legacy) {
		if (legacy.weight !== weight) {
			await ctx.db.patch(legacy._id, { weight });
		}
		return;
	}
	await ctx.db.insert("userWeights", { userId, weight });
}

async function upsertEntry(ctx: MutationCtx, userId: string, date: string, weight: number) {
	const existing = await ctx.db
		.query("bodyWeights")
		.withIndex("by_userId_date", (q) => q.eq("userId", userId).eq("date", date))
		.unique();
	if (existing) {
		await ctx.db.patch(existing._id, { weight });
		return existing._id;
	}
	return await ctx.db.insert("bodyWeights", { userId, date, weight });
}

/**
 * Called by the legacy weight mutations (which only know "current weight"): records the value
 * as today's history entry. Today = UTC date, as the old clients don't send their local date.
 */
export async function recordLegacyWeight(ctx: MutationCtx, userId: string, weight: string) {
	const value = Number(weight);
	if (!Number.isFinite(value)) {
		return;
	}
	await upsertEntry(ctx, userId, isoDate(Date.now()), Math.round(value * 10) / 10);
}

const entryValidator = v.object({
	_id: v.id("bodyWeights"),
	date: v.string(),
	weight: v.number(),
});

/** History in ascending date order; `from` / `to` (YYYY-MM-DD, inclusive) limit it to a period. */
export const list = query({
	args: { from: v.optional(v.string()), to: v.optional(v.string()) },
	returns: v.array(entryValidator),
	handler: async (ctx, { from, to }) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return [];
		}
		// One entry per day keeps this bounded (~365 per year).
		const entries = await ctx.db
			.query("bodyWeights")
			.withIndex("by_userId_date", (q) => {
				const byUser = q.eq("userId", user._id);
				if (from && to) {
					return byUser.gte("date", from).lte("date", to);
				}
				if (from) {
					return byUser.gte("date", from);
				}
				return to ? byUser.lte("date", to) : byUser;
			})
			.take(5000);
		return entries.map(({ _id, date, weight }) => ({ _id, date, weight }));
	},
});

/** Date of the oldest entry, so the UI knows how far back the month navigation can go. */
export const earliestDate = query({
	args: {},
	returns: v.union(v.string(), v.null()),
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return null;
		}
		const entry = await ctx.db
			.query("bodyWeights")
			.withIndex("by_userId_date", (q) => q.eq("userId", user._id))
			.first();
		return entry?.date ?? null;
	},
});

/** Latest entry only (current weight), so screens don't need the whole history. */
export const latest = query({
	args: {},
	returns: v.union(entryValidator, v.null()),
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return null;
		}
		const entry = await ctx.db
			.query("bodyWeights")
			.withIndex("by_userId_date", (q) => q.eq("userId", user._id))
			.order("desc")
			.first();
		return entry ? { _id: entry._id, date: entry.date, weight: entry.weight } : null;
	},
});

/** History newest first, page by page (for the history screen, loaded on demand). */
export const listPage = query({
	args: { paginationOpts: paginationOptsValidator },
	handler: async (ctx, { paginationOpts }) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return { page: [], isDone: true, continueCursor: "" };
		}
		const result = await ctx.db
			.query("bodyWeights")
			.withIndex("by_userId_date", (q) => q.eq("userId", user._id))
			.order("desc")
			.paginate(paginationOpts);
		return {
			...result,
			page: result.page.map(({ _id, date, weight }) => ({ _id, date, weight })),
		};
	},
});

/** Adds or overwrites the entry for the given day. */
export const upsert = mutation({
	args: { date: v.string(), weight: v.number() },
	returns: v.id("bodyWeights"),
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		await rateLimiter.limit(ctx, "upsertBodyWeight", { key: user._id, throws: true });

		validateDate(args.date);
		const weight = normalizeWeight(args.weight);

		const id = await upsertEntry(ctx, user._id, args.date, weight);
		await syncLegacyWeight(ctx, user._id);
		return id;
	},
});

export const remove = mutation({
	args: { entryId: v.id("bodyWeights") },
	returns: v.null(),
	handler: async (ctx, { entryId }) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		await rateLimiter.limit(ctx, "deleteBodyWeight", { key: user._id, throws: true });

		const entry = await ctx.db.get(entryId);
		if (!entry || entry.userId !== user._id) {
			throw new Error("Unauthorized");
		}
		await ctx.db.delete(entryId);
		await syncLegacyWeight(ctx, user._id);
		return null;
	},
});

/**
 * One-off migration: every user with a legacy `userWeights` value and no history gets it as
 * the first history entry (dated today). Run with: npx convex run bodyWeights:backfillFromLegacy
 */
export const backfillFromLegacy = internalMutation({
	args: { cursor: v.optional(v.union(v.string(), v.null())) },
	returns: v.null(),
	handler: async (ctx, { cursor }) => {
		const page = await ctx.db.query("userWeights").paginate({ numItems: BATCH_SIZE, cursor: cursor ?? null });

		let created = 0;
		for (const legacy of page.page) {
			const hasHistory = await ctx.db
				.query("bodyWeights")
				.withIndex("by_userId_date", (q) => q.eq("userId", legacy.userId))
				.first();
			const value = Number(legacy.weight);
			if (hasHistory || !Number.isFinite(value)) {
				continue;
			}
			await ctx.db.insert("bodyWeights", {
				userId: legacy.userId,
				date: isoDate(Date.now()),
				weight: Math.round(value * 10) / 10,
			});
			created += 1;
		}
		console.log(`Backfilled ${created} body weight entries`);

		if (!page.isDone) {
			await ctx.scheduler.runAfter(0, internal.bodyWeights.backfillFromLegacy, {
				cursor: page.continueCursor,
			});
		}
		return null;
	},
});
