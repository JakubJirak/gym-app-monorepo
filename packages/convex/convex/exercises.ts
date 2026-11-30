import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { type MutationCtx, mutation, query } from "./_generated/server";
import { authComponent } from "./auth";
import { rateLimiter } from "./rateLimit";
import { assertName } from "./validation";

/**
 * Removes an exercise from all of the user's routines and renumbers the remaining exercises,
 * because moveUp/moveDown in routineExercises.ts rely on a gapless `order` (0, 1, 2, ...).
 */
async function removeExerciseFromRoutines(ctx: MutationCtx, userId: string, exerciseId: Id<"exercises">) {
	const routines = await ctx.db
		.query("routines")
		.withIndex("by_userId", (q) => q.eq("userId", userId))
		.collect();

	for (const routine of routines) {
		const routineExercises = await ctx.db
			.query("routinesExercises")
			.withIndex("by_routineId", (q) => q.eq("routineId", routine._id))
			.collect();
		if (!routineExercises.some((re) => re.exerciseId === exerciseId)) {
			continue;
		}

		const remaining = routineExercises
			.sort((a, b) => a.order - b.order)
			.filter((re) => re.exerciseId !== exerciseId);
		for (const re of routineExercises) {
			if (re.exerciseId === exerciseId) {
				await ctx.db.delete(re._id);
			}
		}
		for (const [index, re] of remaining.entries()) {
			if (re.order !== index) {
				await ctx.db.patch(re._id, { order: index });
			}
		}
	}
}

export const getAllExercises = query({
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
			console.error("Auth error in getAllExercises:", error);
			return [];
		}

		const userExercises = await ctx.db
			.query("exercises")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.collect();

		const defaultExercises = await ctx.db
			.query("exercises")
			.withIndex("by_userId", (q) => q.eq("userId", "default"))
			.collect();
		const allExercises = [...userExercises, ...defaultExercises];

		const muscleGroupIds = [...new Set(allExercises.map((e) => e.muscleGroupId))];

		const muscleGroupsArray = await Promise.all(
			muscleGroupIds.map((id) =>
				ctx.db
					.query("muscleGroups")
					.withIndex("by_id", (q) => q.eq("_id", id))
					.first()
			)
		);

		const muscleGroupMap = muscleGroupsArray
			.filter((mg): mg is NonNullable<typeof mg> => mg !== null && mg !== undefined)
			.reduce(
				(acc, mg) => {
					acc[mg._id] = mg.name;
					return acc;
				},
				{} as Record<string, string>
			);

		const exercisesWithMuscleGroup = allExercises.map((exercise) => ({
			_id: exercise._id,
			_creationTime: exercise._creationTime,
			userId: exercise.userId,
			name: exercise.name,
			muscleGroup: muscleGroupMap[exercise.muscleGroupId] || null,
			muscleGroupId: exercise.muscleGroupId,
		}));

		return exercisesWithMuscleGroup;
	},
});

export const getExerciseSummaries = query({
	args: {},
	returns: v.array(
		v.object({
			_id: v.id("exercises"),
			name: v.string(),
		})
	),
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return [];
		}

		const [userExercises, defaultExercises] = await Promise.all([
			ctx.db
				.query("exercises")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.collect(),
			ctx.db
				.query("exercises")
				.withIndex("by_userId", (q) => q.eq("userId", "default"))
				.collect(),
		]);

		return [...userExercises, ...defaultExercises]
			.map((exercise) => ({
				_id: exercise._id,
				name: exercise.name,
			}))
			.sort((a, b) => a.name.localeCompare(b.name, "cs"));
	},
});

export const addExercise = mutation({
	args: {
		name: v.string(),
		muscleGroupId: v.id("muscleGroups"),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		await rateLimiter.limit(ctx, "addExercise", { key: userId, throws: true });
		assertName(args.name, "Název cviku");

		const exerciseId = await ctx.db.insert("exercises", {
			userId,
			name: args.name,
			muscleGroupId: args.muscleGroupId,
		});
		return exerciseId;
	},
});

export const editExercise = mutation({
	args: {
		exerciseId: v.id("exercises"),
		name: v.string(),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		await rateLimiter.limit(ctx, "updateExercise", { key: userId, throws: true });
		assertName(args.name, "Název cviku");

		const ex = await ctx.db.get(args.exerciseId);
		if (!ex) {
			throw new Error("Exercise not found");
		}

		if (ex.userId !== userId) {
			throw new Error("Cannot edit default exercise");
		}

		await ctx.db.patch(args.exerciseId, {
			name: args.name,
		});
	},
});

