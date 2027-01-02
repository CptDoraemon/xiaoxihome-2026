# 3D scene interface

- Global Action · Starfall v0.18 adds changing sector standards, coastal activity, route hints, smoke and objective orders, and a navigable after-action map. Rush maps opt into squad radio and event recording. Distant infantry reuse the shared pose and low-cost shapes. The public loader, save format and multiplayer protocol are unchanged.

- Global Action · Starfall v0.17 adds coastal earthworks, five battery landmarks, impact history, optional smoke and gun presentation, acoustic regions and a victory flyout. Replay snapshots reuse immutable impact lists and the existing prop stages. Public loader and multiplayer contracts are unchanged.

- Global Action · Starfall v0.16 adds southern supply scenery, angled ravelin masonry and three gallery states using the existing replay data. The Siege, Stores, Flank, Passage and Sealed cameras are local review views. Maps can reserve one grass instance for the shared preflight pass. The loader, public API and multiplayer protocol are unchanged.

- Global Action releases Starfall (06) with five connected bastions, destructible bridges, a siege gallery, artillery and optional fallback deployment for contested Rush sectors. No change to the public loader or multiplayer protocol.

Global Action · Map selection uses up to three equal-width columns, two columns below 760 px of picker width and a single compact list below 480 px. Training Range has a shorter, full-width row at the end. This change is local to the game stylesheet and leaves the page interface unchanged.

Global Action · Lemon Bay V10 uses the shared hull solver against ground-level scenery, with 20 checkpoint barriers and 12 vehicles across both roads. Parked vehicles share one staged damage record per chassis. The eight red-roofed homes opt into shared breach geometry and a wall instance batch. IFV dust, recoil and hull marks are enabled by the map's motor pool. Replay restores visual damage. No page, loader, multiplayer protocol or weapon stat changes.

Global Action · Lemon Bay V9 uses opt-in vehicle contacts against roadside objects and buildings, moving harbour models, room lighting and timed fire effects. Terrain setup now receives the fixed mesh builder with an optional parent, and terrain environment updates can read the current match for replay and shutter state. The scene handle and multiplayer protocol are unchanged.

Global Action · Lemon Bay V8 dresses Lemon Court and Sail Loft through the existing terrain build, setup, update and disposal hooks. The sail animation follows the shared sea clock, including reduced motion. No changes to the scene handle, simulation or multiplayer protocol.

Steel Tide · Local visual update adds instanced textured straw, landmark models and rotating windmill sails. Shared close tank models include rear grilles, basket gear and light guards. The terrain uses existing setup/draw/dispose, with reduced motion and no changes to the hosting API.

Global Action · Lemon Bay V7 opts eight street houses into full demolition. The engine tracks structural damage, removes collision, refreshes cached routes and restores the correct visual layers on replay and reset. Existing shutters, upper-floor barricades and other maps retain their own damage rules. The scene handle and multiplayer protocol are unchanged.

Main scene · Mini Game is the third destination tab beside Toronto and Wuhan in both camera and travel menus. Its single Lan Party entry reuses the 唐人网吧 spawn in Wuhan and always arrives in Walk with 上机 available. It leaves the PC idle until the visitor interacts. The standard and preview entries retain lazy loading and the same host API.

Global Action · Lemon Bay V6 adds terraced studios, a windmill, sea stacks, three sloops and waterline reflections through the existing terrain hooks. Motion uses the shared environment time. No changes to the host interface, navigation or simulation.

- Local Steel Tide adds a lazy Global Action map, vehicle-only deployments and passenger repair. The public loader, scene handle and multiplayer API are unchanged.

Global Action · Shared weapon models omit lettering and separate overlapping surfaces on firearms and equipment. Loadout and HUD names remain visible. The host API is unchanged.

Global Action · P17 and P18 add first-person equipment actions and distance-based held and dropped weapon models in the lazy game. The Intel performance benchmark is a local development tool. Host controls, GPU selection in the live game and multiplayer interfaces remain unchanged.

Global Action · Lemon Bay V5 refreshes the caldera, sea, chapel, gardens, paving and market with map-local rendering. The fountain uses the existing reduced-motion environment clock. No changes to the public scene API, shared game rules or multiplayer protocol.

Global Action · Lemon Bay V4. The engine can opt into layered movement, covered blast checks and squad positions connected to street navigation. Only Lemon Bay supplies these new map options. No changes to the homepage, scene handle or multiplayer protocol.

Global Action · Ammo packs replenish up to one magazine every 2 seconds and one equipment item every 4 seconds. Both grants respect capacity and run before the pack expires at 20 seconds. The shared simulation owns these rules. The host interface and multiplayer protocol are unchanged.

Global Action · P15 and P16 add camera-local optics, muzzle lighting, heat and shell effects to the shared game renderer. High quality reuses the existing post-processing pass. The lazy entry point, host interface, player input and multiplayer protocol are unchanged.

Global Action · Lemon Bay V3 on 07a9ef1. Town maps can supply staged cover damage and finite roof slabs. The renderer, tactical map and replay read per-round damage. No changes to the host handle, homepage or multiplayer contract.

Global Action · P13 and P14 animate first-person hands, weapon clearance, movement and reload mechanisms. Visual and mechanical audio cues read the existing simulation clock. No changes to the host interface, multiplayer protocol or lazy loading.

Global Action · P11 and P12 add cached first-person firearm models and finishes inside the lazy game. Smoke obscures sight and targeting while gunfire passes through it. The homepage, host scene handle and multiplayer protocol are unchanged.

Global Action · Lemon Bay release follow-up to 0a017bf. The engine owns driver-controlled autocannon splash, two side-window LMGs, track movement, station cameras and controls. The terrain renderer takes optional surface finishes, road overlays and a minimum horizontal observer field of view. No changes to the host handle or multiplayer protocol.

Global Action · Lemon Bay is a lazy five-flag Conquest map. Its two IFVs per side use the engine's shared vehicle seats, mount cooldowns, repair and motor pool. Metro and Lemon Bay share box collisions and infantry support planning. No changes to the host scene handle or multiplayer protocol.

Global Action · Conquest previews a random faction by default. A manual selection overrides that draw until the next round. The Metro office façade now leaves the East Service passage clear in both directions. No scene handle or multiplayer interface changes.

Global Action · P10 moves terrain registration, the Wake scene, vehicle pads, air services, map artwork and practice targets behind map selection. The renderer reads the terrain descriptor from each match. Players and Bots can redeploy five seconds after death. The host interface and multiplayer package are unchanged.

Global Action · The pause dialog can toggle fullscreen on the existing scene root. During play and photo mode the game requests Keyboard Lock for KeyW in DOM fullscreen and registers a temporary beforeunload warning. Both release on pause, menus or disposal. No new host methods.

Global Action · Maps can opt into shared environment damage, outages, acoustics, impact effects, notices, visibility and model detail. Custom floors skip ocean and land allocation. These are internal map capabilities. The host and multiplayer contracts are unchanged.

Global Action · Conquest shares Bot perception, squad commands, engagement, routing utilities and tactical map projections and markers. Wake Island tactics load with its simulation. The training entry and host page do not import the shared Bot chunk. No host API or multiplayer changes.

Global Action · The game remains lazy under Wuhan. Selecting a map dynamically imports its simulation entry. The shared catalog, field queries, deployment, Conquest and round updates are internal. See [the map integration guide](global-action.md). No change to the homepage, scene handle or multiplayer API.

Global Action · Shared rescue status and progress run inside the lazy game. Maps can provide collision, floor and Bot rescue checks through `m.field`. Metro geometry separates overlapping finishes and tread decals. Route controls are development-only. No new page requests, host API or multiplayer changes.

Global Action · Conquest maps appear first in the picker. Training Range is the last button and has its own full row. Map imports and the launcher API are unchanged.

