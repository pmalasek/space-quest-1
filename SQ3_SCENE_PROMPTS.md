# Space Quest III — Instrukce a prompty pro generování všech 26 pozadí

## 1. Technické parametry a kam soubory uložit
- **Cílová složka:** `public/scenes/`
- **Formát:** `.jpg` (JPEG)
- **Doporučené rozlišení:** `1280×736` (poměr stran ~`16:9` / `1.74:1`, stejně jako u scén SQ1 a SQ2 — engine si ale případně bez problému přepočítá i `1344×768` nebo `1280×720`).
- **Názvy souborů:** Musí přesně odpovídat ID níže (např. `public/scenes/sq3_freighter_pod.jpg`). Jakmile je uložíš do `public/scenes/`, hra je **automaticky načte** bez jakýchkoliv změn v kódu!

---

## 2. Jednotný styl (přidej ke každému promptu)

### Globální stylový prefix (English — doporučeno pro Midjourney / Flux / Imagen / Gemini / Ideogram)
```text
Masterpiece high-resolution Sierra On-Line VGA sci-fi adventure game background, richly detailed modern painterly pixel-art illustration inspired by Space Quest IV/V VGA remastered, dramatic cinematic lighting, vibrant retro-futuristic color palette, crisp environmental storytelling, 16:9 widescreen landscape. Strictly NO text, NO letters, NO numbers, NO UI/HUD, and NO player character in the scene. Keep a clear unobstructed walkable floor strip across the bottom third of the image.
```

### Negativní prompt (pokud ho tvůj generátor podporuje)
```text
text, letters, watermark, signature, logo with words, UI, HUD, health bar, dialog box, human protagonist standing in foreground, blurry, lowres, photo, 3d render plastic look
```

> **Poznámka k dynamickým objektům:** Některé herní postavy a pohyblivé objekty (Roger Wilco, loď *Aluminum Mallard* na planetách, obří krysa, Terminátor, Fester Blatz, Elmo Pug, Dva chlapíci v želé, bojoví mechové, stíhačky) vykresluje engine jako živé animované sprity přímo přes pozadí — proto prompty níže nechávají jejich pozice čisté a kompozice přesně sedí na klikatelné hotspoty!

---

## 3. Prompty pro všech 26 scén

### AKT I — Smetištní nákladní loď & Aluminum Mallard (8 scén)

#### 1. `sq3_freighter_pod.jpg` — Únikový modul na dně smetiště
```text
Interior of a colossal rusting orbital garbage freighter cargo bay. On the left rests a small battered white triangular sci-fi escape pod amid towering piles of twisted metallic sci-fi junk, broken droid parts, and girders. In the center-back are heaps of colorful space debris. On the far right is a heavy rusted steel bulkhead doorway with an amber warning lamp. Dramatic shafts of warm amber industrial light pierce hazy dust. Clear walkable steel deck across the bottom third.
```

#### 2. `sq3_freighter_scrap.jpg` — Hlavní skládka vesmírného šrotu
```text
Vast cavernous scrapyard deck inside a giant space garbage freighter. Towering mounds of colorful retro sci-fi wreckage: old starfighter wings, cracked robot heads, neon wiring, crushed hull plates. A subtle violet crystalline glint peeks out of the junk pile on the lower left. In the center-back wall is a dark circular metallic ventilation tunnel opening. On the far right is a heavy steel service door with yellow hazard stripes. Clear walkable metal deck across the bottom third.
```

#### 3. `sq3_freighter_conveyor.jpg` — Pásový dopravník a drtič odpadu
```text
Industrial trash compactor chamber inside a sci-fi garbage freighter. A wide heavy steel conveyor belt runs horizontally across the middle toward a glowing fiery-orange hydraulic shredder machine with yellow-and-black hazard stripes on the right. On the left stands a retro industrial control console with a big red emergency stop button. In the center-back rises a sturdy vertical iron ladder leading up toward the ceiling. Clear walkable metal catwalk across the bottom foreground.
```

#### 4. `sq3_freighter_tunnel.jpg` — Větrací potrubí s obří krysou
```text
Long atmospheric ribbed metallic ventilation tunnel inside a colossal space freighter. Glowing cyan maintenance grates line the upper walls, riveted coolant pipes and soft steam fill the shaft, and a small alcove on the right holds a glint of shiny stolen mechanical trinkets. At the far right is a dark rectangular exit grate. Dramatic cool cyan and warm amber rim lighting. Clear walkable ribbed metal duct floor across the bottom third.
```

#### 5. `sq3_freighter_grabber.jpg` — Ovládací kabina magnetického jeřábu (Grabber)
```text
Elevated glass-fronted crane operator cockpit looking down into an immense cavernous sci-fi scrap bay below. Across the upper view runs a heavy steel overhead crane rail above dark mounds of rusted starship wrecks, with a glowing orange warp engine module nestled in the scrap on the right-center. Along the bottom third is a dark metallic retro sci-fi control console dashboard framing the panoramic window. Dramatic moody industrial lighting.
```

