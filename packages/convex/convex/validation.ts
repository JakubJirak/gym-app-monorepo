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