Global Action · Wake Island uses a tropical daylight palette and a 160 × 46 m carrier with one runway, an accessible cabin and two SAM/CIWS mounts. Aircraft show amber lock and red missile warnings with a steady reduced-motion option. These changes remain in the lazy game. No change to the host API, initial page assets or multiplayer contract.

Global Action · The lazy Metro module supplies optional camera culling and projected infantry detail. Other worlds keep the existing render path. The 64-player Metro stress page is a development fixture only. No host API change or new request on the homepage.

Global Action · Downed players can hold Space for 0.6 s. A border reflects the current hold. Recovery and fatal hits use the shared camera and soldier rigs. The lazy Metro module owns damaged lamps, local outages, emergency signs and debris. Station calls use the local speech preference and captions. No host API, asset request or startup change.

Global Action · The lazy Metro module owns Bot route changes, smoke use, spacing and medic decisions. The shared game synthesizes four pistol samples on demand, one per faction and suppressor option. No new assets, third-party requests, boot work or host calls.

Global Action · Metro now owns its impact rendering, directional station graphics, acoustic queries and one pooled muzzle light. Reduced motion suppresses the light. Shared infantry movement clears crouch and prone on takeoff or vault. Player pistols fire once per click with a four-tick slide reset. The picker still imports Metro separately. No new host API, network request, asset dependency or multiplayer protocol change.

Global Action · The shared Conquest deployment screen queues a respawn when the player picks an available site during the countdown. Metro generates a single station sign atlas, batches floor lighting and releases the new geometry, materials and texture when the world closes. The nine-view review page is dev-only. No additional host API, page asset or network request.

Global Action · Alliance (0) and Horde (1) use a shared local perspective for deployment, maps, infantry, vehicle identification, radar and replay. The HUD shows the player's team in blue on the left. This is internal to the lazy game with no changes to the host, multiplayer protocol or first load.

Global Action · Operation Metro adds a third English map card. Choosing it dynamically imports the indoor terrain, bots, rules, map and station graphics. The game reuses its local 60 Hz match, renderer, audio and controls. Leaving the world disposes the sign atlas and instanced scenery. Wake Island and Training Range keep their vehicle systems. No new host API, external assets, dependency or startup request.

Global Action P6 · The lazy game owns aircraft alerts, generated stereo tones, pilot telemetry, the radar and the attack helicopter's five-second pod reload. Only the training import adds the four fighter exercises, practice ship model, briefing and interactive overhead flight review. Reduced motion suppresses G shading, wing vibration, the vapour cone and automatic replay. No new dependencies, host calls or startup requests.

Global Action P5 · Only the lazy game allocates the optional HDR, temporal AA, bloom and volumetric render targets. Preset changes and teardown dispose of them. The shared renderer keeps its existing canvas size. Dynamic resolution scales the map buffers independently of the HUD. The game uses existing WebGL2 capabilities, falls back to standard lighting and retains the host's reduced-motion preference for aircraft flares. No new host API, dependencies or startup requests.

Global Action P4 · The lazy game owns the pose buffer for the killcam, squad orders and support requests, traversal, tactical map, after-action report and photo mode. The camera can render a paused match to a PNG using the existing renderer. Only the game reads its extended local settings and uses an installed English speech voice for radio replies when available. Captions remain available. Weapon recovery and heat are tracked per vehicle, seat and mount. No changes to the production host API, dependencies or homepage requests.

Global Action vehicles and respawns · All crew positions use held right-click zoom. Armed seats use numbered weapons and left click or Space. The game retains a held Space through the death screen until keyup. Auto Deploy applies to one respawn and cancels if the selected location becomes unavailable. After an automatic spawn the first click captures the mouse. The lazy game owns the new vehicle animations, procedural sound cue and jeep mirrors. Only the first-person jeep driver requests a rear render at up to 12 Hz. The casualty fixture runs on the local review page only. No change to the production host API or homepage loading path.

Global Action battlefield P2 · The lazy game owns breakable scenery, temporary ground marks, a bounded set of jointed falls, vehicle debris, weather and local Web Audio effects. All use match time and existing geometry or generated data. The reduced-motion preference suppresses falling debris animation for scenery, lightning, rain streaks and ragdolls. No new host calls, startup requests or dependencies. Eight development views on global-art.html exercise the new effects.

Global Action Wake Island P1 · The game owns a near-field wave grid, wind, grass batches and distance-based detail. The existing reduced-motion preference freezes the environmental clock. The training range retains a flat water plane. Shared building panels define doors, windows, stairs, roofs and projectile contacts. The development art page adds a scenery selector and a timed low pass. No new host API, dependencies, asset downloads or page startup requests.

Global Action infantry P0 · The map owns infantry pose interpolation, patterned uniforms, firearm variants, terrain occlusion, reflective window panes and pressure cues. Held aim returns after a magazine change. Near-miss cues use the actual seat and eye height and respect the host's reduced-motion preference. The local art page adds firearm selection, reload scrubbing, two timed infantry drills and a near-miss view. No new host settings, dependencies or initial page requests.

Global Action maritime rendering · The lazily loaded game packs water slopes into the shared noise texture. Its map owns the boat wake history, carrier radar, helm and crew details. The driver camera sits higher. All firing seats retain their original aim origins. The boat speed slider, three additional cameras and timed sea trial belong to the local art page only. No new host API, startup requests or dependencies.

Global Action fighter update · The game uses the existing aircraft batch, canopy material and HUD canvas for articulated jets and their instruments. The pilot touch layout is game-local. The optional Island Circuit and its session record belong to Training Range. No host options, new dependencies or page assets. The two additional model views and simulated touch controls are development tools.

Global Action preferences and telemetry · A game-only pause panel saves AA, look sensitivity and zoom sensitivity under `xiaoxihome.global-action.settings.v1` when storage is available. Auto follows the existing host AA value. The map owns replacement buffers. The range stores recent plate impacts in memory. Aircraft instruments, rotor animation and track detail remain in the game module. Flyover measurements run on the local art page only. No change to the page contract.

Global Action rendering and input · The Wuhan computer passes the current AA preference to the lazy game. Active maps own their multisample target and resolve pass. They release both on exit and use direct rendering if AA is disabled or unsupported. The range draws runway markings on the ground surface. The English HUD indicates mouse lock recovery and engineer launcher reloading. No public host API or dependency changes.

Global Action ballistics · Firearms test the shot against a curved path. The renderer reads muzzle positions from the existing flash instances and uses them for the near tracer. Tank and rocket sights can show the predicted impact offset. The range reports vertical misses relative to the bullseye. No host changes.

Mobile loading · The homepage positions the scene's loading status and progress bar at the top on phones, with space for the safe area. The introduction, actions and gradient stay at the bottom. Desktop and standalone scene layouts are unchanged.

Global Action maps and air defense · The Wuhan desktop still loads the game on demand. Its English map selector starts Wake Island or dynamically imports Training Range. Returning to Maps releases the active world. Training uses the existing renderer and simulation clock. Engineer tracking, SAM and CIWS are game-local. The model review page stays outside the production build. No host API or dependency change.

Global Action sights and gear · The game projects impacts through its own camera and draws handheld equipment, placed gear, rockets and grenades with its existing model batches. The equipment preview is development-only. No host interface or dependency change.

Global Action northwest landing · The carrier, its aircraft and four RIBs moved together. Red can deploy on either the A or F route. The lazy game owns its Web Audio context, local WebGL2 depth target and instanced effects. Pausing silences the sound and returning to the desktop releases the resources. The shared renderer's shadow settings, scene contract and homepage loader are unchanged.

Global Action vehicle views and zoom · Added articulated tank and helicopter models, crew views, optical glass and an animated field of view inside the existing lazy game. Ground mounts and the RIB use number keys for weapon selection and held RMB for zoom. Aircraft keep their prior input. The renderer, timing, motion preference and release hooks are unchanged.

Global Action terrain and handling · The game owns the raised carrier, shared island height grid, sights, firing effects and helicopter cockpit. The game now listens for each mouse button independently. Up pitches the nose down and Down pitches it up on both jets and helicopters. No host API or dependency change. All additions stay behind the existing Wuhan launcher import.