#### 6. `sq3_freighter_reactor.jpg` — Strojovna a reaktorový sál
```text
Heavy industrial engine and fusion reactor room of a retro space freighter. Towering glowing cyan-green fusion energy columns pulse in the center-left surrounded by copper coolant pipes, catwalks, and volumetric steam. On the right stands an industrial power socket bay with glowing cables. On the far right is a large steel hangar bulkhead door. Clear grated metal floor across the bottom third.
```

#### 7. `sq3_mallard_hangar.jpg` — Hangár lodi Aluminum Mallard
```text
Grand dimly lit sci-fi starship hangar bay inside a colossal garbage freighter. In the background loom massive closed steel blast doors with industrial ribs and overhead volumetric spotlights beaming down onto an empty central landing pad (leave the center pad empty so the starship sprite sits cleanly on it). Fuel hoses, tool chests, and warning markings line the sides. Clear walkable hangar floor across the bottom third.
```

#### 8. `sq3_mallard_cockpit.jpg` — Kokpit lodi Aluminum Mallard
```text
View from inside a cozy worn retro-futuristic starship cockpit looking forward through a wide wraparound canopy into deep starry space with a glowing violet-and-cyan nebula. Heavy dark metallic window struts frame the edges. Along the bottom third is a sleek retro sci-fi instrument dashboard with dark CRT monitor bezels on the left and right and a central flight yoke.
```

---

### AKT II — Monolith Burger, Phleebhut & Ortega (10 scén)

#### 9. `sq3_monolith_exterior.jpg` — Monolith Burger – Orbitální dok
```text
Whimsical retro-sci-fi orbital space fast-food station floating in deep starry space. On the right rises a giant glowing futuristic restaurant dome shaped like a stylized neon space burger with bright magenta and cyan neon tubes (no readable words) and glowing glass automatic entrance doors. On the left is an open metallic starship landing pad overlooking the starry cosmos. Clear walkable metallic promenade deck across the bottom third.
```

#### 10. `sq3_monolith_interior.jpg` — Monolith Burger – Interiér & automat Astro Chicken
```text
Vibrant 1980s retro-futuristic space fast-food diner interior. Glossy purple-and-slate checkered floor across the bottom third. On the left is a neon-pink ordering counter with glowing colorful illustrated burger menu boards above and a quirky friendly green alien cashier in a paper cap behind the counter. Cozy curved space booths sit in the back. On the right stands a bright classic blue-and-yellow retro arcade cabinet glowing warmly.
```

#### 11. `sq3_phleebhut_landing.jpg` — Planeta Phleebhut – Přistávací plošina
```text
Alien desert planet Phleebhut under a dramatic violet-and-amber sky with swirling yellow lightning clouds and distant electric bolts. Rugged red-ochre sandstone mesas frame the horizon; on the left is a flat rocky landing plateau, and on the right a dusty sandy canyon trail winds toward a distant quirky domed tourist outpost. Clear walkable sandy ground across the bottom third.
```

#### 12. `sq3_phleebhut_desert.jpg` — Blesková poušť Phleebhutu
```text
Dramatic alien red-ochre desert canyon on planet Phleebhut. Crackling golden-white bolts of lightning arc between jagged rock spires under a turbulent purple-and-amber sky. In the center-back rock wall is a dark arched cave entrance leading underground. On the far right rises a quirky blue-and-gold domed tourist shop building with a glowing entrance. Clear walkable sandy canyon path across the bottom third.
```

#### 13. `sq3_phleebhut_wow.jpg` — World o' Wonders – Obchod se suvenýry
```text
Quirky, richly detailed alien souvenir shop interior inside a desert dome. Warm wooden-and-metallic shelves packed with bizarre space curios, glowing alien lamps, funny hats, and weird trinkets. On the left stands a brightly lit display rack of sleek silver high-tech thermal suits. On the right is a curved wooden shop counter with a retro cash register (leave space behind the counter for the shopkeeper sprite). Clear walkable wooden floor across the bottom third.
```

#### 14. `sq3_phleebhut_mog.jpg` — Podzemní jeskyně obří sochy Moga
```text
Dramatic subterranean cavern beneath an alien desert. Carved into the cavern wall on the center-left looms a colossal ancient stone alien head statue with glowing cyan eyes and a wide dark mouth. Heavy industrial steel pulleys and suspended chains hang over the center above a glowing turquoise chasm. On the right stands a sturdy mechanical lever console. Moody amber-and-teal lighting, clear walkable rocky ledge across the bottom third.
```

#### 15. `sq3_ortega_landing.jpg` — Sopečná planeta Ortega – Přistání
```text
Blistering volcanic alien planet Ortega under a fiery crimson-and-orange sky filled with glowing ash clouds and distant erupting volcanoes. Dark obsidian basalt rock plateau across the foreground with glowing molten orange lava cracks pulsing in the fissures on the right. Leave the left landing flat clear for a parked starship. Clear walkable dark basalt floor across the bottom third.
```

