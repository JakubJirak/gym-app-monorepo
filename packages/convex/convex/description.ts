import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";
import { rateLimiter } from "./rateLimit";

export const getUserDescription = query({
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
			console.error("Auth error in getUserDescription:", error);
			return null;
		}

		return await ctx.db
			.query("userDescription")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.first();
	},
});

export const addUserDescription = mutation({
	args: {
		description: v.string(),
	},
	handler: async (ctx, { description }) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "updateDescription", { key: userId, throws: true });

		await ctx.db.insert("userDescription", {
			description,
			userId,
		});
	},
});

export const editUserDescription = mutation({
	args: {
		descriptionId: v.id("userDescription"),
		description: v.string(),
	},

	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "updateDescription", { key: userId, throws: true });

		const existing = await ctx.db.get(args.descriptionId);
		if (!existing || existing.userId !== userId) {
			throw new Error("Unauthorized");
		}

		await ctx.db.patch(args.descriptionId, {
			description: args.description,
		});
	},
});