Global Action flight · The fighter uses the keyboard for throttle, yaw, pitch, roll and weapon selection. Space fires in the jet. After E to bail out, a fresh Space press deploys the parachute. All controls and visuals remain local to the game. No host API change.

Global Action visuals · The game owns its ocean, sky, instanced models and camera-mounted weapons. These assets load with the game, use the existing renderer and are disposed on exit. The local global-art.html review is independent of the launcher. No host API change.

Global Action airfield defense · The game coordinates C defenders, relief and pilot staging per match. The Wuhan launcher, player controls and host API are unchanged. Handoff traces run in the Node observer only.

Global Action P0/P1 · The Wuhan launcher still loads the game on demand. Blue deployments reserve seats on existing D vehicles. The HUD adds the current order and vehicle timers. Node-only diagnostics are outside the browser module graph. No host API change.

Global Action · Blue now deploys at D only. The game handles pointer lock and its hover fallback within the cafe session and releases the cursor on pause, redeployment and exit. No host API change.

Global Action · The Wuhan internet cafe desktop dynamically imports a separate Wake Island conquest game on launch. It owns its scene and input lifetime, shares the renderer and uses the existing suspend, quit and leave hooks. No change to the host API.

H04 · Preview plaza sculptures now switch mesh detail with camera distance. No host API change.

H04 · Wuhan Plaza adds a two-level atrium with powered escalators in the preview. Standard V2 and host API unchanged.

H05 · Wuhan preview adds the park bridge, south crossing and moving fairground rides with reduced motion support. No host API change.

H17 upstairs · Preview adds walkable stairs to home goods. No host API change.

Preview only · Auto quality targets 30 fps in Toronto, Niagara and Wuhan. Fixed settings and frame scheduling are unchanged. Below 27 fps for one second or 29.5 fps for two seconds, step down. At 37.5 fps over two seconds, try the next level subject to retry backoff. Standard V2 remains frozen.

H17 · Preview adds a walk-through supermarket between Wusheng and Liuduqiao. No host API change.

A4.7 · Wider Wuhan channel and longer Second Bridge in preview. No host API change.

W05 · The Wuhan preview adds a walkable first flight at the metro entrance and a separate bus shelter. No host API change.

A4.6 · Wuhan preview moves Wuchang, lengthens both Yangtze crossings and adds a second walkable riverfront. No host API change.

W02 · Wuhan preview adds Yuemachang stops, the Red Building exterior and a path to the existing tower action. No host API change.

W03 · Wuhan preview adds the old street, a pedestrian shortcut and a steamer interaction using the existing action control. No host API change.

W04 · Wuhan preview adds the Zhonghua Road landing and walkable waterfront terrace. No host API change.

H19 · Wuhan preview adds the Jianghan Customs clock and a ferry ticket interaction through the existing action control. No host API change.

Wuhan preview · Ordinary signs use menu lettering. LED lettering is unchanged. H20 adds a second flyer with a small diamond kite. No host API change.

H20 · Wuhan preview extends pedestrian and camera terrain onto the riverfront steps. No host API change.

H15 facade · Window frames, mouldings and poster offsets revised in the Wuhan preview. No camera or host contract change.

H07 bench · Preview reuses the interaction control for the shaded seat on the path to the river. No host API change.

H07 corner · The Wuhan preview uses the same triangular facade boundary for camera and walking clearance at Bagong House. No host API change.

H07 · Wuhan preview adds an optional street performance using the existing interaction prompt. The short instrumental loop is synthesised on request and stops on pause. No host API change.

H11 crossing · Narrower stairs and deck with one stone bollard per corner and open stair approaches. Preview geometry and collisions only.

H11 Xinhua · Preview uses the existing interaction key and touch button to read and turn pages. Movement exits reading. Reduced motion changes pages immediately. No host API change.

H11 dining · A two-seat table replaces the play area. Preview uses the existing interaction key and touch control to sit, inspect the tray and toy, and stand. No host API change.

H11 · The local Wuhan preview adds Jianghan Road and a walkable footbridge. Travel to H11 now faces east. The host API and standard V2 are unchanged.

H15 lift revision · Boarding and arrival run automatically after interaction. Reduced motion bypasses the ride. The open stair passage, indoor furnishings and facade remain local to the Wuhan preview.

H15 interior revision · The existing interaction control now operates the same express lift from the 1F service desk and 4F cinema. No host API change.

C12.5 · In the Wuhan preview, the existing interaction control handles fourth-floor ticket pickup, screenings, early exit and the lift. The short is rendered locally with the Wuhan scene. No host interface or standard scene change.

C12.4 · H15 adds third-floor clothing and accessory displays and a decorative photo booth. No camera access or host API change.

A4.4 · Wuhan preview now lists 31 parcels. Use H14 六渡桥与小巷 for the former H18 market with distinct eyewear, cap, phone and book counters. The south alley adds a river-facing barbecue and fried noodle cart. Alley animals share the Cabin puppy model. A lit steel arch marks the H14 entrance. No changes to the host API or standard scene.

C12.3 · The Wuhan record shop synthesizes music on demand via Web Audio after interaction. No public API change.

C12.2 · Wuhan H15 now has a continuous four-storey walk with a first-person indoor camera. No public API changes.

C12.1 · Added the H15 cinema exterior and foyer to Wuhan preview. Poster textures are requested on region creation. No public API change.

C05 / C11 · H12 has shared dot-matrix signs, folding tables and seated noodle actions. H14 adds 佐尔美时装. No API change.

C11 · H14 LEDs blink by line and stay lit with reduced motion. No API change.

C11 · H14 LED text now uses baked dot-matrix glyphs. No API change.

C11 · H14 storefront LEDs use the existing reduced-motion-aware scene clock. No API change.

C11 · Added 阿里山蜜豆冰 and replaced lanterns with LED signs and removed the overlapping barber blade. No API change.

C11 · Wuhan preview H14 adds walkable alleys, animated street life and a waiting area for the future trolley. No interface change.

C10 · Removed overlapping marquee surfaces at distance. No API change.

C10 · Added matching chip marquees at both market entrances. Updated both H09 storefront names and removed the redundant café marker. No interface change.

C10 · The preview adds H09 inspection views at the parts counter, disc box and front café seat. Reuses the walk interaction and exits on movement. No public API change.

H06 · Stairwell portraits, trim and facade updates are visual only. No interface change.

H06 · Removed the title from the language classroom chalkboard. No interface change.

Wuhan preview uses Toronto’s contact walker throughout. Middle school stairs supply only clearance and height. The player controls heading and lateral movement. No API change.

C08 · The Wuhan middle school adds a walkable spiral stair and a five-shot court game. It reuses the action button and timing meter. No public API change.

C09 · Camera distance controls shop animation and rice detail. The rear cooler is accessible from the aisle. Preview only.

C09 · Wuhan preview adds the H10 destination and a table interaction using the existing action control. Movement exits the seated view. No public API change.

H13 · Adjusted dining furniture, collision bounds and the table review camera. No interface change.

H13 · The five-storey residence now links 1F and 4F. Stair, balcony and roof interactions are unchanged. Preview only.

A4.2 · Preview changes H06 and H11 footprints and adds three dining windows to H13. Review includes a new dining view. No API or standard scene changes.

C07 balcony · The study slider now leads to a walkable balcony. Press E or use the action button on either side. Local #residence includes the facade. No API change.

C08 · Wuhan H06 uses eye level inside its classroom. Seven local #secondary views. No API or standard scene changes.

C07 update · H13 uses E or the interaction button for two-way travel between 1F and 9F and to slide the study window. Stairwell windows remain fixed. Local #residence has eleven views. No public API or standard scene changes.

C07 window · H13 has a permanently open study window and a ninth local #residence view. No input or API changes.

