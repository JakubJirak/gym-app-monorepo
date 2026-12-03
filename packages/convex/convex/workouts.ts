import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { type MutationCtx, mutation, query } from "./_generated/server";
import { authComponent } from "./auth";
import { rateLimiter } from "./rateLimit";
import { assertName, assertWorkoutDate, assertWorkoutExercises } from "./validation";

async function assertOwnedFilter(ctx: MutationCtx, filterId: Id<"filters">, userId: string) {
	const filter = await ctx.db.get(filterId);
	if (!filter || filter.userId !== userId) {
		throw new Error("Unauthorized");
	}
}

async function assertExerciseAvailable(ctx: MutationCtx, exerciseId: Id<"exercises">, userId: string) {
	const exercise = await ctx.db.get(exerciseId);
	if (!exercise || (exercise.userId !== userId && exercise.userId !== "default")) {
		throw new Error("Unauthorized");
	}
}

export const getUserWorkoutSummaries = query({
	args: {},
	returns: v.array(
		v.object({
			_id: v.id("workouts"),
			name: v.string(),
			workoutDate: v.string(),
			isShared: v.boolean(),
			filter: v.union(
				v.object({
					_id: v.id("filters"),
					name: v.string(),
					color: v.string(),
				}),
				v.null()
			),
		})
	),
	handler: async (ctx) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return [];
		}

		const workouts = await ctx.db
			.query("workouts")
			.withIndex("by_userId_workoutDate", (q) => q.eq("userId", user._id))
			.order("desc")
			.collect();

		const filterIds = [...new Set(workouts.map((workout) => workout.filterId))];
		const filters = await Promise.all(filterIds.map((filterId) => ctx.db.get(filterId)));
		const filtersById = new Map(
			filters
				.filter((filter): filter is NonNullable<typeof filter> => filter !== null)
				.map((filter) => [filter._id, filter])
		);

		return workouts.map((workout) => {
			const filter = filtersById.get(workout.filterId);

			return {
				_id: workout._id,
				name: workout.name,
				workoutDate: workout.workoutDate,
				isShared: workout.isShared,
				filter: filter
					? {
							_id: filter._id,
							name: filter.name,
							color: filter.color,
						}
					: null,
			};
		});
	},
});

export const getUserWorkoutPage = query({
	args: {
		paginationOpts: paginationOptsValidator,
		filterId: v.optional(v.id("filters")),
	},
	handler: async (ctx, { paginationOpts, filterId }) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return {
				page: [],
				isDone: true,
				continueCursor: "",
			};
		}

		const workoutsPage = filterId
			? await ctx.db
					.query("workouts")
					.withIndex("by_userId_filterId_workoutDate", (q) =>
						q.eq("userId", user._id).eq("filterId", filterId)
					)
					.order("desc")
					.paginate(paginationOpts)
			: await ctx.db
					.query("workouts")
					.withIndex("by_userId_workoutDate", (q) => q.eq("userId", user._id))
					.order("desc")
					.paginate(paginationOpts);

		return {
			...workoutsPage,
			page: workoutsPage.page.map((workout) => ({
				_id: workout._id,
				name: workout.name,
				workoutDate: workout.workoutDate,
				filterId: workout.filterId,
				isShared: workout.isShared,
			})),
		};
	},
});

export const getWorkoutDatesInRange = query({
	args: {
		startDate: v.string(),
		endDate: v.string(),
	},
	returns: v.array(v.string()),
	handler: async (ctx, { startDate, endDate }) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return [];
		}

		const workouts = await ctx.db
			.query("workouts")
			.withIndex("by_userId_workoutDate", (q) =>
				q.eq("userId", user._id).gte("workoutDate", startDate).lte("workoutDate", endDate)
			)
			.collect();

		return [...new Set(workouts.map((workout) => workout.workoutDate))];
	},
});

