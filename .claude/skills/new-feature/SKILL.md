---
name: new-feature
description: Implement a feature end to end across Convex backend, the web app (TanStack Start) and the mobile app (Expo), keeping both clients in sync.
disable-model-invocation: true
argument-hint: <feature description>
---

# New feature: $ARGUMENTS

Work through the layers in this order. Before each layer, look at the most similar existing feature (for example `rutiny`, `treninky` or `profil`) and copy its structure.

## 1. Backend: `packages/convex/convex/`
- [ ] Follow the `convex-conventions` skill (auth, ownership, rate limit, indexes).
- [ ] Schema change in `schema.ts`, with the index for the new query.
- [ ] A new user-data table must go into `deleteAllUserData` **and** `exportMyData` in `userData.ts`.
- [ ] A new rate-limit key in `rateLimit.ts` for each public mutation.
- [ ] If `convex dev` is running, use the Convex MCP to check that the function exists (`functionSpec`) and returns what it should (`run` on dev).

## 2. Web: `apps/web/`
- [ ] Route in `src/routes/_auth/<czech-name>/`. Logged-in pages go under `_auth`, and URLs are in Czech (`treninky`, `cviky`, `statistiky`…).
- [ ] Components in `src/components/<feature>/`. UI primitives come from `src/components/ui` (shadcn new-york, zinc, lucide). Add new ones through the shadcn MCP or `bunx shadcn@latest add`.
- [ ] Data through `api.<module>.<fn>`, the same way the neighbouring routes do it.
- [ ] Forms with `@tanstack/react-form` and zod.
- [ ] Don't edit `routeTree.gen.ts` by hand.

## 3. Mobile: `apps/mobile/`
- [ ] Screen in `app/(auth)/...` (expo-router). Tabs live in `app/(auth)/(tabs)/`.
- [ ] Components in `components/<feature>/`, styled with Uniwind/NativeWind classes.
- [ ] `useQuery(api..., isFocused ? {} : "skip")` on tab screens, so hidden tabs don't subscribe.
- [ ] Any new native dependency needs a new dev-client build (EAS). Say so at the end.

## 4. Copy
- [ ] All text the user sees is in Czech, with the same tone as the rest of the app.

## 5. Checks (run them and report the output)
```bash
bun run check-types
bun run format-and-lint
cd apps/web && bun run test      # if tests exist for the area you touched
```
Finish with a summary: what changed in each layer, what still needs a manual test on a device, and whether a new mobile build is needed.