C07 revision · H13 walking now follows the interior stairs to the ninth-floor apartment and roof. Other floors are closed. Local #residence now has eight views. No public API or standard scene changes.

C07 · Wuhan preview H13 switches to eye level indoors. E or the interaction button inspects the desk display. Moving or travelling closes the view. Local #residence adds five views. No public API or standard scene changes.

C06 · Wuhan preview H08 uses E or the interaction button to inspect stationery. Walking into the classroom switches to eye level. Local #primary adds five views. No public API or standard scene changes.

C05 · H12 in Wuhan preview uses E or the existing interaction button to order, stir and leave. The east stall offers a food close-up. Local #breakfast adds five views. No public API or standard scene changes.

C04 · Wuhan preview details H16 street-level transit landmarks. Local #wusheng review adds six views. No new interaction or public API and no standard scene changes.

C03 · Wuhan preview replaces the Jianghan First Bridge placeholder. Local #jianghan review adds five views including Route 64. No public API or standard scene changes.

C02 · Wuhan preview details the Hanyang bend and Guishan TV tower. The local #hanyang review adds five camera positions. No new public API or standard scene changes.

C01 · Wuhan preview reuses the interaction button and E at W01 to enter and leave the fourth-floor west gallery. On entry the TV tower sits on the left third, then the visitor can look around. The local #tower review offers three views. No public API or standard scene changes.

B3 · Wuhan preview lights the bridge and river with the scene clock. Local #bridge adds a ferry-height view, time presets and frame sampling. No public API or standard scene changes.

B2 · Wuhan preview adds bridge traffic and a curb rail. The local bridge review timeline controls the passing cyclist, bus and DF4B consist. No new homepage API or standard scene changes.

B1 · Preview Wuhan now builds the Yangtze structural model on regional load. Local review adds /packages/scene/wuhan-review.html#bridge. No public API or standard-scene changes.

A4.1 · Local review records the approved frozen survey and verifies citymodechange exit and Walk reentry on desktop and portrait. No runtime API or loader changes.

A3 · Wuhan preview uses a shared terrain profile for walking and roads, separate lake levels and a climbable Moshan ridge. Local review adds profiles, a climb and the westward view. No public control or loading changes.

A2.3 · The local `/packages/scene/wuhan-review.html` uses the preview road data and a named Route 64 test mesh for map and camera checks. No new homepage controls or public API changes.

A2.2 · Preview streets and entrances now connect all 32 parcels to the ring. The two dock ramps share a surface profile with Walk. H19 and W04 arrivals face the shore entrances. Walk onto the quay and follow the ramp parallel to the original shoreline. Station entries, shelters and cycle parking are study volumes. No boarding, underground interiors or new controller methods in this pass.

A2.1 · The local preview now follows elevated southwest approaches during Walk and focuses views at local ground height. Route 64 is a moving clearance model only. No page API changes.

A1 · The technical preview uses the 06C four-island layout at one fifth of B per horizontal axis for local review. Avatar scale and movement speeds stay fixed. From the bridge, toggle Walk to see the north-up overview. Travel lists the 32 numbered study entrances plus crossings, the Hanyang bend and Tianhe. Only the lazy region owns the parcel geometry and shoreline. No changes to the page API.

M01 keeps the preview region behind the loader. The scene passes the common solar clock, lighting, shadow and lake functions to the region on demand. Toronto and Wuhan retain separate GPU resources and use the same time and quality controls. No new page options.

## Engine selection

The page reads only `scene`. After first paint it starts exactly one engine.

| URL | Engine | Initial view |
| --- | --- | --- |
| `/` or `/?region=wuhan` | Frozen V2 | Toronto introduction |
| `/?scene=preview` | V3 | Toronto introduction |
| `/?scene=preview&region=wuhan` | V3 | Walk on the Yangtze bridge |
| Other scene values | Frozen V2 | Toronto introduction |

- Standard serves `public/scene/toronto-BEZZifUV.js` unchanged from `6d16d12:docs/scene/toronto-BEZZifUV.js` (Git blob `5115a761fa34aac976529ec1f1beb37dcc301b26`). Vite copies it to docs. Preserve both this snapshot and the older unused 202612135 archive. The page adds the lab button and updates the existing credit label after V2 initializes.
- Preview dynamically imports `packages/scene/src/preview.js` (built as `assets/preview-[hash].js`). That module alone reads and clears the region query and supplies lazy travel loaders to the current engine. Unknown regions retain Toronto. The lab button exits to V2 in Explore mode.
- V3 prepares Toronto for return. Direct entry and Travel to → Wuhan skip the flight. From Pearson the destination loads at cruise or Skip. A regular preview start requests neither destination nor flight assets.
- Standalone development fixtures still use the in-memory classic build at `/scene/toronto.js`. The homepage uses the two entries above in development and production.
- Page integration lives in `src/js/scene-loader.js`, `src/templates/page.mjs` and `src/data/site.json`. Build with `npm run build`.

## Current contract

```html
<div id="3d-scene-container"></div>              <!-- the page gives it a size -->
<script src="/scene/toronto-BEZZifUV.js"></script> <!-- Standard V2 -->
<script>xiaoxihomeToronto.init('3d-scene-container');</script>
```

```ts
declare const xiaoxihomeToronto: {
  // Renders into the element and follows its size. One scene per page: a second call returns the
  // first call's promise (dispose() frees the page for another).
  init(target: string | HTMLElement, options?: SceneOptions): Promise<SceneHandle>;
};

interface SceneOptions {
  credit?: string; // Settings attribution button
  // The lab button between Pause and Settings switches modes and reopens Explore.
  previewLabels?: { enter: string; exit: string };
  onTogglePreview?: (next?: URL) => void;
  // Preview only. The flight module is independent of the destination.
  initialRegion?: string | null; // Supplied internally by the preview entry.
  loadFlight?: () => Promise<typeof import('../packages/scene/src/wuhan/flight.js')>;
  loadWuhan?: () => Promise<typeof import('../packages/scene/src/wuhan/index.js')>;
  wuhanArt?: (portrait: boolean) => string; // Resolve one image on direct entry, travel, cruise or Skip.
  stats?: boolean;                                  // FPS and draw calls default to hidden. Saved Settings take priority.
  title?: { level: 1 | 2 | 3 | 4 | 5 | 6 } | false; // HUD heading level, or no heading. Default { level: 2 }.
  keyboard?: 'focus' | 'global';                    // 'focus' (default): shortcuts only while the scene has focus or the pointer is over it.
  wheel?: 'zoom' | 'modifier' | 'after-click';      // 'zoom' (default) always zooms; 'modifier': Ctrl/⌘ + wheel zooms, plain wheel scrolls the page;
                                                    // 'after-click': zooms once the scene is clicked, until the pointer leaves it.
  font?: string | false;                            // CSS font-family for the HUD. Defaults to self-hosted Oxanium. Use false to inherit.
  loader?: { wide?: string; tall?: string } | false; // Loading-screen picture for landscape / portrait screens (portrait chosen once at start).
                                                    // No picture leaves the underlying hero background visible.
  onFullscreenChange?: (fullscreen: boolean) => void; // The scene's fullscreen button uses the Fullscreen API on the scene root;
                                                    // without it (iPhone Safari) the container fills the window and this tells the page.
}

interface SceneHandle {
  readonly startExploring?: boolean; // Preview opened directly in Walk.
  pause(): void;            // stops rendering and gameplay input. Play, settings and fullscreen remain available.
  resume(): void;           // picks up where it was
  readonly paused: boolean;
  dispose(): void;          // removes listeners, releases WebGL resources, empties the container
}
```

The scene loads the Three.js 0.160 module from jsDelivr and uses the site's self-hosted font.
The scoped `.isles` root includes the canvas, a north-up walking map and a compass.
Top left holds Exit and either camera views or Travel. Pause, Settings and fullscreen are
at top right. The lower dock selects Orbit and Walk. A separate amber hand
shows the available action. Its pulsing brackets stay still with reduced motion.