export const deleteExercise = mutation({
	args: {
		exerciseId: v.id("exercises"),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "deleteExercise", { key: userId, throws: true });

		const ex = await ctx.db.get(args.exerciseId);
		if (!ex) {
			throw new Error("Exercise not found");
		}

		if (ex.userId !== userId) {
			throw new Error("Cannot delete default exercise");
		}

		// Workout history must stay intact, so an exercise used in a workout can't be deleted.
		const usedInWorkout = await ctx.db
			.query("workoutExercises")
			.withIndex("by_exerciseId", (q) => q.eq("exerciseId", args.exerciseId))
			.first();
		if (usedInWorkout) {
			throw new ConvexError("Cvik nelze smazat, protože je použitý v tréninku.");
		}

		await removeExerciseFromRoutines(ctx, userId, args.exerciseId);
		await ctx.db.delete(args.exerciseId);
	},
});

export const getExerciseGroups = query({
	args: {},
	returns: v.array(
		v.object({
			_id: v.id("muscleGroups"),
			name: v.string(),
			exercises: v.array(
				v.object({
					_id: v.id("exercises"),
					name: v.string(),
					editable: v.boolean(),
				})
			),
		})
	),
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return [];
		}

		const [userExercises, defaultExercises, muscleGroups] = await Promise.all([
			ctx.db
				.query("exercises")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.collect(),
			ctx.db
				.query("exercises")
				.withIndex("by_userId", (q) => q.eq("userId", "default"))
				.collect(),
			ctx.db.query("muscleGroups").collect(),
		]);

		const groupsById = new Map(
			muscleGroups.map((muscleGroup) => [
				muscleGroup._id,
				{
					_id: muscleGroup._id,
					name: muscleGroup.name,
					exercises: [] as Array<{
						_id: (typeof userExercises)[number]["_id"];
						name: string;
						editable: boolean;
					}>,
				},
			])
		);

		for (const exercise of [...userExercises, ...defaultExercises]) {
			const group = groupsById.get(exercise.muscleGroupId);
			if (!group) {
				continue;
			}

			group.exercises.push({
				_id: exercise._id,
				name: exercise.name,
				editable: exercise.userId === user._id,
			});
		}

		return [...groupsById.values()]
			.filter((group) => group.exercises.length > 0)
			.map((group) => ({
				...group,
				exercises: group.exercises.sort((a, b) => a.name.localeCompare(b.name, "cs")),
			}))
			.sort((a, b) => a.name.localeCompare(b.name, "cs"));
	},
});

export const getExerciseCatalogWithUsage = query({
	args: {},
	returns: v.array(
		v.object({
			_id: v.id("muscleGroups"),
			name: v.string(),
			exercises: v.array(
				v.object({
					_id: v.id("exercises"),
					name: v.string(),
					editable: v.boolean(),
					usageCount: v.number(),
				})
			),
		})
	),
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return [];
		}

		const [userExercises, defaultExercises, muscleGroups, workouts] = await Promise.all([
			ctx.db
				.query("exercises")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.collect(),
			ctx.db
				.query("exercises")
				.withIndex("by_userId", (q) => q.eq("userId", "default"))
				.collect(),
			ctx.db.query("muscleGroups").collect(),
			ctx.db
				.query("workouts")
				.withIndex("by_userId", (q) => q.eq("userId", user._id))
				.collect(),
		]);
		const workoutExercises = (
			await Promise.all(
				workouts.map((workout) =>
					ctx.db
						.query("workoutExercises")
						.withIndex("by_workoutId", (q) => q.eq("workoutId", workout._id))
						.collect()
				)
			)
		).flat();
		const usageByExerciseId = new Map<string, number>();

		for (const workoutExercise of workoutExercises) {
			usageByExerciseId.set(
				workoutExercise.exerciseId,
				(usageByExerciseId.get(workoutExercise.exerciseId) ?? 0) + 1
			);
		}

		const groupsById = new Map(
			muscleGroups.map((muscleGroup) => [
				muscleGroup._id,
				{
					_id: muscleGroup._id,
					name: muscleGroup.name,
					exercises: [] as Array<{
						_id: (typeof userExercises)[number]["_id"];
						name: string;
						editable: boolean;
						usageCount: number;
					}>,
				},
			])
		);

		for (const exercise of [...userExercises, ...defaultExercises]) {
			const group = groupsById.get(exercise.muscleGroupId);
			if (!group) {
				continue;
			}

			group.exercises.push({
				_id: exercise._id,
				name: exercise.name,
				editable: exercise.userId === user._id,
				usageCount: usageByExerciseId.get(exercise._id) ?? 0,
			});
		}

		return [...groupsById.values()]
			.filter((group) => group.exercises.length > 0)
			.map((group) => ({
				...group,
				exercises: group.exercises.sort((a, b) => a.name.localeCompare(b.name, "cs")),
			}))
			.sort((a, b) => b.exercises.length - a.exercises.length || a.name.localeCompare(b.name, "cs"));
	},
});
