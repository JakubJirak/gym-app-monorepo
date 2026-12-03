import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";
import { recordLegacyWeight } from "./bodyWeights";
import { rateLimiter } from "./rateLimit";
import { normalizeDescription, normalizeNumber } from "./validation";

export const getProfileOverview = query({
	args: {},
	returns: v.union(
		v.object({
			account: v.object({
				name: v.string(),
				email: v.string(),
				emailVerified: v.boolean(),
				createdAt: v.number(),
			}),
			description: v.union(
				v.object({
					_id: v.id("userDescription"),
					value: v.string(),
				}),
				v.null()
			),
			weight: v.union(
				v.object({
					_id: v.id("userWeights"),
					value: v.string(),
				}),
				v.null()
			),
			goals: v.union(
				v.object({
					_id: v.id("userGoals"),
					squat: v.string(),
					bench: v.string(),
					deadlift: v.string(),
				}),
				v.null()
			),
		}),
		v.null()
	),
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return null;
		}

		const [description, weight, goals] = await Promise.all([
			ctx.db
				.query("userDescription")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.first(),
			ctx.db
				.query("userWeights")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.first(),
			ctx.db
				.query("userGoals")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.first(),
		]);

		return {
			account: {
				name: user.name,
				email: user.email,
				emailVerified: user.emailVerified,
				createdAt: user.createdAt,
			},
			description: description
				? {
						_id: description._id,
						value: description.description,
					}
				: null,
			weight: weight
				? {
						_id: weight._id,
						value: weight.weight,
					}
				: null,
			goals: goals
				? {
						_id: goals._id,
						squat: goals.squat,
						bench: goals.bench,
						deadlift: goals.deadlift,
					}
				: null,
		};
	},
});

export const setUserDescription = mutation({
	args: {
		description: v.string(),
	},
	// null when the description was removed (empty text = "no description").
	returns: v.union(v.id("userDescription"), v.null()),
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new ConvexError("Unauthorized");
		}

		await rateLimiter.limit(ctx, "updateDescription", { key: user._id, throws: true });

		const current = await ctx.db
			.query("userDescription")
			.withIndex("by_userId", (q) => q.eq("userId", user._id))
			.first();

		if (args.description.trim() === "") {
			if (current) {
				await ctx.db.delete(current._id);
			}
			return null;
		}

		const description = normalizeDescription(args.description);

		if (current) {
			await ctx.db.patch(current._id, { description });
			return current._id;
		}

		return await ctx.db.insert("userDescription", {
			userId: user._id,
			description,
		});
	},
});

export const setUserWeight = mutation({
	args: {
		weight: v.string(),
	},
	returns: v.id("userWeights"),
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new ConvexError("Unauthorized");
		}

		const current = await ctx.db
			.query("userWeights")
			.withIndex("by_userId", (q) => q.eq("userId", user._id))
			.first();
		await rateLimiter.limit(ctx, current ? "updateUserWeight" : "addUserWeight", {
			key: user._id,
			throws: true,
		});

		const weight = normalizeNumber(args.weight, "Weight");
		// Keep the body weight history in sync (the web profile still writes here).
		await recordLegacyWeight(ctx, user._id, weight);
		if (current) {
			await ctx.db.patch(current._id, { weight });
			return current._id;
		}

		return await ctx.db.insert("userWeights", {
			userId: user._id,
			weight,
		});
	},
});

export const setUserGoals = mutation({
	args: {
		squat: v.string(),
		bench: v.string(),
		deadlift: v.string(),
	},
	returns: v.id("userGoals"),
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new ConvexError("Unauthorized");
		}

		const current = await ctx.db
			.query("userGoals")
			.withIndex("by_userId", (q) => q.eq("userId", user._id))
			.first();
		await rateLimiter.limit(ctx, current ? "updateUserGoal" : "addUserGoal", {
			key: user._id,
			throws: true,
		});

		const goals = {
			squat: normalizeNumber(args.squat, "Squat"),
			bench: normalizeNumber(args.bench, "Bench"),
			deadlift: normalizeNumber(args.deadlift, "Deadlift"),
		};

		if (current) {
			await ctx.db.patch(current._id, goals);
			return current._id;
		}

		return await ctx.db.insert("userGoals", {
			userId: user._id,
			...goals,
		});
	},
});

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const getMobileProfileOverview = query({
	// Dates come from the device so "today" and "this month" follow the user's time zone.
	// Optional: the released app (<= 1.3.0) calls this without arguments, so fall back to UTC.
	args: {
		today: v.optional(v.string()),
		monthStart: v.optional(v.string()),
	},
	returns: v.union(
		v.object({
			name: v.string(),
			description: v.union(v.string(), v.null()),
			weight: v.union(v.string(), v.null()),
			workoutCount: v.number(),
			workoutsThisMonth: v.number(),
		}),
		v.null()
	),
	handler: async (ctx, args) => {
		const today = args.today ?? new Date().toISOString().slice(0, 10);
		const monthStart = args.monthStart ?? `${today.slice(0, 8)}01`;
		if (!(ISO_DATE_REGEX.test(today) && ISO_DATE_REGEX.test(monthStart))) {
			throw new ConvexError("Invalid date");
		}
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return null;
		}

		const [description, latestBodyWeight, legacyWeight, workouts] = await Promise.all([
			ctx.db
				.query("userDescription")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.first(),
			ctx.db
				.query("bodyWeights")
				.withIndex("by_userId_date", (q) => q.eq("userId", user._id))
				.order("desc")
				.first(),
			ctx.db
				.query("userWeights")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.first(),
			ctx.db
				.query("workouts")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.collect(),
		]);
		const workoutDates = workouts.map((workout) => workout.workoutDate);

		return {
			name: user.name,
			description: description?.description ?? null,
			// String for compatibility with released app versions (they show it as "<weight> kg").
			weight: latestBodyWeight ? latestBodyWeight.weight.toString() : (legacyWeight?.weight ?? null),
			workoutCount: workouts.length,
			workoutsThisMonth: workoutDates.filter((date) => date >= monthStart && date <= today).length,
		};
	},
});
