import { Redirect } from "expo-router";

/**
 * The old "Upravit profil" screen is now part of "Účet a soukromí". Kept as a redirect because
 * home screen tips (stored in the DB, shared with older app versions) still link to /profile/edit.
 */
export default function EditRedirect() {
	return <Redirect href="/profile/settings" />;
}