#### 16. `sq3_ortega_lava.jpg` — Lávové pole a kaňon Ortegy
```text
Dramatic volcanic canyon on planet Ortega. A roaring river of bright molten orange-yellow magma flows between jagged black obsidian cliffs, spanned by a sturdy natural basalt stone bridge across the lower-middle foreground. A rocky trail climbs upward in the center toward a high-tech camp on the upper ridge, and another path leads right toward a glowing energy spire in the distance. Intense warm volcanic glow.
```

#### 17. `sq3_ortega_telescope.jpg` — Tábor ScumSoftu & Dalekohled na Orteze
```text
High volcanic cliffside research camp on planet Ortega overlooking glowing lava valleys below and a brilliant starry dark-indigo night sky above. On the left sits a rugged metallic sci-fi military supply crate next to a compact research tent. On the right stands a sleek silver-and-blue astronomical telescope on a tripod aimed up toward the stars. Clear walkable dark basalt ledge across the bottom third.
```

#### 18. `sq3_ortega_generator.jpg` — Generátor silového pole na Orteze
```text
Colossal sci-fi force-field generator complex built inside a glowing volcanic crater. In the center-right rises a towering armored metallic pylon pulsing with brilliant cyan-violet energy, firing a massive vertical beam of light straight into the smoky sky, with an open industrial cooling shaft hatch on its lower flank. Steel catwalks and railings surround the base. Clear walkable metal platform across the bottom third.
```

---

### AKT III — Měsíc Pestulon, ScumSoft & Finále (8 scén)

#### 19. `sq3_pestulon_landing.jpg` — Měsíc Pestulon – Brána základny ScumSoftu
```text
Bleak, eerie dark-teal alien moon surface under a pitch-black starry sky with a colossal ringed gas giant planet hanging low on the left horizon. On the right looms an imposing brutalist steel-and-glass evil corporate fortress with crimson trim and a fortified main security gate. Leave the left lunar flat open for a parked starship. Clear walkable dark lunar soil across the bottom third.
```

#### 20. `sq3_scumsoft_lobby.jpg` — Recepce korporace ScumSoft
```text
Cold, sterile, hyper-corporate sci-fi headquarters lobby. Polished dark slate floors, towering chrome-and-marble columns, and cool blue-and-crimson lighting. On the left is a recessed janitor supply locker alcove. In the center stands an imposing curved black obsidian reception desk with crimson trim. On the far right are gleaming automatic security elevator doors. Clear walkable lobby floor across the bottom third.
```

#### 21. `sq3_scumsoft_corridor.jpg` — Kancelářské kóje ScumSoftu
```text
Dystopian corporate sci-fi office floor filled with rows of identical grey-blue office cubicles receding into perspective under harsh fluorescent ceiling light strips, with glowing green retro CRT monitors on desks. On the left stands a chunky sci-fi xerox photocopier machine with a cyan scanner glow. On the right is a rolling metal maintenance cart, and on the far right is a heavy crimson executive office door. Clear walkable aisle across the bottom third.
```

#### 22. `sq3_scumsoft_office.jpg` — Kancelář CEO Elma Puga
```text
Lavish, comically evil corporate CEO office at the top of a moon fortress. Wide panoramic windows on the left overlook a dark alien moon and starry sky. In the center sits a huge sleek black obsidian executive desk with crimson accents. On the center-right back wall is a spotlighted wall spot for a framed portrait. On the far right is a heavy vault door with a glowing biometric scanner panel. Plush dark crimson carpet floor across the bottom third.
```

#### 23. `sq3_scumsoft_vault.jpg` — Žalář Dvou chlapíků z Andromedy
```text
Dramatic underground sci-fi stasis prison chamber inside an evil corporate base. A glowing emerald-green energy pit opens beneath the center (leave the upper-center space clear for the suspended gelatin stasis tank sprite). On the left stands a humming high-tech stasis generator console with thick power cables. Steel catwalk railings encircle the pit. Vivid emerald-green and magenta lighting, clear walkable metal catwalk across the bottom third.
```

#### 24. `sq3_scumsoft_arena.jpg` — Aréna bojových mechů (Nukem Dukem)
```text
Colossal industrial steel combat mech arena inside a sci-fi fortress. Dramatic cool blue and crimson overhead spotlights beam down through hazy air onto a huge scarred octagonal metal fighting floor surrounded by tiered spectator balconies and crackling energy fences. Leave the entire center fighting floor wide open for two giant battling combat mechs.
```

#### 25. `sq3_space_battle.jpg` — Vesmírná bitva u Pestulonu
```text
Epic deep-space starfield vista seen from a starship rear gunner viewport fleeing a dark moon. Swirling vibrant violet-and-cyan cosmic nebula, brilliant stars, and subtle streaking distant laser fire. Thin dark metallic cockpit window framing only along the extreme outer edges, leaving the entire center clear for animated enemy fighter targets.
```

#### 26. `sq3_ending_earth.jpg` — Finále – Přistání na Zemi (Sierra On-Line)
```text
Warm, triumphant golden-hour sunset over a lush green California mountain valley with tall pine trees and a charming classic timber-and-glass studio lodge glowing with warm window lights on the right. On the left is a sunlit grassy meadow clearing (leave open for the landed starship sprite). Celebratory heroic Sierra adventure ending atmosphere.
```
