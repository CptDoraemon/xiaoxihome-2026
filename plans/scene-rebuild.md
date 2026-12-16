# Toronto and Niagara rebuild

## Active work order · overnight continuation on main

If this path is the handoff prompt, start work immediately. The user requested autonomous
implementation of this entire roadmap through review readiness, including Git commits for
each milestone. Work sequentially in the existing local checkout on `main`. Preserve unrelated
changes. Commit relevant source, plans and regenerated `docs/` locally at each verified milestone.
Do not push, publish or replace the default scene. Use only Codex's built-in browser (IAB)
for visual tests. No personal Chrome. Read AGENTS.md, this file including the latest log,
plans/3d-scene-handoff.md, plans/3d-scene-interface.md, art_concept/design_guideline.md,
relevant reference images and workspace code. The scene workspace supersedes the old external
architecture. Never edit or reuse the original scene's visual implementation.

The user explicitly requested fresh Codex sessions at roughly 30% context. After substantial
implementation progress, as context fills, update this file with evidence, remaining work and
the next concrete step. Use Codex App create_thread in the same local project with just the
absolute path of this file as the prompt. Confirm the new thread started, then stop the old
writer. Never run concurrent writers. If handoff is unavailable, keep working in the same
session. Continue until all achievable work is implemented and reviewed. Report outstanding
physical-device or other unavailable tests honestly. Avoid handoffs without progress.

**Resume here after the local northern trail commit.** Start milestone 8 with the western
station, underwater road and GO train. Continue to Niagara, life/performance and outstanding
acceptance across 1�9. Recheck the hiking views when IAB is available. Do not publish.

Local tooling on this machine when npm is absent from PATH:
`node packages/scene/check.mjs "C:/Users/yxx08/AppData/Local/Temp/xh-three-0.160.0-publish.mjs"` (pinned module
downloaded and verified during publication), `node packages/scene/build.mjs`, then
`node packages/multiplayer/scripts/build.mjs && node node_modules/vite/bin/vite.js build`.
Vite preview was serving built docs on http://127.0.0.1:4175/?scene=preview outside the sandbox.
Restart if necessary. Use `?scene=preview` for dev too. Root URL loads the original.

## Technical Preview · 2026-12-15

Continue development on `main` in `packages/scene/`. Open `/?scene=preview` in dev or production
to test the rebuild. The homepage defaults to the unchanged original scene. Test both directions
of the hero switch after loader changes. The next world milestone remains the northern hiking island.

## Starting point · 2026-12-14

The playable workspace build establishes the compass layout, travel menu, traffic and basic modes. Separate rooms, instant changes of elevation and automatic flight are temporary. A successful route check says nothing about the view at eye level. Keep each destination playable while replacing it.

Use [the design guide](../art_concept/design_guideline.md) for spatial constraints and its per-location image index. Use [the handoff](3d-scene-handoff.md) §§1–4 and 8 for behavior and [the interface](3d-scene-interface.md) for integration. Author all visuals in packages/scene. Leave the archived script untouched. Multiplayer is outside this rebuild.

## Milestones and acceptance

1. **Aerial composition and reusable rendering · in progress.** Compare the live canvas with [overview](../art_concept/overview.webp) and [night](../art_concept/toronto-overview_night-1.webp). Frame York NW, tower NE, stadium and aquarium SE, City Hall SW around the crossing. Maintain narrow channels and a readable transit ring. Check the tower tip, foreground and hero copy in both orientations. Use a shared sun, sky and haze, warm western sunset, cool shadow fill, localized night lights, blue depths, cyan shallows and directional glints. Check shoreline seams in motion. Build reusable clustered foliage, planting beds, stone edging and architectural trim. Verify these retain depth from street level and avoid per-lamp lights.
2. **Equinox and waterfront · shares phase 1 geometry.** Compare [plan](../art_concept/central_bridge-equinox-2.webp) and [profile](../art_concept/central_bridge-equinox-1.webp). Check the S deck, opposing steel arch, 22 switching cables, four open approaches, glass edges and lighting. Derive walk height and barriers from deck samples. Walk all six endpoint pairs both ways, test the rail edges and pass a boat below both raised transit crossings with the chase camera.
3. **Scale and traversal · after 2.** Match the character turnaround and action sheets. Establish door, stair, ladder and seat clearance using the clothed avatar. Match stride to speed, grips to rungs and seated hips to seats. Test camera obstruction at walls, under roofs and through narrow turns. Establish shared moving platforms and floor queries before replacing disconnected rooms.
4. **City Hall and York · after 3.** Match [civic plaza](../art_concept/city_hall_island-overview-2.webp) from above and the rink. Place all three arches outside the ice, west food stand and east flame garden. Walk through reception to the council terrace by escalator and ride each lift to its own roof. At York connect the fountain, rotunda and rear autumn garden. Confirm glass stairs precede classrooms on each wing, only outer roofs are accessible, and lake-facing parking reads charger, empty bay, silver car.
5. **CN Tower · after 3.** Match [tower profile](../art_concept/cn_tower_island-overview-1.webp) including tapered shaft and distinct pods. Walk from garden and ice cream truck through ticketing, ride a glass lift, climb to the patio and continue to the SkyPod through the opening at the shaft. Descend without clipping or teleporting.
6. **Stadium and aquarium · after 3.** Match [paired silhouettes](../art_concept/rogers_centre_island-overview-1.webp). Retract the eastern stadium roof toward home plate. Verify open sky over outfield, blue stands, playable baseball and scoreboard. West of it, model three folded roof sections, skylights and shark sign. Walk past jellyfish columns, gifts and ticket counter around the tank through the underwater tunnel to the koi garden. Check glass sorting from both sides.
7. **Transport and outer islands · after 2–3.** Sample track and vehicles from common paths. Ride a single TTC car around four connected platforms. Verify steering, reverse, boarding and safe exit. Connect the NW airport with crossed runways, terminal and control tower. Test aircraft cameras, southern ferry round trip, Centre Island lighthouse and small aircraft. Walk the northern trail and verify the cabin faces east against sunset.
8. **Western corridor and Niagara · after 7.** Follow two lanes and one GO track from the western station underwater to the cave. Inspect tunnel bends from a passenger seat. Confirm high lake flows over the lip into the lower gorge, both statues face upstream with raised palms and the reverse view shows their backs. Walk the full cave-to-summit route and return. Verify each turn, landing and lookout has headroom and edge protection.
9. **Life and performance · integrate throughout, finish after 4–8.** Add location-specific pedestrians, animals and traffic. Check path conflicts, animation distance and nighttime visibility. Profile aerial, crowded street, glass tunnel and falls on desktop and physical mobile. Record device, viewport, settings, frame times, draw calls and triangles. Compare automatic and forced quality, MSAA, upscaling, shadow refresh and 380 m fade against handoff §8. Reduce distant detail before compromising silhouettes or interactions.

## Evidence required at each handoff

- Capture actual browser views after loading, using matching camera, time and viewport before and after. Record reference filenames, visible discrepancies, changes and remaining defects. Recheck day, sunset and night. Keep unresolved items open.
- Run the geometry checks described in [the package README](../packages/scene/README.md) when changing routes. Test desktop and touch controls, interaction priority, teleport, presets, driving, flight and exit. Verify settings persistence, fullscreen callback, hidden-tab and manual pause, reduced motion, disposal and reinitialization.
- Run `npm run build:scene` and `npm run build`. Verify the generated script loads in the portfolio, static content remains readable without JS and keyboard focus stays visible. Check the console and Lighthouse. Record skipped checks explicitly. Update the interface log. Never edit generated output manually.

## Session log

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
