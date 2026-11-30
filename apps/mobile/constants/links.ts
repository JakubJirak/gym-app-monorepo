// Public web app. Legal documents live there so web and mobile always show the same text.
export const WEB_URL = process.env.EXPO_PUBLIC_WEB_URL ?? "https://gymtracker.jirak.dev";

export const LINKS = {
	terms: `${WEB_URL}/podminky-uziti`,
	privacy: `${WEB_URL}/ochrana-osobnich-udaju`,
	// Verification / email change links from emails open in the browser and land on the web profile.
	emailVerified: `${WEB_URL}/profil?email=overen`,
	emailChanged: `${WEB_URL}/profil?email=zmenen`,
	resetPassword: `${WEB_URL}/reset-password`,
	contactEmail: "jakub@jirak.dev",
} as const;
