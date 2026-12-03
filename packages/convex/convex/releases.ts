import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";

const sectionValidator = v.object({
	title: v.string(),
	items: v.array(v.string()),
});

/** Public list of published releases, newest first. Readable without login (landing page, mobile app). */
const RELEASED_AT_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const list = query({
	args: {},
	handler: async (ctx) =>
		await ctx.db
			.query("releases")
			.withIndex("by_published_releasedAt", (q) => q.eq("published", true))
			.order("desc")
			.collect(),
});

/** Newest published release (e.g. for "Co je nového" in the mobile app or the APK download link). */
export const latest = query({
	args: {},
	handler: async (ctx) =>
		await ctx.db
			.query("releases")
			.withIndex("by_published_releasedAt", (q) => q.eq("published", true))
			.order("desc")
			.first(),
});

/**
 * Create or update a release by version. Internal only — run from the CLI or the Convex dashboard:
 *   npx convex run releases:upsert '{"version":"1.4","releasedAt":"2026-12-01","sections":[...],"published":true}'
 */
export const upsert = internalMutation({
	args: {
		version: v.string(),
		releasedAt: v.string(),
		description: v.optional(v.string()),
		sections: v.optional(v.array(sectionValidator)),
		apkUrl: v.optional(v.string()),
		published: v.optional(v.boolean()),
	},
	handler: async (ctx, args) => {
		if (!RELEASED_AT_REGEX.test(args.releasedAt)) {
			throw new Error(`releasedAt must be YYYY-MM-DD, got "${args.releasedAt}"`);
		}
		const data = {
			...args,
			sections: args.sections ?? [],
			published: args.published ?? true,
		};
		const existing = await ctx.db
			.query("releases")
			.withIndex("by_version", (q) => q.eq("version", args.version))
			.unique();
		if (existing) {
			await ctx.db.replace(existing._id, data);
			return existing._id;
		}
		return await ctx.db.insert("releases", data);
	},
});

export const remove = internalMutation({
	args: { version: v.string() },
	handler: async (ctx, { version }) => {
		const existing = await ctx.db
			.query("releases")
			.withIndex("by_version", (q) => q.eq("version", version))
			.unique();
		if (existing) {
			await ctx.db.delete(existing._id);
		}
	},
});

/** Download URL of the newest published release that ships an APK (web-only releases are skipped). */
export const latestApkUrl = query({
	args: {},
	handler: async (ctx) => {
		const releases = ctx.db
			.query("releases")
			.withIndex("by_published_releasedAt", (q) => q.eq("published", true))
			.order("desc");
		for await (const release of releases) {
			if (release.apkUrl) {
				return release.apkUrl;
			}
		}
		return null;
	},
});
