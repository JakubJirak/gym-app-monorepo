# Cviky – accordion podle svalových skupin

**Proč:** obrazovku Profil → Cviky uživatel používá hlavně k opravě překlepu nebo smazání nepoužívaného vlastního cviku. Dlouhý scroll přes všechny skupiny je nepřehledný.

**Cíl:** kratší, přehledný seznam, kde se rychle dostanu ke konkrétní skupině.
**Mimo rozsah:** hledání, filtry, změna řazení, změny v Convexu.

**Zvažované přístupy:** A) čistý accordion (vybráno), B) accordion + počet vlastních cviků v hlavičce, C) accordion + hledání. A vybráno jako nejjednodušší; C jde doplnit později.

**Návrh:**
- Každá skupina = hlavička v grouped-rows stylu (`bg-secondary`, zaoblená): název vlevo, počet cviků (muted) a chevron vpravo (lucide `ChevronDown`, otočený když je otevřeno).
- Při otevření obrazovky je vše zavřené; otevřít jde více skupin najednou. Stav jen v paměti komponenty.
- Rozbalené cviky pod hlavičkou ve stejném bloku (oddělené `border-primary border-b`), řádky beze změny (`components/exercises/exercise.tsx`).
- Animace přes RN `LayoutAnimation` (žádná nová knihovna).
- FAB, přidání a editace cviku zůstávají.

**Na implementujícím:** přesné odsazení mezi skupinami, zda hlavička skupiny tvoří s cviky jeden blok.