export const getWorkoutsByDate = query({
	args: {
		workoutDate: v.string(),
	},
	returns: v.array(
		v.object({
			_id: v.id("workouts"),
			name: v.string(),
			workoutDate: v.string(),
			filter: v.union(
				v.object({
					_id: v.id("filters"),
					name: v.string(),
					color: v.string(),
				}),
				v.null()
			),
		})
	),
	handler: async (ctx, { workoutDate }) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return [];
		}

		const workouts = await ctx.db
			.query("workouts")
			.withIndex("by_userId_workoutDate", (q) => q.eq("userId", user._id).eq("workoutDate", workoutDate))
			.order("desc")
			.collect();
		const filterIds = [...new Set(workouts.map((workout) => workout.filterId))];
		const filters = await Promise.all(filterIds.map((filterId) => ctx.db.get(filterId)));
		const filtersById = new Map(
			filters
				.filter((filter): filter is NonNullable<typeof filter> => filter !== null)
				.map((filter) => [filter._id, filter])
		);

		return workouts.map((workout) => {
			const filter = filtersById.get(workout.filterId);
			return {
				_id: workout._id,
				name: workout.name,
				workoutDate: workout.workoutDate,
				filter: filter
					? {
							_id: filter._id,
							name: filter.name,
							color: filter.color,
						}
					: null,
			};
		});
	},
});

export const getCalendarData = query({
	args: {
		startDate: v.string(),
		endDate: v.string(),
		selectedDate: v.string(),
	},
	returns: v.object({
		calendar: v.object({
			startDate: v.string(),
			endDate: v.string(),
			workoutDates: v.array(v.string()),
		}),
		workouts: v.array(
			v.object({
				_id: v.id("workouts"),
				name: v.string(),
				workoutDate: v.string(),
				filter: v.union(
					v.object({
						_id: v.id("filters"),
						name: v.string(),
						color: v.string(),
					}),
					v.null()
				),
			})
		),
	}),
	handler: async (ctx, { startDate, endDate, selectedDate }) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return {
				calendar: { startDate, endDate, workoutDates: [] },
				workouts: [],
			};
		}

		const monthWorkouts = await ctx.db
			.query("workouts")
			.withIndex("by_userId_workoutDate", (q) =>
				q.eq("userId", user._id).gte("workoutDate", startDate).lte("workoutDate", endDate)
			)
			.collect();
		const selectedWorkouts =
			selectedDate >= startDate && selectedDate <= endDate
				? monthWorkouts.filter((workout) => workout.workoutDate === selectedDate)
				: await ctx.db
						.query("workouts")
						.withIndex("by_userId_workoutDate", (q) =>
							q.eq("userId", user._id).eq("workoutDate", selectedDate)
						)
						.collect();
		const filterIds = [...new Set(selectedWorkouts.map((workout) => workout.filterId))];
		const filters = await Promise.all(filterIds.map((filterId) => ctx.db.get(filterId)));
		const filtersById = new Map(
			filters
				.filter((filter): filter is NonNullable<typeof filter> => filter !== null)
				.map((filter) => [filter._id, filter])
		);

		return {
			calendar: {
				startDate,
				endDate,
				workoutDates: [...new Set(monthWorkouts.map((workout) => workout.workoutDate))],
			},
			workouts: selectedWorkouts.map((workout) => {
				const filter = filtersById.get(workout.filterId);
				return {
					_id: workout._id,
					name: workout.name,
					workoutDate: workout.workoutDate,
					filter: filter
						? {
								_id: filter._id,
								name: filter.name,
								color: filter.color,
							}
						: null,
				};
			}),
		};
	},
});

