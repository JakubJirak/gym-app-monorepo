import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";
import { rateLimiter } from "./rateLimit";
import { validateLegacyNumberString } from "./validation";

export const getUserGoals = query({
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
			console.error("Auth error in getUserGoals:", error);
			return null;
		}

		return await ctx.db
			.query("userGoals")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.first();
	},
});

export const addUserGoals = mutation({
	args: {
		bench: v.string(),
		squat: v.string(),
		deadlift: v.string(),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new ConvexError("Unauthorized");
		}
		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "addUserGoal", { key: userId, throws: true });

		const goals = {
			bench: validateLegacyNumberString(args.bench, "Bench"),
			squat: validateLegacyNumberString(args.squat, "Squat"),
			deadlift: validateLegacyNumberString(args.deadlift, "Deadlift"),
		};

		// Upsert: a user has at most one goals row.
		const existing = await ctx.db
			.query("userGoals")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.first();
		if (existing) {
			await ctx.db.patch(existing._id, goals);
			return "Goals updated successfully";
		}

		await ctx.db.insert("userGoals", { userId, ...goals });

		return "Goals added successfully";
	},
});

export const updateUserGoals = mutation({
	args: {
		goalId: v.id("userGoals"),
		bench: v.string(),
		squat: v.string(),
		deadlift: v.string(),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new ConvexError("Unauthorized");
		}
		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "updateUserGoal", { key: userId, throws: true });

		const goal = await ctx.db.get(args.goalId);
		if (!goal) {
			throw new Error("Goals not found");
		}
		if (goal.userId !== userId) {
			throw new Error("Unauthorized");
		}

		await ctx.db.patch(args.goalId, {
			bench: validateLegacyNumberString(args.bench, "Bench"),
			squat: validateLegacyNumberString(args.squat, "Squat"),
			deadlift: validateLegacyNumberString(args.deadlift, "Deadlift"),
		});

		return "Goals updated successfully";
	},
});
