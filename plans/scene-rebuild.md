# Toronto and Niagara rebuild

## Release decision · December 17

The user approved the rebuilt scene for the default homepage and requested removal of the preview switch and publication to main. This supersedes the earlier preview-only work order below. Preserve the archived script.

## Historical work order · overnight continuation on main

If this path is the handoff prompt, start work immediately. The user requested autonomous
implementation of this entire roadmap through review readiness, including Git commits for
each milestone. Work sequentially in the existing local checkout on `main`. Preserve unrelated
changes. Commit relevant source, plans and regenerated `docs/` locally at each verified milestone.
Do not push, publish or replace the default scene. Use only Codex's built-in browser (IAB)
for visual tests. No personal Chrome. Read AGENTS.md, this file including the latest log,
plans/3d-scene-handoff.md, plans/3d-scene-interface.md, art_concept/design_guideline.md,
relevant reference images and workspace code. The scene workspace supersedes the old external
architecture. Never edit or reuse the original scene's visual implementation.

## Current handover

Global Action map picker · Release on ba670bd. Three equal columns, two below 760px picker width, one below 480px. Training Range spans the final row as a shorter card. IAB checked the five and seven entry catalogs, portrait and landscape screens and entering and leaving training. Separate build in .handoff-tmp/map-picker-ba670bd.

Global Action · P17–18 live at a731949. All 12 updated production files matched the build. Local weapon cleanup removes lettering and fixes visible coplanar surfaces, with HUD and loadout names intact. Future performance tests use the verified integrated GPU. See plans/global-action.md.

Lemon Bay · V10 release on 02c66ce. 20 roadside barriers and 12 damageable cars. IFVs can turn into side streets, with hull marks, recoil, and dust. Eight homes allow localized breaches. Review lemon-review.html#Turnout and #Salvo. See plans/global-action-lemon-bay.md.

Global Action · Published 8db2136. Local follow-up opens the Metro East Service façade at A. Random is the default Conquest faction. The assignment is stable until the next round. Training equipment remains selectable separately. No follow-up push requested.

Wake archipelago · Release build on a516269. See [layout and tests](wake-island-layout.md). Four islands, three fixed bridges, C Harbor and capturable Horde D Airfield. Pages, Conquest and lazy imports verified with the published Metro changes. Preserve concurrent engine and map work.

Global Action · e97e6c2 published and verified. P5 local on this base. Rescue HUD and medic posing, shared field queries, and Metro geometry with seven review paths. Production build and 1128 art views passed. See plans/global-action.md for coverage. Preserve parallel Wake work and rebuild from the combined source before the next release.

Global Action picker · Training Range follows every Conquest map on its own row. Release includes Metro P4 and published Wake Island changes, with Grey Ridge kept separate. Verified desktop and phone layouts and opened Station.

Wake Island · Published 6ff1364. The live homepage and seven changed scripts matched Git byte for byte. Local main also contains Metro P4 (d7c4a9c) with rebuilt docs. No second push. Keep Grey Ridge separate.

Global Action · Published ca9f885 and matched eight live files. Metro P4 verified locally. See plans/global-action.md for reproducible 64-player B load tests and frame times. Built game-BOirlWoU.js and metro-CGUp43-c.js without concurrent map edits. Preserve parallel work and rebuild from the combined source before the next requested release.

Published and verified main 3885411 (Wuhan traffic and waterline). H12 hot dry noodles, local review only. H12 ready to review at /packages/scene/wuhan-review.html#noodles. Press 播放 to see the three folds. Full scene checks, IAB close-ups and production build passed. No new push.

Toronto and Wuhan ship together on standard. Future updates go directly to standard. Reserve the separate preview entry for opt-in experiments. This supersedes the historical V2 freeze. Keep archived scripts intact and Wuhan assets lazy.

B3 approved and pushed through 4b12d7f. C01 approved at c2f855c. C02 approved at 13093aa. C03 approved at fb6cf5b. C04 approved at 576c0bb. C05 approved at f42a660. C06 approved at 23f8797. C07 approved at 3f32a32. C08 approved through 2e8ce05. H13 now has five storeys with the apartment on 4F. C09 and the C08 atrium revision accepted through 26b5174. C10 approved through fb7b765. C11 approved through a4175c8. C12.1 exterior at 8c0fd8b. C12.2 approved at a794125. C12.3 and A4.4 approved. South cart restored at c4d9b26. C12.4 accepted at 2df6598. C12 approved and published through daa2c05. A4.5 and C13.1 approved at 684b210. C13 approved through 92d5985. C14 approved through 6f0d525. C15 approved through 57f9994. C16 approved and published through 1927726. C17 approved at da24259. C18 approved and published through cb6bcf0. C19 approved at c73d517. A4.7 and C20 published at 6c1ab3d. C21 and preview quality published at 065045a. Preserve A4.1 and A4.2 as baselines. A4.3 changes only H15. Keep standard V2 unchanged. Local only.

V3 release · User approved publication of the reviewed `?scene=preview` build on main. Preserve the default homepage. Real airport shots, indoor Pearson beacon and 2x Wuhan. Load the region and one responsive WebP at cruise or Skip. The next expansion is deferred.

**New user priorities after TTC clearance** (`7e6b4b8`). These supersede older
placement and flight requirements. Keep all of the following on the acceptance list.

1. Bring Hiking Island closer to downtown while keeping it northeast. Give the summit a clear view back across Toronto.
2. Move Niagara much farther southwest and extend the underwater road and railway to it.
3. Bring the northwest airport closer to downtown. The Centre Island plane tours Toronto. The large jet departs away from town, disappears, then after a gap another arrives and lands. Repeat.
4. Finish outstanding roadmap checks including the York driveway and western junction. Walk the city after the rebuild and fix visible z-fighting and camera clipping.

**Current handover status.** Upper Niagara and 107-second helicopter tour implemented and verified after 230b9fe. See latest log for coverage. Local main only. Preserve unrelated .gitignore and art drafts.

## Checkpoints before compaction

The project PreCompact hook refreshes `plans/scene-checkpoint.md` on automatic and
manual compaction once trusted in Codex. Read it alongside **Current handover**.
It copies the last written handover, records Git state and lists plans to review.
The snapshot is local and ignored by Git. It cannot recover unwritten decisions
or verify tests. If missing or stale, use the reviewed plan and inspect Git directly.

Continue in this thread through automatic compaction. Aim to finish the handover by
30% of the usable context window used, leaving 10 percentage points before the 40%
target. Usage may be unavailable and large results can cross the threshold in one step.

1. Refresh **Current handover** after each meaningful edit or test batch, before
   large captures or logs and before any planned compaction. Do this even mid-milestone.
   Replace stale notes. Record the last verified commit, pending files, decisions,
   failures, checks passed or skipped and the next action with enough detail to repeat it.
2. Update the relevant plans in the same pass. Keep milestone evidence in the session
   log below, scene and integration changes in `plans/3d-scene-interface.md`, and any
   agreed changes to requirements or multiplayer behavior in `plans/3d-scene-handoff.md`
   or `plans/multiplayer.md` respectively. Leave unrelated plans untouched.
3. Check the saved notes against `git status --short`, `git diff` and recent commits.
   Save work in progress on disk without claiming it passed. Commit verified milestones
   as described above. Keep the handover current if further work changes it.
4. After compaction or in a fresh thread, reread this handover and the latest log.
   Reconcile them with the working tree and recent commits before editing. Only open
   a new thread on explicit request in chat. Include this plan's absolute path in
   that handoff and never run concurrent writers.

Local tooling on this machine when npm is absent from PATH:
`node packages/scene/check.mjs "C:/Users/yxx08/AppData/Local/Temp/xh-three-0.160.0-publish.mjs"` (pinned module
downloaded and verified during publication), `node packages/scene/build.mjs`, then
`node packages/multiplayer/scripts/build.mjs && node node_modules/vite/bin/vite.js build`.
Vite preview was serving built docs on http://127.0.0.1:4186/?scene=preview outside the sandbox.
Restart if necessary. Use `?scene=preview` for dev too. Root URL loads the original.

## Technical Preview · 2026-12-15

Continue development on `main` in `packages/scene/`. Open `/?scene=preview` in dev or production
to test the rebuild. The homepage defaults to the unchanged original scene. Test both directions
of the hero switch after loader changes. See the latest log for the next world milestone.

## Starting point · 2026-12-14

The playable workspace build establishes the compass layout, travel menu, traffic and basic modes. Separate rooms, instant changes of elevation and automatic flight are temporary. A successful route check says nothing about the view at eye level. Keep each destination playable while replacing it.

Use [the design guide](../art_concept/design_guideline.md) for spatial constraints and its per-location image index. Use [the handoff](3d-scene-handoff.md) §§1–4 and 8 for behavior and [the interface](3d-scene-interface.md) for integration. Author all visuals in packages/scene. Leave the archived script untouched. Multiplayer is outside this rebuild.

## Review status

All nine milestones have implementations in the technical preview. This table summarizes local coverage. The original acceptance criteria follow it. Earlier session entries describe the state at each commit.

| Milestone | Evidence for review |
| --- | --- |
| 1. Aerial composition | Compared desktop and portrait framing, lighting, island silhouettes and channels at day, dusk and night. Outlying destinations can fall outside portrait framing. |
| 2. Equinox | Checked the deck, 22 stays and glass. Completed the continuous twelve-direction keyboard circuit and boat crossings. |
| 3. Traversal | Tested poses, lifts, ladders, seats, first-person fallback, obstructed cameras and collision routes. Moving characters can still brush past each other. |
| 4. City Hall and York | Checked both civic roofs, rink, terrace, six classrooms, wing roofs, fountain, garden and the York driveway. |
| 5. CN Tower | Checked vendor approach, lobby, lift, both ladder routes, openings, edges and return. |
| 6. Stadium and aquarium | Checked retracting roof, batting, seating, aquarium entrance, underwater glass route and garden. Baseball and crowd behavior are simplified. |
| 7. Transport and outer islands | Checked TTC, airport, alternating jets, Centre Island tour, ferry, sedan, boat, hiking trail and cabin. Pine ridge frames Toronto from the northeast. |
| 8. Niagara | Checked the extended rail route, two road lanes, western junction, station, lookout, statues, six stair flights and return. Train travel is seated. |
| 9. Life and rendering | Checked traffic yielding, skaters, students, wildlife, settings, reflections, culling and three timed tours. Physical-device performance remains open. |

### Interface and acceptance limits

