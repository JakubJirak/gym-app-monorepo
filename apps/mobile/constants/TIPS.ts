import type { Href } from "expo-router";

export type HomeTip = { content: string; link: Href };

/**
 * Tips shown on the home screen (one at random).
 * Kept in the app (not in the Convex `tips` table) because the routes belong to this app version:
 * the `tips` table is still read by the released app v1.3.0, whose screens differ.
 */
export const TIPS: HomeTip[] = [
	{ content: "Nastavte si své cíle pro squat, bench a deadlift", link: "/(auth)/(tabs)/profile/goals" },
	{ content: "Zapisujte si tělesnou váhu a sledujte její vývoj", link: "/(auth)/(tabs)/profile/telesna-vaha" },
	{ content: "Přidejte si vlastní cvik", link: "/(auth)/(tabs)/profile/exercises" },
	{ content: "Vytvořte si kategorie pro organizaci tréninků", link: "/(auth)/(tabs)/profile/filtry" },
	{ content: "Doplňte si popis svého profilu", link: "/(auth)/(tabs)/profile/edit/popis" },
	{ content: "Prohlédněte si historii tréninků v kalendáři", link: "/(auth)/(tabs)/stats/calendar" },
	{ content: "Sledujte svůj pokrok v celkových statistikách", link: "/(auth)/(tabs)/stats/overview" },
	{
		content: "Klepnutím na název cviku v tréninku uvidíte výsledky z minulých tréninků",
		link: "/(auth)/(tabs)/trainings",
	},
	{
		content: "Vytvořte si rutinu a zakládejte tréninky jedním klepnutím",
		link: "/(auth)/(tabs)/profile/rutiny",
	},
	{
		content: "Nastavte rutině dny v týdnu a v ten den ji spustíte rovnou z domovské obrazovky",
		link: "/(auth)/(tabs)/profile/rutiny",
	},
	{
		content: "Podržením tréninku v seznamu ho rychle upravíte, nasdílíte nebo smažete",
		link: "/(auth)/(tabs)/trainings",
	},
	{
		content: "Zapište si do tréninku číslo skříňky, ať ho po tréninku nehledáte",
		link: "/(auth)/(tabs)/trainings",
	},
];
