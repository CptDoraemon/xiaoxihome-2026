# Global Action

## Integrated GPU performance tests

At **1280 × 720 on integrated graphics**, Performance must sustain 60 fps. Balanced has a 30 fps floor and a 60 fps target. Investigate regressions above the floor. Review P95, P99 and intervals above 25 ms alongside the average. At 1920 × 1080 High prioritize visual detail, allowing a lower frame rate.

Use the integrated GPU for Global Action performance and stress tests on every map. From the repository root on this Windows host, run `node packages/scene/check-intel.mjs .handoff-tmp/equinox-three.mjs bots long performance` and repeat without `performance` for Balanced. The benchmark checks the actual WebGL device ID against the Intel adapter. Report unverified runs explicitly and list discrete GPU results separately. The [test procedure](../../../../plans/global-action.md#集显性能测试) covers the low-end baseline, quality presets and frame-time reporting.

## Shared engine ownership

All reusable Global Action behavior belongs in the shared engine, even when the first use is on a single map. Move common logic into the engine before extending it to another map. Keep map data, scenery, tuning and unique events in the map modules. Register lazy entries in `maps.js` and expose capabilities on the match's `field`.

See [the map integration guide](../../../../plans/global-action.md) for the contracts and seeded comparison command. Run `node packages/scene/check-engine.mjs` from the repository root to exercise the catalog, deployment and a small synthetic field.

### Map boundaries

Only the catalog links to map entry points. Keep static imports in the direction from maps to engine. Shared modules must work before map selection. Register a unique coordinate band in the lazy map module, including band zero for Wake. Store mutable state on each match.

Supply `m.field.terrain` for rendering. Use `customGround` for a custom floor, `site` for a flat platform or `water(T)` for custom shores. Pads provide direction, route, faction restrictions and priority. Maps can supply `airService`, `backdrop`, `routeGoal`, `plan` and `hud`. Practice entries expose `practiceMode` for setup, briefing and review. See P10 in [the integration guide](../../../../plans/global-action.md).

Run `node packages/scene/check-engine.mjs` for dependency boundaries, lazy initialization, vehicle services and respawn timing. After a build, `node packages/scene/check-global.mjs --built` checks the generated chunks.

### Bot integration

Use `squads` to build orders and `field.nav.next(actor, goal)` to route infantry. The engine calls `think` for both teams. Maps can supply `field.ai.plan` for special actions. Keep vehicle dispatch, routes and objective weights with the map. Keep reusable perception, combat, steering, cover and support in the engine. See the P8 section in [the integration guide](../../../../plans/global-action.md).

Run `node packages/scene/check-bots.mjs` for the standalone Bot checks and `node packages/scene/compare-conquest.mjs <reference-root> 300 1234` for a 60 Hz comparison with an earlier build.

### Environment integration

Use `destruction` and `outages` for match state, `materialEffects` and `acousticPath` for surface and room responses. Share the same breakable object across collision, navigation, visibility and decals. Keep visual damage that does not change movement in the instance batches.

Maps can supply `terrain.setup`, `terrain.visibility` and `terrain.draw` independently. Use `customGround` to skip water and land allocation. Pass only opaque box cores to `occlusion`. See P9 in [the integration guide](../../../../plans/global-action.md). Run `node packages/scene/check-environment.mjs` and use `depthAudit` from `packages/scene/depth-audit.mjs` to check for overlapping faces during development.

## Local review

Run `node packages/scene/check-weapon-depth.mjs <path-to-three-r160.mjs>` to check for visible, differently colored coplanar faces on weapons and gear. It samples first-person actions and side views of shared carried and dropped models. Check movement in both review pages as well. Keep model names in the loadout and HUD, off the meshes.

Use `kit-review.html` to compare Kit and Use, scrub Phase, trigger the C4 remote with Detonate or compare Squad and Drop. The latter views use the same third-person models as live soldiers and casualties. Run `node packages/scene/check-kit.mjs <path-to-three-r160.mjs>` for capacity, weapon identity, placement, handling, detail transitions and disposal.

Open `armory-review.html?high` to scrub Shoulder through the scope transition or Burst through firing and cooling. The normal page uses the direct render path. Run `node packages/scene/check-optics.mjs <path-to-three-r160.mjs>` to check both orientations, the two launcher sights, heat, impact sounds, interrupted bolt cycles and flash occlusion. Use the same sight radius for the HUD and first-person geometry. Keep heat and brass in presentation state, independent of combat RNG and ammo counts.

`armory-review.html` also has an Empty toggle, a Phase slider and Play once. Compare a partial and an empty reload, scrub Cycle after a shot or preview the stance changes. The grid uses the same normalized time for every weapon. A single gun plays at its original speed. Run `node packages/scene/check-handling.mjs <path-to-three-r160.mjs>` for pose, cue timing, cancellation and ammo conservation checks. The presentation must never grant ammo, delay input or change the aim ray.

Open `armory-review.html` for a grid of the twelve first-person firearm configurations in the training range. Select a weapon to inspect a full frame, select it again to return to the grid, or scrub Reload to inspect the feed and sight. The shared receiver models use camera-local coordinates. Keep their visual offsets separate from `gunPath` and combat timing. Use `metro-stress.html?high&fullhd` to exercise the player model with 63 other soldiers and fixed resolution.

Conquest draws a team once per round. The default Random option previews the resolved team, spawn sites and vehicles. Switching back to Random restores the same draw. Redeployment keeps the actual team locked. Use the A east and To A views in `metro-review.html` to check the East Service doorway from both sides.

Launch 全球行动 on the Wuhan internet cafe desktop. The standalone development page is
`/packages/scene/global-review.html`. Add `?metrics` to check module requests, frame rate,
the 95th percentile of the most recent 300 animation frame intervals, and the
renderer’s live geometry and texture counts during launch and teardown.
Use `?touch` on this page to exercise the touch buttons with a desktop pointer.
Use `?casualty&touch` on Wake Island and click Down player to simulate a
held Space press across the downed and respawn screens. The status line
counts deployments, unconsumed Space events and page scroll distance.
In this fixture Save PNG decodes the image and displays its dimensions and
byte count instead of downloading it. End round opens the after-action report.

The **Wake Island scenery** selector in `global-art.html` includes all six landmarks
(`#village`, `#north`, `#terminal`, `#aid`, `#fuel`, `#beach`), a furnished room
(`#room`), stair landing (`#roof`), hangar (`#hangar`), elevator and deck crew
(`#lift`), catapult (`#rail`), roadside (`#grass`) and shoreline (`#surf`).
Use Animate scenery to watch a five-second sample or select Island (`#island`)
and Run flyover for a repeatable low pass. These controls are development-only.
The vehicle fixtures include Driver, Suspension, Bogies, Breech, Cyclic, Rotor
and Vortices. Helm and Run sea trial show the boat responding to a turn.
Open `global-art.html?high#flares` for the fighter or `?high#decoys` for the
gunship. Animate scenery replays the flare salvo. Compare `?high&msaa#island`
with `?high#island` on the same flyover. Add `&dynamic` before the hash to
allow resolution changes. The status line reports the active effects and scale.
The parked aircraft and tow tractor are scenery. The deck elevator stays flush.
Wake's 160 × 46 m carrier has two jets on one 20 m runway and a walk-through cabin below the bridge. Follow the
yellow thresholds between the lockers and communications consoles. Review
`#carrier`, `#cabin`, `#bow` and `#stern`. Both end mounts use SAM and CIWS.
Aircraft show amber edges during tracking and red for incoming missiles.
`#lock` and `#missile` preview the edge effects in the fighter cockpit.
Wake waves displace the water mesh visually and leave boat handling unchanged.

For local battlefield effects use **Breach** (glass, tree, rails and a blast),
**Tracks** (treads and scorch), **Damage** (armour panels through secondary
explosion) and **Tumble** (a jointed fall and dropped rifle). Use Animate
scenery to replay each sequence from the start. **Cloudy**, **Storm**,
**Lightning** and **Dusk** sample the ten-minute Wake cycle. Training stays clear.
Reduced motion hides lightning and falling rain and skips the physical fall.
These fixtures are silent. Play a match for spatial audio.

For a local art review open `/packages/scene/global-art.html`. The review
cameras use posed troops and vehicles, including a Horde airfield to
show both helicopter models. Use Hull, Hills, Reflex, Scope, Boat fire and
Burst for the carrier waterline, elevations, optics and muzzle effects.
Inspect Type 98, M1A2, Tank sight, HMG, Gunship, Transport, Cockpit, Door gun and Air defense
for close vehicle views. Rifle, Reflex, Scope, Burst, Tank sight and HMG have Zoom in
and Zoom out controls using the live lens animation. Blast, Wreck, Splash,
Downwash and Reload show posed frames of the live effects. In Equipment
(`#gear`), select one of 16 items and press Use for the action animation.
Try Zoom in with Binoculars or a launcher. Scrub Launcher reload to check
the tube swap. Range flyover (`#range`) moves in one-metre steps at 335 m
to inspect the runway and helicopter pads. Run flyover repeats a five-second,
400 m pass and reports mean and p95 frame intervals and peak draw calls.
Jet cockpit (`#jet`) shows the instruments in a banked turn. Landing gear
(`#jetgear`) lets you switch aircraft and scrub takeoff clearance from 0 to
30 metres. Bridge shows the carrier island. Wake and Helm run a five-second
sea trial at the selected speed. Rifle, Burst and Reload allow firearm selection.
Scrub Reload progress or play the entire cycle with Reload weapon. Squad and
63 soldiers run five-second pose and frame-time checks. Near miss shows the
peripheral cue from a passing round. The preview does not run a match or change starting ownership.
The live desktop and homepage never import it.

The game owns its Three scene, UI and simulation. Only the desktop may import its entry,
and only in the launch handler. It borrows the existing renderer and clock. Do not start
a separate rendering loop or dispose the shared renderer in the game.
Auto follows the city AA setting for a map-local WebGL2 multisample target. It requests
up to 4 samples, or 2 on touch devices and above 2560 × 1440 pixels. Unsupported
devices and AA Off draw directly. Returning to Maps disposes the target.

## Map selection

The shared faction module assigns ID 0 to Alliance and ID 1 to Horde.
Keep equipment, spawn points, tickets, AI orders and objective ownership
indexed by those IDs. Use the selected faction for preview colours and the
local player's faction during play, spectating and replay. Friendlies appear
in blue on the left of the HUD, enemies in red on the right. Neutral flags
are white. Vehicle stripes follow the crew, falling back to the original
model when empty. The Wake test runner retains its historical JSON keys.

Pick Wake Island for combined arms, Operation Metro for infantry Conquest or
Training Range for solo practice. The picker has no countdown. Escape → Maps
releases the current world. All three simulation entries load on selection.

### Operation Metro

One player joins 63 bots on the existing 60 Hz simulation. Alliance starts at
Offices, Horde at Tunnel. All three flags start neutral. Use the west stairs
or either escalator between C (Platform) and B (Ticket Hall). Three entrances
link B and A (Café Street). East Service connects C and A directly. West Alley
leads from Offices to B. After one team holds B for four minutes, explosives
can open the striped wall on its north side. At minute nine the station
switches to emergency lighting for 30 seconds.

Each team starts with 1,200 tickets. Holding two or three flags drains the
opponent by 10 or 30 tickets per minute. Redeploying costs one ticket. A
revive is free. At 30 minutes the higher remaining ticket count wins.
Select HQ, a safe friendly flag or a teammate. Auto Deploy rechecks the site.
While dead, Spectate opens six fixed views. Press C to cycle and Esc to return.

`metro-data.js` defines the layout, spawn pads and tuning parameters.
Northing is (150 − s) × 4/3 to preserve the reference sprint times at 8 m/s.
The floor heights are 3, 9 and 15 m, with a raised gallery on Café Street.
The match owns its navigation cache, panels, event log and statistics.
All decisions run locally. The map makes no network calls.

Route signs label Café Street as L0, Ticket Hall as L−1 and Platform as L−2.
Recon screens an attacking stair with its own smoke grenade. Squads can
divert to another entrance on casualty reports, suppression or congestion.
An available medic claims one patient and checks cover at the casualty's
standing height again before using a charge. Player orders take precedence.
HUD arrows compare floor heights. The map marks the breach point and then the
open shortcut. Nearby shots and footsteps use the current cover and height
difference. The station shares a single muzzle light and one damped echo bus.
Reduced motion disables the light. Bullet marks last up to 24 seconds with
separate limits of 24 local and 72 remote hits. Removed panels lose their marks.

Use `/packages/scene/metro-review.html` to inspect the twelve static views
in the local dev server. Emergency lights, Damage, Map, Impact and Blast toggle
test states without starting a match. The station shares one generated print atlas.

### Training Range

The range opens at the firing line with six plates from 25 to 300 m. The 75 m
plate moves. Press B to select a class, equipment side, launcher and station.
Choose the firing line, tank, jeep, air defense, fighter, attack helicopter,
transport helicopter or patrol boat. Deploy starts a fresh session. T resets
the same station, targets, stats and ammunition. M or Tab shows the range map.
There are no squads, ticket costs or match timer. Destroyed targets return after
five seconds. In free practice, death or leaving the area restarts the station.

After a direct hit, the firing line shows a shot group for six seconds.
Each plate stores its last ten impact positions. Gold marks the latest hit.
Spread is the distance between the two furthest hits. A moving plate carries
its own group. Splash damage may score a hit but does not add a mark.

For anti-air practice choose Engineer and Anti-air at the firing line, or
choose Air defense. Both start facing the moving helicopter. For flight
practice take off straight ahead on runway 36 and fly through five rings.

For a timed flight, press B, choose Fighter and select Island Circuit under
Flight course. Pass the nine gold gates in order, turning left around the island.
The blue ring shows the next leg. Follow the chevron and the height difference
in the top bar. M shows the numbered route with crossing directions.
The clock runs from the first crossing to the ninth and stops while paused.
T retries the course and keeps your best time until you return to Maps.

Four additional Fighter drills start in the air. Under Flight course, select
a drill, Deploy and choose Start flight when ready.

- **Missile evasion** launches two SAMs. Wait for MISSILE before using X.
  A lock alone does no damage. Check the flare cooldown before the second wave.
- **Dogfight** has a moving enemy fighter with a repeatable flight path and
  return fire. Bring the crosshair onto the small mint lead circle with the
  cannon, or keep the red tracking box centred to lock with air-to-air missiles.
- **Precision bombing** starts with slot 3 selected. Hold level and release
  on RELEASE NOW. Only the first bomb counts. Land within 20 m to pass.
- **Carrier landing** starts 660 m from the wires. This exercise uses finer
  steering. Tap Up for a little more descent, Down to ease off. Follow the
  mint path, keep wings level and cross the deck at 126–234 km/h.

The flight review shows an overhead replay. Drag the time slider or click
an event to inspect your position and altitude at launch, release or impact.
T retries, B changes stations. The recording lives only for this attempt.
With reduced motion, the review opens paused at the final frame.

## Controls

Esc opens the pause panel. Choose a Graphics preset first, then optionally
override Anti-aliasing with Auto, Off, 2× MSAA, 4× MSAA or Temporal AA.
Performance shortens the detail range and turns AA off. Balanced uses Auto.
On WebGL2 with floating-point colour buffers, High selects Temporal AA and
adds near-field ambient occlusion, HDR tone mapping, bloom, volumetric clouds
and light shafts. If fast-moving objects leave trails, try MSAA. Unsupported
devices retain the High detail range with standard lighting and available AA.
Dynamic resolution adjusts the 3D view to frame time. Native keeps it at the
canvas resolution. The HUD and photo capture stay at native resolution.
Look and zoom sensitivity are independent. Settings apply only to Global
Action and persist on this device when the browser allows local storage.

The chase reticle projects the predicted shot onto the screen. A close vehicle
blocking a projectile shows LINE BLOCKED. Bombs have an IMPACT cue. The
estimate uses current positions and does not lead moving targets. Gun spread,
moving cover and changes to guidance can still change the hit.

Gunfire resolves against the curved trajectory at trigger time. The player's
fighter cannon tests airborne targets using their current velocity over the
round's estimated time of flight. The lead cue uses the same prediction.
Tracer travel, whizz and impact effects use the same arc. The first visible segment follows
the animated muzzle. Sight zeros are 25 m for pistols, 35 m for SMGs, 75 m
for assault rifles and support guns, and 100 m for recon rifles. Aim higher
for distant shots. Training plates remember the last strike. HIGH and LOW
show vertical distance from centre. In a vehicle, a small hollow circle shows
an off-axis cannon or rocket impact in the first-person sight.

Alliance starts on the northwest carrier. Two RIBs head east to A Village and
two head south to F Beach. The yellow route on the chart shows your selection.
Ride with a bot driver (F by default), drive either route or start on deck.
Press E near the beach to disembark. The four gangways face south.
Horde starts at D Airfield with two J-10s, a WZ-10 and a Z-8. Choose a pilot
seat at deployment or take off from the seaward runway on heading 160°.
Go on foot, ride or drive a jeep to B or C, or take
the driver's or gunner's seat in the tank going to C. The route appears on the map
and the player boards before the bot crew. No extra vehicles are spawned.
A, B, C, E and F start neutral. Capturing a flag starts its 30-second vehicle timer.
Only Horde can replenish its aircraft at D. Losing D suspends replacements.
The coastal road crosses E–C, C–D and D–B on bridges. RIBs can pass between
the piers under each one. C Harbor has a ramp facing the lagoon.
Run `node packages/scene/check-atoll.mjs` to verify the crossings. Local review
views include `#atoll`, `#harbor`, `#west`, `#truss`, `#northbridge` and `#passage`.
Above the minimap, check the squad
or convoy objective, distance, soldiers inside the circle and pending vehicles.

- WASD moves at 5 m/s. Either Shift sprints at 8 m/s, the same speed as running
  bots. Ctrl crouches, Z toggles prone and Space jumps once per press.
  Jumping or vaulting clears both stances. Release and press Ctrl again to crouch.
  M9 and QSZ-92 fire once per tap, including suppressed variants and passenger
  use. The slide resets in four 60 Hz ticks. A tap in the final tick is held
  until reset. Changing weapons cancels it. Bots retain their previous cadence.
  Each faction's standard and suppressed sidearms have distinct cached
  samples with a slide return timed to that cycle.
- Use the mouse to aim, left click to fire or use equipment, hold right click to zoom,
  R to reload and 1–7 to select gear. Q spots a target. X detonates C4.
  You can fire while holding aim. On the RIB, F1 drives, F2 fires the mounted
  machine gun and F3–F6 use personal weapons. Aiming switches to the seat view.
  After auto-deploy or a rejected mouse lock, click once to capture the mouse.
  This click does not fire. If the browser still denies the request, aim inside
  the game and press L to retry. Hold V to move the unlocked cursor back to
  centre without turning or firing. Esc releases the mouse and pauses the game.
- E enters or exits, F1–F6 changes seats and C switches cameras. A/D turns vehicles.
  In every vehicle, select the numbered weapon shown in the HUD, fire with
  left click or Space, and hold the right mouse button to zoom. You can shoot
  while moving or zooming. The jeep and RIB drivers are unarmed. F2 operates
  the mounted gun and the other passengers use their numbered personal gear.
  Use Seat on touch screens to move to another station and Switch for weapons.
  Each mounted weapon has a separate cooldown and heat state on that vehicle.
  Switch to the coaxial gun while the tank cannon reloads. Switching back,
  changing seats or getting out and back in cannot bypass a reload. Weapons
  cool while unselected. Aircraft locks and empty magazines still apply.
- Engineers can choose Anti-air and press 3 for the FIM-92 or QW-2.
  Aim near an enemy aircraft until the bracket turns green. The launchers
  acquire within 8° and 500 m in 0.7 s and track to 13°. After a brief break
  in sight, REACQUIRE holds progress for 0.28 s. Fire requires a clear lock.
  With ammunition left, both anti-air and anti-tank launchers swap tubes
  during the one-second firing interval. Hold aim to return to the optic.
- Pilots see height above ground (AGL), sea-level altitude (MSL) and vertical
  speed (V/S). Amber indicates a descent faster than 3 m/s with less than two
  seconds of clearance at the current rate, assuming level ground ahead.
- Stationary air defense has two modes. Press 1 for SAM, which locks in
  1.1 s up to 550 m. After both shots the pair reloads in six seconds.
  Press 2 for CIWS and lead the target manually. The cannon has its own heat
  gauge. Changing modes preserves both reloading and cooling.
- In a tank F1 drives and controls the turret. Press 1 for the cannon or 2 for
  the coaxial gun. C opens the sight, which shows heading, hull orientation,
  speed, ammo and loading progress. F2 operates the roof machine gun.
  Zoom also works in chase view. Left click fires during zoom transitions.
  With reduced motion enabled the lens switches immediately.
- Fighter controls use W/S to increase or decrease throttle. Release to hold it.
  A/D yaw left/right, Up pushes the nose down, Down pulls it up and Left/Right roll.
  Pull up while banked to turn. Mouse motion does not steer the fighter.
  Use C to switch between the cockpit and chase camera.
  The wide cockpit shows attitude, remaining stores, throttle and automatic
  gear extension. Compact views keep the weapon strip. On touch screens the
  pilot has View, Flares and Bail out buttons. Fire changes to Parachute
  during freefall.
- Press 1 for the cannon, 2 for air-to-air missiles, 3 for bombs, 4 for rockets
  or 5 for guided missiles. Air-to-air missiles need a lock.
- In a fighter, N switches the central cockpit screen between stores and an
  850 m heading-up radar. It toggles a smaller scope in chase and compact
  views. Positive relative speed means closing. LOCK, MISSILE and BREAK
  show the relative clock direction and range. A faster tone means less
  distance to the incoming missile. Reduced motion disables high-G shading,
  wing vibration and the high-speed vapour cone.
- In the pilot seat of any fighter or helicopter, press X or tap Flares.
  Each aircraft carries two salvos with a ten-second cooldown. FLARES OUT
  shows the two-second protection window. MISSILE DEFEATED counts incoming
  lock-on missiles actually diverted. Enemies can still track the aircraft.
  Cannon fire and unguided rockets remain dangerous. Switch to chase view
  with C to see the trails. Low passes over a friendly resupply area refill
  the dispensers without resetting the cooldown.
- Press E in the air to leave an aircraft. Press Space again during freefall
  to open the parachute. WASD steers, C switches view. Landing or entering
  the water releases the canopy and restores infantry controls.
- In both helicopters W/S climbs or descends, A/D yaws and Up/Down tilts
  forward/back. Left/Right banks and strafes. Release to level and hover.
  Space fires the current seat's weapon. The attack pilot fires rockets.
  The two seven-round pods automatically reload together in five seconds
  when empty. R or the touch Reload button starts an early reload. Changing
  seats preserves the timer and the gunner can continue firing throughout.
  F2 selects its gunner seat with 1 for the cannon and 2 for TOW.
  Transport pilots fly and release flares. F2 and F3 operate the miniguns.
  F4–F6 are unarmed passenger seats.
- M toggles the map and Escape pauses. In Conquest, Tab shows scores and
  holding Space skips revival. After death, players and Bots wait five seconds
  to redeploy. The opening and revive timers remain 15 seconds each.
  During the respawn countdown, selecting a site on the
  map, in the list or via the teammate picker turns on Auto Deploy. The
  default site waits for a click. Click Cancel Auto Deploy to opt out.
  Changing class keeps your choice. Losing access to a site cancels the
  request. After the countdown expires, click Redeploy to spawn manually.

### Additional controls

- Hold F and move forward to sprint briefly. Stamina recharges when resting.
  Hold G or H to lean and move the sight and firing origin together. Move
  toward low cover and press Space to vault. The range has a striped practice
  barrier just to the right of the firing line.
- M opens the tactical map in Conquest. Y centers it on the squad leader.
  Click to place a pin, drag to pan, scroll or use + and − to zoom. Issue move,
  defend or regroup orders to squad infantry. Request a medic or ammunition
  from a nearby teammate. Danger marks ground unless an enemy is already
  spotted. Q spots the target under the reticle. The round keeps running.
- After death, Watch killcam plays up to four seconds of recorded poses from
  the attacker's shoulder. Respawning takes priority over the replay. The
  report after a match includes assists, longest kill, accuracy and medals.
- Esc opens graphics presets, field of view (60–100°), radio and key bindings.
  Binding an occupied key swaps the two actions. Local voice uses an installed
  English voice when available and always shows captions.
- P pauses the simulation for photo mode. Drag or use arrows to look around.
  WASD moves the camera, Shift accelerates, Space and Ctrl move vertically,
  G and H roll, and scrolling changes focal length. I hides the controls.
  Save PNG exports the scene without the HUD. Press P or Esc to resume.
- Run `node packages/scene/check-operations.mjs` from the repository root
  to check the recorder, camera, movement, orders, map, awards and bindings.

## Verification

Run from the repository root.

- `node packages/scene/check-metro.mjs` checks data, path traversal, capture,
  tickets, spawn screening, an engineer breaching the wall, resupply, a grenade
    hitting the roof, emergency power, generated footstep sounds, cameras,
    smoke landings, rerouting, spacing and medic decisions.
- `node packages/scene/metro-tactics.mjs 180 1234 3` compares the opening
  180 seconds for three 32v32 seeds at 60 Hz. Output includes entrance samples
  at 4 Hz, neighbours within 0.8 m, exposed revivals, five-second outcomes,
  smoke deployment and diversions. The player seat runs as a Bot.
- `node packages/scene/metro-rounds.mjs 20 60 32 5` simulates 20 matches at
  60 Hz with 32 bots per team in five workers. Optional arguments five and six
  specify a JSON output path and first seed (default 1234). The test runner
  also accepts 16 or 24 per team. The playable mode always uses 32.
- `node packages/scene/check-training.mjs` checks both sides, every station,
  plate hits, obstruction, resets, aircraft locks, live missiles, reloading,
  cannon heat, weapon switching, the two gate courses, all four air drills,
  warning cues, review events and gunship rocket reloads at 60 Hz.
- `node packages/scene/check-global.mjs` checks rules, teams, shared ground heights,
  gangways, jump timing, scoped fire, tracer lifetime, reversible zoom at
  30, 60 and 144 Hz, mounted weapons, rotor and jet controls,
  all five jet weapons, bomb release during bail-out, parachute descent and landing.
- `node packages/scene/check-global-art.mjs PATH_TO_THREE.mjs` uses a local copy
  of Three.js r160 to check deployment and equipment transforms, crew stations,
  cannon recoil, zoom, instance limits with all vehicles in view, isolation
  from the simulation RNG and disposal. Use the browser review
  for shader compilation, final appearance and frame-rate checks.
- After the production build, add `--built` to check the isolated import chain.
- `node packages/scene/global-rounds.mjs 20 0 60 --jobs=4` runs the 20 normal matches
  at the browser simulation rate. The default is 60 Hz. Use 20 Hz for quick checks
  only. No rendering is performed, so this does not measure FPS.
- `node packages/scene/check-hankou.mjs` exercises the original game separately.

### Reproducing a round

Positional arguments are seed count, offset from 1234 and Hz. Even offsets use
an idle Alliance passenger and odd offsets an idle Horde defender. The idle soldier
respawns at the first available site, preferring C. Team 0 is Alliance and team 1 is Horde.
`--swap` reverses the assignment. `--paired` runs each seed twice with opposite
idle slots. `--holdout` uses an independent sequence starting at 827301.
Each worker runs a complete seeded game. The saved results sort by seed and team.

```powershell
node packages/scene/global-rounds.mjs 1 15 60 --trace=.handoff-tmp/replay --out=.handoff-tmp/replay/summary.json
node packages/scene/global-rounds.mjs 2 0 60 --holdout --paired --jobs=2
```

`--out` saves summaries and per-match diagnostics, including losses, peak capture
counts, ownership changes, squad arrivals and time spent in each phase before
the first Horde sortie. `--trace` also saves one event log per seed, idle side and
rate. Divide event ticks by Hz for seconds. The trace includes position samples
every five seconds, orders, arrivals, flag occupancy, crew and pad waits, flight
events, and causes of vehicle loss. An arrival is the first eligible member of
a squad entering its assigned circle after the objective changes.

A lift starts when a piloted aircraft leaves the ground. One successful sortie
requires both altitude of at least 10 m and displacement of at least 80 m from
the lift point. Only touching down or destruction ends the flight. A sea impact
within ten seconds of lift counts as a launch crash. Early combat losses are
reported separately. A pad can have an empty aircraft even after D changes
hands. Compare `blueLaunchWait` with `flags.D.changes` before attributing delays.

Live matches generate Web Audio samples on demand. Five nearby engines and
up to 28 short sound effects can play at once. WebGL2 adds a local shadow
pass at up to 30 Hz, with contact shading retained on other devices. The game
holds up to 208 visual events, 96 queued sounds and ten wrecks. Suspension,
debris, impact marks and wrecks have no collision or damage logic.
The current navigation uses the road, offset approaches, local avoidance and
coastal destinations. Full navigation meshes, detailed flight physics and
target-hardware performance certification remain open.