export const getHomeOverview = query({
	args: {
		weekStart: v.string(),
		weekEnd: v.string(),
	},
	returns: v.object({
		lastWorkout: v.union(
			v.object({
				_id: v.id("workouts"),
				workoutDate: v.string(),
			}),
			v.null()
		),
		currentWeek: v.object({
			workouts: v.array(
				v.object({
					_id: v.id("workouts"),
					workoutDate: v.string(),
				})
			),
			workoutCount: v.number(),
			setCount: v.number(),
			repCount: v.number(),
			volumeKg: v.number(),
		}),
	}),
	handler: async (ctx, { weekStart, weekEnd }) => {
		const emptyOverview = {
			lastWorkout: null,
			currentWeek: {
				workouts: [],
				workoutCount: 0,
				setCount: 0,
				repCount: 0,
				volumeKg: 0,
			},
		};

		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return emptyOverview;
		}

		const [latestWorkouts, currentWeekWorkouts] = await Promise.all([
			ctx.db
				.query("workouts")
				.withIndex("by_userId_workoutDate", (q) => q.eq("userId", user._id))
				.order("desc")
				.take(1),
			ctx.db
				.query("workouts")
				.withIndex("by_userId_workoutDate", (q) =>
					q.eq("userId", user._id).gte("workoutDate", weekStart).lte("workoutDate", weekEnd)
				)
				.collect(),
		]);

		const workoutExercises = (
			await Promise.all(
				currentWeekWorkouts.map((workout) =>
					ctx.db
						.query("workoutExercises")
						.withIndex("by_workoutId", (q) => q.eq("workoutId", workout._id))
						.collect()
				)
			)
		).flat();

		const setsByWorkoutExercise = await Promise.all(
			workoutExercises.map((workoutExercise) =>
				ctx.db
					.query("sets")
					.withIndex("by_workoutExerciseId", (q) => q.eq("workoutExerciseId", workoutExercise._id))
					.collect()
			)
		);

		let setCount = 0;
		let repCount = 0;
		let volumeKg = 0;

		for (const sets of setsByWorkoutExercise) {
			setCount += sets.length;
			for (const set of sets) {
				repCount += set.reps;
				volumeKg += set.weight * set.reps;
			}
		}

		const latestWorkout = latestWorkouts[0];

		return {
			lastWorkout: latestWorkout
				? {
						_id: latestWorkout._id,
						workoutDate: latestWorkout.workoutDate,
					}
				: null,
			currentWeek: {
				workouts: currentWeekWorkouts.map((workout) => ({
					_id: workout._id,
					workoutDate: workout.workoutDate,
				})),
				workoutCount: currentWeekWorkouts.length,
				setCount,
				repCount,
				volumeKg,
			},
		};
	},
});

export const getUserWorkouts = query({
	args: {},
	async handler(ctx) {
		let userId: string;
		try {
			const user = await authComponent.getAuthUser(ctx);
			if (!user) {
				return [];
			}
			userId = user._id;
		} catch (error) {
			// Auth timeout or error - return empty results
			console.error("Auth error in getUserWorkouts:", error);
			return [];
		}

		const workouts = await ctx.db
			.query("workouts")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.order("desc") // podle _creationTime v indexu (ponecháno, ale dál overridnuto řazením podle workoutDate)
			.collect();

		// Seřadíme podle workoutDate (formát "YYYY-MM-DD") — nejnovější nahoře
		workouts.sort((a, b) => {
			const ta = a?.workoutDate ? new Date(a.workoutDate).getTime() : Number.NEGATIVE_INFINITY;
			const tb = b?.workoutDate ? new Date(b.workoutDate).getTime() : Number.NEGATIVE_INFINITY;
			return tb - ta;
		});

		const fullWorkouts = await Promise.all(
			workouts.map(async (workout) => {
				const filter = await ctx.db.get(workout.filterId);

				const workoutExercises = await ctx.db
					.query("workoutExercises")
					.withIndex("by_workoutId", (q) => q.eq("workoutId", workout._id))
					.collect();

				// Seřadí cviky podle jejich "order" hodnoty
				const sortedExercises = workoutExercises.sort((a, b) => a.order - b.order);

				const exercisesWithSets = await Promise.all(
					sortedExercises.map(async (we) => {
						const exercise = await ctx.db.get(we.exerciseId);
						const muscleGroup = exercise ? await ctx.db.get(exercise.muscleGroupId) : null;

						const sets = await ctx.db
							.query("sets")
							.withIndex("by_workoutExerciseId", (q) => q.eq("workoutExerciseId", we._id))
							.collect();

						// Seřadíme série podle order
						const sortedSets = sets.sort((a, b) => a.order - b.order);

						return {
							_id: we._id,
							exercise: exercise
								? {
										...exercise,
										muscleGroup: muscleGroup ? muscleGroup.name : null,
									}
								: null,
							note: we.note,
							order: we.order,
							workoutId: we.workoutId,
							sets: sortedSets.map((set) => ({
								_id: set._id,
								reps: set.reps,
								weight: set.weight,
								order: set.order,
							})),
						};
					})
				);

				return {
					_id: workout._id,
					name: workout.name,
					workoutDate: workout.workoutDate,
					isShared: workout.isShared,
					filter: filter
						? {
								_id: filter._id,
								name: filter.name,
								color: filter.color,
							}
						: null,
					exercises: exercisesWithSets,
				};
			})
		);

		return fullWorkouts;
	},
});

