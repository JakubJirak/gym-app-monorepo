import { DAY, HOUR, MINUTE, RateLimiter } from "@convex-dev/rate-limiter";
import { components } from "./_generated/api";

// Create rate limiter instance with all endpoint configurations
export const rateLimiter = new RateLimiter(components.rateLimiter, {
	// Emails (see emails.ts). Resend free plan allows 100 emails/day and 3000/month;
	// raise emailGlobal when upgrading the Resend plan.
	emailPerRecipient: { kind: "fixed window", rate: 3, period: HOUR },
	emailPerUser: { kind: "fixed window", rate: 5, period: HOUR },
	emailGlobal: { kind: "fixed window", rate: 90, period: DAY },
	// Per-category daily caps inside emailGlobal. Password reset and sign-up verification can be
	// triggered without being signed in, so a flood of them may use at most 30 + 30 of the 90.
	// That keeps >= 30/day for security notifications ("password changed", email-change
	// confirmation), and a sign-up flood can no longer block password resets (and vice versa).
	// Keep emailPasswordReset + emailVerification < emailGlobal when changing these.
	emailPasswordReset: { kind: "fixed window", rate: 30, period: DAY },
	emailVerification: { kind: "fixed window", rate: 30, period: DAY },
	// Auth endpoints
	getUserWorkouts: { kind: "token bucket", rate: 10, period: MINUTE },
	getUserWorkout: { kind: "token bucket", rate: 10, period: MINUTE },
	addWorkout: { kind: "token bucket", rate: 10, period: MINUTE },
	updateWorkout: { kind: "token bucket", rate: 10, period: MINUTE },
	deleteWorkout: { kind: "token bucket", rate: 10, period: MINUTE },

	// Filter endpoints
	getAllFilters: { kind: "token bucket", rate: 10, period: MINUTE },
	addFilter: { kind: "token bucket", rate: 20, period: MINUTE },
	updateFilter: { kind: "token bucket", rate: 10, period: MINUTE },
	deleteFilter: { kind: "token bucket", rate: 10, period: MINUTE },

	// Exercise endpoints
	getAllExercises: { kind: "token bucket", rate: 10, period: MINUTE },
	addExercise: { kind: "token bucket", rate: 20, period: MINUTE },
	updateExercise: { kind: "token bucket", rate: 10, period: MINUTE },
	deleteExercise: { kind: "token bucket", rate: 10, period: MINUTE },

	// Muscle group endpoints
	getAllMuscleGroups: { kind: "token bucket", rate: 10, period: MINUTE },

	// Routine endpoints
	getAllRoutines: { kind: "token bucket", rate: 10, period: MINUTE },
	addRoutine: { kind: "token bucket", rate: 10, period: MINUTE },
	updateRoutine: { kind: "token bucket", rate: 10, period: MINUTE },
	deleteRoutine: { kind: "token bucket", rate: 10, period: MINUTE },
	createRoutineFromWorkout: { kind: "token bucket", rate: 10, period: MINUTE },
	updateRoutineFromWorkout: { kind: "token bucket", rate: 10, period: MINUTE },

	// Routine exercise endpoints
	getRoutineExercises: { kind: "token bucket", rate: 10, period: MINUTE },
	addRoutineExercise: { kind: "token bucket", rate: 10, period: MINUTE },
	updateRoutineExercise: { kind: "token bucket", rate: 10, period: MINUTE },
	deleteRoutineExercise: { kind: "token bucket", rate: 10, period: MINUTE },

	// Workout exercise endpoints
	getWorkoutExercises: { kind: "token bucket", rate: 10, period: MINUTE },
	addWorkoutSet: { kind: "token bucket", rate: 10, period: MINUTE },
	addWorkoutExercise: { kind: "token bucket", rate: 20, period: MINUTE },
	updateWorkoutExercise: { kind: "token bucket", rate: 10, period: MINUTE },
	deleteWorkoutExercise: { kind: "token bucket", rate: 10, period: MINUTE },

	// Reordering (moveUp/moveDown in workouts and routines). Looser than other writes, because
	// users tap the arrows several times in a row; capacity allows a short burst.
	reorderExercise: { kind: "token bucket", rate: 60, period: MINUTE, capacity: 20 },

	// Tips endpoints
	getAllTips: { kind: "token bucket", rate: 10, period: MINUTE },

	// User goals endpoints
	getUserGoals: { kind: "token bucket", rate: 10, period: MINUTE },
	addUserGoal: { kind: "token bucket", rate: 10, period: MINUTE },
	updateUserGoal: { kind: "token bucket", rate: 10, period: MINUTE },
	deleteUserGoal: { kind: "token bucket", rate: 10, period: MINUTE },

	// User weights endpoints
	getUserWeights: { kind: "token bucket", rate: 10, period: MINUTE },
	addUserWeight: { kind: "token bucket", rate: 10, period: MINUTE },
	updateUserWeight: { kind: "token bucket", rate: 10, period: MINUTE },
	deleteUserWeight: { kind: "token bucket", rate: 10, period: MINUTE },

	// Body weight history
	upsertBodyWeight: { kind: "token bucket", rate: 20, period: MINUTE },
	deleteBodyWeight: { kind: "token bucket", rate: 20, period: MINUTE },

	// Description endpoints
	getDescription: { kind: "token bucket", rate: 10, period: MINUTE },
	updateDescription: { kind: "token bucket", rate: 10, period: MINUTE },
});
