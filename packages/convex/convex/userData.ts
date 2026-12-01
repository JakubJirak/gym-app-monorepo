import { v } from "convex/values";
import { components, internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { internalMutation, type MutationCtx, query } from "./_generated/server";
import { authComponent } from "./auth";

/**
 * Everything the app stores about a user lives in these tables (besides the Better Auth
 * tables `user`, `session` and `account`, which Better Auth deletes itself).
 *
 * - owned directly via `userId`: workouts, exercises, filters, routines, userGoals,
 *   userWeights, userDescription, bodyWeights (index by_userId_date, deleted separately)
 * - owned through a parent: workoutExercises -> sets (via workouts),
 *   routinesExercises (via routines)
 *
 * When adding a table with user data, add it to BOTH `deleteAllUserData` and `exportMyData`.
 */

// Max documents processed per run. Convex mutations have write limits, so large accounts
// are deleted in several scheduled runs.
const BATCH_SIZE = 200;

const DIRECT_TABLES = [
	"exercises",
	"filters",
	"userGoals",
	"userWeights",
	"userDescription",
] as const;

async function deleteWorkoutsBatch(ctx: MutationCtx, userId: string, budget: number) {
	let deleted = 0;
	const workouts = await ctx.db
		.query("workouts")
		.withIndex("by_userId", (q) => q.eq("userId", userId))
		.take(budget);

	for (const workout of workouts) {
		const workoutExercises = await ctx.db
			.query("workoutExercises")
			.withIndex("by_workoutId", (q) => q.eq("workoutId", workout._id))
			.collect();
		for (const workoutExercise of workoutExercises) {
			const sets = await ctx.db
				.query("sets")
				.withIndex("by_workoutExerciseId", (q) => q.eq("workoutExerciseId", workoutExercise._id))
				.collect();
			for (const set of sets) {
				await ctx.db.delete(set._id);
			}
			await ctx.db.delete(workoutExercise._id);
			deleted += sets.length + 1;
		}
		await ctx.db.delete(workout._id);
		deleted += 1;
		if (deleted >= budget) {
			break;
		}
	}
	return deleted;
}

async function deleteRoutinesBatch(ctx: MutationCtx, userId: string, budget: number) {
	let deleted = 0;
	const routines = await ctx.db
		.query("routines")
		.withIndex("by_userId", (q) => q.eq("userId", userId))
		.take(budget);

	for (const routine of routines) {
		const routineExercises = await ctx.db
			.query("routinesExercises")
			.withIndex("by_routineId", (q) => q.eq("routineId", routine._id))
			.collect();
		for (const routineExercise of routineExercises) {
			await ctx.db.delete(routineExercise._id);
		}
		await ctx.db.delete(routine._id);
		deleted += routineExercises.length + 1;
		if (deleted >= budget) {
			break;
		}
	}
	return deleted;
}

/**
 * Deletes all app data of a user. Scheduled from the Better Auth `user.onDelete` trigger
 * (see auth.ts) and re-schedules itself until nothing is left.
 */
export const deleteAllUserData = internalMutation({
	args: { userId: v.string() },
	handler: async (ctx, { userId }) => {
		let budget = BATCH_SIZE;

		// Workouts and routines first: they reference exercises and filters.
		budget -= await deleteWorkoutsBatch(ctx, userId, budget);
		if (budget > 0) {
			budget -= await deleteRoutinesBatch(ctx, userId, budget);
		}

		if (budget > 0) {
			// bodyWeights has a compound index (userId, date), so it isn't in DIRECT_TABLES.
			const entries = await ctx.db
				.query("bodyWeights")
				.withIndex("by_userId_date", (q) => q.eq("userId", userId))
				.take(budget);
			for (const entry of entries) {
				await ctx.db.delete(entry._id);
			}
			budget -= entries.length;
		}

		for (const table of DIRECT_TABLES) {
			if (budget <= 0) {
				break;
			}
			const docs = await ctx.db
				.query(table)
				.withIndex("by_userId", (q) => q.eq("userId", userId))
				.take(budget);
			for (const doc of docs) {
				await ctx.db.delete(doc._id);
			}
			budget -= docs.length;
		}

		if (budget <= 0) {
			// Batch was full, there may be more data left.
			await ctx.scheduler.runAfter(0, internal.userData.deleteAllUserData, { userId });
		} else {
			console.log(`Deleted all data of user ${userId}`);
		}
	},
});

const EXPORT_FORMAT_VERSION = 1;

const toIso = (timestamp: number) => new Date(timestamp).toISOString();

/**
 * GDPR data export (right of access / portability): everything stored about the signed-in user
 * as one JSON document. IDs are kept so the data stays machine-readable, names are resolved
 * so it is also human-readable. Secrets (password hash, session tokens) are never included.
 */
export const exportMyData = query({
	args: {},
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return null;
		}
		const userId = user._id;
		const [
			workouts,
			exercises,
			filters,
			routines,
			goals,
			weight,
			description,
			muscleGroups,
			sessions,
			bodyWeightHistory,
		] = await Promise.all([
				ctx.db
					.query("workouts")
					.withIndex("by_userId", (q) => q.eq("userId", userId))
					.collect(),
				ctx.db
					.query("exercises")
					.withIndex("by_userId", (q) => q.eq("userId", userId))
					.collect(),
				ctx.db
					.query("filters")
					.withIndex("by_userId", (q) => q.eq("userId", userId))
					.collect(),
				ctx.db
					.query("routines")
					.withIndex("by_userId", (q) => q.eq("userId", userId))
					.collect(),
				ctx.db
					.query("userGoals")
					.withIndex("by_userId", (q) => q.eq("userId", userId))
					.first(),
				ctx.db
					.query("userWeights")
					.withIndex("by_userId", (q) => q.eq("userId", userId))
					.first(),
				ctx.db
					.query("userDescription")
					.withIndex("by_userId", (q) => q.eq("userId", userId))
					.first(),
				ctx.db.query("muscleGroups").collect(),
				ctx.runQuery(components.betterAuth.adapter.findMany, {
					model: "session",
					where: [{ field: "userId", operator: "eq", value: userId }],
					paginationOpts: { numItems: 1000, cursor: null },
				}),
				ctx.db
					.query("bodyWeights")
					.withIndex("by_userId_date", (q) => q.eq("userId", userId))
					.collect(),
			]);

		// Workouts can also use the shared default exercises, so resolve names lazily.
		const exerciseNames = new Map<string, string>(exercises.map((e) => [e._id, e.name]));
		const exerciseName = async (exerciseId: Id<"exercises">) => {
			if (!exerciseNames.has(exerciseId)) {
				exerciseNames.set(exerciseId, (await ctx.db.get(exerciseId))?.name ?? "");
			}
			return exerciseNames.get(exerciseId) ?? "";
		};
		const muscleGroupNames = new Map<string, string>(muscleGroups.map((m) => [m._id, m.name]));
		const filterNames = new Map<string, string>(filters.map((f) => [f._id, f.name]));

		const exportWorkout = async (workout: Doc<"workouts">) => {
			const workoutExercises = await ctx.db
				.query("workoutExercises")
				.withIndex("by_workoutId", (q) => q.eq("workoutId", workout._id))
				.collect();
			return {
				id: workout._id,
				date: workout.workoutDate,
				name: workout.name || null,
				category: filterNames.get(workout.filterId) ?? null,
				isShared: workout.isShared,
				lockerNumber: workout.lockerNumber ?? null,
				createdAt: toIso(workout._creationTime),
				exercises: await Promise.all(
					workoutExercises
						.sort((a, b) => a.order - b.order)
						.map(async (workoutExercise) => {
							const sets = await ctx.db
								.query("sets")
								.withIndex("by_workoutExerciseId", (q) =>
									q.eq("workoutExerciseId", workoutExercise._id)
								)
								.collect();
							return {
								exercise: await exerciseName(workoutExercise.exerciseId),
								exerciseId: workoutExercise.exerciseId,
								note: workoutExercise.note ?? null,
								sets: sets
									.sort((a, b) => a.order - b.order)
									.map((set) => ({ weightKg: set.weight, reps: set.reps })),
							};
						})
				),
			};
		};

		const exportRoutine = async (routine: Doc<"routines">) => {
			const routineExercises = await ctx.db
				.query("routinesExercises")
				.withIndex("by_routineId", (q) => q.eq("routineId", routine._id))
				.collect();
			return {
				id: routine._id,
				name: routine.name,
				category: filterNames.get(routine.filterId) ?? null,
				weekdays: routine.weekdays ?? [],
				showInQuickStart: !routine.hideFromHome,
				exercises: await Promise.all(
					routineExercises
						.sort((a, b) => a.order - b.order)
						.map(async (routineExercise) => ({
							exercise: await exerciseName(routineExercise.exerciseId),
							exerciseId: routineExercise.exerciseId,
							note: routineExercise.note ?? null,
						}))
				),
			};
		};

		return {
			formatVersion: EXPORT_FORMAT_VERSION,
			exportedAt: new Date().toISOString(),
			account: {
				id: userId,
				name: user.name,
				email: user.email,
				emailVerified: user.emailVerified,
				createdAt: toIso(user.createdAt),
				updatedAt: toIso(user.updatedAt),
			},
			profile: {
				description: description?.description ?? null,
				bodyWeightKg: weight?.weight ?? null,
				goalsKg: goals ? { squat: goals.squat, bench: goals.bench, deadlift: goals.deadlift } : null,
			},
			bodyWeightHistory: bodyWeightHistory.map((entry) => ({ date: entry.date, weightKg: entry.weight })),
			categories: filters.map((filter) => ({ id: filter._id, name: filter.name, color: filter.color })),
			customExercises: exercises.map((exercise) => ({
				id: exercise._id,
				name: exercise.name,
				muscleGroup: muscleGroupNames.get(exercise.muscleGroupId) ?? null,
			})),
			workouts: await Promise.all(
				workouts.sort((a, b) => b.workoutDate.localeCompare(a.workoutDate)).map(exportWorkout)
			),
			routines: await Promise.all(routines.map(exportRoutine)),
			sessions: (sessions.page as Array<Record<string, unknown>>).map((session) => ({
				createdAt: toIso(session.createdAt as number),
				expiresAt: toIso(session.expiresAt as number),
				ipAddress: (session.ipAddress as string | null | undefined) ?? null,
				userAgent: (session.userAgent as string | null | undefined) ?? null,
			})),
		};
	},
});
