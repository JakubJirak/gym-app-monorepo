import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";
import { recordLegacyWeight } from "./bodyWeights";
import { rateLimiter } from "./rateLimit";
import { validateLegacyNumberString } from "./validation";

export const getUserWeight = query({
	args: {},
	handler: async (ctx) => {
		let userId: string;
		try {
			const user = await authComponent.getAuthUser(ctx);
			if (!user) {
				return null;
			}
			userId = user._id;
		} catch (error) {
			// Auth timeout or error - return null
			console.error("Auth error in getUserWeight:", error);
			return null;
		}

		return await ctx.db
			.query("userWeights")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.first();
	},
});

export const addUserWeight = mutation({
	args: {
		weight: v.string(),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "addUserWeight", { key: userId, throws: true });

		const weight = validateLegacyNumberString(args.weight, "Weight");

		// Upsert: a user has at most one weight row.
		const existing = await ctx.db
			.query("userWeights")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.first();
		// Keep the body weight history in sync (released app versions only write here).
		await recordLegacyWeight(ctx, userId, weight);
		if (existing) {
			await ctx.db.patch(existing._id, { weight });
			return "Weight updated successfully";
		}

		await ctx.db.insert("userWeights", { userId, weight });

		return "Weight added successfully";
	},
});

export const updateUserWeight = mutation({
	args: {
		weightId: v.id("userWeights"),
		changeWeight: v.string(), // očekává číslo jako vstupní parametr
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "updateUserWeight", { key: userId, throws: true });

		const weightRecord = await ctx.db.get(args.weightId);
		if (!weightRecord) {
			throw new Error("Weight record not found");
		}
		if (weightRecord.userId !== userId) {
			throw new Error("Unauthorized");
		}

		const weight = validateLegacyNumberString(args.changeWeight, "Weight");
		await ctx.db.patch(args.weightId, { weight });
		// Keep the body weight history in sync (released app versions only write here).
		await recordLegacyWeight(ctx, userId, weight);

		return "Weight updated successfully";
	},
});
