import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
	workouts: defineTable({
		userId: v.string(),
		name: v.string(),
		workoutDate: v.string(),
		filterId: v.id("filters"),
		isShared: v.boolean(),
		// Gym locker number (1–3 digits, kept as text so "007" stays as typed). Optional.
		lockerNumber: v.optional(v.string()),
		// Routine the training was created from / saved to (for "Aktualizovat rutinu"). Optional.
		routineId: v.optional(v.id("routines")),
	})
		.index("by_userId", ["userId"])
		.index("by_userId_workoutDate", ["userId", "workoutDate"])
		.index("by_userId_filterId_workoutDate", ["userId", "filterId", "workoutDate"])
		.index("by_filterId", ["filterId"]),

	workoutExercises: defineTable({
		workoutId: v.id("workouts"),
		exerciseId: v.id("exercises"),
		note: v.optional(v.string()),
		order: v.number(),
	})
		.index("by_workoutId", ["workoutId"])
		.index("by_exerciseId", ["exerciseId"]),

	sets: defineTable({
		workoutExerciseId: v.id("workoutExercises"),
		reps: v.number(),
		weight: v.number(),
		order: v.number(),
	}).index("by_workoutExerciseId", ["workoutExerciseId"]),

	exercises: defineTable({
		userId: v.string(),
		name: v.string(),
		muscleGroupId: v.id("muscleGroups"),
	})
		.index("by_userId", ["userId"])
		.index("by_muscleGroupId", ["muscleGroupId"]),

	muscleGroups: defineTable({
		name: v.string(),
	}).index("by_name", ["name"]),

	filters: defineTable({
		userId: v.string(),
		name: v.string(),
		color: v.string(),
	}).index("by_userId", ["userId"]),

	userGoals: defineTable({
		userId: v.string(),
		squat: v.string(),
		bench: v.string(),
		deadlift: v.string(),
	}).index("by_userId", ["userId"]),

	userWeights: defineTable({
		userId: v.string(),
		weight: v.string(),
	}).index("by_userId", ["userId"]),

	// Body weight history: at most one entry per user and day (see bodyWeights.ts).
	// The latest entry is mirrored into `userWeights`, which older app versions still read.
	bodyWeights: defineTable({
		userId: v.string(),
		// ISO date "YYYY-MM-DD" (user's local day)
		date: v.string(),
		// kg, rounded to 1 decimal
		weight: v.number(),
	}).index("by_userId_date", ["userId", "date"]),

	userDescription: defineTable({
		userId: v.string(),
		description: v.string(),
	}).index("by_userId", ["userId"]),

	tips: defineTable({
		content: v.string(),
		link: v.string(),
	}),

	routines: defineTable({
		userId: v.string(),
		name: v.string(),
		filterId: v.id("filters"),
		// Days the user usually trains this routine: ISO weekday 1 = Monday … 7 = Sunday.
		// On these days the home screen quick start creates today's training right away.
		weekdays: v.optional(v.array(v.number())),
		// Routines are in the home screen quick start by default; true = the user hid it.
		// Both fields are optional so older app versions keep working.
		hideFromHome: v.optional(v.boolean()),
	}).index("by_userId", ["userId"]),

	routinesExercises: defineTable({
		routineId: v.id("routines"),
		exerciseId: v.id("exercises"),
		note: v.optional(v.string()),
		order: v.number(),
	}).index("by_routineId", ["routineId"]),

	releases: defineTable({
		version: v.string(),
		// ISO date "YYYY-MM-DD"
		releasedAt: v.string(),
		description: v.optional(v.string()),
		sections: v.array(
			v.object({
				title: v.string(),
				items: v.array(v.string()),
			})
		),
		apkUrl: v.optional(v.string()),
		published: v.boolean(),
	})
		.index("by_version", ["version"])
		.index("by_published_releasedAt", ["published", "releasedAt"]),
});