How the page uses it:
- Loads the selected scene after first paint and passes the site's loader, control labels, credit and fullscreen handler. The page honors a scene's startExploring flag or the #explore hash.
- Adds `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>`.
- The container is a full-bleed layer filling the whole first screen (`.hero .hero__scene`, `position: absolute; inset: 0`).
  The hero is `height: 100svh`,
  so the container doesn't resize when a mobile browser's address bar shows or hides; it only resizes on
  real viewport changes (rotation, desktop window resize).
- The introduction uses a passive background. The scene ignores input and hides its HUD until
  Explore My City activates the scene. Standalone scenes remain interactive.
- The page's fixed header is hidden while any part of the hero is on screen, and slides in once the
  scene has scrolled out of view, so it never covers the scene's controls.
- Fullscreen is the scene's own button. `onFullscreenChange` toggles `html.scene-fullscreen`, which stops
  the page scrolling while the scene fills the window (the iPhone fallback).
- "Explore My City" (`src/js/hero.js`) brings the hero into view and enables the scene.
  Exit at the top left or scrolling away restores the Hiking Island introduction. The hero emits
  `citymodechange` whenever it changes the `is-exploring` class.
  "Explore My Work" is a link to `#experience`, below the scene.
- Auto-pause: `scene-loader.js` calls `pause()` when the container leaves the viewport or the tab is
  hidden, and `resume()` on return. The hero's pause button (also triggered by the scene toolbar) is a separate, manual pause,
  so scrolling back doesn't undo it. Visitors who prefer reduced motion start paused.

## Requests

| # | Request | Why the page needs it | Status |
|---|---------|-----------------------|--------|
| 1 | `pause()` / `resume()` / `paused` on the resolved handle | Pause when off screen or the tab is hidden; hero pause button; reduced motion | Done, in use |
| 2 | `keyboard: 'focus'` | F and G on `window` toggled fly or walk mode while reading further down the page | Done (the default) |
| 3 | `title` option, defaulting to `<h2>` | The HUD's `<h1>` made a second h1 next to the page's own | Done (the default) |
| 4 | `wheel: 'modifier'` or `'after-click'` | The wheel over the canvas zooms instead of scrolling the page | Done in the scene; the page still uses the default `'zoom'` (auto-pause frees the wheel once the scene is off screen) |
| 5 | `stats` option | Choose whether the FPS/draw-call readout shows | Done. Removed in `toronto-202612131.js`, back in `toronto-202612133.js` with default `true`, so the page relies on the default and doesn't pass it |
| 6 | `font` option | Skip the Google Fonts request and match the page's DM Sans | Done in the scene; not used by the page yet |
| 7 | `dispose()` | Clean teardown if the scene is ever unmounted | Done; not needed by the page today |
| 8 | `insets` option for the HUD | The page's UI covered the HUD; the page removed or hid it instead | Withdrawn |
| 9 | Fullscreen button in the HUD, plus `onFullscreenChange` | The page removed its own fullscreen button; the callback lets it stop scrolling during the iPhone fallback | Done, in use |
| 10 | `onMultiplayerReady(lobby \| null)` on the handle, plus the join prompt, name tags and remote avatars | Up to 4 visitors share the scene (`plans/multiplayer.md`). The page connects and hands the scene a `Lobby`; the scene never opens a connection | Open. Handoff: `packages/multiplayer/handoff/` (xh-multiplayer 1.0.0). The page side is live and stays off until the handle has the method |

### Request 10: multiplayer

```ts
interface SceneHandle {
  onMultiplayerReady?(lobby: Lobby | null): void; // Lobby, Session, Player: packages/multiplayer/types.d.ts
}
```

The full interface, rules, an example and a test page with bots are in `packages/multiplayer/handoff/`
(regenerated on every build; send the folder as is). Any change to the interface bumps the package
version and gets a line in the change log below.

## Change log

- Global Action · Wake Island retains its six flag coordinates and carrier. D Airfield supplies Horde aircraft from deployment. C Harbor and three road bridges connect four islands. The tactical map follows the same coastline as gameplay. The review cameras are local to `packages/scene/global-art.html`. No changes to the host API, loading contract or multiplayer.

- 2026-12-19 • Niagara headwaters and maps now include the mountain lake. The 107-second tour widens the portrait view on the return. Boarding, exit and page API unchanged.

- 2026-12-19 • Rounded the helicopter exterior and integrated its canopy. No public interface change.

- 2026-12-19 • Hollowed the helicopter cabin around both bucket seats. Boarding, cameras and public API unchanged.

- 2026-12-19 • Board at the Centre Island runway beacon or Niagara helipad via E or Interact. Interact again to leave the plane, or use Leave on the helicopter. Removed Fly and Streetcar from the dock and retired the F shortcut. TTC platform boarding remains available. No change to init, lifecycle or multiplayer.

- 2026-12-16 • Preview only. Walk onto the south ferry through the open gate. Travel adds City ferry pier, Island ferry pier, Lighthouse and Island airstrip. No changes to init, the page switch or the original scene.

- 2026-12-14 · xh-scene 0.1.0. New workspace with procedurally modelled islands, transport,
  walk and flight modes, indoor transitions and an original lake shader. The public handle is
  unchanged. See `packages/scene/README.md` for the implemented subset of the handoff.

- **2026-12-12:** `toronto-261212.js` integrated with the one-argument `init`. Requests 1–7 written up.
- **2026-12-12:** The scene now fills the whole first screen with the text layered on top. Request 8 (HUD insets) added.
- **2026-12-12:** The page removed "Scroll to explore" and its fullscreen button, and hides its header over the hero. Request 8 withdrawn; request 9 (fullscreen in the scene, plus an optional callback) added.
- **2026-12-12:** Added "Explore My City" / "Explore My Work" to the first screen. The page-side auto-pause for request 1 is implemented and waiting on the scene API.
- **2026-12-12:** New `toronto-261212.js` build (531 KB, updated in place) implements requests 1–7 and 9. The page now passes `{ stats: true, onFullscreenChange }`; auto-pause and the hero pause button are live.
- **2026-12-12:** Switched to `toronto-2612122.js` (547 KB), same interface; the old `toronto-261212.js` was removed.
- **2026-12-12:** Request 10 (multiplayer, xh-multiplayer 1.0.0) added. `scene-loader.js` calls `initMultiplayer(el, handle)`, which connects only if the handle has `onMultiplayerReady`, and stops sending while the scene is paused. Handoff in `packages/multiplayer/handoff/`.
- **2026-12-12:** Switched to `toronto-2612123.js` (700 KB). It draws its own full-screen loading screen (picture, status, progress bar) until the city is ready, with the new `loader` option. The page passes `loader: { wide: '/scene/loader-wide.webp', tall: '/scene/loader-tall.webp' }` (WebP q82: 140 KB and 112 KB, from 1.9 MB and 1.75 MB PNGs) and preloads the one matching the orientation. The old `toronto-2612122.js` was removed.
- **2026-12-12:** Switched to `toronto-2612124.js` (700 KB), same interface: the touch D-pad is replaced by a move button (drag elsewhere to turn; in vehicles a sideways drag steers and holding jump brakes, then reverses). The old `toronto-2612123.js` was removed.
- **2026-12-12:** Switched to `toronto-2612125.js` (824 KB), same interface: content update (Niagara Falls water, ring-train stops repositioned with named platforms, and more). The old `toronto-2612124.js` was removed.
- **2026-12-13:** Switched to `toronto-261213.js` (843 KB), same interface: content update (Superchargers, cliff-edge walls, the cave and tunnel, lookouts). The old `toronto-2612125.js` was removed.
- **2026-12-13:** Switched to `toronto-202612131.js` (862 KB): Toronto and Niagara by foot, road, rail, boat or plane. Interface change: the FPS/draw-call readout and its `stats` option are gone, as is the `window.__ready` flag, so `site.json` no longer passes `stats`. Everything else is unchanged. The old `toronto-261213.js` was removed.
- **2026-12-13:** Switched to `toronto-202612132.js` (867 KB), same interface as `toronto-202612131.js`: content update from the scene maintainer. The old `toronto-202612131.js` was removed.
- **2026-12-13:** Switched to `toronto-202612133.js` (874 KB). Interface change: the FPS/draw-call readout and its `stats` option are back, now defaulting to `true` (a choice saved in Settings still wins). The page shows it by relying on the default, so `site.json` is unchanged. `window.__ready` is still gone. The old `toronto-202612132.js` was removed.
- **2026-12-13:** Switched to `toronto-202612134.js` (875 KB), same interface as `toronto-202612133.js`: content update from the scene maintainer. The old `toronto-202612133.js` was removed.
- **2026-12-13:** Switched to `toronto-202612135.js` (876 KB), same interface as `toronto-202612134.js`: content update from the scene maintainer. The old `toronto-202612134.js` was removed.