export const getWorkoutById = query({
	args: {
		workoutId: v.id("workouts"),
	},
	async handler(ctx, args) {
		let userId: string;
		try {
			const user = await authComponent.getAuthUser(ctx);
			if (!user) {
				return null;
			}
			userId = user._id;
		} catch (error) {
			// Auth timeout or error - return null
			console.error("Auth error in getWorkoutById:", error);
			return null;
		}

		// Načti trénink podle ID
		const workout = await ctx.db.get(args.workoutId);
		if (!workout) {
			return null;
		}

		if (workout.userId !== userId) {
			return null;
		}

		// Načti filtr a cviky se sériemi, stejně jako v předchozím kódu
		const filter = workout.filterId ? await ctx.db.get(workout.filterId) : null;
		// Routine it was created from (may have been deleted since, or belong to nobody else)
		const routine = workout.routineId ? await ctx.db.get(workout.routineId) : null;

		const workoutExercises = await ctx.db
			.query("workoutExercises")
			.withIndex("by_workoutId", (q) => q.eq("workoutId", args.workoutId))
			.collect();

		const sortedExercises = workoutExercises.sort((a, b) => a.order - b.order);

		// Batch fetch all exercises and their sets
		const [exercisesData, allSets] = await Promise.all([
			Promise.all(sortedExercises.map((we) => ctx.db.get(we.exerciseId))),
			Promise.all(
				sortedExercises.map((we) =>
					ctx.db
						.query("sets")
						.withIndex("by_workoutExerciseId", (q) => q.eq("workoutExerciseId", we._id))
						.collect()
				)
			),
		]);

		// Batch fetch all muscle groups
		const muscleGroupIds = exercisesData
			.filter((e): e is NonNullable<typeof e> => e !== null)
			.map((e) => e.muscleGroupId);
		const uniqueMuscleGroupIds = Array.from(new Set(muscleGroupIds));
		const muscleGroups = await Promise.all(uniqueMuscleGroupIds.map((id) => ctx.db.get(id)));
		const muscleGroupMap = new Map(
			muscleGroups
				.filter((mg): mg is NonNullable<typeof mg> => mg !== null && "name" in mg)
				.map((mg) => [mg._id, mg.name])
		);

		// Build the exercises with sets
		const exercisesWithSets = sortedExercises.map((we, index) => {
			const exercise = exercisesData[index];
			const sets = allSets[index];
			const sortedSets = sets.sort((a, b) => a.order - b.order);

			return {
				_id: we._id,
				exercise: exercise
					? {
							...exercise,
							muscleGroup: muscleGroupMap.get(exercise.muscleGroupId) || null,
						}
					: null,
				note: we.note,
				order: we.order,
				workoutId: we.workoutId,
				sets: sortedSets.map((set) => ({
					_id: set._id,
					reps: set.reps,
					weight: set.weight,
					order: set.order,
				})),
			};
		});

		return {
			_id: workout._id,
			name: workout.name,
			workoutDate: workout.workoutDate,
			isShared: workout.isShared,
			lockerNumber: workout.lockerNumber ?? null,
			routine: routine && routine.userId === userId ? { _id: routine._id, name: routine.name } : null,
			filter: filter
				? {
						_id: filter._id,
						name: filter.name,
						color: filter.color,
					}
				: null,
			exercises: exercisesWithSets,
		};
	},
});

// Anonymous endpoint: cap reads so one request can't scan an arbitrarily large workout.
// Queries can't consume rate-limit tokens (read-only), so this bound is the protection here.
const SHARED_READ_LIMIT = 100;

