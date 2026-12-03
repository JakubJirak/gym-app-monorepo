import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";
import { rateLimiter } from "./rateLimit";
import { assertColor, assertName } from "./validation";

export const getAllFilters = query({
	args: {},
	handler: async (ctx) => {
		let userId: string;
		try {
			const user = await authComponent.getAuthUser(ctx);
			if (!user) {
				return [];
			}

			userId = user._id;
		} catch (error) {
			// Auth timeout or error - return empty results
			console.error("Auth error in getAllFilters:", error);
			return [];
		}

		return await ctx.db
			.query("filters")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.collect();
	},
});

export const addFilter = mutation({
	args: {
		name: v.string(),
		color: v.string(),
	},
	handler: async (ctx, { name, color }) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}

		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "addFilter", { key: userId, throws: true });
		assertName(name, "Název kategorie");
		assertColor(color);

		await ctx.db.insert("filters", {
			name,
			color,
			userId,
		});
	},
});

export const editFilter = mutation({
	args: {
		filterId: v.id("filters"),
		name: v.string(),
		color: v.string(),
	},
	handler: async (ctx, { filterId, name, color }) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}

		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "updateFilter", { key: userId, throws: true });
		assertName(name, "Název kategorie");
		assertColor(color);

		const filter = await ctx.db.get(filterId);
		if (!filter) {
			throw new Error("Filter not found");
		}

		if (filter.userId !== userId) {
			throw new Error("Cannot edit default filter");
		}

		await ctx.db.patch(filterId, {
			name,
			color,
		});
	},
});

export const deleteFilter = mutation({
	args: {
		filterId: v.id("filters"),
	},
	handler: async (ctx, { filterId }) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}

		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "deleteFilter", { key: userId, throws: true });

		const filter = await ctx.db.get(filterId);
		if (!filter) {
			throw new Error("Filter not found");
		}

		if (filter.userId !== userId) {
			throw new Error("Cannot delete default filter");
		}

		// Workouts and routines require a filter, so a filter still in use can't be deleted.
		const usedInWorkout = await ctx.db
			.query("workouts")
			.withIndex("by_filterId", (q) => q.eq("filterId", filterId))
			.first();
		if (usedInWorkout) {
			throw new ConvexError("Kategorii nelze smazat, protože je použitá v tréninku.");
		}
		const routines = await ctx.db
			.query("routines")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.collect();
		const usedInRoutine = routines.find((routine) => routine.filterId === filterId);
		if (usedInRoutine) {
			throw new ConvexError(`Kategorii nelze smazat, protože je použitá v rutině „${usedInRoutine.name}“.`);
		}

		await ctx.db.delete(filterId);
	},
});

export const getFilterSummaries = query({
	args: {},
	returns: v.array(
		v.object({
			_id: v.id("filters"),
			name: v.string(),
			color: v.string(),
		})
	),
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return [];
		}

		const filters = await ctx.db
			.query("filters")
			.withIndex("by_userId", (q) => q.eq("userId", user._id))
			.collect();

		return filters
			.map((filter) => ({
				_id: filter._id,
				name: filter.name,
				color: filter.color,
			}))
			.sort((a, b) => a.name.localeCompare(b.name, "cs"));
	},
});

export const getFiltersWithUsage = query({
	args: {},
	returns: v.array(
		v.object({
			_id: v.id("filters"),
			name: v.string(),
			color: v.string(),
			usageCount: v.number(),
		})
	),
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return [];
		}

		const [filters, workouts] = await Promise.all([
			ctx.db
				.query("filters")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.collect(),
			ctx.db
				.query("workouts")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.collect(),
		]);
		const usageByFilterId = new Map<string, number>();

		for (const workout of workouts) {
			usageByFilterId.set(workout.filterId, (usageByFilterId.get(workout.filterId) ?? 0) + 1);
		}

		return filters
			.map((filter) => ({
				_id: filter._id,
				name: filter.name,
				color: filter.color,
				usageCount: usageByFilterId.get(filter._id) ?? 0,
			}))
			.sort((a, b) => a.name.localeCompare(b.name, "cs"));
	},
});