- 2026-12-14 • Aerial rendering pass in packages/scene. Added a shared time cycle, sky and lake lighting, updated Equinox and landmark details, and adjusted the overview lens. The desktop film offset follows the enclosing hero is-exploring class. Standalone embeds centre the view. The public init options and lifecycle handle are unchanged.
- 2026-12-14 • Equinox and City Hall exterior pass. The City Hall destination now starts inside the skating oval. Named camera selections persist until a manual orbit change or mode switch. The public scene handle is unchanged.
- 2026-12-15 • City Hall now uses world-space rooms, an escalator, two roof lifts and five Travel stops. The lift cabin uses an isolated camera layer only during transit. Restored both original loading images, orientation-based preloads and a staged progress display. The page renders a responsive picture before scene startup. The scene handles the transition to WebGL.
- 2026-12-16 • York University now uses continuous world-space walking surfaces for the rotunda, two galleries, six classrooms and both wing terraces. The Travel menu includes York interior, rooftop and garden stops. The existing Drive interaction operates the campus sedan and checks the car footprint before advancing. The public init options, lifecycle handle and responsive loading images are unchanged.
- 2026-12-16 • CN Tower now has a connected plaza entrance, glass lift, Centre Pod, patio and SkyPod. The two ladder transitions and lift work in both directions and reset when leaving Walk or selecting Travel. The public init options and handle are unchanged.
- 2026-12-16 • Connected stadium and aquarium with five additional Travel stops. E or Interact at the gate controls the roof. On the field it toggles spectating or starts batting near home. E, Space and Swing time a swing. Escape or Leave exits practice. Travel and camera or mode changes clear the activity. The tower lift now follows direct arrivals. Verified routes and roof geometry offline and sampled desktop browser interactions. Physical touch remains unverified. Public init, lifecycle and loading assets are unchanged.
- 2026-12-16 • Added a TTC loop camera, four platform stops, scheduled door boarding, separate passenger and driver cameras, and two raised passages. Departure lounge replaces the detached room. Gate 1 starts a runway departure, Fly joins the circuit, and C swaps cockpit and chase. The smaller explorer uses revised walk framing and temporary tree occlusion handling. Verified desktop and narrow previews and automated transit, airport and character checks. No public option, lifecycle, loader or multiplayer changes.
- 2026-12-16 • Preview adds Hiking Island and Cabin views from the east, a walkable forest circuit, Cabin, Pine ridge and Forest dock arrivals, and shared sky and lake solar direction. No page API change.
- 2026-12-16 • Preview adds a Mimico to Cave station GO shuttle, curved underwater road and rail, and Cave station Travel stop. E boards and exits during stops. Niagara moved west to clear the corridor. No public API or default-scene change.
- 2026-12-16 • Preview connects Cave station to the Niagara balcony, Lumi entrance and Lumi summit on foot. Niagara camera looks upstream. The detached room and summit interaction are retired. No change to the public API or default script.
- 2026-12-16 • Preview adds York students, Centre Island geese and a road shuttle, regional detail culling and scene triangle counts in the performance readout. Updated Auto quality, shadow refresh and upscaling. Vehicle interactions restore canvas focus. Public API, original script and multiplayer are unchanged.
- 2026-12-16 • Added western trail and stair progress hints to Walk, reduced the pace on that route and revised Niagara terrain. No public API change.
- 2026-12-16 • Preview ferry benches support E or Interact to sit and E, Stand, Space or movement to stand. Adjusted the speedboat seat and chase view. Public API and default scene unchanged.
- 2026-12-16 • Both preview tower ladders use alternating hand and boot contact with a side camera below the hatch and first person through it. Controls, reduced motion, public API and default scene unchanged.
- 2026-12-16 • Preview vehicle controls separate touch Brake and Reverse. The speed readout flags reverse. A stopped speedboat without a landing offers Return to marina. No public API or default scene change.
- 2026-12-16 • The preview ferry waits for the speedboat to clear its path. Leaving a boat in the crossing returns it to the marina. Unobstructed timetable and public API unchanged.
- 2026-12-16 • The preview streetcar waits when the sedan blocks its path. Leaving the sedan on or close to the tracks sends it back to York parking. No public API change.
- Preview moves Hiking Island northeast. Walk → Travel → Pine ridge looks southwest toward Toronto. No API change.
- Niagara moves southwest with the connected road, shuttle and GO railway. GO keeps the 18 s dwell and scales travel time with distance. The old 84 s cycle no longer applies.
- Fly now follows the Centre Island tour. E at Island airstrip starts it. Gate 1 offers boarding during a parked jet’s 12 s stop. Red and teal jets alternate with a 10 s absence, returning the viewer to Airport after departure. Public API unchanged.
- York car park now exits directly north. Revised chase clearance and lamp halo scaling, stadium player avoidance and selected architectural faces. No public API changes.
- Boat and rider bank together with reduced-motion support. Both raised crossings keep chase view. Equinox uses a bow view. Adjusted cave turnaround clearance. No API change.
- Preview adds Pine ridge and Falls telescope lenses, cabin rest and bench views. E or Interact enters. Movement, Space or the exit action leaves. Travel locks while resting, viewing, riding TTC or moving in a lift or ladder. Public API unchanged.
- Preview uses compact landscape hero CSS, coarse controls, mode-specific HUD, Settings focus restoration, interaction and reset hints and 0.6/0.8 car/boat exit thresholds. The preview still uses the same public API and original homepage default.
- Preview warms shader programs and textures, handles WebGL loss and restoration, guards against reversed startup timestamps and culls distant signs. The HUD counts full-frame submissions. Its title includes buffer sizes, actual requested MSAA capped by renderer support and resource counts.
- Preview adjusts both City Hall roof arrivals, summit framing and parked-car clearance. Sedan shows estimated charge and range and charges when stopped near the York or cave charger. No public API change.
- Preview camera presets ease between orbit targets, wheel and pinch zoom toward the pointer, and the island and airport have adjusted framing. Reduced motion slows the water. Updated Niagara mist, banks and night light. No page API change.
- Preview loader handles slow engine startup, failed graphics initialization and retry. Preview navigation retains a return link on failure. Compact portrait preview intro keeps both actions visible. No changes to init signature, archive or multiplayer.
- All preview menu trips now run a 1.6 second light-column transition unless reduced motion is enabled. Escape returns to orbit. Added walk and ride location labels and vertical telescope aiming with arrows. No change to external options or handle.
- Preview adds Ice cream truck, Fountain bench and Island bench Travel stops, seating at Equinox and more plaza benches, and closer collision checks around planting, skaters and students.
- Moved the aquarium planting away from the southeast Equinox approach. Verified all directed bridge crossings through the preview keyboard handlers.
- Preview rink reflections now run at half the scene buffer dimensions, with local layer and distance culling. Lake and sky share sunset glow. No API change.
- Preview CR92OaSc adds two-stage spatial upscaling at reduced resolution and a shared 380 m distance fade with reversible layer culling. No public handle changes.
- Preview B6YUnAwF brings the northwest airport and northeast Hiking Island closer to downtown, shortens the airport bridge and reframes Pine ridge. Travel names and public API unchanged.
- DQbuUzgK opens at Cabin, updates the two northern islands and fixes apparent sun size across orbit zoom. No handle changes.
- DtS9uLcK adds six economics lectures at York, animated fountain pigeons, more Canada geese and varied skating paths. Cabin remains the preview opening. Public API unchanged.
- BgAmazgd rearranges the cabin furniture, adds Nikon gear and animated fire, and moves the indoor arrival clear of the back shelf.
- BYQFNBet replaces Forest dock Travel with Deer meadow and retains the cabin jetty.
- CCeoXIqZ moves the airport halfway toward the downtown shoreline and replaces its approach and TTC junction. Flight and Travel controls unchanged.
- uljzMfjv adds Campfire Travel, animated portal effects and repeat-on-hold jumping, slows the running cadence, removes rabbits and keeps Auto quality on first drag. Updated handoff §§3 and 8.
- CGhO_Ekq revises the running pose with earlier heel recovery and a lower forward swing. Speed and inputs unchanged.
- Preview adds Hot dog stand travel and open lake tunnel portals. No handle changes.
- Preview opens on Hiking Island. Airport jets use western thresholds and turn before boarding. Canvas loses full perimeter highlight.
- Preview uses the standard puppy model with rug naps and porch visits. No changes to the archived script.
- Centre Island cockpit camera now uses the cutaway tour plane. Jet windshield follows a new nose profile. Controls unchanged.
- Hiking Island opening adapts to aspect ratio and a more northerly island position.
- Preview lake tunnel uses shorter underwater visibility and soft surface light. The Niagara portal stays visible from Lumi trail.
- Preview cabin camera and lenses have no lettering. No API change.
- Preview now applies exponential attenuation beyond the tunnel glazing and animates fish separately. Controls unchanged.
- Underwater daylight now filters through scattered moving surface patches without a visible solar disk. No control changes.
- Preview council chamber and terrace stops now face the east landing route with wider chamber doors.
- Preview only · BuWtyIxS expands four downtown shores, adds contrasting pedestrian paving and improves chase camera clearance. Updated landmark, TTC and Travel positions. No public API or default scene change.
- Preview CCnie3q9 prepares the downtown skyline and rink behind the loader before init resolves with Hiking Island selected. No change to the controller or original scene.
- Rounded HUD BS79NImm integrates the page pause and intro actions, moves Exit Technical Preview to Settings and defaults the performance panel to off. Self-hosted Oxanium, compass, map and contextual action added.
- DIyhT4Ua is now the default scene. Removed the preview switch and query parameter handling. The controller and fallback behavior are retained.
- Walk button and G enter from the current camera through a satellite view before following the character. Reduced motion skips it. No public API changes.
- December 17 · The rebuilt scene remembers Settings → Pace (Walk, Jog by default, Run). Hold Shift or slide Move upward to run temporarily. Existing page and controller APIs unchanged.
- December 17 · Gameplay surfaces suppress touch callouts and native dragging. Movement, jump or brake, reverse and camera input track independent pointers. No page API changes.
- December 17 · Explore My City enables the HUD and controls. Exit restores Hiking Island. Walk starts outside the rink with a flock that scatters on arrival. Standalone scene API unchanged.
- December 17 · Mobile intro now sits near the bottom. Walk, Jog and Run speeds are 1.9, 3.4 and 4.8 m/s. Walkers sidestep obstacles and powered vehicles steer clear on contact. No API change.
- December 17 · On-foot input always runs at 4.8 m/s. Removed the Pace setting, on-foot Shift modifier and Move slide gesture.
- December 17 · Niagara camera now frames the mountain valley. Travel includes Mist walk, Suspension bridge, Forest trail, Falls overlook and Mountain lookout. The telescope excludes the foreground deck. No page or controller API changes.
- December 17 · Niagara frames Lumi and Lulu on opposite sides. Travel adds Lulu lookout. Lumi entrance and summit coordinates follow the relocated statue. Controller API unchanged.
- December 18 · Lulu and Lumi resculpted as low-poly capybaras. Lumi's stairs, entrance and summit are unchanged. Lulu lookout moved northwest and lowered to keep the raised hand in view. Destination names and controller API unchanged.
- December 18 · The decorative page poster is inert during load and removed on successful init. Failure keeps the fallback. Scene API unchanged.
- December 18 · Board GO uses the upper front window in either direction. Drag to look around and exit at the platform. No controller API changes.
- The page disables Explore My City and shows Loading city… until scene.init resolves. Failure leaves City unavailable disabled. The scene API is unchanged.
- The City Hall ferry pier now follows the curved road edge. Boarding and the scene API remain unchanged.
- CN Tower has a wider entrance, updated plaza and new camera framing. Existing travel names, lift and ladder interactions and public API are unchanged.
- SkyPod has a smaller footprint and a side landing for the ladder. The same climb and descend actions remain available.
- Shorter SkyPod roof and floor trim retain the same travel and ladder destinations.
- Aquarium roof seams and fascia now share a single shell. No interaction or API changes.
- Orbit adds Lake skyline and allows low water-level views. Walk uses a 52° outdoor chase and 78° indoor view with automatic doorway transitions. Existing public methods and controls are unchanged.
- Drive Model 3 at Car park. The HUD displays battery percentage and remaining simulated range, with automatic charging and cable feedback at both Superchargers. No controller API change.
- Model 3 tires have taller sidewalls. Wheel travel and driving controls are unchanged.
- Model 3 now uses a uniform 90% scale. Driving and charging controls remain unchanged.
- The Mimico tunnel road now joins the TTC loop with curved shoulders and a graded pedestrian link to GO. No changes to controls or public API.
- Mimico tunnel retaining walls now extend below lake level with a flush top edge. No API changes.
- York University arrival looks toward the new entrance and clears the fountain rim. Vari Hall seating and facade refreshed. Same destinations, controls and public API.
- Vari Hall has continuous floor surfaces on all three levels, a reference-based York U badge without side banners and a calculus board covering derivatives and integrals. Public methods unchanged.
- York fountain birds feed in scattered groups and fly between paving patches. Reception uses the facade U mark. Updated the Canadian flag and canopy camera clearance. No public interface change.
- Niagara keeps the Lumi summit Travel stop on an open tangerine deck reached by seven flights. Interact on the suspension bridge opens Falls panorama. No change to the host API.
- Lumi summit remains an outdoor Travel stop on a smaller fruit with a single leaf. No host API change.
- Walk Travel to shows the 14 landmarks shared with Camera views. Detailed stops remain in the hidden walkthrough selector. An unavailable E action no longer displays a notice, including blocked vehicle exits. No host API change.
- From the Toronto approach the lake tunnel glass renders water whenever the elevated chase view includes the portal. No controller API change.