export const getSharedWorkoutById = query({
	args: {
		workoutId: v.string(),
	},
	async handler(ctx, args) {
		// Public endpoint: the id comes from the URL, so validate it instead of casting.
		const workoutId = ctx.db.normalizeId("workouts", args.workoutId);
		if (!workoutId) {
			return null;
		}
		const workout = await ctx.db.get(workoutId);
		if (!workout?.isShared) {
			return null;
		}

		let authorName: string | null = null;
		try {
			const author = await authComponent.getAnyUserById(ctx, workout.userId);
			authorName = author?.name ?? null;
		} catch {
			// Shared workout must remain readable even for anonymous users.
			authorName = null;
		}

		const filter = workout.filterId ? await ctx.db.get(workout.filterId) : null;

		const workoutExercises = await ctx.db
			.query("workoutExercises")
			.withIndex("by_workoutId", (q) => q.eq("workoutId", workoutId))
			.take(SHARED_READ_LIMIT);

		const sortedExercises = workoutExercises.sort((a, b) => a.order - b.order);

		const [exercisesData, allSets] = await Promise.all([
			Promise.all(sortedExercises.map((we) => ctx.db.get(we.exerciseId))),
			Promise.all(
				sortedExercises.map((we) =>
					ctx.db
						.query("sets")
						.withIndex("by_workoutExerciseId", (q) => q.eq("workoutExerciseId", we._id))
						.take(SHARED_READ_LIMIT)
				)
			),
		]);

		const muscleGroupIds = exercisesData
			.filter((e): e is NonNullable<typeof e> => e !== null)
			.map((e) => e.muscleGroupId);
		const uniqueMuscleGroupIds = Array.from(new Set(muscleGroupIds));
		const muscleGroups = await Promise.all(uniqueMuscleGroupIds.map((id) => ctx.db.get(id)));
		const muscleGroupMap = new Map(
			muscleGroups
				.filter((mg): mg is NonNullable<typeof mg> => mg !== null && "name" in mg)
				.map((mg) => [mg._id, mg.name])
		);

		const exercisesWithSets = sortedExercises.map((we, index) => {
			const exercise = exercisesData[index];
			const sets = allSets[index];
			const sortedSets = sets.sort((a, b) => a.order - b.order);

			// Public payload: never spread documents here, they carry the author's userId.
			return {
				_id: we._id,
				exercise: exercise
					? {
							_id: exercise._id,
							name: exercise.name,
							muscleGroup: muscleGroupMap.get(exercise.muscleGroupId) || null,
						}
					: null,
				note: we.note,
				order: we.order,
				sets: sortedSets.map((set) => ({
					_id: set._id,
					reps: set.reps,
					weight: set.weight,
					order: set.order,
				})),
			};
		});

		return {
			_id: workout._id,
			name: workout.name,
			workoutDate: workout.workoutDate,
			isShared: workout.isShared,
			authorName,
			filter: filter
				? {
						name: filter.name,
						color: filter.color,
					}
				: null,
			exercises: exercisesWithSets,
		};
	},
});

export const createWorkout = mutation({
	args: {
		workoutDate: v.string(),
		filterId: v.id("filters"),
		exercises: v.optional(
			v.array(
				v.object({
					exerciseId: v.id("exercises"),
					note: v.optional(v.string()),
					order: v.number(),
					sets: v.optional(
						v.array(
							v.object({
								reps: v.number(),
								weight: v.number(),
								order: v.number(),
							})
						)
					),
				})
			)
		),
	},
	async handler(ctx, args) {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "addWorkout", { key: userId, throws: true });
		assertWorkoutDate(args.workoutDate);
		assertWorkoutExercises(args.exercises);
		await assertOwnedFilter(ctx, args.filterId, userId);
		await Promise.all(
			(args.exercises ?? []).map((exercise) => assertExerciseAvailable(ctx, exercise.exerciseId, userId))
		);

		// 1. Vytvoření tréninku
		const workoutId = await ctx.db.insert("workouts", {
			userId,
			name: "",
			workoutDate: args.workoutDate,
			filterId: args.filterId,
			isShared: false,
		});

		// 2. Pokud existují cviky, vytvoříme je
		if (args.exercises && args.exercises.length > 0) {
			for (const exercise of args.exercises) {
				const workoutExerciseId = await ctx.db.insert("workoutExercises", {
					workoutId,
					exerciseId: exercise.exerciseId,
					note: exercise.note ?? undefined,
					order: exercise.order,
				});

				// 3. Pokud existují série, vytvoříme je
				if (exercise.sets && exercise.sets.length > 0) {
					for (const set of exercise.sets) {
						await ctx.db.insert("sets", {
							workoutExerciseId,
							reps: set.reps,
							weight: set.weight,
							order: set.order,
						});
					}
				}
			}
		}

		return { workoutId };
	},
});