For [handoff §10](3d-scene-handoff.md#10-acceptance-checklist-for-the-remake), lifecycle tests exercise initialization, failure, pause, reduced motion, fullscreen fallback, disposal and re-entry. Browser tests cover the portfolio overlay and switches, walking, rides, camera presets, interaction, Travel, settings, persistence, reset and free flight. The package README lists the controls. Review the hashed file and [interface log](3d-scene-interface.md) together.

The preview uses a compact HUD, additional triangle counts, separate touch reverse, custom spatial reconstruction and camera-dependent haze. Treat the legacy readout, colour pipeline and control descriptions as references where these differ. The rendering checks demonstrate the scene in IAB. They do not establish exact shader equivalence or a hard worst-frame bound. Route coverage combines manual samples, scripted keyboard trips and offline geometry checks. No exhaustive guarantee against clipping or flicker at every angle.

Still unverified are real multitouch on iPhone Safari and Android Chrome, device-specific GPU and thermal behavior, cold network performance and Lighthouse scores. These need hardware or tooling unavailable in the permitted browser. No deployment or default switch is part of this review.

## Milestones and acceptance

1. **Aerial composition and reusable rendering.** Compare the live canvas with [overview](../art_concept/toronto/overview.webp) and [night](../art_concept/toronto/toronto-overview_night-1.webp). Frame York NW, tower NE, stadium and aquarium SE, City Hall SW around the crossing. Maintain narrow channels and a readable transit ring. Check the tower tip, foreground and hero copy in both orientations. Use a shared sun, sky and haze, warm western sunset, cool shadow fill, localized night lights, blue depths, cyan shallows and directional glints. Check shoreline seams in motion. Build reusable clustered foliage, planting beds, stone edging and architectural trim. Verify these retain depth from street level and avoid per-lamp lights.
2. **Equinox and waterfront.** Compare [plan](../art_concept/toronto/central_bridge-equinox-2.webp) and [profile](../art_concept/toronto/central_bridge-equinox-1.webp). Check the S deck, opposing steel arch, 22 switching cables, four open approaches, glass edges and lighting. Derive walk height and barriers from deck samples. Walk all six endpoint pairs both ways, test the rail edges and pass a boat below both raised transit crossings with the chase camera.
3. **Scale and traversal.** Match the character turnaround and action sheets. Establish door, stair, ladder and seat clearance using the clothed avatar. Match stride to speed, grips to rungs and seated hips to seats. Test camera obstruction at walls, under roofs and through narrow turns. Establish shared moving platforms and floor queries before replacing disconnected rooms.
4. **City Hall and York.** Match [civic plaza](../art_concept/toronto/city_hall_island-overview-2.webp) from above and the rink. Place all three arches outside the ice, west food stand and east flame garden. Walk through reception to the council terrace by escalator and ride each lift to its own roof. At York connect the fountain, rotunda and rear autumn garden. Confirm glass stairs precede classrooms on each wing, only outer roofs are accessible, and lake-facing parking reads charger, empty bay, silver car.
5. **CN Tower.** Match [tower profile](../art_concept/toronto/cn_tower_island-overview-1.webp) including tapered shaft and distinct pods. Walk from garden and ice cream truck through ticketing, ride a glass lift, climb to the patio and continue to the SkyPod through the opening at the shaft. Descend without clipping or teleporting.
6. **Stadium and aquarium.** Match [paired silhouettes](../art_concept/toronto/rogers_centre_island-overview-1.webp). Retract the eastern stadium roof toward home plate. Verify open sky over outfield, blue stands, playable baseball and scoreboard. West of it, model three folded roof sections, skylights and shark sign. Walk past jellyfish columns, gifts and ticket counter around the tank through the underwater tunnel to the koi garden. Check glass sorting from both sides.
7. **Transport and outer islands.** Sample track and vehicles from common paths. Ride a single TTC car around four connected platforms. Verify steering, reverse, boarding and safe exit. Connect the NW airport with crossed runways, terminal and control tower. Test aircraft cameras, southern ferry round trip, Centre Island lighthouse and small aircraft. Walk the northern trail and verify the cabin faces east against sunset.
8. **Western corridor and Niagara.** Follow two lanes and one GO track from the western station underwater to the cave. Inspect tunnel bends from a passenger seat. Confirm high lake flows over the lip into the lower gorge, both statues face upstream with raised palms and the reverse view shows their backs. Walk the full cave-to-summit route and return. Verify each turn, landing and lookout has headroom and edge protection.
9. **Life and performance.** Add location-specific pedestrians, animals and traffic. Check path conflicts, animation distance and nighttime visibility. Profile aerial, crowded street, glass tunnel and falls on desktop and physical mobile. Record device, viewport, settings, frame times, draw calls and triangles. Compare automatic and forced quality, MSAA, upscaling, shadow refresh and 380 m fade against handoff §8. Reduce distant detail before compromising silhouettes or interactions.

## Evidence required at each handoff

- Capture actual browser views after loading, using matching camera, time and viewport before and after. Record reference filenames, visible discrepancies, changes and remaining defects. Recheck day, sunset and night. Keep unresolved items open.
- Run the geometry checks described in [the package README](../packages/scene/README.md) when changing routes. Test desktop and touch controls, interaction priority, teleport, presets, driving, flight and exit. Verify settings persistence, fullscreen callback, hidden-tab and manual pause, reduced motion, disposal and reinitialization.
- Run `npm run build:scene` and `npm run build`. Verify the generated script loads in the portfolio, static content remains readable without JS and keyboard focus stays visible. Check the console and Lighthouse. Record skipped checks explicitly. Update the interface log. Never edit generated output manually.

## Session log

- Lemon Bay local review on top of 8fc480c. New lazy map, shared town Conquest, motor pool, tracked IFV and sky. In IAB checked the real game picker, deployment chart, both factions, infantry, hillside gunner, harbour driver and returning to zero allocated geometries and textures three times. Checked the player-eye sunset view at 1280×720 and 844×390. The first balance run favoured West, so the eastern squad gained cover and a second entrance into Market. No deployment requested.
- Lemon Bay final review. 22 West and 18 East wins with median duration 1153.5 s. 399 early deaths across 84,956 respawns. 35 rounds held a majority for 30 s while the opponent owned C. Two extra buildings slowed first contact and reduced West to 14/40, so they stayed out. In a 1280×720, 64-Bot run, P95 over 360 frames measured 17.90 ms at Market and 17.70 ms at Metro B. Both released all textures and geometries. Built to .handoff-tmp/lemon-build. check-global --built with GLOBAL_BUILD=../../.handoff-tmp/lemon-build verified four lazy entries. Engine, bots, environment, Metro and depth, Lemon, training, operations, rescue, atoll, Hankou and art checks passed.

Append implementation results, browser observations, test coverage and the next concrete task here. Mark a milestone complete only after its acceptance checks.

### 2026-12-14 • First aerial pass, acceptance still open

- Compared desktop screenshots against overview, night overview, both Equinox views and the main island images. Initial wide lens tilted the tower and clipped Centre Island. The longer overview lens now uses a horizontal film offset during the desktop intro and recentres in Explore. At 390 × 844 the four central islands and lighthouse fit below the copy. The airport and west station extend beyond the portrait crop.
- Added a shared sky, sun/moon, star field, haze and lamp halos in lighting.js. Auto starts in morning and cycles in 120 simulation seconds. Fixed shadow direction preserves cached maps. Water uses shader facets, shore distance, broken glints and stylized lamp streaks. These approximate reflections. They do not mirror scene geometry.
- Rebuilt Equinox with a swept deck, glass rails, cable fan and a dedicated preset. Added instanced planted edges, CN gardens, York window bays, stadium seating facade and nesting roof leaves, a landscaped lighthouse landing, A-frame cabin and rail canopy. Roof defaults to mostly open for the aerial view and opens farther on approach. No manual roof control yet.
- Verified the standalone build, multiplayer handoff and Vite production build by running the underlying Node scripts directly because npm was missing from PATH. World checks passed with 380,074 instanced triangles including indoor sets. Browser showed roughly 57–60 fps in sampled desktop views with adaptive settings. This is not a benchmark. No console errors observed. Checked Day, Night, Dusk, Explore, Equinox and Walk entry across iterations. Served docs on http://127.0.0.1:4181/.
- Next, align each bridge rail gap and test both directions on foot. Check cable clearances and add collision for remaining gardens and props. Fix cabin approach and interior continuity. Review night lighting against the reference, particularly the dark facades, isolated lamp halos, weak skyline highlights and missing pools of light. Refine hard shore foam, distant cloud distribution, plaza paving, rink reflections and facade depth. Check the roof motion from the seats. The western route and Niagara still need dedicated art passes.
- Still outstanding are physical touch and GPU tests, sustained frame timings, reduced-motion and lifecycle regression, driving and flight regression, full interaction coverage, Lighthouse and the remaining landmark and interior milestones. Browser screenshots were reviewed live, not archived.

### 2026-12-14 • Equinox connections and City Hall exterior

- The bridge now cuts the rails at the ramp edges. Deck triangles supply walking heights. Collision follows the rails, and the stays attach to outboard lugs. Reviewed the Equinox camera in the browser. The checks sample the deck and both ramps in both directions, including glass raycasts and clearance against all 22 stays. A full manual six-pair traversal and boat clearance check remain open.
- Added civic.js for the curved window bays, rooftop parapets and lift housings, council dome, terrace planters, illuminated letters, arches, ice and flowering cherries. gardens.js contains the kiosk and fire garden. skaters.js uses one dynamic instanced batch for five skaters. The rink shader uses their positions for contact shadows. paving.js adds slab seams and baked lamp falloff across the four main islands. The camera menu now tracks the selected preset and labels manual orbit changes Custom.
- Compared browser captures of City Hall at dusk and night and the rink on foot with the island, terrace, fire and kiosk concepts. Moved the sign base clear of the council return point, moved the player inside the skating oval and added skater avoidance. The tests check entrance connectivity, the sign, the ice and stationary visitor clearance at three positions over twelve seconds. A moving visitor can still intercept a skater.
- Node world checks passed with 431,478 visible instanced triangles in the offline fixture. Standalone compilation, multiplayer handoff and Vite build passed via the underlying Node scripts. Verified the City Hall, Equinox and Overview menu round trip in the production preview with no reported browser errors. Mobile, reduced motion, sustained performance and Lighthouse need retesting after this pass.
- Next focus on City Hall spatial continuity. The visible lobby doors, lift houses and chamber still lead to detached room sets or static lookouts. Align the lobby, terrace and curved wing footprints, implement walking on the terrace and roof decks, and replace instant lift travel. The kiosk is decorative. The rink uses simulated light streaks, and its skaters still need more natural turns and stride variation.

### 2026-12-15 • Connected City Hall and startup regression

- Replaced the detached civic rooms and fixed roof views with a walkable lobby, escalator, terrace, council chamber and separate east and west lifts. Use Walk → Travel for direct access. The sliding doors and rides use E or Interact. Reduced motion skips ride animation.
- Reviewed the lobby, chamber, terrace and roofs against the supplied concepts. Tested front door entry and exit, escalator rides and elevator travel in the browser. The chamber audience is static and floor highlights are simulated. Physical touch and sustained performance testing remain open.
- Added route checks for both roof decks and the chamber, including return trips. Fixed the blank startup view by keeping the private cabin out of the outdoor visibility reset. Verified Vite desktop city rendering and the production portrait loader and city. The original desktop and mobile WebP images are back in the build.

### 2026-12-16 • Connected York University campus

- Replaced Vari Hall's detached room sets with a world-space rotunda, timber-lined dome, wraparound galleries, two glazed stairwells and six furnished classrooms across three floors. Each wing has three flights, with the last flight leading to its roof-access pavilion. The public walk surfaces stop at the wing terraces, and both axial entrances connect directly to the outdoor paths. Travel includes the lobby, classroom examples, third-floor gallery, both terraces and the rear garden.
- Replaced the plaza and car park with autumn planting, tiled walks, tiered animated fountain, Canadian flag, garden lights and a lakefront walk. The north lot has a charger, an empty bay and a drivable silver sedan. Driving clearance samples the car footprint against terrain, structures and solid props.
- Reviewed all 67 concept images, including the eight York views at full size. The stairs climb along the depth of the glass links to fit the continuous walk routes. The roof canopy follows the top flight. The interior currently uses emissive fixtures and a visitor-local fill light. Campus crowds, stronger interior daylight and material reflections remain open.
- Offline geometry checks passed for front-to-rear movement, all six classroom approaches, the third-floor gallery, both stairs and terrace round trips, void and inaccessible roof checks, and parking clearance. The fixture reported 536,316 instanced triangles. Standalone and Vite production builds passed.
- In the desktop browser, development and production both loaded the interactive canvas. Reviewed the York aerial preset, lobby, gallery, classroom, wing roof and parking against the references. After the first review, added terrazzo, denser crowns, and warmer glazing at night. Verified the car Drive prompt and chase camera, then reset into the lobby via Travel. No browser errors or warnings appeared in the sampled previews. The development HUD showed 59 fps and 34 draws in one sample. Full manual route traversal and sustained vehicle handling remain open.
- Next roadmap milestone is the CN Tower lobby, lift, observation patio and SkyPod. Physical-mobile controls, sustained GPU performance, and Lighthouse still need verification.

### 2026-12-16 • Connected CN Tower

- Rebuilt the faceted tapered tower, lobby glazing, exposed glass lift, Centre Pod, observation patio and SkyPod. The plaza entrance leads to the ticket lobby, the lift crosses to Centre Pod, and two ladders continue through visible floor hatches. Visitors can take the same route down or use the four Travel stops. Reduced motion moves directly to the landing.
- Compared the six tower concepts against the desktop preview. Revised the aerial camera to fit the antenna and island, opened up the cabin sightline, and repositioned the deck arrivals. Verified plaza entry, the animated lift, Centre Pod arrival and return to orbit in Codex's built-in browser. Reviewed direct arrivals at the patio and SkyPod. No browser warnings or errors appeared in that sample. The final aerial HUD showed 60 fps and 115 draws at high resolution and high shadows. This was a spot check.
- Offline checks covered lift motion, both ladder trips in both directions, collision at hatches and deck edges, reduced-motion arrivals, reset, and the complete plaza return. The fixture reported 554,692 instanced triangles. Standalone compilation, multiplayer handoff and Vite production build passed. Manual ladder grips, a full manual ladder round trip, lobby reflections, a detailed ice-cream truck and physical-mobile performance remain open. Next is the stadium and aquarium milestone.

### 2026-12-16 • Southeast island and tower clearance

- Replaced the preliminary stadium and detached aquarium with world-space buildings. The Rogers camera looks south across the field. The Aquarium camera faces the shark sign. Travel adds Home plate, Stadium seat, Aquarium lobby, Glass tunnel and Koi garden.
- Rogers Centre has a south gate, stepped radial aisles, a concourse, a working scoreboard and four roof sections nesting toward home. The roof runs a 60/15/60/15 second cycle with fireworks on reopening. E at the gate overrides the cycle. From the field E takes a seat and returns to the same location. Near home, E starts five timed pitches. Use E, Space or Swing on green, then Finish. Leave or Escape ends practice early. Travel and mode changes reset the activity.
- The aquarium has three folded roof bays, a ticket desk, gift shelves, animated jellyfish and a central tank with two routes around it. The arched glass passage runs straight north through the reef to an exterior pond garden. Schools, sharks, rays and caustics move independently. Distant cameras skip the exhibits.
- CN Tower now uses tapered frusta. Direct landings synchronize the lift and the two ladder runs pass through openings in the actual decks and collar.
- Offline checks passed for both lobby paths, tunnel and tank barriers, vehicle exclusion, stadium stairs and concourse in both directions, roof timing and overhead geometry, five hits and an early miss, resets, tower landings and 36 ladder clearance rays. The fixture counted 645,829 visible instanced triangles. Standalone build, multiplayer handoff, Vite production and git diff --check passed.
- Built-in browser checks covered both previews, gate approach and roof toggle, batting input, Travel during play, overview reset, seat sightlines, lobby and walking through the tunnel to the rear garden. Moved the seat away from the obstructing gate wall and revised the reef, tank lighting and aerial view after screenshots. Production sampled 60 fps with 223 draws in overview and 106 during batting. These samples do not establish sustained or phone performance.
- Remaining gaps include simplified players and spectators, no running or fielding simulation, approximate bat contact, a straight tunnel centreline, stylized glazing, static ticket and shop displays, sparse plaza activity and further landscaping. Recheck touch controls, full manual routes, sustained GPU load, accessibility and Lighthouse. Next major roadmap area is the TTC loop and stations, followed by the other transport, outer islands, Niagara and character milestones.

### 2026-12-16 • Streetcar loop, airport and explorer

- Replaced the flat ring and generic tram with a swept causeway, two raised boat crossings, one rail pair, four sheltered platforms, a York vehicle connection and a single red and white 509. The TTC loop camera follows the exterior. Streetcar starts in the left driver seat. Travel includes all four platforms. Walk to either right-hand door during the eight-second stop and press E to sit. E, Space or movement exits onto the platform when the doors are open. A circuit takes 88 seconds. The driver view follows the schedule automatically.
- Rebuilt the airport approach, crossed runways, edge lighting, tower, windsock and glazed wave-roof terminal. The Departure lounge is in world space. Gate 1 resets the flight to the runway before departure. Fly joins the current automatic circuit. C changes to the cockpit or back to chase. The airliner banks, retracts its gear, returns to the runway and waits eight seconds. The flying club apron and southern island share a twin-prop model. The prop planes are parked.
- Rebuilt the yellow-jacket explorer at a measured standing height of 1.362 units, down from about 1.93. Restored the beanie, leaf, scarf tails, pocket details, pack clasp and lace-up boots from the turnaround. Steps use actual displacement and articulated knees. Reduced walking speed, jump and generic box padding, lowered the walking camera and retained dedicated vehicle and activity views. Obstructing trees are temporarily hidden as complete sets of instances.
- Checked TTC stops, both doors, passenger and operator state, all four platform links, track heights, sedan clearances, turns and the central and outer boat passages. Checked airport access from the ring, terminal entrance, seating barriers, a full flight, gear, wing envelope against selected structures, explorer height, seated and running poses, and tree restoration. Offline fixture counted 688,045 visible instanced triangles. This omits non-instanced geometry and depends on current visibility. Standalone build, handoff and Vite production passed.
- Used Codex's built-in browser for the driver ride, York disembarkation and reboarding, streetcar tracking, airport and lounge, Gate 1 departure, cockpit and chase, and explorer checks by the rink and stadium. Corrected a duplicate runway aircraft, relocated the tower and removed the tree blocking a backward walk at the stadium. Both development and production rendered. Production desktop overview sampled 60 fps and 262 draws at medium resolution and low shadows. Checked the overview, explorer, TTC and airport at 390×844 and restored the viewport. No new console errors in the final samples.
- Still open: full touch and sustained GPU testing, Lighthouse, dynamic vehicle traffic avoidance, manual boat and car circuit tests, visible ladder grips and rung contact, boarding animations, airport taxiing, and more character and crowd variation. Door boarding uses a discrete seat transition. The flight is a spline tour. No manual aircraft control. Tree visibility changes can be noticeable. Next major milestone is the south ferry, Centre Island and lighthouse, followed by hiking, GO and Niagara.

### 2026-12-16 • Southern ferry and island

- Replaced the wheeled ferry with a double-ended vessel on a straight crossing. Its lower deck carries walking visitors, with eight seconds alongside and twelve seconds underway per leg. Walk through the gate without E. The two piers link the southwest ring and the landing green. Added benches, a stone lighthouse with a lit gallery, a runway bridge, round apron, windsock, edge lights and the shared twin-prop.
- Compared the production preview before and after against centre_island-overview-1.webp. The dedicated view now shows the runway beyond the green and the airplane clear of the centreline. Checked both pier arrivals, the closed barrier and walking aboard from the city in IAB. Added a setback at the gate and arrival countdown after the camera reached the edge. No console errors or warnings sampled. The browser advanced simulation time slowly during repeated key presses. Full manual disembarkation, return, dusk/night checks, touch, performance and Lighthouse remain open.
- Offline checks passed both directions, passenger offset, closed gates, threshold safety, benches, route to the airstrip and blocked lighthouse and aircraft. Fixture counted 703,353 instanced triangles. Standalone scene, multiplayer handoff and Vite production builds passed. The upper deck and lighthouse interior are decorative. There are no passengers, geese or moving wake yet. The ferry does not evade the player's boat. Next implement the northern trail and cabin.

### 2026-12-16 • Northern trail and sunset

- Replaced the north proxy with a continuous ridge and forest loop, pond, bench, two docks, lanterns and east-facing red A-frame. The Cabin Travel stop looks east through the opening toward the jetty. Hiking Island starts on the jetty looking west. Added Pine ridge and Forest dock. Adjusted the shared solar direction and lake glints. Used hiking_island-overview-1.webp and hiking_island-cabin_interior-1.webp for layout.
- The world fixture passed both directions around the trail and through the cabin, terrain raycasts, pond and furniture barriers and glazing rays after moving two planters off the path. Checked projection of the sun, roof peak and jetty at 16:9 and 390×844. Fixture counted 701,143 visible instanced triangles, excluding terrain and other regular meshes. Standalone, handoff and Vite production builds passed via Node.
- IAB reported unavailable with no browsers listed. No live captures, console, Lighthouse, physical touch or performance results in this pass. Check both presets at dusk, day and night including actual sun visibility, roof and walking camera clearances and lake highlights elsewhere. No bikes, bed interaction, puppy, campfire or canoe yet. The pond has static ripples. Next implement the western station and curved underwater corridor, then replace the cave room and summit teleport with a continuous route.

### 2026-12-16 • Western corridor and cave terminal

- Replaced the short straight railway with a Mimico platform, open trench, shared curved road and rail geometry, underwater glass vault and a terminal with three bays, charger, turnaround and platform. One bilevel car shuttles on an 84 second cycle. Both stops have sliding doors. Walk → Travel → GO Station or Cave station, then E at an open door. The view is from a lower seat. The aisle and stairs are decorative, without walking or seat selection.
- Reviewed west_tunnel-go_station-1.webp, go_interior, the underwater tunnel, niagara_falls-tunnel_transition-1.webp and cave_station concepts. In the built-in browser the earlier canopy intersected an arch and the railway entered solid water. Checked production station before and after, boarding, descending, seeing the bends and fish through the window and exiting onto the cave platform. Moved the eye closer to the window, adjusted the seats and replaced the angular backdrop. Also reviewed both northern presets in the automatic sunset cycle. Cabin, jetty and sun were visible. No physical device, full manual drive, touch, sustained profiling or Lighthouse check. Night and daytime hiking still need review.
- Passed offline fixture (685,299 visible instanced triangles), both road lanes in both headings, 84 seconds of rail and door samples, platform walk to cave mouth, standalone scene, handoff and production builds via Node. The cave platform initially stopped short of the crossing. Added a test and connected it.
- The cave mouth is at x=-158.4, y=-7.5, z=-18.5, facing west. Connect it to a protected lookout. The proxy falls, detached room and floating platform moved 46 units west to avoid the new corridor. Replace these in travels.js, interiors.js, main.js and world.js. Adjust the lake cutout in studio.js, keep the road blocked beyond the crossing, replace the blanket western camera and car bounds, and check the cave roof against the new terrain. Cut an opening through the existing north-bank rocks for the lookout. Revisit the train exterior, platform lights, underwater vegetation, portal seam and tunnel car camera. Do not mark milestone 8 complete yet.

### 2026-12-16 • Niagara gorge and Lumi trail

- Removed the last detached room and summit teleport. The cave opens onto a timber lookout. Follow the cliff stairs west and keep turning at each landing through six flights to the summit deck. Travel includes Niagara, Lumi entrance and Lumi summit. Use Niagara in Camera views to see both statues from downstream. Drag horizontally half a turn to see the raised palms from the lake.
- Used niagara_falls-cave_lookout-3.webp, falls_overview-1 and -3, region_overview-1, lulu_front, lumi_front, lumi_cutaway and lumi_stair_exit. IAB production before showed detached arms, clipped heads and a floating deck. Reviewed both directions, the arrival views, dusk and night. Adjusted framing, extended the balcony, curved the lip, removed a solid strip across it and replaced the distant flat wall with overlapping spurs. The balcony now shows the falling sheet. No console errors or warnings sampled. The Day transition did not settle in the sample. Recheck daylight, the final upstream backdrop and the whole climb manually.
- Passed offline surface checks from the cave to the summit and back, including a summit loop, balcony link, edge samples, hatch and overhead rays. Rays caught a bonnet crossing the stairwell, now corrected. Fixture counted 728,787 visible instanced triangles. Standalone build, multiplayer handoff and Vite production passed via Node. No physical touch, sustained GPU, Lighthouse or full lifecycle test in this pass.
- Remaining issues include the straight cliff edges and repeated conifers, exposed station roof, a rock projecting into the north end of the falls, shader seams, simplified palms and feet, dark statues at night, possible edge clipping off the tested centreline and limited mist. The telescope and bench are decorative. The first-person stairs use continuous walking heights. Test foot clearance at turns and improve the summit view. Start the next pass with life and performance per milestone 9. Review the existing instancing in studio.js before adding detail.

### 2026-12-16 • Life, quality, profiling and browser regression

- Added York students with visitor avoidance, grazing and swimming Centre Island geese, and a green shuttle running both lanes between Mimico and Niagara. Moved the planted median 0.39 units after a clearance failure. Verified the shuttle and train together at GO Station. Mixed button and keyboard boarding now focuses the canvas. Checked E exits from the sedan and boat after clicking Interact.
- Split static geometry by area and sorted by size. Shared studio materials dissolve over 344–380 units and regional batches beyond 380 skip drawing. Custom meshes and moving objects do not all use the dissolve. The portrait overview initially lost buildings beyond 380. Reframed with a wider lens and verified the tower, islands and Niagara at 390 × 844, then reset IAB. Checked daylight after reload. A bright gap beside Lulu and a rock at the station edge need further review.
- Updated resolution steps, first drag, timing and backoff, 1024/2048/3072 soft shadows with solar refresh, and an edge-aware upscaler with local contrast limits. This is a custom approximation of FSR. Tested low resolution with MSAA, shadows and upscaling disabled. Restored Auto quality, AA and upscaling on and Dusk. Time persisted on reload. Desktop spot checks at 1158 × 901 DPR 1 showed overview 725k → 421k triangles and 273 → 333 draws, York 623k → 426k and 97 → 139, glass tunnel 697k → 619k and 140 → 204, Niagara 780k → 488k and 291 → 358. More draws are the cost of regional batches. Comparisons preceded the final shuttle and resolve changes.
- Dev /packages/scene/profile.html in IAB, Windows desktop, 1280 × 720 DPR 1, Dusk, Auto resolution and shadows, MSAA and upscaling on. Six seconds after two seconds of warmup per view. Intervals are requestAnimationFrame. Counts are from the last HUD sample.

| View | Frames | Mean ms | p95 ms | Draws | Triangles | Resolution / shadows |
|---|---:|---:|---:|---:|---:|---|
| Overview | 324 | 17.8 | 17.0 | 338 | 422k | med / med |
| York | 360 | 16.7 | 17.0 | 152 | 441k | high / high |
| Glass tunnel | 358 | 16.8 | 16.9 | 237 | 636k | high / high |
| Niagara | 360 | 16.7 | 16.9 | 366 | 489k | high / high |

- Dev /packages/scene/lifecycle.html passed simulated reduced motion, visibility changes and manual pause priority, disposal twice and fresh initialization. Production preview switched both ways and passed Explore, intro, fullscreen, manual pause, flight camera and interaction checks. No console errors or warnings in the samples. Offline checks passed with 729,515 instanced triangles before runtime culling and separate crowd setup. Includes quality transitions, culling restoration, flock and student paths, shuttle corners over 90 seconds and yielding to a pedestrian and sedan. Standalone, multiplayer and production builds passed via Node. Verified headings, links and experience content in static output after stripping scripts.
- Open work includes physical touch and phone GPU testing, Lighthouse, sustained thermal behavior, complete manual routes, richer character interactions and the previously listed visual gaps. A moving visitor can intercept a pedestrian. The shuttle waits behind a blockage and does not overtake. Review ladder hand contact, seating, pedestrian clearance, and full car, ferry and boat circuits.

### 2026-12-16 • Walking review and Niagara banks

- In IAB, used keyboard movement from Lumi entrance up all six flights, through the hatch and back down to the cave mouth. Walked back up the cliff through the arch. No Travel between those steps. Slowed the walking pace here and added flight and trail hints. At some turns the first-person view faces the wall until the visitor turns. The interior exposed foliage and bonnet trim. Lined the shaft and checked the second landing again. The six flights and hatch passed the automated round trip after the lining change.
- Reworked both banks, station vault rocks and lower gorge. Final production Niagara view showed the southern gap closed. Some rock still overhangs the northern lip, the station roof looks rectangular and the river material has a visible edge. No sampled console errors. Offline checks reported 734,207 instanced triangles before runtime detail and the separate crowds. Standalone scene, multiplayer handoff and production builds passed.
- Remaining acceptance includes physical touch, mobile GPU and Lighthouse, manual ferry and vehicle circuits, character grip and seating, additional life interactions and art polish across earlier entries. The local development server was available at 127.0.0.1:5173 and production preview at 127.0.0.1:4175.

### 2026-12-16 • Ferry seating and speedboat clearance

- Compared main_character-sit-1.webp with the Marina. The boat had no cushion and the boots intersected the deck. Added a seat, gunwales and trim, lowered the bow screen, aligned the driver and adjusted the camera. Verified the new seat from behind, then lowered the white hull slightly to clear the planks. The side profile and final hull change still need visual inspection.
- Added four usable ferry benches and aisle exits. In production IAB at Dusk (1158 × 901 reported initially), walked from City ferry pier, pressed E beside the bench and rode to Centre Island and back. Moved to stand and walked onto the city pier. Fixed a flickering white patch on the floor from overlapping end caps, rechecked from the same seat and used Space to stand. No console errors or warnings sampled. If the browser alias fails, list browsers and use the registered ID for type iab. Use getScreenshot for the canvas as clipped screenshots sometimes showed the loading photo. The page was partly scrolled after interacting with bottom controls. Check scroll behavior independently.
- Passed offline checks including seated boot clearance and aisle exits at 30 Hz on four benches over a round trip, 734,303 instanced triangles. Scene, multiplayer and production builds passed via Node. No new physical device, touch, Lighthouse, lifecycle or full lighting sweep. Full manual driving and boat routes remain open.
- Next examine CN Tower grip and boot placement. The camera hides the avatar during the climb, the body stays .40 from the rungs and the arms reach only about .32. Coordinate changes with both slab openings and test the full rig against the rendered geometry. Preserve safe first-person visibility. Continue earlier outstanding work.

### 2026-12-16 • CN Tower climbing pose

- Compared main_character-climb_ladder-1.webp with the explorer. Both ladders now have .2 spacing, extended rails and a .34 body offset. Opposite hands and boots alternate with height. The camera shows the side profile below the slab and cuts back to first person near the opening.
- Passed 60 Hz checks of a planted sole and gripping palm against rendered rung boxes and clothed bounds inside both hatch footprints throughout ascent and descent. This does not measure individual finger contact or exclude every swing collision. Full offline suite passed with 734,555 instanced triangles. Standalone, multiplayer handoff and production builds passed via Node.
- IAB at 127.0.0.1:4176/?scene=preview showed the upper climb at dusk, the SkyPod return prompt and the start of descent. From CN Tower patio hold D then W about .47 seconds each at normal frame rates, then E. The toolbar partly covered the feet and first person showed a close wall. Widened both lenses and angled the profile. Production reloaded without sampled errors or warnings, but the browser dropped to 1 fps even with visibility on. Final framing, lower climb and complete manual return need another look. No matched before capture, full lighting sweep, device, touch, Lighthouse or lifecycle checks this pass. Playwright clicks scrolled Explore and Walk toward the centre of the viewport. Compare coordinate clicks before changing site scrolling.
- Next test Car park driving, turning, reversing, collisions and exits. Check the ring and western connection, then manual boat circuits, traffic and outstanding art checks. If IAB remains throttled, extract the vehicle movement step for repeatable offline input tests and record manual gaps. Do not treat a throttled background HUD sample as GPU performance.

### 2026-12-16 • Driving inputs and ladder round trips

- IAB recovered to 60 fps. At dusk walked from the patio to SkyPod and back, walked around the shaft to Centre Pod and climbed back to the patio. Both side shots showed hat and boots clear of the toolbar. The upper shot partially hides the hand behind a rail. The camera cuts to first person at the hatch. The two ladder trips used no Travel after arriving on the patio.
- Fixed the initial shuttle collision footprint, separated touch Brake from Reverse, limited drive steps to 1/60 s, added speed and reverse readouts, checked exits against transit and added Return to marina when stopped away from a landing. The offline fixture uses steering and throttle to follow the ring at 15, 60 and 120 Hz, both tunnel lanes between x=-44 and -140 and the marina to the eastern underpass. It also checks braking, reversing, facade collision, moving exit rejection and reboarding. Passed full suite (734,555 instanced triangles), scene, multiplayer and production builds via Node.
- In IAB production verified sedan movement, 9 km/h forward and 8 km/h reverse samples, braking, exit, sailing west to the ring, turning north, stopping offshore, returning, reboarding and disembarking. No warnings or errors sampled. No physical touch, sustained GPU, Lighthouse or new lifecycle check. Manual full circuits, the York exit turn onto the road, the western junction, battery simulation, boat banking, TTC conflicts and ferry avoidance remain open. Do not infer smooth continuous play from HUD samples.

### 2026-12-16 • Ferry clearance

- Both boats check projected hull clearance. The ferry holds its position and timetable while blocked. Leaving the speedboat in the crossing returns it to its berth. The ferry stops abruptly and uses conservative bounds. Tested both directions at 30 Hz with a stationary obstacle, a passenger, removal and arrival without a position jump. The full offline suite, standalone scene, multiplayer handoff and Vite production builds passed.
- At dusk in production IAB walked aboard at the city pier, watched the arrival countdown and walked ashore on Centre Island. No sampled console errors or warnings. A direct click on Explore kept the page at scrollTop 0. The automated locator had scrolled before clicking and caused the intro to reappear, so left the page unchanged. No manual two-boat encounter, physical touch, GPU profile or Lighthouse run.
- Next review interactions between the streetcar and sedan on the narrow ring, then chase camera obstructions near the western station, moving traffic and remaining art checks. The TTC timetable is currently absolute and the road is only 3.92 units wide, so avoid blocking passengers indefinitely behind an abandoned car.

### 2026-12-16 • TTC clearance

- The sedan and streetcar test both oriented footprints. A blocked streetcar waits and resumes its local schedule. Drivers can reverse or exit. Leaving a car within 3.75 units of the rail centreline returns it to the York bay, including on mode changes. The exit hint explains the reset. This is a conservative margin, including some pavement beside the road.
- Passed a 30 Hz head-on encounter, clearance on every step, stopped service, resumption and next scheduled stop. The separate steering calibration on the ring clears the lane of transit during that test. Full world fixture, scene, handoff and production builds passed. IAB production showed City Hall to York University from the driver seat, the raised approach, and E exit to the York boarding prompt. No errors sampled. No manual encounter, physical device test, lifecycle or Lighthouse in this pass.
- Remaining issues include abrupt stops, the single shared lane, pedestrian conflicts and automatic return of parked vehicles. Check the York parking exit and street-level chase camera, both approaches to the western tunnel, lighting and device coverage. The project thread handoff was rejected by automatic approval review. Continue in this conversation unless the user explicitly requests a new thread in chat.

### Northeast ridge and skyline

- Moved Hiking Island to (102, −132), raised the summit to 7.625 and cleared trees in the Toronto sightline. The new regional helpers keep local architecture aligned with paths, collision and lighting. IAB Dusk showed all four islands, both pods, the antenna, bridge and stadium, and a clear cabin view out to the jetty. Widened the headroom after inspection. Full world suite including two aspect ratios for the summit, builds and generated docs passed. No physical touch or Lighthouse test. Recheck after the flight change.

### Southwest Niagara and extended tunnel

- Niagara focus moved to (−434, 230). Relocated the lake opening, station, cave trail, statues and cameras. Both lanes, train and shuttle follow the new alignment, with the submerged section ending at x=−410. Train travel time scales with length. Segmented the tunnel meshes, faded remote lights and adjusted the water lip after inspection. Full offline suite passed including both driving directions, stops and shuttle corners. Standalone, handoff and Vite builds passed.
- IAB production Dusk covered boarding at Mimico, the complete GO trip, turned window view through glass and the cave platform exit. Reviewed balcony, both statue directions, and the final downstream view without distant floating lamp halos. The northern rock still slightly overhangs the lip. No physical device or Lighthouse check.

### Airport and Centre Island flights

- Airport moved to (−120, −106) with a longer walkable connection. Alternating red and teal jets wait 12 seconds, take off northwest, leave for 10 seconds between flight legs and approach from the northeast. Gate 1 follows the departing jet until it leaves the scene. Fly joins the independent island twin-prop loop. Island airstrip starts that tour from the runway. Both support C.
- Offline bridge, terminal, two jet periods, gear and wing clearance, all four tour quadrants and return, builds and docs passed. IAB showed red departure, empty runway and teal approach, landing and boarding. Verified twin takeoff, cockpit and chase. Angled chase toward town after viewing the western turn and increased portrait distance after wingtip crop at 390 × 844. Recheck the final framing.

### Walking and camera review

- Walked at the rink, Equinox and CN plaza, drove out of the York bay, braked and left the sedan beside the tracks in production. New forward parking exit, separate walkway and two turning arcs. Added static obstacle indexing, actual pitch to chase probes and ground clearance for cars, boats and walking. Adjusted car field of view and separated overlapping trim and floors at City Hall, York, aquarium and stadium. Added a fixture for large coplanar differently coloured box faces. It excludes buried bases, thin strips, curved geometry and rotated pieces. No claim of zero flicker at every angle.
- In the IAB development walkthrough reviewed 39 camera samples including 30 landmark views on seven routes and nine lighting comparisons. Adjusted halo size after low-resolution flare, widened the banked view, and kept the visitor clear of baseball players. Rechecked panoramic skyline, arrival, braking, the southeast route and 390 × 844 framing. The lifecycle page passed. No sampled console errors. Production and offline checks passed, 739,711 instanced triangles before adaptive culling. Fixed steps are for visual inspection only. No physical devices or Lighthouse.

### Continuous drives and both underpasses

- The extended drive failed at the cave median. Narrowed and shifted the raised planting, adjusted the approach and verified York bay → west ring → Mimico → Niagara turnaround → west crossing → north ring with live steering code. Isolated the lane from the parked transit fixtures. Live shuttle and TTC conflicts tested separately. The boat route now passes both outer bridges both ways, including two open-water turns and the marina return.
- Lowered the hull to keep the seated head below Equinox, banked the boat and passenger together, and allowed chase cameras below the two high bridges. IAB Crossings replay showed the Equinox bow view, both raised crossings from behind the driver and open lake beyond. Full offline suite and builds passed. No new physical device or Lighthouse test.

### Lookout views and cabin rest

- Compared hiking_island-overview-1, hiking_island-cabin_interior-1, niagara_falls-cave_lookout-3, overview and night references with the preview. Production IAB Dusk, 1280 × 720 and 390 × 844. Pine ridge shows the full tower, waterfront and passing twin. The first falls aim showed a cropped statue, the second had foreground railing. Moved the scope onto the projecting deck and clipped the foreground inside the lens. Rechecked the clear waterfall view on desktop. Moved the portrait hint off the stats. Space and short W exits worked. Earlier bench and bed checks are in the local checkpoint.
- COj5hGyX passed the full offline suite including the falls ray and blocked pedestal, standalone, multiplayer and production builds. No sampled browser errors. Baseline dev profile, Windows IAB 1280 × 720 DPR 1, Auto Dusk AA and upscaling on, six seconds after two settling. Mean 16.7 ms throughout. Overview, York, aquarium tunnel and falls p95 17.1/17.3/17.0/17.1 ms, draws 356/139/259/299 and triangles 422/387/602/321k. These scene-only counts omit shadow and resolve work. No physical touch, mobile GPU or Lighthouse coverage.

### Responsive controls and lifecycle

- At 568 × 320 the portfolio minimum height clipped Walk and pause. Scoped a shorter hero and compact intro to the preview. Fixed a narrow camera picker, batting meter and lens hint overlaps. Rechecked production BJI1ER6i in IAB. Dev controls.html passed 36 layout checks at 320 × 568, 390 × 844, 568 × 320, 844 × 390, 820 × 1180 and 1280 × 720. This forces the coarse layout, without emulating phone hardware. Pointer holds showed forward 17 km/h, stop, reverse 15 km/h, stop.
- Lifecycle passed including fallback fullscreen entry and exit, duplicate init, missing host, heading suppression, input focus, settings Escape, reduced motion and hidden tab simulation, disposal and reinit. No sampled errors. Corrected the initial check that imposed car exit speed on both vehicles. Full offline suite and standalone and production builds passed. No physical multitouch or Lighthouse.

### Sustained desktop sampling

- First run invalid. A queued frame timestamp before the warmup could send a negative clock to the alternating jet selector. Clamped the simulation clock. Discarded a dev reload too. The uninterrupted rerun used Windows Codex IAB, 1280 × 720 DPR 1, Auto, Dusk, MSAA 4, upscaling enabled. Cached init 401 ms. profile.html?tour warmed up ten seconds and measured 60 seconds three times. Each lap included Spin, York, aquarium Glass tunnel and Niagara with oscillating wheel input. Not a complete drive or physical device test.
- Frames 3600/3599/3599. Means and medians 16.7 ms, p95 17.2/17.2/17.1 ms, maxima 19.3/19.7/22.2 ms. Last Niagara samples 262/259/262 draws and 321k triangles, 1280 × 720 internal and output, high shadows, 58 textures and 146 geometries each time. Renderer counters now include resolve and any shadow redraw in the sampled frame. Values are object counts, not memory bytes.

- Restoring immediately inside loss dispatch timed out. Requesting restoration the next animation frame passed, including fresh HUD updates after five return trips. Production DDVK4_Xp, standalone build, suite and diff passed. Four-view quick check at 1280 × 720 p95 17.1/17.4/17.2/17.2 ms and 328/140/245/259 draws with 422/387/602/321k triangles. Same order as previous baseline. Reduced distant sign submissions and prewarmed textures and shaders. Internal 640 × 360 for overview, native for the others. The first startup crash was still in tab history, with no repeat after the fix.

### Outer surface clearance and walking review

- Extended differently coloured axis-aligned box checks down to −10 and out to the whole map. Found eight overlaps and separated the summit lining, lower gorge wall, station platform and crossing edges and runway fascia. Rechecked all six continuous bridge pairs both ways for walkable height, timber, rail and cable clearance. Added the parked sedan footprint to walking, camera and landing probes. Tested its exit and arrival search and simulated battery consumption and charging near both chargers. No charger cable animation.
- Production Dusk 760 × 458 IAB before and after at Lumi summit. Moved the visitor closer to the corner and leaned the view forward over the rail to see the falls. Rechecked cave and island runway in dev. The coordinated camera and collision checks cover the sampled surfaces, not every transparent or angled face.
- Dev walkthrough used real handlers at fixed time steps across Civic, Campus, Waterfront, Southeast, Remote, Crossings, Transport, Portrait and Lighting. West roof faced the lift doors. Redirected both arrivals, reran Civic and saw the other wing, sunset and tower. Day, Dusk and Night at the ridge, falls and rink retained their silhouettes. Statues are dark at night. 36 control layouts, full offline suite and builds passed (DHtViCvK). Physical touch and Lighthouse not run.

### Camera transitions and waterfall edge

- Added eased orbit preset changes with a high arc for long jumps, cursor and pinch zoom on the target plane, slower water under reduced motion and corrected free-flight speed and climb. Presets remain instant with reduced motion. Reviewed the Aerial and Lighting walkthroughs. In production confirmed both homepage switch directions, pause/play, fullscreen entry/exit, ridge lens, walking at Equinox and into the parked car barrier, acceleration and braking on the York exit. No new console errors or warnings in those checks.
- Before at 390 × 844 the southern runway and northwest shore clipped and the sunset was almost off screen. Rechecked both airport presets and Hiking Island with the island and sunset visible. Added warm night shading to the statue shells, changed the conifer pattern and added a single spray batch. Compared both directions of Niagara at 1280 × 720. The northern end of the station vault and a lower rock intersected the sheet. Reshaped those meshes and added 21 regression rays against the downstream view. Final production showed a clear edge and no faint distant tower. The far river still ends in stylized terrain and the sun can have a flat lower edge at the lake horizon.
- Offline suite, standalone and production builds, static HTML and archive verification, lifecycle including actual WebGL loss simulation and 36 coarse layouts passed. npm was unavailable, so used the Node commands above. These are sampled checks. The full drivable circuit and twelve bridge paths were verified with geometry and input fixtures, not a continuous manual browser run.

### Startup and final review · preview DArX4GLo

- Supplied loader pictures fall back to the adjacent images and a gradient. Added a slow-engine message and readable failure state. A failed preview keeps its exit link. Keyboard input clears on focus loss and ignores inactive or lost contexts. Dev lifecycle passed simulated WebGL unavailability, retry, loss/restore, focus, motion, visibility, fullscreen fallback, idempotent disposal and reinitialization. No actual network outage was induced.
- The 320 × 568 intro cut off Explore My Work. Scoped smaller portrait copy and buttons to the preview, then checked 320 × 568, 375 × 667 and 390 × 844 in IAB. Extended controls.html to the intro, 42 simulated layouts passed. At 1280 × 720 the forced Low / Night / AA off / shadows off / upscaling off combination persisted on reload. Reset restored Dusk, Auto and enabled toggles. Checked the five-click credit shortcut, climb input and Escape. Production preview → original → preview passed again. No new browser errors or warnings in final samples.
- Final four-view dev sample in Windows IAB at 1280 × 720 DPR 1, Dusk, Auto, AA and upscaling on. Init 450 ms with browser cache. Six seconds after two settling per view, all means 16.7 ms. Overview, York, aquarium tunnel and Niagara p95 17.2/17.5/17.1/17.3 ms, maxima 17.9/18.6/17.9/17.9 ms. Last sampled full-frame submissions 328/140/245/237 draws and 422k/387k/602k/296k triangles. Overview medium resolution with medium shadows, others native and high. The three sustained laps above were before the final surface, motion and loader changes. A settings change earlier showed a single 462 draw / 720k sample during shadow refresh. No claim that every frame is under the suggested budgets.
- Final geometry suite (739,735 visible instanced triangles in fixture), standalone, multiplayer and Vite production builds passed with the documented Node commands. Checked metadata and experience anchors after stripping scripts, one h1 and byte-identical archive. No npm or Lighthouse CLI on PATH. No physical phone, Wi-Fi cold-load, sustained thermal or hardware-specific results. Fixed-step walks and offline steering cover routes beyond the manual samples. Screenshots inspected in IAB were not archived.
- The design is a stylized miniature. Remaining differences from the legacy reference include simplified reflections, custom upscaler, shared static detail fade with exceptions for custom meshes, selective arrival beams, discrete seat changes, no walkable train aisle, approximate traffic and wildlife interactions and simplified pitching and spectators. Preview uses native selectors and a compact mode-specific HUD. The archived scene stays the default. Multiplayer is out of scope.

### Travel and mode feedback

- Replaced selected arrival beams with a 1.6 second departure and arrival on every Travel menu route. Suppressed competing inputs, added reduced-motion bypass, arrow aiming, an interaction pulse and location labels. Fixed a missing York flag caught during the first development run and a diagnostic that tried to skip directly from one locked scope into another. The walkthrough now rejects locked selections and checks exit and re-entry.
- D4pEQCY_ passed geometry suite and standalone, multiplayer and production builds. IAB lifecycle including reduced-motion Travel, 42 layout cases and all three lookout views passed. On production, held E during the column, saw the ridge prompt after arrival, entered the lens, aimed up, hit Space and cancelled a new trip with Escape. A separate source-less MutationObserver error appeared on first opening the controls iframe. No recurrence in the later production checks. No physical mobile or Lighthouse.

### Plaza, seating and pedestrian clearance

- The previous tower truck was a pink box inside the circular tree bed. Modelled a staffed ice cream truck with a nine-second serving loop on the promenade. Removed the conifer in front of the serving counter after the first IAB view. Rechecked Plaza and Campus in the walkthrough and both Fountain bench and Island bench via E, including a production York view. Only the vendor animation is modelled, no transaction.
- Added collision at the round beds, roses, waterfront trees, lamp posts, glass bridge seats and rink-side furniture. A lamp occupied Lighthouse Travel and the truck had coplanar trim. Both corrected. The 19 fixed benches have solid seats and a tested approach. Skaters and York students use their posed centres to reject walking into them and allow walking away. Moving characters may still brush one another. Full suite and builds passed DfE6dLdW.

### Continuous Equinox keyboard circuit

- Built a single walk from Equinox through all twelve directed approaches. Unlike isolated deck rays this uses the actual W/A/S/D event handlers with substeps and checks each district arrival before moving on. A tree by the aquarium stopped the return crossing at x 6.05 z 6.83. Moved its planting to the west facade and rechecked in the offline suite and Bridge walkthrough. IAB showed 12 successful arrivals without any intermediate Travel. The last frame at Aquarium switches to first person near the wall. This is scripted keyboard input, not manual timing. DEUQjY-r builds passed.

### Rink reflection and horizon

- Matched 920 × 530 Dusk IAB views of Hiking Island, City Hall and a backward walk at the rink. The sunset disc and glow now blend into distant lake haze. Previously the lake cut a horizontal line through the sun. The ice now renders the plaza, visitor and skaters from a mirrored camera into a half-size target. It skips distant, hidden and offscreen views and shares the existing shadow cache. Lake highlights are still stylized.
- Initial pass showed 729k walking and 726k aerial triangles on the HUD. Removed small trim and flower instances from the reflection pass. Rechecked at high quality, walking 320 draws/655k triangles and City Hall preset 249/643k. Both sampled 60 fps. Verified production night with shadows and AA off, then restored defaults. Offline tests cover layer exclusions, half size, camera height, distance, batch restoration and shadow state. Full suite and builds passed VmUKUtcC.

### Distance fade, upscaling and final measured tour

- Replaced the single sharpening shader with a custom FSR 1-style spatial resolve. Twelve samples reconstruct the edges, then a second pass applies contrast-adaptive sharpening. Native MSAA uses one copy and native output without MSAA draws directly. This is an independent implementation. Reviewed Low and Med with AA and upscaling toggles in IAB. World materials now dither from 344 to 380 m. Moving and static meshes restore their camera layers on return. The lake and sky retain their own horizon treatment. Offline checks exercise pass counts, render sizes, hook chaining and moving mesh masks.
- CR92OaSc passed geometry, both builds, generated handoff and static checks. IAB lifecycle and 42 simulated coarse-pointer layouts passed. Both production switches worked, with a clear Toronto skyline at Pine ridge and through the scope at 900 × 540 Dusk. Reset settings and viewport. No new console errors. The reset itself briefly showed 466 draws and 725k triangles including shadow work.
- IAB dev, 1280 × 720 DPR 1, Dusk, Auto resolution and shadows, MSAA 4, upscaling on. Three moving laps after 10 s warmup per lap, 60 s sampled per lap. Mean 16.7 ms each, p95 17.3 / 17.2 / 17.2 ms, max 116.2 / 19.6 / 20.4 ms. One first-lap hitch of uncertain cause. Each lap ended with 59 textures and 160 geometries.
- Separate six-second samples following two seconds warmup per view averaged 16.7 ms. End counters and p95 were Overview 331 draws / 423k triangles / 17.1 ms at Med, York 141 / 388k / 17.1, glass tunnel 248 / 607k / 17.2 and Niagara 58 / 123k / 17.3 at High. These are browser frame intervals and snapshot counters, with no identified hardware or thermal data.

### 2026-12-16 · Closer northern islands

- Supersedes the earlier threefold hiking distance and farther airport. Airport centre moved from (−120, −106) to (−80, −72), Hiking Island from (102, −132) to (68, −90). Shortened the bridge and scaled its segment count. Widened the ridge and telescope views and raised their aim. Niagara unchanged.
- B6YUnAwF passed geometry including airport access, jet clearance from downtown and Hiking Island, departure distance, trail and two skyline aspect ratios. Standalone, multiplayer and production builds passed. In IAB at dusk the airport road connected to the runway and Pine ridge showed the full CN Tower with and without the telescope. No console errors. Local only.

### Cabin home view and shorter routes

- Latest request moves airport to (−68, −61.25) and Hiking Island to (42, −86.2), both 15% closer to Equinox. Bent inbound aircraft farther north. Broadened ridge and cut peak rise to 3.35. Compared the standard opening in IAB. Restored dark A-frame, sand, teal kennel, a running tan puppy with a bowl, and a roof dish. Kept the preview palette, boardwalk lights and glass. Moved trail after a collision and cleared trees hiding the kennel.
- DQbuUzgK passed geometry and builds. Checked desktop and portrait openings, Toronto views from the crest and telescope, and desktop zoom. Orbit changes FOV from 47 to 27 degrees. The sky and lake now use the same projected solar centre and screen radius. Physical devices untested.

### York seminars, birds and skaters

- Replaced the fountain walkers with eight pigeons that fly a circuit when approached. Added Canada geese west of York and refined neck poses and visitor response. Six classrooms each have a distinct canvas lesson, seated students and a teacher gesturing at the board. The west wing teaches calculus, econometrics and accounting. The east wing teaches microeconomics, public economics and macroeconomics. The skaters use staggered speeds, varying lanes, glides and a spin rather than evenly spaced laps. Paths are reproducible. Adjusted passing clearance after a stationary visitor test failed.
- IAB checked both classroom Travel stops, walking the aisle, fountain bench, Centre Island, rink, and phone cabin opening. Fixed a shoulder gap and skipped distant classroom detail beyond 25 m. Rink HUD went from 711k to 681k triangles at 1265 × 719. No new console errors. All 42 simulated pointer layouts and lifecycle checks passed. Offline tests include 90 seconds of skating at three visitor positions, separate board textures, distance restoration and flying pigeons. Standalone, multiplayer and Vite production builds passed DtS9uLcK. Archived script and original default unchanged.

### Cabin interior

- Looking into the entrance, the window desk is on the right and the plant on the left. Made the bookcase smaller and moved it against the back wall, with a stylized Nikon Z6 II and mounted 24–120 f/4 beside an upright 100–400. The rear-right stove now has animated flames and sparks. Moved the interior arrival to clear the shelf.
- BgAmazgd geometry, scene, multiplayer and production builds passed. IAB checked the exterior, desk, shelf boundary, rug and fire. Turned the camera model for a clearer side view and replaced the first triangular flame pass with a single animated firebox shader. No console errors.

### Deer meadow and rabbits

- Removed the left dock, its pilings, lights, reflection streaks and surface. Kept the cabin pier. The former Forest dock destination is now Deer meadow on the shore. Added a grazing buck, doe and fawn and five rabbits near the forest paths. IAB reviewed the island, the new Travel stop and walking toward the deer. Removed a nearby lamp that lined up with the animals. BYQFNBet passed geometry, including clearance and nine seconds of rabbit positions, standalone and production builds.

### Airport approach and TTC junction

- Moved the airport centre from (−68, −61.25) to (−48.475, −43.663), halfway to the York shoreline along its downtown sightline. Halving the distance to Equinox itself would place the airfield on top of York and the loop. The new ramp shares the outer TTC boundary, flares toward an open curb, then levels and aligns to the airfield road. Reworked the inbound jet approach after the proximity test caught it passing over Hiking Island. Moved the windsock off the road after IAB inspection.
- CCeoXIqZ passed geometry including ramp surface rays, car clearance, TTC access and jet tests. Verified airport in IAB before and after the windsock correction. Scene, multiplayer and production builds passed.

### Summit, travel and movement

- Replaced rabbits with an animated campfire and rising sparks near Pine ridge. Kept buck, doe and fawn. Added Campfire Travel with a clear view of the skyline. Reframed after the first view cropped the antenna. Added cyan and gold rings, light trails, motes and a radial transition. Checked outgoing and incoming views, Escape and reduced motion. Full-speed stride now covers 2.55 m per cycle with 0.39 m of contact per step. The 4.75 m/s travel speed is unchanged.
- Removed the first drag reset. Windows IAB Auto at 1143 × 900 kept High resolution and High shadows through the first drag, with a 40 fps sample then 60 fps. Quality can still adapt to measured frame time. Holding Space or touch Jump repeats on landing. Lifecycle tests observed two takeoffs and stopped repeats after release for both inputs. Pointer capture was stubbed for synthetic touch. All 42 simulated layouts passed. No new console errors. Geometry, standalone, multiplayer and Vite production builds passed uljzMfjv. Archived script unchanged.

### Running posture

- Compared seven side and rear poses in the dev gait page before and after. Lowered knee and torso excursion, placed heel recovery just after toe-off and softened arm swing. Kept 2.55 m cycle, speed and stance travel. Knee-to-hip clearance and toe height pass over 60 samples. Geometry and builds passed CGhO_Ekq.

### Lake tunnel portals

- Added Hot dog stand travel and development Tunnel and Through keyboard walks. Replaced the threshold-switched closed water box with open portals and a fitted arch. IAB showed the road through the east portal both ways and completed the walk to Cave station. Geometry and builds passed G5nSYltm.

### Western flights and island opening

- Approach from southwest and depart northwest with six seconds to taxi across the junction. IAB inspected western runway roll and approach and the selected Hiking Island opening. Canvas focus uses the location label when available. Controls retain focus rings. Two cycles of heading and clearance checks and builds passed BzEG3Nzu.

### Cabin puppy visits

- At explicit user request adapted only the standard five-mesh puppy and its pose animation. Added yard and doorway route, shorter and longer visits, closing eyes, breathing and sleeping on the rug. IAB followed entry, nap and departure. Adjusted resting direction and hind legs. Checked two naps and four doorway crossings at 30 Hz. Builds passed C2ASjHeT.

### Windscreen and cockpit geometry

- Rebuilt jet nose around six framed panes. Split door panels along hull facets after close inspection. Opened both club twins and used the physical seat well, instruments and canopy for Centre Island pilot mode. IAB aircraft sheet and pilot to chase test passed, then adjusted seat view and dials. Geometry rays through cutout and builds passed DTTtBnJa.

### Responsive sunset framing

- Moved Hiking Island 16 m north to (42, −102.2). IAB compared wide desktop and portrait framing with supplied references. Fine tuned yaw and range, replaced superseded radial-distance test with position and projection checks. Airport corners outside seven aspect ratios including 1883 × 900 and 374 × 816. Summit framing, geometry and builds passed C8MSy9SJ.

### Lumi descent and underwater visibility

- Replayed walking inputs from Lumi summit down six flights, along the cliff and into the lake tunnel. Saw sky through the arch corners and the sudden appearance of the rail ties and ribs after the crossing. Extended the visibility range past the trail and fitted the rock above the arch. Added distance haze through glazing, softened the lake ceiling into moving broad bands and eased the distant road into blue fog. IAB Lumi and Through completed after the changes with no logged errors. Geometry, standalone scene, multiplayer and Vite production builds passed Bwx94ue_.

### Cabin photography shelf

- Removed four text labels and their textures while preserving the models. Checked the bookcase and close-up in the IAB Shelf walkthrough. Geometry and builds passed DWdIEBB4.

### Lake attenuation and independent fish

- Replaced glass distance haze, fixed curtain and tunnel-wide fog with exp(−0.35 × metres in water). A separate render of submerged scenery supplies distance to the visible surface behind each pane. No additional fog on road or rails. Reused the aquarium fish geometry with independent seeded paths, directions, swimming speeds and depth changes. IAB Through, Lumi and Fish passed. Geometry sampled 158 fish over 45 seconds. Standalone, multiplayer and production builds passed lTvVrVKq. No physical mobile performance test.

### Diffuse tunnel daylight

- Replaced the rejected point source with moving patches across the surface, projecting soft bands into the water. No underwater sun disk or halo. The effect follows the lake motion clock and disappears at night. IAB Sunlight checked west, side and east views at dusk, day and night after revision. No logged errors. Exponential visibility preserved and transport lanes clear. Geometry, standalone, multiplayer and production builds passed BxHB8-2C.

### East-facing City Hall chamber

- Turned the council chamber 90° toward the escalator landing. Expanded four bays to six, folding leaves back against the glass. Updated the doorway, furniture and seat collision layout, arrival positions and labels. IAB walked the terrace, entered, turned around, exited and rode back to the lobby. Added full-width samples and a static clearance review page. Geometry and builds passed BBnOaV-L.

### Room to walk on all four downtown islands

- Extended the outer shores to 29.5 × 29.5 m in the north and 29.5 × 28.3 m in the south. Kept channels, transit and vehicle turning clearances. Linked the cream paving through landmark approaches, rear paths and bridges. Separated the ballpark and aquarium, opened the tower garden, shifted the rink and York fountain, and regrouped planting and seating. Lower obstacles no longer force the camera forward. Adjusted platform detection and added gradual camera recovery.
- IAB walked MarketLoop, Rink, College, Fountain, NorthLoop, PlazaLoop, Pier and Waterside with timed keyboard controls after one initial Travel selection each. Fixed the missed Rogers gate by clearing its corner and keeping passing pedestrians out of platform mode. All eight finished at their expected interaction prompts. Repeated Council, Bridge, Tunnel, Benches, Civic, Campus, Southeast and Transport. No new logged errors on the final pass. No hardware mobile test.
- Added clearance checks every 0.1 m along 502 m of path segments with radial samples at 0.6 m (0.4 m at the narrow Equinox railing). Geometry, scene, multiplayer and Vite production builds passed. Verified both original and BuWtyIxS references in generated HTML. Local only.

### Warm the downtown view during startup

- Added two hidden draws for the plaza reflection, shadows and skyline at the first orbit distance. The active settings are preserved and startup frames are excluded from quality sampling. WebGL 2 waits on a fence for up to two seconds. WebGL 1 yields a frame. Restored Hiking Island before revealing the canvas.
- IAB first-turn.html 390 × 844 before warm-up measured 647 buffers, 104 vertex arrays and 23 program links on first turn, 50 ms worst frame. After warm-up four runs measured zero of each and 17–18 ms worst frame. Ready times measured 473 ms before and 496–599 ms after, subject to scheduling and caching. This desktop browser test does not establish physical phone performance. Both homepage layouts checked. Repaired the stale Cabin assertion in lifecycle.html and passed the whole suite including context restoration. Geometry and builds passed CCnie3q9.

### Rounded tactical controls and live navigation

- Implemented the approved Oxanium HUD with custom filled icons, compass, north-up schematic, common camera and travel picker, four mode buttons and a separate pulsing amber action. No crosshair. Reduced motion keeps brackets steady. Added self-hosted Oxanium and license.
- IAB passed 96 simulated touch and 96 desktop layouts across six sizes, lifecycle including held jump, fullscreen fallback and context restoration, Council, Benches, Lookouts and Transport. First turn reported no new GPU buffers or links. No physical device test. Geometry and production builds passed BS79NImm.

### Promote Toronto and Niagara to the homepage

- The user requested publication. Dropped the preview toggle, query-based switch, flask and return link. Vite now binds scene.src to the compiled release asset. Kept the static loading image and error fallback. Preserved public and docs copies of the original script.
- Verified the generated home page in IAB without a query string, including Walk to City Hall. Repeated all 192 layout checks against the default route. Geometry, standalone, multiplayer and production builds passed DIyhT4Ua. Physical mobile devices untested.

### Enter Walk via satellite view

- Start at the rendered camera, pull up to see the four city islands and land behind the visitor at City Hall in about 2.7 s. Niagara gets an extended arc. Movement and view changes can interrupt. Reduced motion, internal boarding and Travel keep their existing behavior.
- IAB completed desktop, phone, Niagara, flight and overview arrivals, Bridge, 192 control layouts and lifecycle. Geometry including shot endpoints and satellite framing, standalone, multiplayer and production builds passed. No physical handset test.
- Proposal only for the running gait. A 1,000-sample cycle showed the planted knee bending about 20° to 68° to 20° over 82 ms at outdoor speed, with no measurable fore-aft slip in the flat straight plant.

### Explorer stride and pace controls · December 17

- Replaced the single running cycle with distance-driven Walk, Jog and Run. Tune speed, cadence and heel-to-toe contact in src/locomotion.js. Retain existing model, seating and ladder targets. Default Jog at 2.8 m/s, temporary Run via Shift or upward drag on Move. Indoor and other confined routes cap at Jog.
- Tested grounded boot slip and knee angles, idle recovery, integrated travel at 15, 60 and 120 Hz, geometry, standalone scene, multiplayer and production build. IAB reviewed side and rear, Stride, Arrival, PhoneArrival, Bridge, Council, eight island loops, Tunnel, Through, Lumi, lifecycle and 192 layouts. The old straight Lumi test met an oncoming shuttle. Following the shoulder into the bend passed the same encounter with unchanged collisions. Physical mobile testing remains unavailable.

### Mobile gameplay controls · December 17

- Retain HTML and SVG controls. Suppress long-press callouts, tap highlights, drag and selection on gameplay surfaces. Keep native panel links, selects, keyboard focus and page behavior. Track each pad independently and clear holds when interrupted.
- Built-in browser lifecycle checks passed for synthetic context menus and drag events, simultaneous Run, Jump and camera rotation, cancellation, blur and keyboard focus. All 192 desktop and simulated touch layouts, geometry, standalone scene, multiplayer and production builds passed. Physical devices were unavailable.

### City Hall Walk arrival and portfolio entry · December 17

- Walk starts on the southwest promenade facing City Hall. Seven pigeons scatter as the camera arrives and land down the path. Fountain birds have separate wandering, feeding, takeoff timing, speed, direction and height. Spawn and path clearance, repeated flights and geometry passed.
- The homepage keeps the animated scene passive until Explore My City. Exit and scrolling away restore Hiking Island. Centered mobile intro, entry from partial scroll, focus restoration, pause and re-entry passed in the built-in browser across 192 layout samples. Also completed five arrival variants, Fountain and Rink. Standalone, multiplayer and production builds passed.
- User requested publication of this release including the preceding gait and touch commits.

### Movement and mobile introduction · December 17

- A blocked walker looks for a clear sliding direction. The car and speedboat steer under throttle with speed reduction and clearance checks. The chosen side persists through corners. Braking and road transit yielding remain in effect. Walk, Jog and Run now travel at 1.9, 3.4 and 4.8 m/s with unchanged step cadence.
- Mobile introduction sits near the bottom with extra spacing, safe-area padding and a gradient behind the copy. Built-in browser desktop and simulated touch layout checks passed (192 samples). Inspected narrow and tall portrait and compact landscape.
- Geometry passed including corner deflection, braking, reverse, shore clearance and walking at 15, 60 and 120 Hz. Production, multiplayer and standalone builds passed. All 15 final browser movement checks passed. Contact deliberately leaves the car across a campus path, so a subsequent fixed-input College walk can miss the lobby until a reload.

### Always run · December 17

- Both keyboard and touch request 4.8 m/s everywhere on foot. Walk remains the camera mode. Slower animation samples accommodate changes in actual velocity. Removed pace controls and recalibrated route durations.
- Geometry, production, standalone scene and multiplayer builds passed. Browser routes including Council, Bridge, Through, Lumi and the city loops passed. Concurrent browser checks hit timeouts. Isolated lifecycle and 192 control layout checks passed on rerun. No physical handset test.

### Niagara mountains · approved continuation

- Full approved scope and handover in plans/niagara-rebuild.md. User requests desktop and mobile implementation after checkpointing. Stay in this thread. Preserve newer portal commits through ceb1953.

### Niagara mountain valley · local review

- Added the 100 m wide, 32 m high horseshoe, layered mountains, rapids, mist, rainbow and night illumination. Five new travel stops connect to the terrace. Updated radar and orbit, warmup and trail checks.
- Geometry, standalone scene, multiplayer and production builds passed. IAB desktop and portrait routes, orbit, telescope, Lumi, tunnel, arrivals, city, lifecycle and 192 layouts passed. An observer error appeared in the embedded control fixtures only. Physical mobile performance remains unverified. See plans/niagara-rebuild.md.

### Lumi and Lulu guard the falls

- Twin rocky ledges, north-facing guardians, new Lumi approach and Lulu lookout, new map and camera framing. Updated route fixtures and optimized the fir geometry.
- Geometry, multiplayer, standalone and production builds passed. Built-in browser tests included both valley walks, summit descent and telescope. At 1280×720 Niagara held 60 fps before and after with triangles down from 254k to 235k. See plans/niagara-rebuild.md for test limits.

### iOS loading poster

- Inert non-draggable poster removed after scene readiness. Production build and 192 control layouts passed including synthetic touch contextmenu. Physical iOS unavailable.

### GO upper-deck ride

- Added a front seat and window at either end. The camera follows the leading end and the track slope. GO and GOPhone browser fixtures boarded and exited at both stations. Window rays, geometry, multiplayer, standalone and production builds passed.

### City Hall ferry landing

- Trimmed the overlapping planks and fitted the joint to the swept road. Geometry including 140 surface samples, the CityPier browser walk in both directions and production builds passed.

### CN Tower exterior and plaza

- Rebuilt the silhouette around the occupied decks. The wider lobby has a 4.8 m radius. The lift, ticket desk, both ladder routes, patio and SkyPod remain accessible. Updated entrance triggers, garden paths, planting, sightlines and camera presets together.
- Full geometry suite passed, including both directions through the lift openings, the interior circuit, ladder round trips and 505 m of downtown paths. Scene, multiplayer and production builds passed.
- Built-in browser Tower and TowerPhone covered day, dusk, night, walking in, riding the lift and visiting the upper decks. PlazaLoop, NorthLoop and Waterfront passed. Mobile testing used a portrait viewport. No physical phone or mobile GPU measurements.
- Reduced SkyPod exterior radius from 2.08 to 1.72. Preserved headroom and checked walking between the new side landing and downtown viewpoint in both directions.
- Shortened SkyPod by 0.59 m while retaining floor height and diameter. Checked 1.58 m clear height against the climbing pose and verified desktop and portrait tower tours.

### Aquarium roof

- Removed duplicate bay ends and the overlapping ceiling box. Verified 48 side samples, eight orbit views, Southeast walkthrough and production builds.

### Walk camera and Lake skyline

- Pushed the four landmark commits through 693f266 and confirmed the live homepage referenced toronto-Ct7mcyrz.js. Camera changes stay local for review.
- Outdoor Walk uses a 52° vertical field of view and 5 m default range. Obstructions retract or raise the camera, with a close-range fade confined to the local avatar. Enclosed spaces blend to 78° over 0.4 s. Door exits hold up to 30 cm or 160 ms. Reduced motion skips blending. Lifts, ladders, vehicles, seating, games and scopes retain dedicated modes.
- The valley uses triangle heights along the chase ray. Rooftops and open decks use their own collision checks. Shifted the council terrace arrival along the aisle and reframed several outdoor arrival views.
- Orbit reaches 24 cm above the water with a near plane safe for the horizon. Added Lake skyline and clearance around major roofs. Building clearances are approximations, not a full mesh sweep.
- Geometry tests include 15/60/120 Hz transitions and valley, roof, chamber and lake limits. Production builds passed. IAB checked the actual homepage on desktop and 390 × 844, Lens and LensPhone, plus arrival, council, tower, GO, campus, pier, valley, tunnel, Lumi, transport, crossing and downtown routes. No physical phone or device FPS test.

### Model 3 and Superchargers

- Compact badge-free silver fastback with graphite Y spokes, wider tires, red calipers, rolling wheels, brake and reverse lights. Updated car footprint for road, pedestrians and TTC.
- Battery now uses 0.25 simulated km per world unit. The 570 km gauge displays tenths of a kilometre, speed and charge status. A stopped car connects within 3.1 world units at York or the cave and stays connected after exiting. Driving away releases the lead. Both stations use a continuous shell with a recessed red lining.
- Geometry checks included tire contact, 24 charger face rays, reverse parking, exit, charge and disconnect at both sites. Built-in browser Model3 and Model3Phone at York showed 570.0 to 567.6 km then 570.0 after parking and exiting. Contact and Transport passed. Use a fresh walkthrough page for each driving suite because the car stays parked. Cave parking tested by simulation. Physical mobile hardware untested. Production builds passed.
- Increased Model 3 tire sidewall height from .070 to .108 by reducing the graphite rim and brake assembly. The .298 rolling radius and tread width stay fixed. Checked desktop side view, geometry and production builds.
- Scaled the full car to 90%, including wheels, collision footprint, rolling radius and driver eye height. Verified geometry, builds, desktop and portrait charging and reverse contact.

### Mimico tunnel junction
- Matched the west TTC deck facets up to the southern bend. Replaced the road patch and overlapping station sidewalk with flared curves, edge lights, a stop line and a graded platform link.
- 162 surface rays, both driving lanes, York to Niagara return and station access passed. Built-in browser Junction and JunctionPhone views reviewed. Tunnel, Through, Lumi, GO, GOPhone and Transport completed. Physical phone untested. Production builds passed.
- Waterline follow-up. Closed exposed bridge underside, matched ramp wall caps to the junction and aligned lake cutout. Side and cap ray checks, full geometry and builds passed. Inspected Waterline and WaterlinePhone from three angles in IAB. Tunnel, Through and GOPhone completed. No physical device test.

### York University and Vari Hall
- Restored clear turns from the entrance with compact red seating against timber walls. Added lit porches, terracotta and bronze elevations, crimson banners and shaded windows. Closed facade and roof joins and separated the stairs from the rotunda. Retained six lectures, terraces and destinations.
- Matched fountain camera clearance to the bowls and adjusted arrival pitch. Geometry checks include 480 facade rays, 112 roof rays, 36 passage rays and both lobby turns. Existing geometry and production builds passed. Built-in York and YorkPhone reviewed by day, dusk and night. College, Fountain and Campus completed. Portrait is simulated, physical phone untested.
- Follow-up supersedes the banners. Redrew the supplied York U mark on the central plaque and removed both Y standards. Calculus now pairs the derivative and integral of x squared with a tangent and shaded area.
- Removed the coincident island and entrance floors. Each upper slab includes the entire circular gallery and all landings, with continuous handrails and recessed lighting. Full geometry suite including ground and upper-face probes passed. Desktop and simulated portrait York routes completed, including the walk from the west classroom to the second floor and from the lobby to calculus. Production build passed. No physical mobile check.
- York plaza follow-up. Removed front lettering, retained rear Vari Hall label and reused the U logo on the desk. Replaced circular pigeon paths with staggered flights between irregular feeding spots. Drew a separate 11-point maple leaf and softened flag motion. Fixed porch camera clipping. Geometry and production builds passed. Built-in Maple, York, YorkPhone and Fountain routes completed, with portrait simulated.

### Niagara upstream guardians and tangerine summit
- Reworked both capybaras, upstream ridge trails and cave roof. Retained the cave station and added Falls panorama at midspan. Lumi summit is outdoors on the fruit itself, with a perimeter rail and seventh stair flight. Adjusted arrival to frame Lulu on portrait displays.
- Geometry including the open summit, both walking directions, bridge rays and vault cover passed. Production build passed. Built-in Guardians, CaveRidge, Niagara, NiagaraPhone, Valley, ValleyPhone, Lumi, Through, Lookouts and OrbitFalls completed. Reviewed descent through station into the tunnel. Portrait simulated, no physical phone test. See plans/niagara-rebuild.md for profile.
- Matching fruit follow-up. The seventh flight now emerges onto a one-person deck. Trimmed the last turn rail and narrowed the feet to clear the stairwell. Geometry, production build, Guardians, Lumi and simulated portrait LumiPhone passed. Both walk fixtures now assert arrival on foot before testing the summit Travel stop and descent. No physical phone test.
- User-supplied Lumi and Lulu sculptures and relocated Lulu lookout. Geometry checks and production build passed. Built-in Guardians, Lumi, LumiPhone, Valley and ValleyPhone completed. Portrait simulated.

### Walk navigation, Niagara trail signs and Centre Island
- Travel to lists the shared landmarks only. T, picker and minimap use the same menu. Retain the hidden selector for detailed walkthroughs. E no longer posts a notice without an available action.
- Smaller cedar trail markers, bilingual Niagara Falls plaque beside the cave, and shortened Centre Island planks meeting the raised coping. Grazing and swimming geese choose independent destinations with pauses and turns.
- Full geometry and production builds passed, including 72 island seam samples and independent goose pauses. Built-in homepage menu, Valley, ValleyPhone, Niagara, NiagaraPhone, Lumi, CityPier, IslandPier and IslandPierPhone checked. Portrait simulated, no physical handset test.
- Tunnel follow-up. Replaced the blanket high-camera cutoff with a portal visibility test on the ramp. Added range-pass probes in both directions and a TunnelPhone walkthrough. Geometry and production build passed. Built-in Tunnel, simulated portrait TunnelPhone and Through completed from the hot dog stand. No physical phone test.

### 2026-12-19 · Local tour and Centre Island interactions

- Niagara Falls helicopter circuit, instrument panel, camera switch, return and early exit. Rebuilt Lumi arch and connected the eased ramp to a level fork and a fitted pad edge.
- Orbit and Walk dock. Board at the Centre Island pink beacon and interact again to exit. Direct contact triggers a goose nip and up to eight seconds of pursuit along the player's route.
- Geometry passed including 180 seam samples, rotor clearance at three rates, goose pursuit and return. Built-in browser completed Heli, Beacon, Valley and Lumi in desktop and simulated portrait, plus Jets, FlightArrival and Portrait. Control checks passed 90 layouts per pointer type. A browser MutationObserver error appeared during the layout run without failing the checks. No physical phone test. Production build toronto-TQDeM5_E.js.
- Seat follow-up after 819e382. Reshaped the helicopter shell around the footwell and two bucket seats. Six clearance probes, full geometry, Heli and HeliPhone walkthroughs and production build passed. No physical phone test.
- Airframe follow-up to a93205e. Continuous curved fuselage and canopy, shaped rear windows and tapered boom. Geometry, production build and Airframe, Heli and HeliPhone passed in the built-in browser. Portrait simulated. Upstream redesign is a proposal only.

### 2026-12-19 · Upper Niagara and lake circuit

- Added the mountain lake, layered foothills, winding river, five islets, instanced pines, rapids and light glints. Radar and flight display follow the banks. The tour now runs 107 seconds, with a second portrait panorama on the downstream return.
- Geometry checks passed for 2,400 bank samples, 341 river sections, island heights, shared outlet, flight and rotor clearance at 20/60/120 Hz. Production build toronto-BEZZifUV.js passed.
- Built-in browser passed Upstream, Heli, Valley, Lumi, Niagara and their portrait versions, plus OrbitFalls and Guardians. Reviewed daytime passenger views from 36 to 82 seconds. No physical phone or device frame-rate measurements. No publish.

## V3 preview release · Toronto to Wuhan

- Settings attribution now includes ChatGPT alongside Xiaoxi Yu and Claude. The existing click handler is unchanged.

- Follow-up release on top of c4138d0 adds the lab icon between Pause and Settings. Both directions reopen Explore. Verified default and active controls, 360px portrait layout and production build. The base page still defers the region and its artwork.

- Walk into the pink beacon at Pearson and interact. Boarding, takeoff, cruise and landing lead to 长江大桥. 天河机场 returns to City Hall. Travel follows the active region.
- Wuhan is a rough playable layout. Only the preview query enables the lazy module and responsive art. Keep further expansion separate from this release.
- Verified both desktop and simulated portrait walkthroughs, Beacon, page controls, scene checks and isolated production build. No physical phone test. Production build and scene checks passed.

## M01 · Local lighting review

- Shared solar clock, sky, fog color, river shading, shadow quality and render pipeline. The local comparison renders pre-edit Wuhan, current Wuhan and the Toronto lakeshore. Bridge lamps illuminate the pavement. The clock now carries Auto through city changes.
- IAB checked Day, Dusk, Night, two Auto phases, 320px portrait with shadows off, the shortcut and both airport directions. No physical device test. Main map scale stays at 2. No other milestone or release authorized.

## A1 · 06C island study, scale B

- Replaced the old terrain with four islands and three interior lakes. Land spans 956.2 × 740.6 world units. Off-line flood fill reaches all 32 entries. Both sidewalks tested at 60 Hz with the current controller. Long bridge 59.47 s, Han bridge 8.62 s, second bridge 37.32 s, airport link 13.68 s, H16 via H12 to H08 30.55 s.
- Corrected W11 placement, Wuchang water clearance, the finite water edge and label orientation. IAB Islands, IslandsPhone, Wuhan, WuhanPhone, Valley and Lighting passed. Production build and scene checks passed. Portrait simulated, no device benchmark. The user will review before roads, grades or bridge detailing.

## A1 compact comparison

- Scaled the plan and survey camera to B/5. Kept avatar and gaits, tuned street and bridge widths, shifted terminal clear of the sidewalk, used cone collisions at mountain entrances. All 32 entries connected. Both sides of all four crossings pass. Islands, IslandsPhone, Wuhan and WuhanPhone passed in IAB. Simulated portrait only. Full scene checks and production build passed. Land 191.24 × 148.12. Run times 11.95 / 1.77 / 7.52 / 2.78 s in crossing order, school route 6.17 s.

## A2.1 · Arterial review

- New ring and arterial modules, local relief, massing, street camera and test captures. Moved shore and mall after initial bus path went off the bank. Sampled both walks and bus corners around the full circuit. Initial IAB review found a terrain overlap on the turn and an airport guard reaching the ring. Corrected both, extended height sampling around the Han bridge. Added full-loop footprint and sidewalk checks. Recheck IAB, tests and build.
- Fine-grained sampling found a remaining W05 corner, now set back. Ring sweep 2.065 within 2.12, both walks passed over 455.49 units. Reversed apron winding after browser inspection. Full pass running.
- Flattened the inner turn after the latest image showed the apron climbing Guishan. Peak animated pitch 0.3504 rad. Full scene regression, production build, HTML lazy check, Islands, IslandsPhone, Wuhan and WuhanPhone passed. Captures in ignored art_concept/wuhan/06c/A2-1. Simulated portrait only. Relative to water, deck 9, summits 14/13, roundabout about 4.85. No passenger interaction or traffic AI. Review before A2.2.

## Hanyang bend

- Removed turning apron, island and special terrain blending. Retained the original arc and extended the center dashes. Arrival now on the outer sidewalk. Full scene regression, both walks, bus sweep, IAB Islands and IslandsPhone, production build and lazy HTML check passed. Updated A2-1/bend.jpg, plan, aerial, span and portrait. No push.

## Direct Wuhan entry

- Added region=wuhan to the page loader, reusing the preview travel shortcut before the first visible frame. Updated scene interface. Standalone and combined URLs landed on the bridge, lab exit restored Toronto. Corrected the region label and heading after inspecting the accessibility tree. IAB confirmed Walk, bridge arrival, accessible labels, exit and ordinary preview. Full scene checks passed before the label adjustment, production build and HTML lazy check passed after it.

## V2 freeze and preview entry

- Freeze public V2 blob 5115a761, with lab and credit in the page. V3 preview.js owns region and dynamic imports. Build and git diff checks passed. Raw V2 matches the release in public and docs. IAB verified V2 lab button and updated credits, dev direct entry via the lab, production / and ?region=wuhan requesting only V2, ?scene=preview requesting only V3 before travel, combined URL opening the bridge with one landscape WebP, and lab exit restoring V2. No deployment.

## A2.2 street layout

- Updated parcel boundaries, street, lane, walk, trail and lake routes, three metro reservations, bus shelters, bike bays, two ferry ramps and airport approach. Adjusted massing after center and side sampling. Initial flood, network and IAB tests passed. Added controller itineraries, offset ferry piers, crosswalk, terminal access and taxiway. Recheck before commit.
- IAB found a near-camera sign at H16 and an overhang at H06. Moved or removed both and trimmed the airport guard. Shifted taxiway away from terminal after clearance test. All scene checks passed including four continuous routes (126.4, 103.9, 247.3 and 33.2 units), transit reserves, pier approaches, runway, taxiway and 64 loop. IAB Islands, IslandsPhone, Wuhan and WuhanPhone passed. Simulated portrait only. Build, lazy HTML check and frozen V2 blob verified. No underground interiors, boarding or mountain grades yet. Await review before A2.3.

## A2.2 diagonal ferry crossing

- Kept Wuhan Customs gate and angled the ramp. W04 moved along the Wuchang waterfront toward the second bridge, with a promenade and two crosswalks. Sampled banks and open water. Review capture and full tests pending.
- IAB channel and walks checked. Reoriented both player arrivals to the new ramp headings. Full tests including straight walking, production build and V2 hash passed. See A2-2/channel.jpg and plan-new.jpg. Ferry navigation deferred to D2.

## Parallel ferry quays

- Moved W04 southwest. Flat shore entrances feed east and west ramps parallel to short straightened embankments. Testing alignment, walk routes and open water between berth centers.
- Replaced provisional straight walls with the original banks. Quays use existing shore tangents. W04 landing follows the approach slope. Verified aerial and walk views in IAB. Scene checks passed including shore alignment, walking and open water.

## A2.3 road review

- User accepted the original-bank quays at 1708333. Added a local SVG road hierarchy with all 32 entrances, Route 64 upper-front view and a continuous sidewalk crossing in the Wuhan scene. No homepage changes.
- Full check.mjs passed with node_modules/xh-three.mjs. Route 64 cleared the current geometry over 455.49 units. Avatar covered 134.72 sidewalk units from Wusheng Road via Hanyang to Yuemachang. Retest new trees, overhead wires and towers when built. IAB verified controls and both perspectives. Multiplayer and Vite builds passed. Await review before A3.

## A3 terrain and sightlines

- After A2.3 approval, preserved compact road geometry, the original banks and the +9 deck. Raised approaches and distributed grades. Inland water shares the river clock. Replaced solid ridge placeholders with walkable slopes, landings and steps. Short quay ramps remain steep with a stair strip alongside.
- IAB checked three profiles, lower and upper crossings, Moshan and the tower right of the bridge. Fixed an abrupt north slope at Guishan found in the first profile and moved the summit marker clear. Captures in art_concept/wuhan/06c/A3.
- Full scene checks passed with node_modules/xh-three.mjs. Maximum center / lane edge / sidewalk grades 4.54 / 6.41 / 7.95 percent. Sampled first bay rail headroom 2.35, water clearance 5.60. Multiplayer and Vite builds passed. Pending A4 review of the whole plan after A3 approval.

## A4.1 master plan candidate

- Added versioned wuhan-a4.json and local road, foundation reservation and transit layers. Run node packages/scene/wuhan-plan.mjs to compare the current survey. W04 has only about 4.3 square units of candidate land. Keep its approved shore alignment. Recheck slopes and sightlines before building.
- Full scene checks including both directions on each side of four bridges, survey comparison and production build passed. No runtime or docs changes. Desktop and simulated 390 × 844 Wuhan and Islands walkthroughs passed. Fixed the harness to select Walk after intro exit, verified both airport directions, delayed art, region menus, all 32 arrivals and bridge reentry. Local evidence in art_concept/wuhan/06c/A4-1.
- User confirmed 06C · B/5 · A4.1 at 99f77f2. The regular scene checks now verify it without a write flag.

## B1 Yangtze structure

- Preserved the approved bridge axis, land, grades and shoulder widths. Added nine openings, eight piers, four stepped pavilion towers, continuous steel trusses and a lower rail deck. See art_concept/wuhan/06c/B1 for paired desktop and 390 × 844 IAB views of both ends, profile, mid-channel, oblique and west from Yellow Crane Tower.
- Frozen survey, full scene regression, bridge ray probes, both sidewalk directions and upper bus deck passed. Sampled mid-bay railway clearance 2.35 and underdeck 5.60. Verify moving stock and local obstructions at B2. Multiplayer and Vite builds passed. Local only.

## B2 pedestrian scale and passing traffic

- Added outer filigree panels, curb rail and slab joints, center and edge markings, oval steel lamps with selective sightline hiding, an animated cyclist and orange DF4B with four coaches. Interactive riding remains D1. Added B2 timeline and three close views at #bridge.
- B2 checks caught overlapping couplers, fixed spacing to 7.67. Verified five vehicles, static clearances, rail contact, sidewalk restraint, passing cyclist, 12 lamp views, reduced motion and frozen survey. Full scene regression, multiplayer and Vite build passed. IAB desktop and 390 × 844 screenshots in art_concept/wuhan/06c/B2. B2 approved.

## B3 bridge review

- Local bridge lighting, instanced pavement pools and analytic river reflections follow the solar clock. Review adds ferry height, four time modes and frame sampling. IAB captures in art_concept/wuhan/06c/B3. The ferry camera is stationary until D2.
- Each sidewalk took 30.03 s at 1.9 units/s. Night side profile with MSAA and 1024 shadows, 60 frames at 1089×523 and simulated portrait 351×456, median 16.7 ms and P95 16.9 ms for both. Last frames 139/122 calls and 439170/439056 triangles. Warm renderer 74 geometries and 57 textures. Regional construction sample 1648 ms. Lazy Wuhan chunk 45518 bytes (+4840). IAB round trip, lighting presets, A4.1 survey, scene checks, multiplayer and production build passed.

## C01 · W01 Yellow Crane Tower

- Replaced the Snake Hill study mass and flag with a five-storey tower, swept tile roofs, lit window bays, planted approach and a first-person west gallery. E or the interaction button goes directly between entrance and gallery. No intermediate floors. The separate access path and ring road retain the frozen survey.
- A ray probe caught the near bridgehead behind a railing. Moved the eye 0.32 forward. Three bridge sightlines, gallery limits, descent, teleport reset, scene regression, multiplayer and production build passed. IAB #tower views in art_concept/wuhan/06c/C01. Guishan remains a placeholder until C02.
- C01 revision · Reduced the tower to four storeys at the same footprint. The gallery sits 2.25 units lower. All three bridge probes, scene regression and production build passed. Same-camera IAB comparisons saved as *-four.jpg in C01.
- C01 framing · Gallery entry aims right to put the Guishan observation ring on the left third. Keep the target in sync when replacing the placeholder in C02. Four projection checks, desktop and portrait IAB views, scene checks and production build passed.

## C02 · Hanyang and Guishan

- Preserved the frozen southwest curve, added riverside railings and lamps, inner planting, wooded slopes and a faceted bank. The TV tower has a tiered base, tapered shaft, striped observation ring and slender antenna. Gallery framing shares the ring height.
- Local #hanyang adds five views including the 64 upper deck. IAB desktop and simulated portrait images in art_concept/wuhan/06c/C02. Checked the bus envelope against individual scenery instances every 0.1 unit, both sidewalks and the C01 framing. Multiplayer and production build passed. No rides or tower interior in this milestone.

## C03 · Jianghan First Bridge

- At the frozen 8.20-unit crossing use two shallow ribbed spans on a common wide pier, open railings, forked lights and stone-faced abutments. Continue the outer walkway to the Hanyang curve. The original ring supplies both sidewalks and the traffic surface.
- Bridge opening probes, full double-decker clearance through the bend, both sidewalk directions (1.77 s running), A4.1, scene checks, multiplayer and production build passed. Local #jianghan has five angles. IAB desktop and simulated portrait captures in art_concept/wuhan/06c/C03.

## C04 · H16 Wusheng Road

- Replaced H16 masses and station proxies with street-facing shops, balconies, a cyan canopy, a bus shelter with a reader and separated cycle racks. H12 southern red awnings establish the school route. Move the stall geometry out of wusheng.js when adding service in C05. The subway threshold and parked bicycles are scenery until D5 and D1. Boarding remains in D.
- Moved a tree out of the bridge lane and projected crossing stripes onto the slope. Station connections and two sightline probes passed. H16 to H08 remains 29.3 units and 6.17 s running. Frozen survey, full scene checks, multiplayer and production build passed. IAB desktop and simulated portrait views in art_concept/wuhan/06c/C04.

## C05 · H12 breakfast street

- Moved both awnings into breakfast.js and replaced the H12 placeholders. Order at the west counter, wait for sesame sauce, then stir on a second action. East counter offers a close view of shaomai and doupi. Movement or travel clears service. Reduced motion skips the animations while retaining the explicit stir action.
- IAB desktop and simulated mobile tested the interaction. Corrected slow service on throttled frames by advancing it on elapsed time separate from physics. H16 sightlines, stall passage, 6.17 s school run, meal regressions and build passed. Local #breakfast review and captures in art_concept/wuhan/06c/C05.

- C11 follow-up revisits H12. Eight red stools offer seated noodles after stirring or directly from the lane. Move or interact to stand up. Four folding tables and one stowed table share the shopfronts. Review #breakfast with 棚下穿行, 折叠桌 and 坐下吃面. Check all stool approaches, table bounds and sidewalks.

## C06 · H08 primary school

- The south gate connects the stationery stall to a shaded yard, a walk-in math classroom and an outdoor court. Two upper floors are exterior only. Movement or travel dismisses the stall view. The classroom switches to eye level.
- Stepped the west wall away from the sidewalk. Frozen survey, school route including east and north exits, 6.17 s run, scene checks, multiplayer and production build passed. Local #primary has five views. IAB desktop and simulated portrait captures in art_concept/wuhan/06c/C06.

## C07 · H13 residence

- Replaced H13 placeholders with one walk-in fictional apartment and nine exterior levels. Enter at street grade from the west. The desk offers a pixel-art ferry close-up. Its window uses an invented day/night river skyline. Local lamp shading only affects this building.
- Checked the hall, table, window, desk interaction, travel reset and sidewalk return with simulated movement. IAB desktop and simulated portrait captures in art_concept/wuhan/06c/C07. Local review at #residence.

## C07 revision · H13 stairs and rooftop

- Supersedes the street-level interior at 11c1834. Enter from the west and turn left. Ten pairs of flights connect the lobby to the roof. Only the ninth-floor apartment and roof open from their landings. Interior depth is 75% of the first version. The south bay clears the existing bus shelter.
- Checked continuous ascent and descent, locked floors, furniture, desk interaction, roof parapet and travel reset. Eight local #residence views including stairs, landing and roof. Desktop and portrait captures in art_concept/wuhan/06c/C07.

## C07 · Open study window

- The ninth-floor study looks directly into the fictional city through two open casements. Removed the separate skyline texture and kept the ferry on the monitor. Added a ninth view to #residence. Checked daylight, dusk and simulated portrait night views, ray clearance and sill collision. Scene checks and production build passed.

## C07 · Landing beacons and apartment layout

- Replaced casements with an interactive sliding pane. Added paired 1F and 9F beacons with offset arrivals, transparent stairwell windows, a lower rooftop parapet, a bedside view and a revised dining corner. The sign reads 9F. Local #residence has eleven views.
- Checked two-way travel, walking, furniture clearance, glazing, window motion and reduced motion. Desktop and simulated portrait views, full scene checks and production build passed.

## C08 · H06 middle school

- Black and gold gate faces H10. A sheltered bicycle row, curved teaching block, walk-in geometry classroom and red track replace the survey shapes. The bus stop retains the frozen A4.1 position east of the entrance.
- Checked gate to shelter, classroom aisle, sightline to the court and return to street. Seven #secondary views and local IAB captures in art_concept/wuhan/06c/C08. Scene checks and build passed.

## C07 · Balcony revision

- Ten equal storeys, aligned windows and east balconies. Walk through the sliding glass door next to the desk. E opens and closes it from either side. Added exterior and balcony views, threshold, railing and return checks.

## A4.2 · H06 and H11 adjustment with C07 dining windows

- Aligned H06 with H10, extended H11 and its walking route north across the existing crosswalk. Kept every entrance. The new survey checks all unaffected geometry against A4.1. Rotated the track and moved the classroom west. H11 north buildings are placeholders until C13.
- Moved the dining mural to the cabinet wall and opened three matching window bays. Added a dining view and verified sightlines, balcony access and the revised school walk. Local review at #residence and #secondary.

## C07 · Five-storey revision

- H13 now has five equal storeys. Only 4F and the rooftop open from the stairs. Beacons link 1F and 4F. Verified stair routes, beacon arrivals, balcony access, exterior and rooftop views. Production build and scene checks passed.
- Follow-up after 7960475: narrowed the cabinet, moved the divider and resized the painting. Verified clearance from the dining table at two viewport widths.

## C09 · H10 fried rice and water tower

- Added a walk-in shop across from the middle school. The rear seat looks past the animated wok to the gate. Three batches of grains follow the toss. The wall fan sweeps above the side table and the drinks cooler sits in the rear corner.
- Review at #rice. Check the plate, exit, west crossing, tower lane and octagonal tower exterior. The shop and motion checks run in the scene suite. Local preview only.
- C09 follow-up after ad6d565. Only grains remain in the wok. Nearby cameras enable food detail and shop motion at 13 units and disable them beyond 16. Aligned the eyes and moved the side table forward for cooler access.

## C08 · Atrium and basketball revision

- H06 has three accessible classrooms. The 270-degree flights wrap around a garden and connect via quarter landings. Walk the stairs up and down and check the language, geometry and optics boards in order.
- The pickup game uses five timed shots with passes, contest, rebound and scoring. Move to leave. The same game can be played under #secondary → 球场. Local preview only.
- Reused Toronto's walker for Wuhan. Removed automatic stair steering and camera rotation. Verified manual quarter turns with the shared rail slide at 30, 60 and 120 Hz. Added six portrait quotations, sloping trim and matching classroom window bands. Opened the ground-level approach to the planter. Subject directions removed. The first floor board shows the two-line quotation and three oranges without a title.

## C10 · H09 computer market and internet café

- The covered aisle follows the A4.2 route between the north and south doors. The service bench has close views of the open PC and box of discs. The market has matching red and gold 赛博数码广场 signs with a chip emblem at both entrances. The café has a single blue 唐人网吧 marquee with a silver frame, star and italic lettering, a rear-wall age notice and street entrance, snack counter, two rows of LCDs, a rear CRT row and a front seat overlooking a pixel-art ferry desktop.
- Review at #market or travel to H09. Use the action control near the parts counter or the front headset. Move to exit. The walk checks cover the through aisle and a separate visit to the café. Keep the approach from H14 clear when building C11. The sign faces use open housings with their rims baked into the artwork. Play 招牌远景 to inspect oblique views.

## C11 · H14 Liuduqiao and the lanes

- Enter the brick arch from H09. The west lane has a corner store, laundry, a bamboo bed and a sleeping dog. The east lane leads past outdoor supper tables to the domed brick corner and the trolley stop. Boarding belongs to D3.
- Review at #alley or travel to H14. Check the café sightline through the arch, walk both lanes and continue past the stop to the east exit. The review includes eleven views. The ice stall serves 阿里山蜜豆冰 on a steel plate beside a green ice shaver. The barber has a single horizontal sign beside 佐尔美时装. LED menus replace lanterns along the lanes. Play 宵夜摊 to see chasing borders and hard on/off blinking. Single lines blink together. Paired lines alternate and then hold together. Reduced motion keeps all lines lit. Counter labels are removed. LED lettering uses a small glyph mask baked once into the existing texture. Inspect 理发店 up close and 宵夜摊 down the lane. Try 街坊里巷 at dusk and 宵夜摊 at night.

## C12.1 · H15 Minzhong entrance

- Review #hall or travel to H15. The rounded west entry faces H14. Original gold ring and owl prints are 200 × 280 WebP textures loaded only with Wuhan. Follow the fanlight through the foyer. Check both poster sightlines and the walk back to the pavement.
- This pass established the exterior. The four-storey layout below supersedes the temporary doors and balconies.

## C12.2 · Minzhong atrium and four walkable floors

- A4.3 extends H15 towards the river without moving the gate, shore, pier or streets. A glass vault lights the stage. Enter, turn right and climb the flight next to the atrium. Double back at the second and third landings. Upper galleries loop around the atrium. The stairs use the shared walker. No teleport or forced turns.
- The #hall review includes a 26-second climb. Regression covers the poster sightlines, every upper circuit, guard, descent, respawn and shoreline. Record browsing, fashion props and a cinema counter establish the floors. Ticketing, the auditorium and return lift remain for later passes.

## C12.3 · Music shop

- The secondhand CD rack faces the stairs. At the counter overlooking the atrium, interact to start, cycle three original instrumentals and release the headphones. Walking, travel, leaving walk mode, pause and hidden pages stop the preview. No audio downloads. Review via #hall → 耳机试听台 → 戴耳机试听.

## A4.4 · Liuduqiao night market

- Keep the H14 entrance and retire the separate H18 stop. The through street ends at the western junction. Two cross passages link the night market to the back lane. The 16 counters stay in place while the canopies, stock and shoppers appear at dusk. Review via #alley → 夜间 → 夜市俯瞰 / 逛夜市. Check the rear loop on foot and retain the A4.3 survey for comparison.
- Only one booth repairs phones. The other projecting signs mark sunglasses, baseball caps and secondhand books.
- The south cart faces the river again beside a shared table. Check #alley → 南巷烧烤炒粉 and 街坊支巷 for the rear doors, laundry, meter boxes and crates. Existing building footprints remain fixed.
- Two dogs and two cats use the Cabin puppy rig in the alleys. Check the bamboo bed, south cart and both night market passages.
- The H14 north gate now uses open steel latticework with coloured bulbs and three round Chinese character lights only.

## C12.4 · Third-floor fashion

- Review #hall → 三楼服饰 / 三楼橱窗 / 大头贴 / 配饰回廊. The booth and fashion displays are scenery only. The north gallery remains walkable. Check the booth and window collisions on the way up to the fourth floor.
## C12.5 · Huanyi cinema

- At the fourth-floor counter, choose the left or right printer for the dusk or evening screening. Interact to examine the pink tickets, then pocket them. Walk past popcorn to the red door. Enter to follow the aisle to row eight. Exit early with the same control or return to the foyer after 31 seconds. The lift left of the counter goes to the first floor.
- The original silent short 护藕使者 uses animated miniature scenery in an isolated auditorium. Reduced motion skips the camera move and shows a still composition. Review via #hall → 四楼影院 / 粉色电影票 / 爆米花与四厅 / 护藕使者. Local only.

## H15 · Roof and galleries

- The roof slab encloses the hall around a sealed glass vault. Four floor palettes distinguish the galleries. The lobby has a staffed desk and tiled rosette. The express lift lands at matching doors on floors 1 and 4. Review via #hall → 一楼服务台 / 中庭拼花 / 玻璃穹顶 / 楼层装饰.
- Lift revision follows the City Hall boarding and arrival timing (5.6 seconds). The cabin uses a separate layer while passing other floors and the ceiling clears the lintel. Reduced motion skips travel. Use 直梯上行 and 直梯下行 to scrub either ride.
- Review #facade for the riverside pass. Frames now surround individual panes without dark backing sheets. Trim surrounds the stone inserts and the sign faces have more clearance.
- The street facade has lit trim, framed bays and a curved entrance canopy. Each gallery has planters and bins. The ground floor has an open passage under the return stairs, with the sloping handrails and upper guards retained.

## C13.1 · Jianghan Road

- Review #promenade or travel to H11 and head east. The central pedestrian street runs north to south between ten storefronts. Cross the road on the footbridge, walk either side of the stairs or pass underneath from east to west.
- A4.5 keeps H07 intact. H11 faces the street from the west lane. The metro canopy sits west of the south stairs and retains the underground reservation. The station and stores are exterior models in this pass.
## C13.2 · McDonald’s

- Review #mcdonalds. From the north end enter the red storefront next to Xinhua. Use E beside the window to sit, examine the wings, inspect the toy police car and stand. Walking cancels the seat. A two-seat table with red and yellow chairs occupies the opposite window. The original booth remains the interactive seat.
## C13.3 · Xinhua Bookstore

- Review #sign for menu lettering on ordinary Wuhan signs. LED lettering is unchanged.

- Review #xinhua or walk south from McDonald’s to the next door. The street lamp now stands between the shops. Press E at the right window to read a six-page space album, turn two leaves and put it down. Moving or travelling also ends reading. Reduced motion skips the animation.
- H11 crossing revision reduces the bridge width to 1.74 units and adds one stone bollard per corner midway between the pier and storefront. Both stair approaches are clear of planters and lamp posts. Check #promenade → 十字路口.
- Review the page turns with 翻页演示.

## C14 · Old Hankou

- Review #rest for the southwest bench. Approach from the bank side and use E to sit or stand. Movement exits the view.

- Review #hankou or travel to H07. Pass the bank on Nanjing Road, turn onto Jiqing Street and continue east to the riverside path. The bank and food stalls are exterior scenery.
- The southeast corner opposite the stalls now has a single wedge inspired by Bagong House. Review #bagong from the east or select 三角屋顶. Both public paths remain open. Keep the curved bay and the central stall free of landmark signs.
- At dusk and night, use E near the seated musicians to start or stop an original synthesised tune. Leaving, travelling, pausing or hiding the scene stops playback. The review page has a separate audition button under 排档听曲.

## C15 · Hankou riverfront

- Review #bund or travel to H20. The upper willow walk and the lower chain-lined promenade meet along 24 continuous steps. Both lead from the Second Bridge end toward H19. The steps use the same mitered cross sections for the rendered stone and walking height.
- Check both 24-second walks, the swallow and the small diamond kite (#kite) and the dusk bridge view. The Second Bridge cable fans are scheduled for C29.

## C16 · Jianghan Customs and Wuhan ferry landing

- Review #quay or travel to H19. Four clock faces follow scene time. Walk to the striped booth, buy a ticket with E, and use E again or walk away to put it away. The ticket can be viewed again at the booth until travel resets the visit.
- Follow the existing eastbound ramp to see the opposite landing. Ferry operation remains scheduled for D2.

## C17 · Zhonghua Road landing

- Review #landing or visit W04. The covered head of the westbound gangway leads to a 32-step terrace, the old street and the local path to the Yuemachang crossing. Keep the A4.5 survey and the ferry fairway clear.
- Walk down the stone steps, look back at H19 from the angler’s platform and return to the pontoon. W03 continues inland toward East Lake.

## C18 · Wuchang old street

- Review #snacks or travel to W03. Walk up to the red soup dumpling counter, press E to lift the lid, press E again or move to leave. Steam and pleats are only updated or shown up close.
- Check both cross passages and the diagonal south exit back onto the W08 approach. The frozen survey and main path remain unchanged.

## C19 · Yuemachang

- Review #square or travel to W02. Sightline from the stops to the Red Building and Yellow Crane Tower. Follow the lamps up Snake Hill to the south entrance and use the existing tower action.
- Walk between the trolleybus and route 64 shelters. The crossing links back to W04. Boarding remains scheduled for the transport milestones.

## A4.6 · Yangtze and Wuchang riverfront

- The A4.5 survey stays on disk. Wuchang moves by (12.8, 2.464) as a unit. Deck lengths are 70.063 and 45.361. The ring is 476.924 units. Recalculate the D2 ferry run from the new berths.
- Review #eastbank for both banks, the extended bridges and the upper and lower promenade from Zhonghua Road toward the Second Bridge. Keep both ends clear for the crossings.

## C20 · Pangxiejia

- Review #junction. Walk between the shelter and cyan metro canopy and follow the tactile paving toward East Lake. The first flight ends at a closed gate. The station boxes and connection remain for D5.

## A4.7 · Second Bridge channel

- Keep A4.6 for comparison. Wuchang shift now totals (27.2, 5.236). Review #eastbank. Decks 84.728 and 57.737, circuit 502.085. D2 departure clearance at H19 is 6 beside the terrace.

## C21 · Supermarket

- Review #grocery. Walk from Wusheng through produce and the staffed checkout lanes to the night market. C22 merged into H14.

## Preview Auto quality · 30 fps target

- C21 at 45d80d5. Only the preview engine uses the adjusted quality thresholds across Toronto, Niagara and Wuhan. Keep the standard V2 script and URL unchanged.

## C21.1 · Department floor

- Review #grocery. Take the back stairs from the west landing to upper bedding, appliances and television displays. Return to the east exit via the same stairs.

## C23 · Zhongshan Park

- C21.1 at e30f822. Review #park. Walk west gate to the arch then south across to H09. Animated rides are scenic. C21.1 and C23 accepted through 60fe260.

## C24 · Wuhan Plaza

- Review #plaza. Keep the 31 window rows and stepped crown of the office tower above two public levels. Both black statues flank the entrance, dao tip down. North escalator up, south down. Walk around the atrium to the park window. Published through C24.2 at c35966b.

## C24.1 · Bronze figures

- C24 at ea15a87. Review the rounded helmet, stacked grip and swept blade against the supplied photo. Both sculptures have indexed smooth surfaces and lower-detail distant models.

## C24.2 · Plaza sculpture finish

- Refine the chest and shoulder planes, horse silhouette and satin metal. Keep the two mesh detail levels and the grounded blade.

## C25 · Financial West

- Review #finance. From the airport bridge walk to the bank counters, follow the colonnade to the 64 shelter and continue toward the lakes. The double-sided street clock follows Jianghan Customs. Transport interactions remain scheduled for D milestones.

## C25.1 · Financial West signage

- H01 uses blue and white China Construction Bank signage. Keep the separate H07 historic frontage intact.

## C26 · Xibeihu

- C25.1 accepted at 4c00753. Review #lakes. Follow both shores in either direction, walk through the flush jet plaza and switch to night for the illuminated water. Independent two-ring shader, no basin. Pedal boats are scenery. C26 accepted at 6a4ece0.

## C27 · Financial East

- Review #east. Three office exteriors behind a pedestrian plaza. From the lakeside newspaper rack, follow the inlay south of the red sculpture to the Second Bridge sidewalk. Local review pending.

## C28 · Tianhe Airport

- Review #tianhe. Airport island replaces the temporary road with pedestrian access to the hall. A4.7 remains the baseline. Checked the bridge walk and indoor beacon approach, inspected the boarding, takeoff and landing views. No welcome party. C29 waits for approval.

## C29 · Second Yangtze Bridge

- Review #second from Hankou riverside at dusk, overhead, sidewalk and Route 64 upper deck. Twin pylon portals with 80 stays outside the sidewalks. Checked both sidewalks in both directions and the north connection to H03. The bus clearance test now checks rendered triangles in bus coordinates to resolve false positives on long diagonal stays. C30 W07 awaits approval.

## C30 · South landing park

- Review #south. W07 ramp sidewalk to the East Lake loop via a paved cycle path, with a shaded bench and racks at the Moshan trail junction. Walked both ways and checked the W06 access. The ten-second ride is a review camera. Playable cycling stays in D1. C31 W06 waits for approval.

## C31 · Lakeside residences

- Review #garden. Two exterior-only towers, balcony planters, evening windows and a public chess table. Verified the walk from the northern sidewalk through W06 to the lake loop in both directions, W07 cycling clearance and window switching. C32 W08 awaits approval.

## C31.1 · Lake suite

- Supersedes the exterior-only scope for W06. The teal tower has a tenth-floor studio, balcony and roof access. Use the entrance lift, walk right on the balcony to the stairs and return by the same route. The bench faces the lake. Review #garden.

## C31.2 · Wuhan walk camera

- Keep the original arm limit and rotate the lens through the remaining upward drag, up to 1.22 radians. Standard V2 is unchanged.

## C31.3 · W05 relocation

- W05 now has a single residential tower on the former west shop pair and a convenience store on the east side. W06 and W07 share one park. Verified the relocated lift, terrace, stairs and return. Keep the historic A4.7 survey intact.

## Yuemachang shared stop

- Added a two-line stop, street-facing bakery, W05 floor and terrace corner clearance. Animated stop only, boarding remains deferred. Keep the W05 lift entrance street-facing.

## Wuhan preview · rooftop arrival

- Direct entry, shortcut and landing descend from overview to W05 at 300 degrees. Reduced motion skips the descent. Named travel still uses street entrances. No public handle changes.

## Wuhan preview · city travel

- Wuhan Walk destinations use a crouch, vertical launch, flash and landing. First-person views follow the lift. Reduced motion skips the effect. Toronto retains the portal.

- Opening pauses in chase view, then moves over the shoulder to first person.

- Supersedes the chase hold. Descent overlaps the shoulder push for a continuous shot.

## Wuhan preview · bridge galleries and Guishan

- Opened four stone observation galleries directly from the sidewalks. Replaced the Hanyang retaining wall with a continuous sloped bank. Review via B3 and C02. Added four round trips and triangle clearance against the bus route.
- Rooftop arrival now pushes straight ahead at fixed heading without lateral offset. No change to Toronto travel or the public interface.

## Wuhan preview · full building approach and stone inlays

- Pull back to frame the complete building and push to the terrace along a fixed 300 degree bearing. C31 review includes the wide shot. Test both landscape and portrait tower bounds and straight camera travel. Added slate blue and ochre inlays to all four galleries.

## Wuhan preview · vertical approach

- Start 31 units behind the terrace, descend vertically and match the velocity into a forward arc. Walk fog now fades from 74 to 235 units, also used at the end of arrival. Orbit, Toronto and flight fog unchanged.

- A single arc-length clock drives both vertical and curved motion. Only the last 0.32 seconds ease to rest. Check frame-to-frame speed in both orientations.

## Wuhan preview · arrival pacing

- Lowered the aerial start to 108 units above the eye on desktop with a small portrait allowance. Fixed the lens at 63 degrees. One 3.6 second logarithmic move slows world travel as perspective magnifies nearby motion. Check distance-normalized pace, heading and tower framing.

- Raised the last arc control point and tilt earlier toward the skyline. The landing eye and heading stay fixed.

## Wuhan preview · Walk re-entry

- Returning from Orbit to Walk resets the visitor to the terrace and replays the same arrival as direct entry. Named destinations retain their own landings.

## Wuhan preview · terrace pigeons

- Five pigeons perch on the railing, take off in sequence during the final approach and forage on the lower Hankou promenade. Walk re-entry resets the flock. One instanced batch, no external assets.

- Matched the side-view sketch with one cubic from 36 behind and 64 above the terrace. The vertical tangent rolls into a long shallow approach. Pitch tracks the roof and then levels out to the skyline.

## Wuhan preview · waterfront and galleries

- Moored a two-deck sightseeing vessel off Liuduqiao, with dusk lighting. C11 includes the cruise view. Added truss motifs, lights and inlaid floors to the galleries. Raised the opening from 64 to 72 above the terrace, and advanced the flock by 0.25 seconds.

- Raised the vertical start to 120 above eye level, retaining the lower arc. Added warm night cabin panes to the sightseeing boat.

## C32 · East Lake trailhead

- Published b37bfe2 on main, verified the live entry and Wuhan asset. C32 stays local for review. W08 has a bike rack, drinking fountain and a two-way route map with trail markers. Review at /packages/scene/wuhan-review.html#trailhead. Cycling remains D1. No public handle changes.

## C33 · East Lake boardwalk

- W09 adds a two-ended timber walk, a widened overlook with two seats, lotus beds and a signed north-shore path back to Pangxiejia station. E sits or stands and walking releases the seat. Review at /packages/scene/wuhan-review.html#boardwalk. Preview only, no public handle changes.

## C34 · Moshan west ridge

- W10 replaces placeholder steps with fitted stone stairs, forest and a switchback to a rock overlook. Use E to view the Yangtze bridge, E or movement to leave. Check the climb, return and five bridge sightlines. Review at /packages/scene/wuhan-review.html#ridge. Local preview only.

## C35 · Moshan summit pavilion

- Added a timber hexagonal lookout northeast of the W11 junction. Its west-facing openings frame the financial district and Yellow Crane Tower. E cycles both views, movement exits. Review at /packages/scene/wuhan-review.html#pavilion. Check trail clearance and portrait/landscape sightlines. Preview only.

## Connect C36 east forest descent to the lakeshore

- W12 conifers and autumn maples, fork markers, a new stepped path to W09 and a return via the saddle. The frozen survey retains the four original paths. Checked round trip and full scene regression. Review at /packages/scene/wuhan-review.html#forest. Local preview only.

## Add D1 bicycle pickup and Wuhan street traffic

- Pick up bikes with E at H16, H06 or W08, steer with walking controls and park with E. Added loop traffic and working tug. Tested all three racks and full regression. Local preview only.

## Run D2 Wuhan customs and Zhonghua Road ferry

- At either pier end use E to embark, change deck and disembark. Verified both destinations and walkable landing positions. Local preview only.

## Connect D3 trolleybus from Liuduqiao to Yuemachang

- Twin contact wires, front window and exterior views, intermediate stop request, walkable terminals. E boards or requests a stop. C or the touch jump pad switches views. Checked both outbound legs. Local preview only.

## Complete D4 three-bridge double-decker circuit

- Board from the east side of the shared stops or Pangxiejia. C or Jump cycles upper, chase and lower views. Request the next stop with E, or ride back to the departure bay. Full scene and circuit tests passed. Local preview only.

## Connect D5 three underground stations and train interiors

- Use E at any M entrance. Walk the gallery stairs or use E at the landings. On B3 select the left or right doors for the next stop. E at the B1 south exit returns to the street. Tested four directed legs with walking on both ends and full regression. See /packages/scene/wuhan-review.html#metro. Local preview only.

## D6 · Wuhan review candidate

- Local only. The default V2 scene, frozen survey and Toronto transitions stay in place. The Wuhan chunk now prepares textures, shader variants and four offscreen directions before entry. WebP runtime copies retain 1672×941 and 887×1774, 150772 and 137464 bytes. Only one orientation is requested. Original concepts retained.
- Localized contact queries, filtered small batches by distance and increased chase-camera depth precision. Revised night bounce and mouldings at Minzhong, rooftop silhouettes around the school, market and water tower, and moved the airport sign clear of its beam. The ferry is set back from the steps. Traffic yields at junctions.
- The complete scene check passed, including school commute, pedestrian street and docks, ferry hull, three bridges, lake loop, four train directions, mobile detail restoration, Toronto and Niagara. Browser checks included 320 px keyboard entry to Jianghan Road, three airport round trips (one full, two skipped), pause/resume, fullscreen and the local module rejection, cancel, late completion and retry harness. Toronto initialized with zero Wuhan loader calls in the harness.
- At the same C13 review view the renderer reported 1833 → 1051 draws and 1992797 → 1113273 triangles. These are scene counts, not phone frame rates. Still verify sustained frame rate, touch steering, thermal throttling, reduced-motion OS setting and cold rotation on physical devices. No claim of zero depth artifacts at all angles.
- Local walkthrough links on the development server under /packages/scene/wuhan-review.html use #forest, #rides, #metro and #roofs. Use /packages/scene/wuhan-load-check.html to reproduce simulated module failure, cancellation and retry. Neither page ships. No public API change. Await review before any push.

## Keep Wuhan skyline detail and batch static street facades

- D6 published at 4b0e5fd. Retain windows, roof lines and lit trim without an ultra-far tier. Cull school and shop furniture separately. Resolution changes no longer trigger the phone cutoff. C31 rooftop looking at Hankou at dusk went from 797 to 745 calls, 752938 to 922898 triangles, C13 from 1051 to 973 calls. Scene regression passed including room restoration. Local preview only.

## Remove coincident tower entrance and double-decker roof surfaces

- One stone surface at Yellow Crane Tower, separate lower plinth and flush stairs. Route 64 has a single cream roof surface and upper window posts terminate at the crossbars. Both top face checks and scene regression passed. Local preview only.

## Add adjoining Toronto and Wuhan tabs to Orbit and Walk locations

- Both modes support cross-city destinations. Tabs browse without loading the other city. Checked keyboard, narrow screens, both directions and full scene regression. Cleared the tower camera sightline. Local preview only.

## Publish the two-city standard scene

- Standard is the release target for future updates. site.scene.enabled controls the container. Standard and opt-in ?scene=preview share the same baseline and support ?region=wuhan. Switching channels keeps the region query. The flask uses the active channel, independent of Wuhan support. Only selecting a destination loads Wuhan geometry. The archived V2 file remains untouched.

## City tabs and landmark symbols

- Raised Toronto and Wuhan tabs meet the panel edge. Both modes share compact inline category icons keyed by destination. No new network dependency.

## Apartment labels

- Both public apartment destinations use the same label. H13 and W05A distinguish the Hankou and Wuchang targets in Orbit and Walk. Full scene checks passed, including two distinct positions and both house icons. Frozen survey names remain in the historical fixture.

## Compact location tabs

- Content-width city tabs sit above the card with transparent space around them. The mode heading and Close control stay in the card while the list scrolls.

## Clear city tab surroundings

- Remove the translucent location dialog scrim and shrink the tab row to the buttons. The world is visible directly behind the tabs.

## Location dialog backdrop

- Dim the scene once, behind the complete dialog. The tabs keep their natural width and have no separate backing strip.

## Remove Wuhan planning graphics

- Removed the 31 label textures and their extra render pass, parcel borders and zoning colors. Preserve lawns, seawalls, roads, transit and destination data. The planning fixture remains separate. Full scene regression passed.

## Wuhan satellite approach

- Orbit to Walk captures the rendered orbit, pulls back to a satellite view, then joins the rooftop opening at its initial vertical speed. Direct entry and flights unchanged. Tested wide and portrait overview and off-axis views, continuity and landing, full regression passed.

## Tianhe link

- Move Tianhe 6.54 units northwest along the existing axis, extend the bridge from 13.08 to 19.62 and round the Hankou approach into the side street. Preserve survey inputs separately. Runway, terminal, walking routes, bridge and bus regression passed.

## Portrait skyline and outer airport

- Project the Guishan observation deck at one third of portrait width throughout the final approach. Keep landscape heading. Extended airport link to 28.78 with two piers and three pairs of lamps. Widened Overview to include the runway. Full scene test passed, including three portrait aspect ratios, airport access and circuit tests.

## Center the Wuhan sunset

- Supersedes the portrait tower rule. Match the rooftop approach, avatar and final Walk bearing to the Dusk sun in landscape and portrait. Preserve the selected time and existing pitch. Checked actual projected sun positions at four aspect ratios and full scene regression.

## Prefetch Wuhan loading art from Toronto

- After the first Toronto frame, idle work fetches and decodes one low-priority orientation-specific WebP. Save-Data skips speculation. Transfer reuses the image. The Wuhan world and flight remain dynamic imports. Verified idle scheduling, decode, rotation, reuse, early demand, failure recovery, cancellation and timer fallback.

## Hankou office lights

- Batched lit panes on Wuhan Plaza and three west financial offices. Seeded occupancy clusters remain unchanged across frames. Dusk, night and daytime visibility checks and scene regression passed.

## Guishan and Qingchuan

- Moved Guishan and the Hanyang bend 14 units south, extended Jianghan Bridge and kept the Wuchang landing fixed. Recalibrated the bus circuit and west ridge telescope. The historical planning survey uses its original alignments.
- Added the red pedestrian arch from Hankou, a Nan'anzui promenade, hillside paths and an interactive second-floor lookout at Qingchuan Pavilion. Both location menus include the crossing and three Hanyang stops. No public API changes.
- Full scene suite passed including two-way deck walks, route clearance, trail sampling and lookout return. Checked both Orbit views and Walk ascent and descent in the built-in browser.
- Raised the pavilion on staggered gray masonry with a pale coping, four walkable flights and a realigned north gate. Added four-direction stair checks.

## Hanyang three-way roundabout and Tiemenguan

- Replaced the standalone pavilion with a sandstone gate across Qingchuan Avenue. The west stairs reach a walkable battlement. Both location menus now offer Tiemenguan and Hanyang Roundabout in place of the pavilion and bend.
- Expanded the south shore and widened Qingchuan Bridge for two lanes. The lower road crosses beneath the second Yangtze span and joins the west roundabout. The first open-water probe moved to the third span. Walk and bike retain their level through the crossing.
- Route 64 and the trolley pass the planted center on the way to Wuchang. The returning trolley and cyclist use the short exit. Added a local taxi loop with a yield point at the south entry. The frozen survey and public scene API are unchanged.
- Verified the actual bus sweep against the round geometry, both sides of each bridge, both lanes and both sidewalks of the lower link, the gate stairs and taxi loop. Reviewed Orbit and Walk in the built-in browser.

## Qingchuan silhouette

- Retain the arch ribs and 22 vertical hangers at every detail setting. One depth-tested line batch fills subpixel gaps from distant views. Verified all 166 arch cylinders at desktop and mobile thresholds through 320 units. No API changes.

## Hankou paving

- Added center and edge markings, 18 traffic-aligned crossings and planted pockets. Draped path ends over the terrain and checked every bar at the north market gate. Liuduqiao uses a continuous grey stone apron with drains. No API changes.

## River masonry

- Matched exposed outer banks and the Zhonghua gangway wall to Jianghan Bridge stonework with one shared mipmapped surface. Preserved the stepped promenades, lake edges, natural Hanyang slopes and landing geometry. Checked both ferry directions and station access. No API changes.

## Wuchang apartment

- Eight matching levels share a six-bay river facade. A wider west wing accommodates the lift and bed. Opaque outward-facing panes let visitors see the Yangtze from the top flat. Moved Walk entry to the west door and centered Orbit on the tower. No change to the scene interface.
- Verified one-sided glazing, lift, roof access, opening camera and pigeons in the full regression suite. Reviewed the elevator round trip, river view and Zhonghua waterfront in the built-in browser.

## Wuchang balcony edge

- Moved the front fascia outside the slab, separated side and rear trim, and removed the duplicate stair landing rail. Checked three deck positions per floor with downward rays and reviewed Walk and Orbit in the built-in browser. No API changes.

## Wuhan road survey and south frontage

- Separated overlapping feeder roads, shoulders, crosswalks and trail junctions. Reshaped both Qingchuan approaches to meet the oblique bridge section. Checked the through lanes and sidewalks on both banks, taxi motion, the Tiemenguan staircase and battlements. Surface sampling covered the road network plus local approaches. Short intersections remain where grades cross.
- Rebuilt the south Carrefour wall around glazed openings on both floors, keeping the shelf headers below the first window. Added opening rays and 16 bridge seam checks. Full scene regression passed. Reviewed representative junctions, tower and supermarket in Orbit. No API changes.

## Moshan 04 - lake and trails

- Cut an east-facing bay into the active island, sharing East Lake water with a two-stage fall. Extended the main south slope and eastern woods. Three timber crossings reconnect the loops, with a cantilevered viewing deck at the outlet.
- Kept the original parcel and trail data for the A4.7 survey. Checked chamber and tower sightlines, ring access, return walks on each footbridge and water exclusion. Scene API unchanged.

## Moshan 04 - chairlift and summit landing

- Added a two-way open chairlift from the northeast of Second Bridge park to the main peak, with a 55-second ride, seat bars, queue cancellation, two camera modes, automatic exits and instant reduced-motion travel. Both location menus include the lift and waterfall. No public API changes.
- Moved the upper wheel 1.42 units back along the line to protect the pavilion approach. Verified trail clearances, summit stairs, both skyline views, boarding and return, and switching destinations during a ride. Full scene checks passed. Reviewed the ride and bay in the built-in browser.

## Moshan woods and Second Bridge garden

- Added four groves with grass along the west ridge, lake trail and southern shore. Extended the lower station landscaping with flowering trees, curved borders, benches and paths to the water. Tested the garden paths, cycling route, hiking trails and pavilion views. No API changes.

## Wuchang lake-facing shops

- Added rear entrances, framed glazing, planters and sills at Yuemachang and Pangxiejia. Kept the steamer windows and the corner's second frontage. Replaced the pastry counter there with a dot-matrix LED soup sign, four clay pots and a nearby steam effect respecting reduced motion. No API changes.

## Yuemachang soup counter

- Use the Walk interaction twice to lift the clay lid and drink the serving of pork rib and lotus root soup. Movement, travel and mode changes cancel the close-up. Reduced motion jumps to each stable phase. Checked both paths alongside the existing steamer. No API changes.

## Wuhan buses - passenger views

- Refined the red double-decker and turquoise trolleybus shells and built separate on-board geometry with open windows, seats, lighting, handrails, a fare reader and dashboard. C or jump cycles three Route 1 views and four Route 64 views. No API changes.
- Reviewed windshield, aisle, exterior and soup close-ups in the built-in browser. Tested view cycling, transfers, requested stops and the double-decker roof.

## Hankou Action - local cafe game
- Added the Tangren computer landmark. The cafe desktop ships inside Wuhan. Only the launch action imports the original freight yard, FPS renderer, UI and offline simulation. The game runs on the existing WebGL canvas and animation loop. No new page API or multiplayer traffic.
- Direct Wuhan visits skip Toronto render warm-up. Launch releases Wuhan and the Toronto geometry and texture GPU uploads, retaining Toronto CPU data. Leaving the desktop rebuilds Wuhan at the original computer. Switching to the page intro also tears down the session.
- Tested two simulated five-minute matches, scoring, weapons, shop and catwalk in packages/scene/check-hankou.mjs. The full scene suite passed. Reviewed the browser cafe round trip, both teams and Toronto return. Three game cycles returned to zero geometries and textures in an isolated renderer.

## Hankou Action - gallery routes and touch selection

- Connected the overhead walkway and ground routes for bots without merging the two heights. Added touch weapon buttons, a match snapshot for future integration and a return to the cafe desktop on frame failure.
- Checked bot ascent in isolation, completed a match on each side and verified that the score snapshot is detached. Physical phone performance and pointer-lock support vary by device and remain to be measured. No page interface changes.

## Tangren desktop and mouse aim

- The playable monitor displays a small canvas version of the cafe desktop. The arena still loads only on launch. Outside pointer lock, mouse movement over the play surface turns the view without a press. Touch retains drag controls. No page API changes.
- Two offline matches and eight simulated input cases passed for locked and unlocked motion, held and released buttons, play and menu.

## Hankou Action - impact and fall feedback

- Added pooled low-poly impact droplets, peripheral damage marks and a grounded first-person fall. Defeated runners remain visible until respawn and prefer clear landing space. Reduced motion disables spray and camera roll. No page API or balance changes.
- Verified spawn protection and respawn in the match suite. Checked camera height, roll reset, particle capacity, expiry and disposal with Three.js and a stub renderer.

## Guishan skyline and rooftop Walk arrival

- Keep the TV mast and beacon at distance, with a depth-tested centerline for narrow antenna segments. Moved the Wuchang Walk arrival to the river-facing terrace corner and shifted nearby pigeon perches. The existing shot tracks the new anchor with unchanged sunset bearing, pitch and timing.
- Full scene checks passed including distant tower instances on both detail settings, rail clearance and sunset centering at four aspect ratios, opening continuity, pigeon replay and the route out. No page API changes.

## Liuduqiao storefront

- The vacant bay beside the sewing supplies shop now has a yellow croaker storefront with warm glazing, a red awning and a blinking dot-matrix sign. Existing shops and pedestrian clearances are unchanged. Scene checks passed. No page API changes.

## Liuduqiao kitchen and market sightlines

- Opened the yellow croaker shop with a walk-in aisle, working cook, steaming pan, plated fish and dining counter. Kept the bamboo bed and puppy together. Moved signs clear of awnings and night canopies and spaced hanging garments to separate sleeves.
- Scene suite passed with a shop round trip and four night canopy ray tests. Also sampled alley sign visibility from pedestrian height. No page API changes.

## Metro 1

- Build stations on demand, extend one platform over a track bed, add powered stair rides and three-level lift calls. Existing four directed journeys passed. Single platform and silent operation throughout. No page API changes.

## Metro 2

- Connect two coaches with synchronized door groups, route displays and priority seats. No page API changes.

## Metro 3

- Run a timed single-track service with platform doors, through rides and walkable coaches. No page API changes.

## Metro 4

- Frame the Jianghan Road clock atrium with brick arches, art glass, a street map and a coffee bar. No page API changes.

## Metro 5

- Add the Wusheng Road bridge diorama, tiled breakfast murals and newspaper kiosk. No page API changes.

## Metro 6

- Give Pangxiejia a lotus pool, flowering cherry canopy and wave ceiling. No page API changes.

## Metro 7

- Animate commuters, ticket dispensers, gates and street transitions without audio. No page API changes.

## Metro 8

- Cull surface simulation and hidden station details, batch riders and test walk-through metro journeys. No page API changes.

## Metro 1 refinement - street stairs and level access

- Added inset station entrances with shallow B1 scenery, walkable exit stairs with miniature streets, a cancellable descent and step-on reversible escalators. Elevator doors move at both landings. Cross-scene travel still uses interaction. Checked the six entrance views in desktop and portrait framing and automatic up/down rides at each station. No page API changes.

## Metro rendering - shared antialiasing

- The underground scene uses the city render target for MSAA and spatial reconstruction when enabled. Surface-only passes stay idle. Verified 12 routing combinations using a renderer stub for the subway and separate flight scene. No page API changes.

## Metro B1 exit barriers

- Guard all three scenic stairways and start the entry camera inside the concourse. Verified exit interaction across each landing, interrupted arrival and full scene regression. No page API changes.

## Metro B1 invisible boundary

- Removed the visible barrier at each exit. The existing movement boundary and exit action remain in place. All three landing checks passed. No page API changes.

## Metro 2 train refinement

- Shared sculpted cab shells with transparent windscreens, instruments, reversible headlights and tail lamps. Updated seats, trim and gangway. Checked platform and passenger views in the built-in browser, cab sightlines and both lamp directions in the three-station travel suite. No page API changes.

## Metro 3 passenger movement

- Six reusable commuters rotate between platform benches, marked waiting areas and the two coaches. Alighting precedes boarding, with end doors and player seats kept free. Checked both directions, both motion settings, door alignment, platform handoff and seated poses. No page API changes.

## Metro 4 onboard wayfinding

- Eight door displays share two side-specific textures. Route arrows follow the viewer's orientation, with upcoming stops, arrival and door-side cues, and a synchronized three-second warning. Moved straps clear of the maps. Checked four directional legs, display sharing and in-car visibility. No page API changes.

## Metro river crossing and opposing train

- Added a shared second-track passing bay, two-car opposing service with reversible lights, and river-only wave bands, bank signs and a bridge frieze. Reduced motion hides the oncoming train. Checked passenger views, all four directed journeys and continuity at the tunnel midpoint. No page API changes.

## Metro Jianghan Road coffee counter and clock

- Make a latte on B2, watch it pour, slide onto the tray and take a sip. Leaving the counter clears the cup. The four atrium clock faces use the surface solar angle. Checked the elevator approach, serving and sipping in the built-in browser and both motion settings in the subway suite. No page API changes.

## Metro Wusheng Road newsstand

- B2 has a striped newsstand with three illustrated pages of a fictional April 2006 weekend paper. Read, turn pages and put it down or walk away. Checked both motion settings, re-entry, reset, and portrait and landscape framing. No page API changes.

## Metro Pangxiejia cold drinks

- Choose iced tea, orange soda or plum juice by standing in front of the corresponding illuminated button on B2. The selected can drops into the tray and opens when picked up. Walking away resets the counter. Checked desktop and portrait views, selection changes and reduced motion. No page API changes.

## Equinox camera and aquarium surfaces

- Reproduced the bridge zoom during the City Hall crossing. Low rails and benches now use their heights for camera clearance. The view rises with the actual ramp height. Real shore obstructions can still shorten the view.
- Matched north and south reef panels, recessed the north wall, stopped tank glazing at the sand and inset all three shelves. Full scene checks passed, including twelve directed walks, rail-side turns and zoom, roof, tank and shelf rays. Built-in browser Bridge, AquariumRoof and Southeast completed on port 5197 after a timeout on 5196. Shelf ends checked geometrically. Multiplayer and Vite production builds passed via Node (npm unavailable). Local only.

## 汉口行动 · local first pass

- Updated packages/scene/src/hankou, check-hankou.mjs and added the local hankou-review.html fixture. New recoil and hand animations, directional feedback, AI sight and hearing, spectating, fragile cargo and windows, river landmarks, gear, local profile and MVP. No external game service or new dependencies.
- Both seeded five-minute checks and extended gear tests passed. Verified names, purchase totals, light scope model, smoke selection, profile save and 390×844 layout in the built-in browser. Full production build passed via the two Node scripts. The game is lazy-loaded. No physical phone test, no spoken announcer or café ambience yet. Next review balance and audio in the embedded café before any further publication.

## CN Tower south entrance

- Walk in or out without a prompt. Retained lift and ladder interactions. Removed arrow and board, recessed the central shaft inside the ceiling and moved the planter beside the ticket desk with collision. Updated checks and instructions.
- Tower, TowerPhone, PlazaLoop and NorthLoop passed in the built-in browser. The initial headroom test picked up stale cabin transforms. Updating world matrices after teleport fixed the test. Full scene suite, multiplayer checks and Vite build passed. Local only.

## Hankou Action walking, tactics and freight yard

- Removed periodic hand bob and made the run pose speed-based. Added landing compression, phased reload and a single aiming cursor even without pointer lock. Improved touch dead zone, crouch and capture release. Added squad flanking, navigable reload cover, difficulty scaling, catwalk crates, enamel signs, skylight shafts and reduced-motion-aware dust. Audio unchanged by request.
- check-hankou.mjs --balance passed, including 30–144 Hz poses and six matched five-minute rounds. Bot accuracy 7.4%, 8.9%, 11.4% with the human slot idle. Browser desktop and simulated 390×844 and 844×390 controls checked, including stick return, shooting, scope, crouch and reload. No physical phone available. Production build passed with existing Wuhan chunk size warning. Local only.

## Aquarium north marquee, Rogers Centre and H10

- Shared the shark and lettering layout with the south entrance, lifting the north sign above the arch. Conformed underside strips to the retracting roof, separated nested edges and trimmed coplanar arch braces. Recessed H10 wall joints, projected the sign and capped neighboring awnings.
- Built-in browser AquariumRoof day and dusk, DomeRoof interior, H10 west, east and adjacent green awning views checked. Full scene suite including new arch and shop ray checks, multiplayer and production build passed. Final red awning slope checked in the suite after the side views. Local only.

## Field Notes HUD · local review

- Restyled the shared exploration HUD and panels with generated paper and ink, a folded Toronto map, linked mode tabs and taped compass. Kept city navigation and actions intact.
- IAB checked Toronto City Hall, Wuhan travel and Old Hankou. Passed 90 desktop and 90 simulated touch layouts. Verified the Map caption after simplifying its shadow. Scene suite, multiplayer checks and Vite build passed. No push.

## Field Notes review adjustments

- Removed the group outline triggered by canvas focus and the decorative minimap folds. Kept button focus styles. Added 5px overhang space per side for handwritten labels without changing layout width.
- IAB checked the map and controls at Equinox, plus English and Chinese labels. Verified Waterfront in an isolated full-width picker with the shared stylesheet. Multiplayer checks and Vite build passed locally.

## Wuhan walking map · local review

- Reused the destination control and heading cursor. The Wuhan chunk draws the surveyed shoreline, lakes, streets, bridges, trails, docks and 45 destination markers once on entry.
- IAB checked Qingchuan Bridge, travel from the map to Old Hankou, and return to Toronto City Hall with the original scale restored. No console errors. Geometry smoke check, multiplayer and Vite builds passed. Published baseline remains 9549bc0.

## Zhongshan Park Ferris wheel · local review

- Increased radius from 3.21 to 4.65 and built ten open-window cabins. Use the original park entrance and walk to the platform. Ride one rotation in 32 seconds, with early exit, exterior view and a static reduced-motion vista.
- IAB verified boarding, both views, automatic and early exits, and corrected label width. Full scene checks including park walk and rides at 20/60/120 Hz, multiplayer and production build passed. No push.

## Zhongshan Park review

- Removed the wheel sign, backing and independent stop. The original 45 Wuhan destinations remain. Walk from the park gate to board. Full scene checks with no wheel teleport, multiplayer checks and production build passed locally.

## Zhongshan Park seating and clearance

- Opened the cabin footwells and aligned seated pose and lens to the new benches. Moved the carousel northwest, removed two trees and moved one occupied bench south. The first candidate blocked the diagonal lane. Its revised location cleared the full street checks.
- IAB reviewed the cabin, playground and park overview. Scene suite, multiplayer and production build passed. Local only.

## Zhongshan Park paving

- Unified the park approaches and ride plaza with warm flagstones and curved edging. Preserved surveyed navigation and removed redundant drawn road surfaces. Added a top view to the local park review.
- IAB checked plaza, entrances and overhead layout in daylight and at dusk. Full scene, multiplayer and production checks passed. Local only.

## Hankou residence seams

- Removed duplicate fourth-floor partition, split stairwell trim and stopped the parapet at the rooftop enclosure. Inset plinths, separated slab edges and joined wall returns. Moved the local exterior camera clear of a neighboring building and added a roof junction view.
- IAB checked the exterior, fourth-floor entry and roof junction. Full scene suite including stairs and apartment interactions, multiplayer checks and Vite build passed. Local only.

## Hankou Carrefour review

- Rebuilt H17 corner returns, facade bands and windows. Closed the north stairwell exterior gap, kept upper cameras inside, mounted four handrails on their treads and trimmed all shelf ends.
- Reviewed exterior, south windows, stairs, both entrances and shelf closeups in IAB. Full suite including new perimeter, camera, rail and shelf probes passed. Multiplayer and Vite builds passed. Local only.

## Carrefour upper showroom

- Added continuous interior shading tied to sky light and kept the whole near plane inside the upper walls. IAB checked ceiling and grazing views in daytime, dusk and night. Full suite including 12 camera configurations, multiplayer checks and production build passed. Local only.

## Carrefour stair camera and showroom

- Decoupled the lens from stepped footing, intersected chase distance with walls and the stairwell, and limited pullback speed. Added a tiled floor, framed displays and detailed tabletop fans, rice cookers and CRT televisions.
- IAB checked four new closeups. Full suite including per-frame up, down and aisle checks, multiplayer checks and production build passed. Local review only.

## Hankou paving

- H01–H17 and H19–H20 now use one terrain-aligned plan, a shared stone repeat and routes drawn to the kerbs. Tree wells and lakeside seats follow the model placements. Retained the raised park promenade, market grade, school courts, supermarket handrails and stepped river terraces.
- Added the local #hankou-ground parcel cutaways in wuhan-review.html. IAB inspected all 19 parcels and checked street views at schools, the station, lake, theatre, computer market, Jianghan Road, Carrefour and the river. Tested direct local Wuhan entry and travel to Breakfast Street.
- Full scene suite passed including new UV bounds, 19 entrance grades, both Hankou subway openings and both lake cuts. Multiplayer checks and Vite production build passed with the Wuhan chunk size advisory. Verified generated entry links and exclusion of the review controls. Local review only.

## Wuchang paving

- Reused the terrain and stone drawing code across both banks. Matched the Red House plaza, snack lane shortcuts, ferry, metro, park paths and lakeside circuit to their models. Transverse stair samples follow the hillside. Existing timber decks and cycle markings remain in place.
- Added the local #wuchang-ground review and downloadable twelve-camera sheets. Inspected every parcel in IAB from overhead and at street level. The first W04 post move blocked the outside walk sample. Mounted it on the planter ledge and extended the lettering clear of foliage.
- Full scene suite verified both banks, all 12 Wuchang approaches, metro and lake openings, route widths, pontoon, boardwalk and summit access. Multiplayer checks and production build passed with the Wuhan chunk size advisory. Verified lazy Wuhan assets and exclusion of review tools. Local only.

## Moshan ravine

- Joined the waterfall lookout to the level bridge with a single open turn. Both walk collision and guardrails follow the same outline. The lookout and its arrival point moved north by half the deck width. Recessed the supports and set the northern posts back from the trail turn.
- Graded the two banks beyond the lake approach. Matched the terrain subdivision and paving lift, added rock shelves, vegetation and stone spurs, and moved two trail signs onto the bank. The first grade and post placements affected the lake path and a corner. Corrected both before retesting.
- Inspected the hillside, waterline, bridge and reverse views in the built-in browser. Full scene tests passed, including the new rail, deck, route, slope and seam checks. Multiplayer and Vite build passed with the existing Wuhan size advisory. Verified the generated lazy imports and exclusion of local review views. Local only.

## Wuhan traffic and waterline

- Replaced the six ring car models and the local taxi, retaining the original names. Sedans, hatchbacks, two-tone taxis and a covered three-wheeler have different silhouettes. Mobile and desktop keep bicycle frames and riders together.
- Coordinated queue spacing, passenger coaches, merge priority and the Hanyang circle. The original taxi drove through the raised block at z 17.08. It now doubles back on the cross street north of Carrefour. Both trolley directions follow continuous curves instead of stepping sideways at the merge. Trimmed the inner Second Bridge rail at the park turn and checked the bicycle envelope every 0.05 units.
- The Wuhan river uses fixed ten-unit cells around the city with a coarse skirt to the previous horizon. Checked the embankment and piers during a moving IAB dusk shot, and inspected cars, cycling and the roundabout. Local review links use #traffic and #river-motion.
- Checked model bounds against static geometry and ran an extended 20 Hz traffic simulation with both passenger lines. Early passes exposed a queue conflict and a cycle-footing contact. Final scene suite passed including the new separation, merge, taxi, bike detail and water grid checks. Verified the production build, lazy Wuhan asset links and exclusion of local controls. Local only.

## H12 hot dry noodles

- Modeled the red paper bowl with a rolled rim, a mound of curved noodles, sesame paste, scallion rings, pickled radish, chili and seeds. Close detail drops out at street distances.
- Replaced the rotating bowl contents with three successive lift, drape and release motions. The strand ends settle back into the mound, the paste coats the noodles and toppings spread out. A smaller portion lifts while seated.
- Reviewed serving, mixing, release and seated views in IAB. Covered the exposed front of the mound and aligned the bends with the chopsticks. Checked three continuous lifts at 60 Hz, finite positions and normals, and release at the end.
- Full scene suite passed including grip heights, portrait and landscape framing, reduced motion, eating and exit. Multiplayer and Vite builds passed with the existing Wuhan bundle size advisory. Verified the lazy asset chain and exclusion of the review UI. Local only.

## Global Action · Wake Island

- Added a second cafe shortcut, English UI and isolated Three scene under packages/scene/src/global. Review through /packages/scene/global-review.html. Add ?metrics for local renderer counters. No publication.
- Passed check-global.mjs --built, check-hankou.mjs, check.mjs with .handoff-tmp/equinox-three.mjs, multiplayer and Vite builds. Ran the two build steps directly through Node because npm was unavailable on PATH. The game is a 23.41 KB gzip dynamic import from Wuhan. The existing Wuhan size warning remains.
- IAB verified red boat, jet takeoff, blue village and airfield spawns, jeep entry, map, pause, exit and 390×844 and 844×390 menus. No game requests at the idle desktop. After five launches and exits the fixture reported zero geometries and textures. Sampled 60 fps in combat.
- Normal 20 Hz simulations with alternating idle slots, seeds 1234–1253, captured a first flag in 48–96 seconds in all 20 rounds. Mean duration 1096.7 s. Red won 4 and blue won 16, outside the balance target. Trial five-flag bleed of 2 instead of 5 did not change winners and was reverted. Run node packages/scene/global-rounds.mjs 20 to repeat.
- Playable first pass. Remaining work includes attacking AI, full navigation meshes, detailed flight and weapon handling, model-specific audio, stuck and crash rate checks, target 1080p frame timings and five-round heap measurements.

## Global Action · D-only opening and mouse handling

- User changed blue ownership to D Barracks only. All blue units deploy there. A, B, C, E and F start neutral. Neutral pads remain empty. C unlocks the original blue fleet after capture and its 30 s delay. Existing aircraft ownership and ticket rules are unchanged.
- Added the Hankou single reticle, locked motion and hover fallback. IAB verified blue spawn with 32 at D, mouse look, pause, resume, desktop return and red boat reentry. No browser console errors.
- check-global.mjs --built and check-hankou.mjs passed. Direct Node multiplayer and Vite production builds passed with the existing Wuhan size advisory. No push.
- Normal 20 Hz seeds 1234–1253, alternating idle slot, 11 red wins and 9 blue, mean 1095.95 s, first red flag 39–40 s. Blue never captured C in seed 1249. Four 60 Hz diagnostics changed two winners. Run the full 60 Hz set before further tuning. See plans/global-action.md.

## Global Action · P0 and P1 at 60 Hz

- Added Node-only telemetry and seeded replay, independent and paired seed options, event traces and actual flight departure counting. P1 reserves player seats before bots, adds blue deployment choices and routes, airport flanks, reinforcement and squad caps, and the objective HUD.
- Verified the jeep ride to C, capture and J-10 timer, tank gunner seat and desktop exit in IAB. check-global.mjs --built and check-hankou.mjs passed. Direct Node multiplayer and Vite builds passed, existing Wuhan bundle size advisory. Game chunk game-0LJHXJ6x.js is 25.26 KB gzip. No publication.
- 60 Hz seeds 1234–1253, idle slot alternating. Baseline 12 red wins, 8 blue. P1 14 red wins, 6 blue, 1086.69 s mean. Blue captured C in 19 but only launched in 11. Both sides reached five departures in 9. Independent 4 paired games and repeat of 1249 excluded from formal results. Replayed 1249 matched exactly. See plans/global-action-balance.md for details and uncovered defense gap.

## Global Action · airfield defense and pilot handoff

- Pinned guards and relief at C, staged pilots off the pad, protected player priority, added a departure leg toward D and retained medical support inside C. The Node observer records duty transfers. No change to initial ownership, damage, tickets or pad timers.
- Matched all 20 seeds, idle sides, 60 Hz steps and event-file results across P1, initial defense revision and final. Initial revision finished 17 red / 3 blue. Final finished 15 red / 5 blue with a 1120.04 s mean. Blue first departures rose from 11 to 17 games vs P1 and median uninterrupted first possession of C rose from 164.33 to 508.98 s. Both sides reached five departures in 12 games. All 15 blue losses exhausted 500 tickets through deaths. See plans/global-action-airfield.md.
- Multiplayer handoff and Vite production build passed. check-global.mjs --built verified only Wuhan dynamically imports game-DAY46x_U.js (26.46 KB gzip). check-hankou.mjs passed. Existing Wuhan size advisory remains. No publication.

## Global Action · Wake Island visuals

- Added Pacific sky, coastal shading, moving water and boat wakes, shoreline planting and site-specific buildings, carrier and airfield details, seven vehicle types, infantry gear and camera-mounted firearms. Static instance counts follow the layout. Foliage uses quadrant culling and actors use distance detail. The render loop uses no simulation randomness.
- Verified deployment, equipment, view transforms and disposal with check-global-art.mjs and the existing local Three module. IAB inspections included the landing boat, blue foot deployment and pistol, fighter at 45 m altitude, seven staged review cameras, no game requests at desktop idle, and zero live geometries and textures on exit. Target-device performance remains unverified.
- Direct multiplayer and Vite builds passed. check-global.mjs --built confirmed game-DZxAG7kB.js (35.16 KB gzip) is dynamically imported only by Wuhan. check-hankou.mjs passed. The pre-existing Wuhan size advisory remains. Local only.

## Global Action · fighter and parachute

- Added body-axis fighter controls at the simulation clock, five player weapon selections, a fresh Space press to deploy after leaving an aircraft, steerable descent and landing. Refined the fighter, cockpit, exhaust and reef shading. Added fixed Fighter and Parachute views.
- Reproduced a bomb hitting its own jet when a pilot immediately bailed out. Projectiles now retain the launch aircraft. Re-tested the sequence in IAB and in check-global.mjs. The pilot descended at 4.4 m/s, splashed down, selected the pistol and returned to desktop with zero live geometries or textures.
- Multiplayer and Vite production builds, check-global.mjs --built, check-global-art.mjs with local Three r160 (155 views, 46 resource disposals) and check-hankou.mjs passed. Only Wuhan dynamically imports game-ChWlUWC3.js (39.91 KB gzip). No new balance batch or publication.

## Global Action · terrain, weapons and helicopter handling

- Raised the carrier deck to 14 m, added four gangways, a flared hull, island relief and terrain-aware visibility. Fixed a gap at the waterline exposed by the narrower hull. Added aimed weapon views, seat-specific firing, short tracer trails and procedural muzzle flashes. Moving first-person shots start at the rendered barrel.
- Mouse down and up now track both buttons independently. Up pushes the nose down, Down pulls up. Both helicopter types have a levelling cyclic, lateral movement, seat-specific weapons and cockpit. Kept walking and sprinting at 5 and 8 m/s per user confirmation. Either Shift works. One jump per Space press, about 0.65 s on level ground.
- Production multiplayer and Vite builds, check-global.mjs --built, check-global-art.mjs with local Three r160 (175 views and 57 disposals), and check-hankou.mjs passed. Only Wuhan dynamically imports game-BB31hXAQ.js (46.85 KB gzip). Existing Wuhan size warning remains. IAB verified carrier, terrain, sights, firing at 86 km/h, both helicopter types and zero live geometries and textures after exit. Simultaneous buttons tested with Node events. No balance rerun, sustained benchmark or publication.

## Global Action · vehicle detailing and smooth zoom

- Added separate tank and rotorcraft assemblies, animated track belts, recoiling main gun, crew instruments, optical glass, gun shields and ammo feed. The 23 local review cameras now include eight vehicle views and optional zoom controls for sights.
- Ground mounts, stationary AA and RIB use numbered weapons and held RMB zoom. Personal weapon models rise into the sight. A release can reverse the lens movement mid-transition. Aircraft bindings remain unchanged.
- IAB checked both armour variants and helicopters, pilot and gunner views, the loading cycle from 40 to 39 rounds, 1/2 selection, F2, Coax at 3.0×, HMG at 2.7×, rifle ADS and teardown to zero. Fixed a compass overlap with flag capture progress. A full-fleet fixture used all four wing slots, now six. Production multiplayer and Vite builds, check-global.mjs --built, check-global-art.mjs with local r160 (310 renders and 67 releases), and check-hankou.mjs passed. Ground and weapon transitions tested at 30, 60 and 144 Hz. Only Wuhan imports game-BvZwM05U.js dynamically (56.91 KB gzip). Existing Wuhan size warning remains. No new long performance run, balance batch or publication.

## Global Action · northwest carrier and combat effects

- Moved the carrier to (-700, 670) with its aircraft, protected area and four south-side slips. Red can ride or drive the two A and two F RIBs. Blue still owns D alone. Seed 72 at 60 Hz for one minute from each ride and blue on foot put the four boats ashore at 28.0–31.3 s and both tips under red control by 50 s. Previous win rates predate this change.
- Added positional Web Audio, material impacts, brass and reload motion, soft blast and water effects, fading wrecks, suspension and rotor wash. Instanced models cast local shadows at up to 30 Hz. The preview has 28 views. IAB verified both route highlights, A ride, fire, reload, A drive clearance, tank movement, effects, idle loading and repeated teardown to zero.
- Multiplayer and Vite builds, check-global.mjs --built, check-global-art.mjs with r160 (488 views, 75 releases) and check-hankou.mjs passed. Only Wuhan dynamically imports game-DlTbBLHP.js (66.95 kB gzip). Existing Wuhan size warning remains. No long benchmark, new win-rate batch or publication.

## Global Action · sight height and field equipment

- Replaced the fixed 100 m and 350 m chase projections with the unscattered impact point. Corrected mount heights, steep TOW guidance and the vehicle contact used for blast effects. Added a bomb impact cue and close vehicle obstruction notice. Six stationary 60 Hz cases including 14 m and 340 m cannon shots landed within 5 cm horizontally of prediction. Moving targets, dispersion and subsequent steering are outside that check.
- Replaced the flat hand props with 3D grenades, packs, tools, devices and a knife. Detailed the launchers, projectiles, exhaust, deployment, tool gestures and recon optics. Local #gear preview has 14 items and a Use button. IAB checked tank chase and optical views, infantry gear and all preview selections.
- Production multiplayer and Vite builds, check-global.mjs --built, 516 r160 view checks, 78 releases and check-hankou.mjs passed. Only Wuhan dynamically imports game-eF_PpG37.js (71.37 kB gzip). Existing Wuhan size warning remains. No new balance batch or publication.

## Global Action · first release

- User requested publication of the current version. Rebuilt the multiplayer handoff and docs, repeated the gameplay and render tests and verified the game is imported only from the Wuhan launcher. Production visitors enter through 唐人网吧 in Wuhan. The development review pages remain outside docs.

## Global Action · map selector, Training Range and air defense

- Added the English map picker and optional range. B changes classes and stations, T restarts practice and Escape → Maps tears down the active world. Range cover, target scoring and flight gates stay in the lazy training chunk. The eight stations reuse the normal player and vehicle controls.
- Widened the human FIM-92 and QW-2 acquisition window, added brief tracking memory and a projected lock bracket. Added SAM and CIWS on 1 and 2 with independent magazine and heat. Inspect the model in `global-art.html#sam`.
- IAB checked the range, 25 m bullseye, both launcher views, QW-2 impact, two SAM hits across a weapon switch, CIWS fire, boat lane, runway and Wake Island blue D deployment. After returning to Maps the renderer reported zero geometries and textures. Multiplayer and Vite builds, gameplay and lazy imports, check-training at 60 Hz, 535 r160 view checks, 150 releases and Hankou regressions passed. Existing Wuhan size warning remains. No balance batch or second push.

## Mobile homepage introduction

- User revised the earlier top-aligned intro. Restored the original bottom placement of the introduction and actions. The page stylesheet now overrides only the scene loader on phone layouts, including short touch landscape.
- Verified Preparing shaders and the bar at the top at 320 × 568, 390 × 844 and 667 × 375. At 390 × 844 the two actions remained at the bottom after startup. Desktop retained bottom progress. Regenerated docs with the multiplayer and Vite builds.

## Mobile loader and Global Action release

- Rebuilt the multiplayer handoff and production assets for the requested release. Verified that only Wuhan can request the game (77.46 kB gzip), and only the map picker can request the range (6.84 kB gzip). The existing Wuhan chunk size warning remains.

## Global Action · ballistics, airfield rendering, launchers and input

- Replaced straight gun rays with a sighted curve for hit tests and tracers. Aligned near trails to the firing models. Corrected projectile prediction, introduced map-local MSAA, merged the range ground and markings, and added engineer tube swaps and mouse lock recovery.
- IAB verified runway continuity from 335 m, four tube models, live FIM-92 and SRAW shots, denied lock recovery and zero range resources at Maps. Fixed a projectile trail time reference caught while firing. Automated checks now fire all four launchers through the renderer.
- Production assets keep the game (79.59 kB gzip) and range (7.31 kB gzip) lazy. City, Hankou, training, built import checks, 643 view checks, 153 disposals and 56 muzzle alignments passed. No balance batch.

## Global Action · local work after 6fb50c3

- Published 6fb50c3 as requested. Verified the HTTP 200 chain from xiaoxihome.com to game-CdrS_oPG.js and training-Bf2xX6ZZ.js. Planned and implemented a separate local pass in plans/global-action.md. It covers AA and sensitivity settings, cursor reposition, per-plate groups, flight indications, track details, rotor inertia and a repeatable flyover.
- IAB checked settings persistence, reset, small screens, shot groups, vehicle previews and first and third person flight. Two 1280 × 720 range passes at 4× MSAA averaged 16.7 ms with p95 of 17.5 and 17.4 ms. The Maps menu returned to zero geometries and textures. Local build, import checks, training, Hankou and 656 view checks passed. No additional push.

## Global Action · fighter views and Island Circuit

- Kept the earlier local changes. Added the new airframe, animated gear, flight controls, cockpit and pilot touch controls. The optional circuit is local to the training chunk. Two scripted 60 Hz keyboard laps completed all nine gates in about 24 seconds each.
- Checked the live cockpit, gear and stores, a Wake Island launch and camera switch, 667 × 375 and 390 × 844 layouts, touch controls and map cleanup in IAB. The two five-second range flyovers at 4× MSAA averaged 16.7 ms, p95 17.3 ms. Production build, game and training lazy import checks, 678 view checks, 162 disposals and Hankou passed. No balance retuning or publication.

## Global Action · 430801d release and local maritime detail

- Published the fighter and training changes to main at 430801d. Verified the live chain from the homepage through game-C9-zJy62.js and training-X2Z2inND.js. Kept the independent Bot research local.
- Subsequent local work adds Pacific surface lighting, wakes, hull contact, RIB helm and crew details, carrier fittings and radar. IAB covered a live launch, camera changes, turns and map cleanup. The timed sea trials averaged 16.7 ms with p95 of 17.3 and 17.6 ms. Range flyovers averaged 16.7 ms with p95 of 17.3 and 17.5 ms. See plans/global-action.md for the fixtures.
- Rebuilt docs locally. Both lazy imports, conquest, training, 685 views, 163 resource releases, 56 muzzle checks and Hankou passed. No second publication or balance changes.

## Global Action · infantry and weapon detail P0

- Preserved the local maritime pass. Added articulated infantry, uniforms, class gear, firearm and feed detail, reload transitions, near misses, material impacts, contact shading and window reflections. Development fixtures and measurements are in plans/global-action.md. No balance or publication changes.
- IAB checked both maps, three bullseyes at 25 m, reload, seat visibility, near misses and map cleanup. Two five-second 63-soldier drills at 1280 × 720 with 4× MSAA averaged 16.7 ms with p95 of 17.7 ms. They are animation fixtures, not a full AI match. The all-vehicle and 63-soldier stress test found and resolved a box capacity issue.
- Production build, both game import checks, conquest, training, 923 views, 174 disposals, both teams' sight clearance and reload tests, 80 muzzle checks and Hankou passed. The largest measured flash-to-tracer error was 0.383 mm.

## Global Action · Wake Island P1

- Preserved the local maritime and infantry work. Added playable interiors and rooftop access, six sector landmarks, a hangar, flight deck activity, ground cover, wind, shallow water and near-field waves. The game owns its draw batches and disposes them when leaving. No publication or balance tuning.
- IAB verified the shoreline, houses, stairs, runway, deck and carrier deployment. Four five-second 1280 × 720 tests at 4× MSAA averaged 16.7 ms. See plans/global-action.md for p95, draw counts and the limits of those tests.
- Local production build, both dynamic import boundaries, conquest, 180 simulated seconds with 64 units, training, 963 views, 237 disposals, 80 muzzle tests and Hankou passed. The existing Wuhan chunk size warning remains.

## Global Action · f301ec1 release and local battlefield P2

- Published maritime, infantry and island work on main. Verified the public homepage and five linked assets byte for byte against f301ec1. Independent Bot research stayed local.
- P2 adds damageable scenery, tracks and impact scars, progressive vehicle damage and residual explosions, joint constraints for fallen soldiers, weather and spatial sound. Only presentation changed. The first 240 simulated seconds matched with and without effects at all 240 checkpoints for seed 4866.
- IAB checked Wake deployment, weather, damage, terrain marks, a broken fence after pivot correction and a jointed fall. The seven five-second fixtures averaged 16.7 ms. Audio routing and generated waveforms passed automated checks. No listening test or phone benchmark.
- Built local game-fGOT26Gq.js and training-Cq3Gtj-9.js. Both dynamic imports, conquest, training, 976 view checks, 243 resource disposals, 80 muzzle checks and Hankou passed. Details in plans/global-action.md. No P2 push.

## Global Action · 0d748c5 release and local vehicle P3

- Published P2 on main at 0d748c5 and matched the homepage and five production assets byte for byte. Kept independent Bot research out of the release.
- Local P3 improves aircraft trails and rotor wash, suspension, tank loading, the jeep interior and mirrors, and boat motion. The simulated high-speed cue uses the existing flight envelope. No weapon or balance tuning.
- All 22 seats use held zoom. Numbers select weapons, left click or Space fires from armed seats. The game retains a held skip key until release. Auto Deploy is a cancellable, single-respawn choice. IAB checked the held-key fixture, cancel and manual deployment, automatic deployment, a new default-off cycle and changing to an engineer with FIM-92 while queued. Zero leaked events or scrolling. Later art timing samples were throttled in the background.
- Built local game-bXSEV0C9.js and training-Cv0UJEnv.js. Both dynamic imports, conquest, training, 70 input cases, 1064 views, 259 resource disposals, 80 muzzle checks and Hankou passed. See plans/global-action.md. P3 and controls remain local.

## Global Action · P4 release, following b7e7a8d

- Published P3 with Auto Deploy and vehicle controls. Verified the homepage and five scripts byte for byte against b7e7a8d. Independent Bot research remains outside the release.
- P4 adds optional killcam playback, infantry movement, map and radio orders, local voice with captions, personal reports, key remapping, FOV and graphics settings and a photo camera. Mounted weapons now have independent recovery timers and cooling on each seat. The tank breech continues loading when the coax fires.
- IAB verified map commands, killcam, after-action report, controls and 1280 × 720 PNG decoding. Final file download and listening to the voice are unverified. A 60-second 64-player comparison with seed 4866 matched at all 60 checkpoints.
- Built game-C7ppERZW.js and training-BmrvUxHT.js. Operations, both lazy imports, conquest, training, independent gun cooldown tests, 70 input checks, 1079 views, 259 resource disposals, 80 muzzle checks and Hankou passed.

## Global Action · P5 rendering and aircraft flares, release following e47fca3

- Published P4 and per-mount cooldowns. Verified the live homepage and five scripts byte for byte against e47fca3. Rebuilt P5 for publication with the same game and training assets as the tested local build.
- High uses HDR, bloom, screen-space ambient occlusion, cloud volumes, light shafts and temporal AA on supported devices. Balanced remains the default. The map owns adaptive render resolution, detail selection and fog culling.
- Fixed missed short flare taps. The two-second defence and ten-second cooldown are unchanged. Pilots see the actual number of missiles defeated, a canopy reflection and four paired ejections in chase view. Training checks cover all three aircraft on both teams against four lock-on weapons and unguided rockets.
- IAB verified the pilot button, X, preset changes and three 1280 × 720 High temporal AA previews. Each averaged 16.7 ms per frame over five seconds. See plans/global-action.md for limits. Built game-Dne5v-An.js and training-C8NiAOrl.js. Both lazy imports, GPU fallback, resource release, operations, conquest, training, 1079 view checks, 80 muzzle checks and Hankou passed.

## Global Action · P6 flight and training, release following 8fbab88

- Published P5. Verified the live homepage and five scripts byte for byte against 8fbab88. Rebuilt P6 for publication.
- Added radar, directional warning tones, a predictive fighter gun cue, cockpit lighting, wing flex, airframe load effects and a five-second gunship rocket reload. The training module adds four scored exercises with a practice ship and interactive overhead flight review.
- IAB checked the four exercises, both gunship reload controls, radar, incoming missile indications and replay seeking. Both missiles were defeated in 15.07 seconds. Geometries and textures reached zero after exit. No listening, phone or full-match GPU test.
- Both equipment sides passed the 60 Hz drills. Built game-CExEJG80.js and training-CYGTw0O_.js. Verified both lazy imports, operations, conquest, training, 70 crew controls, 1104 views, 263 disposals, 80 muzzle checks and Hankou.

## Global Action · Operation Metro, release following 516405b

- Confirmed P6 on the live site. Added a lazy 32 vs 32 infantry map with three neutral objectives, a street gallery, ticket hall, platform, service routes, a breach, emergency lighting, protected deployment and six views. No other map loses vehicles.
- Route, safety, scoring, revive, grenade, real launcher breach and lighting checks passed. Two sets of 20 full matches at 60 Hz gave 16 red and 24 blue wins. The median of the longest B holds was 146.5 seconds. The 24 vs 24 comparison gave a 21m11s–23m02s P10–P90. See plans/global-action.md.
- IAB checked both spawns, fixed cameras, the tactical map, hold to skip, auto deployment during spectating, deployment at C, map switching, zero retained geometries and textures, and a 390 × 844 touch layout. B combat showed about 60 fps and P95 around 18 ms. Full-round performance, real phones, listening and the 200-round gate remain unverified.
- Local build generated game-CejizBGG.js, metro-diboIy3h.js and training-JAmNm2sU.js. Verified lazy loading, operations, conquest, training, all 70 crew checks, 1120 views, 358 resource releases, 80 muzzle checks and Hankou.

## Global Action · Shared factions, release following 516405b

- Alliance keeps ID 0 and Horde keeps ID 1. The viewer sees blue allies on the left and red opponents on the right. Selection previews use the selected team. Playback keeps the local team's perspective. Crew affiliation overrides the vehicle model.
- IAB checked side changes on Wake, deployed as Horde and then as Alliance on Metro, checked both reports and the Horde training equipment map. Follow-up tests checked both HQ bands. No changes to simulation balance or the existing Wake report keys.
- Built game-CNr2VXPE.js, metro-Ax3Pp-QT.js and training-zlOw1Zhs.js. Passed perspective tests for both teams, replay, lazy loading, conquest, training, 70 crew controls, 1120 views, 358 disposals and Hankou.

## Global Action · Station details and respawn selection, release following 7c8d4a0

- Pushed Metro and shared factions. The live homepage and six scripts matched commit 7c8d4a0 byte for byte.
- Added station lighting, one generated print sheet, train fittings, storefronts and stair detail. Preview at /packages/scene/metro-review.html. No routing or capture changes. The shared Conquest screen queues a respawn on an explicit valid choice during the countdown.
- IAB verified HQ selection, cancel, class change, teammate spawning, map and list clicks and both automatic deployments with zero scroll and Space leaks. Inspected station views, emergency lighting and detached booth signs. No full-round GPU measurement or physical phone test.
- New local build passed lazy imports, Metro route and rules tests, operations, Wake, training, 70 crew checks, 1120 views, 379 releases, 80 muzzle checks and Hankou. Includes atlas UV and booth visibility checks.

## Global Action · Metro combat and wayfinding, local after 647174c

- Published station details and respawn selection as 647174c. The homepage and seven live scripts matched that build.
- Added five surface effects, bounded persistent decals, a short-range muzzle light, indoor blast dust, occlusion, tunnel echoes, double-sided signage, level arrows and a dynamic gate route. Shared jump and vault controls clear prone and held crouch until the player presses crouch again.
- Verified IAB station and match views, posture changes, closed and open gate audio routes with a mock Web Audio graph, 1123 views, 379 disposals, 80 muzzle checks, 70 crew checks, training, both Conquest modes, operations, Hankou and built lazy imports. One minute at 60 Hz with 64 soldiers gave 935 material impacts and 20 blasts. No sand impacts. No listening test, full-round GPU test or phone test.
- Player pistols and the slide animation now have an independent 1/15 s cycle. One click in the final tick can wait for reset. The original Bot cadence is unchanged. Both factions and suppressor options passed at 8, 12 and 15 clicks per second with 30, 60 and 144 Hz input sampling. Tested held fire, switching and reloading. Rebuilt the multiplayer handoff and Vite production output directly with Node because npm was unavailable.

## Global Action · Metro P2 and pistol sound, local after 747b9c5

- Pushed 747b9c5 first. Matched the homepage and seven live scripts against Git. New work remains local.
- Metro recon uses carried smoke, squads divert from hot approaches and soldiers steer apart. Medics reserve patients, seek cover and retest exposure just before reviving. Same three seeds for 180 seconds each at 60 Hz reduced near-overlap from 14.29% to 0.88%. Reran one full match of seed 1234 in 26m25s of game time. No balance study.
- Auditioned four procedural pistol samples dry. Tested actual audio routing, gains, buffer reuse and tap timing. IAB showed M9 ammo 11/15 after four clicks and 60 fps with P95 17 ms in a brief B sample, then zero geometries and textures on exit. No hardware listening comparison or full-match GPU measurement.
- Built production output and checked lazy imports, Metro scenarios, Conquest, training, operations, 1123 views, 379 releases, 80 muzzle checks, 70 crew controls and Hankou.

## Global Action · Metro P3 and casualty controls, local after 48dd5f3

- Published P2 and pistol sounds first. Verified eight files byte for byte. P3 stays local.
- Added the fall and recovery poses, first-person glove and weapon movement, fatal reason and a clockwise hold border. Tested 0.6 s at 30, 60 and 144 Hz, key release and direct hits. IAB showed a half-filled border, no leaked keys or page scroll, a named revive and a headshot followed by deployment.
- Metro lamp shots and blasts trip nearby lighting for eight seconds. Ads and low crates break. Departure boards change with power. Indoor blasts shed ceiling debris. Station calls use captions and optional local speech. Distant gunfire shares one filtered return.
- Checked both board states, poster damage and radio captions in IAB. Tested the audio graph without a listening test. At 60 Hz the 64-Bot seed 1234 finished in 23m04s with 13 changes of B ownership including captures after neutralization. No balance claim or full-match GPU measurement.
- Built separately from parallel Wake edits and checked lazy imports, Conquest, training, operations, Hankou, 1127 views and 80 muzzle alignments. Use the combined source for the next build.

## Global Action · Metro P4, local after ca9f885

- Pushed ca9f885 first. Matched the home page and seven production scripts byte for byte.
- Metro alone supplies conservative occlusion for opaque station geometry, actors and effects. Keep exposed edges and shadow casters. Trim the floor light draw range, use projected soldier detail and filter out hidden marks and debris. No combat or score changes.
- IAB used three 300-frame runs per version per resolution with the same 64 protected soldiers at B, 1255 shots and 4× MSAA. Both held 60 fps. P4 reduced triangles by 21.3% at 720p and 11.2% at 1080p. No measurable gain in P95 frame time. No mobile GPU or full battle frame capture.
- Verified the closed and open gate and carriage doors. Checked cover edges, shadow visibility, particles, marks, Conquest, training, 1127 views, 383 disposals, 80 muzzle checks, operations, Hankou and production lazy imports. Exercised a parallel map for 30 frames in the shared working tree. Build and checkpoint contain only P4.

## Global Action · Wake Island tropical palette, local after 48dd5f3

- Replaced conifers with palms while preserving seeded placements. Added lagoon shallows, reef breaks and warmer sand. Training retains its original shader colours.
- check-global.mjs passed. Reviewed global-art.html Coast, Surf and Beach, then faded distant crossing swells and checked High Coast and Dusk without console errors. No production build or publish in this pass.
- Sunny follow-up increased direct light and reduced ambient fill and haze. High Surf retained sand detail. High Coast exposed the skybox edge, resolved on reload with far ocean fade. No console errors.

## Global Action · Short carrier and aircraft warnings, local after ca9f885

- Moved launch positions, gangways and boats onto the 160 m layout. Both jets retain the 45 m climb above launch altitude. Both cabin passages, steel cover, deck AA survival and CIWS firing passed. Training deck dimensions unchanged.
- Reviewed High Carrier, Bow, Stern, Cabin, Lock and Missile. Moved radar domes clear of the steps and marked the passage. Global, training, operations and art checks passed including 1127 views and 382 disposals. Vite built into .handoff-tmp/wake160-review with the existing Wuhan size warning. No publication.
- Single-runway revision reduced the deck from 66 to 46 m wide. Both jets use one centreline. Checked aft launch over a parked forward jet at full throttle, deck edges, four gangways, training and 1127 art views. High Carrier and Hull reviewed without console errors. Isolated Vite output in .handoff-tmp/wake-single-review. Publication remains paused.
- Release requested after the single-runway review. Built multiplayer and Vite on ca9f885 in isolation. Conquest with built imports, training, operations, Metro, Hankou, 1127 views, 382 disposals and 80 muzzle checks passed. Game bundle game-BYDLn7y1.js. The pre-existing Wuhan chunk size warning remains.
- Published 6ff1364 to main. The homepage and seven scripts on xiaoxihome.com matched the commit byte for byte. Integrated local Metro P4 separately and rebuilt docs with game-gHpxJAmh.js. Conquest with lazy imports, Metro, 1127 views and 80 muzzle checks passed on the combined local source.
- Published e97e6c2 with Metro P4 and Training Range last. Matched the live homepage and seven scripts to the commit.
- Verified shared rescues on both sides of Wake and Metro. In IAB checked both rescue views and seven Metro routes, including damaged emergency lighting. Separated trim, steps, train parts and decals. Checked 63,042 intact and 62,106 damaged axis-aligned faces plus all 240 steps. Seed 1234 at 60 Hz, 64 Bots, 356 charges and 291 completed rescues. Full build, dynamic imports, training, Conquest, operations, Metro, Hankou, 1128 views and 80 muzzle checks passed on e97e6c2 plus P5. Existing Wuhan chunk warning. No P5 publication.

### Wake Island · four islands and D Airfield

- Preserved all six flag circles and the carrier. Shared coastline, chart contours, quay, ramp, three bridges, separate road and boat elevations, bridge approaches and D flight operations verified locally. Reviewed the chart, tropical coasts, port, airport, all three spans and underpass in IAB. Deployed a Horde J-10 and departed over water on heading 160°.
- On a516269, check-atoll, Conquest, training, operations, rescue, Metro, depth, Hankou, 1169 art views and 80 muzzle checks passed. Multiplayer and Vite built into isolated review output with the existing Wuhan chunk warning. The built import checks verified lazy game, Metro and range loading in .handoff-tmp/atoll-build. No release artifacts changed.
- At 60 Hz in three 90-second checks with seed 72, all 24 boat occupants survived to 40 s. Both first captures by 45 s. The opening C and B convoys crossed with no sustained stalls. Paired seed 1234 matches both ended with Alliance wins and zero Horde launch crashes. See plans/wake-island-layout.md for timings and limits.
- Release requested. Regenerated multiplayer and Pages on a516269. All assets matched the isolated review build. Verified game-CygJaNzQ.js and lazy imports, atoll, Conquest, training, Metro, operations, rescue, Hankou, 1169 art views and 80 muzzle checks. Existing Wuhan size warning.
- Published a516269, matched the homepage and seven scripts. Rebased the engine work on the four-islet Wake Island release 8cc610a.
- Shared map catalog, landscape registration, deployment, Conquest and round updates. Both factions on Wake and Metro matched 8cc610a over 72,000 simulated ticks in total. Checked built imports, atoll, rescue, depth, training, Metro, 1169 views, operations and Hankou. In IAB checked switching, D Airfield, both tactical maps, auto redeploy at Tunnel and training stations. Local refactor only.
- Published 450e73e and matched xiaoxihome.com against the homepage and nine changed scripts. P8 separates Wake tactics from shared Bot decisions. Grid and road routing, squad priorities and tactical map projection now have map-independent tests. Four 300 s comparisons against 450e73e at 60 Hz with seeds 1234 and 1235 matched the Bot targets, inputs, memory, squad objectives, actors, vehicles, flags, tickets and random streams on all 72,000 ticks.
- Published 6eb1776, matched xiaoxihome.com against the homepage and nine scripts. P9 passed the 72,000-tick comparison, including damaged props and Metro events. Rechecked lazy imports, map-independent fixtures, 63,042 intact and 62,106 damaged faces, all treads, 1,169 views, custom floor disposal, training, Wake, rescue, operations and Hankou.
- Added a fullscreen toggle and a KeyW-only lock for Global Action play and photo mode. Scope the beforeunload prompt to the same modes. Tested simulated lock success, denial, races, fallback and teardown. In the built-in browser a Metro reload attempt paused the match, Resume worked and reload was normal from Maps. Fullscreen was declined by the embedded browser, so native Chrome shortcut handling is unverified.
- Rebuilt and verified the 8be67ab release tree, pushed main, and matched ten public files byte for byte. The Global Action entry still computes Wake Island's 351 × 313 height grid before map selection. P10 scope discussed only.
- P10 moves Wake elevation, vehicle pads, service zones, chart, landmarks and scene to its lazy entry. Training owns target scoring and practice flow. Rebuilt with 72 shared modules checked, 1,169 views and 373 disposals. At 60 Hz, four 300 s comparisons matched all 72,000 ticks against 8be67ab with the same 5 s respawn timer. In IAB checked Metro 15 s opening, 5 s queued redeploy at Offices, training fighter, Wake boat, tactical chart and return to Maps.
- Rebuilt 8db2136, verified clean output, dependency boundaries, 5 s respawns, all map and art regressions, operations and Hankou. Pushed main and verified the homepage and all nine changed scripts at xiaoxihome.com byte for byte against the commit.
- Fixed the office mesh across A's East Service entry, left navigation and collision intact, and added signs on both faces. The old mesh failed the new clearance test. Verified the revised mesh and both player-height views in IAB. Verified the default Random preview on Wake and Metro, both draws, class changes, manual selection, return to Random, locked respawns, 375 px layout and full build regressions.
- Firearm work on 0a017bf. Updated the sight raycast to include the new receiver meshes. The new smoke test failed against the previous lineOfFire. Training now passes equal 30 m damage with a clear view and smoke at the muzzle, midpoint or target. The same sight lines are obscured and a wall beyond smoke still stops shots.
- P11 and P12 on 0a017bf passed the isolated multiplayer and Vite build and eleven test suites. Art covered 1,169 views, 411 disposals, 12 cached bodies, both exposed scope lenses and 80 muzzle origins with at most 0.383 mm error. IAB checked Hip, Reload, Aim and Fire. At Metro B, three High runs per build per resolution stayed at 60 fps for 720p and 1080p. No physical phone measurement.
- Published eb1ddf9 from its verified commit. Checked 12 public files. Keep the next first-person hand and reload work local.
- P13–14 passed 15 suites including 4,204 handling frames and 24 reloads. IAB showed a sleeve crossing the camera during the MP5 slap. Anchored both elbows in camera space and rechecked the M24, M249, pistols, vault, crawl, sprint and empty / partial reloads. Seven 1080p pairs had median 60 fps and 17.0 ms P95 for both versions. One new run fell to 53.7 fps, followed by three at 60. No physical phone test.
- Lemon Bay V2 published as d7a7c0f and checked again on 07a9ef1. The latest homepage and 11 scripts still match Git. V3 approved for release. Tested rifle and IFV hits, explosions, low cover, vaults, rerouting, replays, resets, the Drill walkthrough and all room views. The final isolated production bundle and 15 regression suites passed. At 720p, 64 AI, Balanced, the market ran at 17.2 ms P95 versus 17.3 ms for Metro. Both released all textures and geometry.
- P15–16 added shared weapon optics and shot effects after publishing 07a9ef1. Checked 616 new frames, 4,204 handling frames, 1,169 views, 417 disposals and 80 muzzle anchors. In IAB, three paired 1080p runs of Metro B at High had median 60 fps in both builds, with median P95 of 17.0 ms before and 17.2 ms after. A training range shader warning did not repeat on clean tabs. No physical phone test.
- Supply pack regression on 366726d. Tested 15 deployment offsets at 30, 60, 60.25 and 144 Hz with a support player and an engineer. MP5 and pistol reserves stop at 120 and 30, both rockets arrive at 10 and 20 seconds, and the pack expires after the final grant. Existing Metro grenade restrictions passed.
- Changed the shared ammo pack intervals to 2 s and 4 s. At five tick rates and 15 placement times, check-global observed 10 magazines and 5 equipment refills with demand, including both on the expiry tick. Reserve limits, score and Metro grenade restrictions passed.
- Lemon Bay V4 release on 7cf8393. Fixed the vault probe under the upper floors, occupancy handoff and a missing room lookup on upper timber. Checked the layouts, roof damage, Climb and Skirmish in IAB. In the 65 s test, 64 actors made 4 post arrivals, fired 21 shots upstairs, breached and crossed 4 panels and covered 3 flanks. P95 17.4 ms at 720p Balanced versus 17.6 ms Metro, zero geometries and textures after both disposals. Rebuilt separately and compared against .handoff-tmp/bay4-7cf8393-ref after the supply changes. Both sides of Wake and Metro matched across 72,000 ticks.
- Lemon Bay V5 release on 541b000. Checked the caldera and water, open blue belfry, folded vines and citrus, pavement and market in IAB. Both sides matched V4 for 5,400 ticks each. The isolated production build and 19 checks passed, including check-lemon-art.mjs with the pinned Three module. At 720p Balanced with 64 AI, market P95 was 17.3 ms versus Metro 17.4 ms. Three consecutive quality settings released all geometries and textures. Verified 844×390 in an iframe, no physical phone test. Preview at packages/scene/lemon-review.html#Sunset%20Steps.
- P17–18 passed the isolated production build and 20 suites, including 8,296 equipment frames, 1,169 views, 434 resource disposals and 80 muzzle checks. IAB reviewed all gear, squad and casualty models and resolved a floating pull ring, mine angle and concealed underbarrel reload. On Intel UHD A788, 1,800 frames with 63 active bots in Metro B averaged 59.50/60/60 fps at 720p Performance and 59.97/59.94/59.97 at 720p Balanced. High at 1080p measured 49.38/59.97/59.97. Keep the first slow run in the record. No phone test.
- Local weapon follow-up removes the lettering atlas and fixes sight, receiver, feed, launcher, field and smoke grenade surfaces. The same 339-view software depth check found 20 conflicting color pairs on a731949 and none after the fixes. In-browser review covered the weapon grid, reloading, aiming and launcher use. No HUD, gameplay or host API changes.
- Isolated production build and all 21 suites passed. Intel UHD A788 at Metro B with 63 bots, 1,800 frames per run at 720p and 4× MSAA. Performance measured 59.67 and 60 fps with 4 and 0 frames over 25 ms. Balanced measured 59.96 fps with 2 frames over 25 ms. See plans/global-action.md for P95 and P99.
- Published Lemon Bay V5 f2629cb and verified the public homepage and all eleven changed scripts byte for byte. The V6 release includes the ridge windmill, galleries, coastal silhouettes, waterline foam and reflections, plus Mini Game as the third destination tab. IAB confirmed Lan Party arrives at 唐人网吧 on foot with 上机 available from Toronto and Wuhan in Orbit and Walk, including a narrow 320 px check. The isolated build and 20 suites passed. Both teams matched V5 over 10,800 ticks. The 64 AI market and Metro each measured 17.1 ms P95 at 720p Balanced and released all geometries and textures. No physical phone check.
- Lemon Bay V7 release on 39f5ebb. Eight houses tagged in lemon-layout.js, static layers in lemon-masonry.js, shared damage, replay and local route repair. Verified the isolated production build in .handoff-tmp/lemon7-39f5ebb, 22 test suites including check-lemon-collapse.mjs, then the final relevant checks and Wake/Metro parity for both teams over 21,600 ticks. IAB reviewed Cottage, Cracked, Collapse, Falling and Cleared. Fixed initial culling for all-rubble batches. 64 AI P95 at 720p Balanced was 17.2 ms vs Metro 17.3 ms, all textures and geometries released. Repair matches full floods from 40 locations to 5 flags. Eight simultaneous demolitions took 83.4 and 83.6 ms on the first frame before route repair, then 49.9, 16.6 and 16.6 ms in .handoff-tmp/demolition-a/all.html. No physical phone or full balance run.
- Lemon Bay V7 shipped in 8bf19ed. Verified the public homepage and 11 updated JS files byte for byte. The V8 release dresses Lemon Court and Sail Loft with two closed shops, a stitched sail mesh, reels, harvest trays, herbs and flag mosaics. IAB reviewed Rigging, Loft, Anchor, Harvest, Court, Grove, Lemonade, Chandler and Flower Lane. In .handoff-tmp/lemon8-8bf19ed the production build and 9 checks passed including cloth edge constraints, reset and disposal. Two 60 s runs of compare-bay.mjs vs .handoff-tmp/ship-v7-39f5ebb matched all 7,200 steps. IAB 64 AI 720p Balanced P95 A 17.4 / 17.4 ms and E 17.3 / 17.4 ms before / after, zero remaining textures or geometries. No hardware phone run.
- Lemon Bay V9 release on 388d9db. IAB reviewed Harbour, Jetty, Checkpoint, Patrol, Wreck, Impact, Cracked, Dust, Embers, Slats and Sunlit. Roadside collision uses physical obstacles including 8 police cars and 12 wrecks. Corrected the initial dismount, chapel bypass and slope issues. Isolated .handoff-tmp/lemon9-388d9db, 22 checks including check-lemon-shore.mjs, 6,624 approaches and 14,400 unchanged Wake/Metro steps. Two 120 s AI runs stayed on route. IAB 64 AI Balanced P95 17.0–17.1 ms with zero geometries/textures after disposal. No phone or full balance run. See plans/global-action-lemon-bay.md.

- Lemon Bay V10 local on 02c66ce. Physical side streets and 20 targeted barriers replace 170. 12 parked vehicles, 8 masonry shells, replay and armour tested. 6624 approaches and both aprons, two 120 s Conquest runs, identical 3600 ticks per side on Wake and Metro, Steel Tide, built lazy loading and city regression passed. IAB reviewed Turnout, Salvo, Recoil, ShellHole, Through and car stages.

- Global Action · bullet flight after d130823. Shared gunfire resolves on arrival. Bot lead, live cover and incremental grid repair. See plans/global-action.md for Intel results. Release excludes optional maps under development.

- Global Action · after 8da483f. Mounted gun heat, steam, cooldown display and first-frame particle warm-up. Release excludes parallel map work. Intel results in plans/global-action.md.

- Global Action · Vehicle loss release based on 118a485. All 16 wreck variants and the crew replay are included. Warm streak, ripple and distant wing programs to prevent first-use stalls. Training, Conquest, Steel Tide, Metro, engine, rescue, ballistics, art, 56 crew cases and isolated production build passed. Intel UHD A788 at 720p, 2400 frames per preset at 60 fps with no late program links. See plans/global-action.md. Keep parallel map work separate.
