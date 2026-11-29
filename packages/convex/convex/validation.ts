import { ConvexError } from "convex/values";

export const MAX_DESCRIPTION_LENGTH = 200;
const MAX_NUMBER_STRING_LENGTH = 10;
const LEGACY_MAX_NUMBER = 1000;

/** Strict validation used by the profile mutations (web). Returns the canonical string form. */
export const normalizeNumber = (value: string, field: string) => {
	const number = Number(value);
	if (!Number.isFinite(number) || number < 10 || number > 500) {
		throw new ConvexError(`${field} must be between 10 and 500`);
	}

	return number.toString();
};

export const normalizeDescription = (value: string) => {
	const description = value.trim();
	if (!description || description.length > MAX_DESCRIPTION_LENGTH) {
		throw new ConvexError(`Description must contain between 1 and ${MAX_DESCRIPTION_LENGTH} characters`);
	}

	return description;
};

/**
 * Looser validation for the legacy mutations still called by released mobile builds.
 * Those builds send decimal commas ("82,5") and allow values up to 1000, so the stored
 * string is kept as typed (trimmed); only its size and numeric range are enforced.
 */
export const validateLegacyNumberString = (value: string, field: string) => {
	const trimmed = value.trim();
	const number = Number(trimmed.replace(",", "."));
	if (
		trimmed.length > MAX_NUMBER_STRING_LENGTH ||
		!Number.isFinite(number) ||
		number <= 0 ||
		number > LEGACY_MAX_NUMBER
	) {
		throw new ConvexError(`${field} must be a number between 0 and ${LEGACY_MAX_NUMBER}`);
	}

	return trimmed;
};

/** Legacy description: may be empty (old clients allowed it), but is capped in length. */
export const validateLegacyDescription = (value: string) => {
	const description = value.trim();
	if (description.length > MAX_DESCRIPTION_LENGTH) {
		throw new ConvexError(`Description must contain at most ${MAX_DESCRIPTION_LENGTH} characters`);
	}

	return description;
};

// ---- Workout / routine input limits (L1) -------------------------------------------------
// Bounds are generous on purpose: they only stop garbage (NaN, Infinity, negatives, huge
// strings/arrays) that would break stats or exceed Convex write limits. Messages are user-facing.

export const MAX_NAME_LENGTH = 100;
export const MAX_NOTE_LENGTH = 1000;
const MAX_COLOR_LENGTH = 32;
const MAX_WEIGHT = 1000;
const MAX_REPS = 1000;
const MAX_ORDER = 1000;
const MAX_EXERCISES_PER_WORKOUT = 50;
const MAX_SETS_PER_EXERCISE = 50;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isInRange = (value: number, max: number) => Number.isFinite(value) && value >= 0 && value <= max;

export const assertMaxLength = (value: string | undefined, max: number, label: string) => {
	if (value !== undefined && value.length > max) {
		throw new ConvexError(`${label} může mít nejvýše ${max} znaků`);
	}
};

export const assertName = (value: string, label = "Název") => assertMaxLength(value, MAX_NAME_LENGTH, label);

export const assertNote = (value: string | undefined) => assertMaxLength(value, MAX_NOTE_LENGTH, "Poznámka");

export const assertColor = (value: string) => assertMaxLength(value, MAX_COLOR_LENGTH, "Barva");

export const assertWorkoutDate = (value: string) => {
	if (!ISO_DATE_REGEX.test(value)) {
		throw new ConvexError("Neplatné datum tréninku");
	}
};

export const assertOrder = (value: number) => {
	if (!(Number.isInteger(value) && isInRange(value, MAX_ORDER))) {
		throw new ConvexError("Neplatné pořadí");
	}
};

export const assertSet = (set: { weight: number; reps: number; order?: number }) => {
	if (!isInRange(set.weight, MAX_WEIGHT)) {
		throw new ConvexError(`Váha musí být číslo mezi 0 a ${MAX_WEIGHT}`);
	}
	if (!isInRange(set.reps, MAX_REPS)) {
		throw new ConvexError(`Počet opakování musí být číslo mezi 0 a ${MAX_REPS}`);
	}
	if (set.order !== undefined) {
		assertOrder(set.order);
	}
};

/** Validates the nested payload of `createWorkout` before anything is written. */
export const assertWorkoutExercises = (
	exercises: { note?: string; order: number; sets?: { weight: number; reps: number; order: number }[] }[] = []
) => {
	if (exercises.length > MAX_EXERCISES_PER_WORKOUT) {
		throw new ConvexError(`Trénink může mít nejvýše ${MAX_EXERCISES_PER_WORKOUT} cviků`);
	}
	for (const exercise of exercises) {
		assertNote(exercise.note);
		assertOrder(exercise.order);
		const sets = exercise.sets ?? [];
		if (sets.length > MAX_SETS_PER_EXERCISE) {
			throw new ConvexError(`Cvik může mít nejvýše ${MAX_SETS_PER_EXERCISE} sérií`);
		}
		for (const set of sets) {
			assertSet(set);
		}
	}
};