export const deleteWorkout = mutation({
	args: {
		workoutId: v.id("workouts"),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "deleteWorkout", { key: userId, throws: true });

		const workout = await ctx.db.get(args.workoutId);
		if (!workout) {
			throw new Error("Trénink nenalezen");
		}

		if (workout.userId !== userId) {
			throw new Error("Přístup zamítnut: uživatel nevlastní tento trénink");
		}

		const workoutExercises = await ctx.db
			.query("workoutExercises")
			.withIndex("by_workoutId", (q) => q.eq("workoutId", args.workoutId))
			.collect();

		for (const w of workoutExercises) {
			const sets = await ctx.db
				.query("sets")
				.withIndex("by_workoutExerciseId", (q) => q.eq("workoutExerciseId", w._id))
				.collect();

			for (const set of sets) {
				await ctx.db.delete(set._id);
			}

			await ctx.db.delete(w._id);
		}

		await ctx.db.delete(args.workoutId);
	},
});

export const editWorkout = mutation({
	args: {
		workoutId: v.id("workouts"),
		name: v.string(),
		workoutDate: v.string(),
		filterId: v.id("filters"),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		// Rate limiting
		await rateLimiter.limit(ctx, "updateWorkout", { key: userId, throws: true });
		assertName(args.name, "Název tréninku");
		assertWorkoutDate(args.workoutDate);

		const workout = await ctx.db.get(args.workoutId);
		if (!workout) {
			throw new Error("Trénink nenalezen");
		}

		if (workout.userId !== userId) {
			throw new Error("Přístup zamítnut: uživatel nevlastní tento trénink");
		}
		await assertOwnedFilter(ctx, args.filterId, userId);

		await ctx.db.patch(args.workoutId, {
			name: args.name,
			workoutDate: args.workoutDate,
			filterId: args.filterId,
		});
	},
});

export const shareWorkout = mutation({
	args: {
		workoutId: v.id("workouts"),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		await rateLimiter.limit(ctx, "updateWorkout", { key: userId, throws: true });

		const workout = await ctx.db.get(args.workoutId);
		if (!workout) {
			throw new Error("Trénink nenalezen");
		}

		if (workout.userId !== userId) {
			throw new Error("Přístup zamítnut: uživatel nevlastní tento trénink");
		}

		await ctx.db.patch(args.workoutId, {
			isShared: true,
		});
	},
});

export const disableWorkoutSharing = mutation({
	args: {
		workoutId: v.id("workouts"),
	},
	handler: async (ctx, args) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		const userId = user._id;

		await rateLimiter.limit(ctx, "updateWorkout", { key: userId, throws: true });

		const workout = await ctx.db.get(args.workoutId);
		if (!workout) {
			throw new Error("Trénink nenalezen");
		}

		if (workout.userId !== userId) {
			throw new Error("Přístup zamítnut: uživatel nevlastní tento trénink");
		}

		await ctx.db.patch(args.workoutId, {
			isShared: false,
		});
	},
});

const LOCKER_NUMBER_REGEX = /^\d{1,3}$/;

/** Sets (or with null / "" removes) the gym locker number of a training. Private: not in shared views. */
export const setWorkoutLocker = mutation({
	args: {
		workoutId: v.id("workouts"),
		lockerNumber: v.union(v.string(), v.null()),
	},
	returns: v.null(),
	handler: async (ctx, { workoutId, lockerNumber }) => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error("Unauthorized");
		}
		await rateLimiter.limit(ctx, "updateWorkout", { key: user._id, throws: true });

		const workout = await ctx.db.get(workoutId);
		if (!workout || workout.userId !== user._id) {
			throw new Error("Unauthorized");
		}

		const value = lockerNumber?.trim() ?? "";
		if (value !== "" && !LOCKER_NUMBER_REGEX.test(value)) {
			throw new ConvexError("Číslo skříňky může mít 1 až 3 číslice");
		}
		await ctx.db.patch(workoutId, { lockerNumber: value === "" ? undefined : value });
		return null;
	},
});