- C24.2 · Preview only, adjusted the bronze figures at H04. No host API change.

- H01 · Preview adds Financial West and a walkable bank lobby. Standard V2 and host API unchanged.

- H01 · Preview bank branch signage updated. No host API change.

- H02 · Preview adds Xibeihu waterfront paths and animated ground jets. No host API change.

- H03 · Preview adds the Financial East office skyline and plaza. No host API change.

- C28 · Preview adds Tianhe terminal, apron and bridge. Airport teleport faces the indoor flight beacon. No host API change.

- C29 · Preview replaces the Second Yangtze Bridge study deck with illuminated twin pylons and cable fans. No change to the ring alignment or host API.

- C30 · W07 preview adds the Second Bridge park and cycling path to East Lake. No host API change.

- C31 · Preview replaces W06 study volumes with two residential exteriors and a public garden link to the East Lake path. No new interaction or host API.

- C31.1 · Preview W06 uses the existing interaction button for the two-way lift and roof bench. First-person studio, balcony and exterior stairs. No host API change.

- Wuhan preview Walk now uses the full upward drag range. Chase distance, Orbit and the host API are unchanged.

- C31.3 · The apartment is now in W05. The residential teleport leads to the street entrance. W06 and W07 are two entrances to the same park. No host API change.

- Preview · Shared Yuemachang stop, two timed arrivals, pastry shop frontage, W05 floor and terrace corner clearance. No host API change.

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

