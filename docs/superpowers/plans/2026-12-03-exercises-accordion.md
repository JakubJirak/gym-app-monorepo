# Cviky – accordion Implementation Plan

**Goal:** Profil → Cviky zobrazí svalové skupiny jako sbalitelné sekce.
**Architecture:** jen `apps/mobile/app/(auth)/(tabs)/profile/exercises.tsx`; stav otevřených skupin `Set<Id<"muscleGroups">>` v `useState`, přepínání s `LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)`.
**Tech Stack:** React Native 0.81 (new arch), NativeWind, lucide-react-native.
**Spec:** docs/superpowers/specs/2026-12-03-exercises-accordion-design.md

## Global Constraints
- Žádná nová knihovna, žádná změna v Convexu.
- Řádek cviku (`components/exercises/exercise.tsx`) beze změny.

## Review Focus
- Rychlé opakované klepání na hlavičku – stav se nesmí rozjet.
- Úprava/smazání cviku v otevřené skupině – skupina zůstane otevřená.
- Smazání posledního cviku skupiny – skupina zmizí bez pádu.

### Task 1: Accordion
- [ ] Hlavička skupiny (TouchableOpacity): název `text-lg font-semibold`, počet cviků `text-muted`, `ChevronDown` otočený o 180° když otevřeno; ve stejném `rounded-xl bg-secondary` bloku pod ní cviky, první s horním `border-primary` oddělovačem.
- [ ] Ověřit: `npx tsc --noEmit` a `npx biome check` v apps/mobile bez chyb; vizuálně v emulátoru.