## Equinox and aquarium

- Walking camera clears low railings and benches and rises gently on Equinox. Aquarium north panels echo the south facade. Separated the roof edge, tank glass and shelf surfaces. No page API changes.

## 汉口行动 · local update

- Existing lazy café game adds local-only profile storage (xh.hankou.v1), equipment, AI and feedback. No changes to host controls, relay, or the public scene API.

## CN Tower walk-in lobby

- Walk through the south door in both directions. The lift and ladders retain Interact. Removed the suspended arrow and exposed shaft end and moved a planter clear of the counter. No page API changes.

## Hankou Action controls and movement

- Local game uses one aiming reticle with or without mouse lock, a steady run pose, revised bot pathing and updated yard cover. No audio or page API changes.

## Aquarium north entrance

- Added the matching outward-facing shark and two-line sign above the glass tunnel at the koi garden. No page API changes.

## Rogers Centre roof

- Followed the dome curvature on the underside and separated nested edges and diagonal joints. Roof controls and page API unchanged.

## H10 shop corners

- Separated the fried rice shop sign and wall edges, capped the nearby awnings. No page API changes.

## Field Notes HUD

- Toronto and Wuhan share the paper and ink theme for exploration controls and menus. Load the two notes WebPs from /scene/ and the self-hosted Caveat font from /fonts/. No host API or navigation changes.
- Removed the mode group outline on canvas focus and the simulated map folds. Gave handwritten location names extra space for slanted letters.

## Wuhan walking map

- The existing destination button shows Wuhan geography during walks. The Wuhan module supplies the layer on entry, and Toronto restores its original layer on return. No host API changes.

## Zhongshan Park Ferris wheel

- Walk to the unsigned platform inside Zhongshan Park. The park remains the travel destination. E boards or exits, C or the jump control switches views. Reduced motion offers a stationary summit view. No host API changes.
- Hollow cabins now have a bench, floor and rails. The carousel moved north of the path. No menu changes.
- Zhongshan Park uses connected stone paving between the gates, lake bridge and rides. No API changes.

## Hankou apartment seams

- H13 shares the entry partition between the fourth-floor interior and landing. Terminated roof rails at the stairwell and separated slab edges from the facade. No API changes.

## Hankou Carrefour facade

- Continuous corner returns and matching facade bands surround the existing entrances. The upper camera respects the perimeter walls. The north stair cutout stops inside the facade. No host API changes.
- Both doorways use tread-mounted rails. Shelf decks meet the backboards without overlapping their end faces.
- The upper showroom has continuous interior shading and camera clearance for the entire near plane, including wide views. No changes to host controls.
- Carrefour uses a continuous camera ramp over the stair treads and direct wall limits upstairs. Display appliances and two-tone floor tiles remain decorative. No control changes.

## Hankou ground

- All 19 Hankou parcels use a single terrain surface with locally drawn paving and planted verges. The park, market, stepped commercial entries and river terraces retain their structural surfaces. No changes to navigation, collision, multiplayer or the host API.

## Wuchang ground

- W01–W12 draw paths and planting on the original island terrain, using the same paving material as Hankou. The lake and metro openings, raised timber boardwalk, cycle route and travel destinations remain intact. Steps follow the transverse slope. The Zhonghua Road directions post and its collision footprint now sit between the two waterfront planters. No host API or control changes.

## Moshan waterfall and ravine

- The waterfall overlook joins the level section of the eastern footbridge. Its travel destination moves 1.025 scene units north with the deck. The guardrail footprint leaves the turn open and blocks the outer edges.
- The two slopes descend to the existing lake through rock shelves. The hill paths, lift and spillway remain in place. Local review cameras are available at `wuhan-review.html#moshan-bay`. No host API or control changes.

## Wuhan road traffic and water

- Shared traffic updates coordinate the two coach services, six ring vehicles, the Qingchuan taxi and the cyclist. Boarding still uses the existing stops and camera controls. Journey time now includes queuing and giving way. The taxi turns north of Carrefour, the trolley follows its own approach in each direction and the cyclist clears the Second Bridge exit.
- Distant bicycles retain their frames and riders. The fleet has distinct sedan, hatchback, taxi and covered three-wheeler bodies.
- Short, world-aligned water triangles span the city and transition to the original horizon. The river level, lake levels and control interface are unchanged. The local review includes `#traffic` and `#river-motion`.

## Wuhan breakfast stall

- At H12 the second interaction starts three lifts and releases with chopsticks over 3.6 seconds. The seated meal uses the same strand model for a smaller bite. Reduced motion completes the mixing step immediately.
- The serving, seating and exit controls and page API are unchanged. The local Wuhan review has a `#noodles` close-up.

- Steel Tide local preview adds 33 destructible targets, broken bridge routing, structural replay and a Cannon hit control in steel-review.html. No changes to the homepage init options, archived script or multiplayer protocol.

- Steel Tide 720p demolition review on Intel UHD A788. Shared structure animation caches rotation inputs and skips unchanged layers. The demolition option is local to metro-stress.html and check-intel.mjs. No change to the public scene interface.

- Steel Tide local inspection adds Skirt, Tracks and Breach to steel-review.html. Terrain updates and disposes tread history inside the existing scene lifecycle. Shared close tank models add moving dirt, skirt wear and a carbon-darkened muzzle. The homepage and classic script interface are unchanged.

- Steel Tide adds the Span, Impact and Grove local review cameras, weathered girders, bounded terrain blast marks and drifting leaf, dust and smoke effects. No homepage API or protocol change.

- 2027-01-01 · Steel Tide autumn effects published at ba670bd. Subsequent local changes cover bridge durability, AI air attacks, tank ground contact, ramp clearance and gunship gunner AP using the existing hit marker. No change to the host interface or multiplayer protocol.

- Steel Tide after 628e15c · Local turret basket and HMG tracer rendering corrections. No changes to damage, host API or networking.

- Steel Tide after 47ecc32 · Closed autumn crowns, inset stairwell windows and segmented glazing. No changes to host API, collision volumes or multiplayer protocol.

- Global Action — gunfire now resolves on arrival, with observed-motion lead for bots and incremental navigation updates after cover breaks. No host API or multiplayer message changes.

- Global Action · Vehicle barrels redden with heat and vent on lockout. The sight shows remaining cooldown. No host API or multiplayer protocol changes.

- Global Action · Eight vehicle types now have two destruction sequences each, GPU sparks, flames, a crew camera and a replay ending. Vehicle maps warm the impact, ripple and jet programs on first draw. Host and network interfaces are unchanged.
- Global Action releases First Light (05), a lazy-loaded carrier map with paired Rush objectives, helicopter insertion, SAM batteries and continuous interior combat. Shared keyboard and touch controls support held interactions. No host or network API change.
- First Light v1.8. The shared assault flight follows seeded approaches and the selected soldier to eye level. Assault ladders use movement and free look. Carrier routes now include watertight doors, switchback stairs, a return to the flight deck and a two-way deck lift after the bridge. No host or network API change.
- First Light v1.9. Carrier lift indicators and spatial chimes, independent bridge circuits and rotor wash across the deck edge use the existing game canvas and audio context. The map prepares the flare audio buffer before the first SAM engagement. No host API, multiplayer or page loader changes.
- First Light v2.0. Shared lift requests and boarding routes let both teams use the deck lift. Hangar cover, persistent damage, power loss, flyback and escort wakes use the existing scene and audio context. Flight scenes prewarm reflective glass. No host API or multiplayer changes.
