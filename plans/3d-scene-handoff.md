# 3D scene remake: handoff

This brief is for rebuilding the hero's Three.js scene from the artist's illustration concept. It records
what today's scene (one script of about 9,900 lines on three.js 0.160) does, so the remake can keep what has to
stay and replace the rest.

- **Must stay (sections 1–4 and 8):** the `init` interface and handle, the page integration, the controls on
  desktop and on touch screens, the interaction system (one Interact key and button), and the graphics settings
  with their defaults and auto-tuning.
- **Content (sections 5–7):** the places, buildings and props. The concept replaces them. They are listed as a
  reference for the kinds of interaction and ambient life the scene supports, so the new world can bring each one
  back in its own form or drop it.
- **Out of scope for now:** multiplayer (section 9).

---

## 1. Delivery and init interface (must stay)

**File:** one classic script (not an ES module) that defines `window.xiaoxihomeToronto`. The page serves it as-is
under a dated name (for example `toronto-202612135.js`); each new build gets a new file name for cache busting. The
two loading-screen pictures (`loader-wide.webp`, `loader-tall.webp`) ship next to it as a fallback. The script
loads three.js and its add-ons as ES modules from jsDelivr (`https://cdn.jsdelivr.net/npm/three@0.160.0/.../+esm`),
so there is a single copy of three. Keep jsDelivr, or tell us the new origin, since the page preconnects to it.

```ts
declare const xiaoxihomeToronto: {
  // Renders into the element and follows its size (ResizeObserver). One scene per page: a second call returns
  // the first call's promise; dispose() frees the page for another. Rejects if the element is missing.
  init(target: string | HTMLElement, options?: SceneOptions): Promise<SceneHandle>;
};

interface SceneOptions {
  stats?: boolean;            // performance readout, default true; a choice saved in Settings wins
  title?: { level: 1|2|3|4|5|6 } | false;   // HUD heading level (default 2), or no heading. Never an h1 by default
  keyboard?: 'focus' | 'global';            // 'focus' (default): keys work only while the scene has focus or the pointer is over it
  wheel?: 'zoom' | 'modifier' | 'after-click';  // 'zoom' (default); 'modifier': Ctrl/Cmd + wheel zooms, plain wheel scrolls
                                            // the page (with a toast hint); 'after-click': zooms once the scene is clicked, until the pointer leaves
  font?: string | false;      // HUD font-family, or false to inherit the page's; either skips the Google Fonts request
  loader?: { wide?: string; tall?: string } | false;  // loading-screen pictures (see 2.3)
  onFullscreenChange?: (fullscreen: boolean) => void; // see 2.4
}

interface SceneHandle {
  pause(): void;      // stops the render loop and all input (children made inert), so the wheel scrolls the page.
                      // Paused before the first frame: draws that one frame so the scene isn't blank
  resume(): void;     // picks up where it was; the time spent paused doesn't count as one long frame
  readonly paused: boolean;
  dispose(): void;    // leaves fullscreen (and reports it), removes every listener, frees geometry, materials,
                      // textures, render targets and the WebGL context, empties the container
}
```

The page calls `xiaoxihomeToronto.init('3d-scene-container', { loader: { wide, tall }, onFullscreenChange })`
and relies on the defaults for everything else. Unknown or invalid option values fall back to the defaults.

**Errors:** no WebGL shows "This browser cannot show 3D graphics (WebGL is off)." in the loader. A script error
before the first frame shows "The 3D scene could not load here. Try reloading the page." After 12 s still loading
the engine, it shows "Still loading the 3D engine. If nothing appears, reload the page." Errors thrown by the
page's `onFullscreenChange` are rethrown asynchronously, so they never break the scene.

## 2. Page integration (must stay)

### 2.1 Container and layout
- The container is a full-bleed layer over the whole first screen (`100svh`). The scene adds class `xht` to it, injects
  one `<style id="xht-style">` (all selectors under `.xht`), and replaces its contents with its own canvas and HUD.
  The page overrides `.xht { position: relative }` with a more specific rule, so don't depend on that rule.
- The page's intro text sits on a layer above the scene with `pointer-events: none`, so drags over the text reach the
  canvas. The text block covers the left half on desktop and the top part on phones.
- **Keep these corners clear:** the page puts "Back to intro" at the bottom left (an icon only on phones) and its
  pause/play button at the bottom right, both about 28–36 px from the bottom. The scene's centred bottom toolbar sits
  between them. The touch move and jump buttons only show in walk mode, when the page has faded its intro out.
- The page's header is hidden while the hero is on screen, so the scene's top corners are free.

### 2.2 Pausing, focus, keyboard and wheel
- The page calls `pause()` when the container scrolls out of view or the tab is hidden, and `resume()` on return. It
  also has a manual pause button, and visitors who prefer reduced motion start paused.
- With `keyboard: 'focus'` the scene makes its container focusable (`tabindex=0`) if it isn't already, focuses it on
  pointer-down (without scrolling), and lets go of held keys when the pointer leaves and focus is gone, or when the
  window loses focus. Keys typed into inputs, textareas or contenteditable elements are ignored.

### 2.3 Loading screen
- The scene draws its own full-screen loader: a picture, a status line and a progress bar. It picks `tall` on a portrait
  screen (once, at start) and `wide` otherwise. If a picture fails, it tries the copy next to the script, then falls
  back to a plain twilight gradient. It never shows a broken image. The page preloads the matching picture; don't add
  a spinner on the page side.
- Stages: "Loading the 3D engine…" → "Building the city…" (35%) → "Preparing textures…" (55–70%, every texture
  uploaded) → "Preparing shaders…" (70–90%, every program compiled, waiting on `isReady` without blocking, capped at
  15 s) → "Almost there…" (one warm-up render with frustum culling off, so nothing hitches later) → "Ready". The loader
  then fades out over 650 ms (instantly with reduced motion).

### 2.4 Fullscreen
A button at the top right uses the Fullscreen API on the container. Where there isn't one (iPhone Safari, an
iframe without `allowfullscreen`, or a refused request), the container fills the window instead (`.xht-fill`), and
Esc or the button brings it back. Esc only does that once nothing else is open (menus, walk and ride modes come first).
`onFullscreenChange(true|false)` fires on every real change; the page uses it to stop scrolling in the fill-the-window mode.

### 2.5 Reduced motion (`prefers-reduced-motion: reduce`)
Camera moves and time-of-day changes happen instantly, teleports skip their effect, the water and ambient animations
run at 30–50% speed, the Interact icon's animation holds still, the loader doesn't fade, and the bed's breathing sway
stops. The page also starts the scene paused.

## 3. Modes and controls (must stay)

The scene has three top-level modes. Only one HUD shows at a time.

| Mode | How in | How out |
|---|---|---|
| **Orbit** (default) | load; Esc or ✕ from the others | — |
| **Walk** (third person, with vehicles and interactions) | G, or the walk button | G, Esc or ✕ (back to the Overview view) |
| **Ride** (the plane's automatic tour) | F, or the plane button | F, Esc or ✕ (back to Overview) |

A fourth toolbar button, "Streetcar driver's view", starts walk mode and seats you in the streetcar's driver seat.

### 3.1 Desktop

| Input | Orbit | Walk (on foot) | In a vehicle (car, bike, boat) | Plane ride |
|---|---|---|---|---|
| Drag | orbit the camera | swing the camera (yaw and pitch) | look around | turn the view (round the plane in the chase view; head turn, ±150°, in the cockpit) |
| Wheel | zoom (to the cursor); see the `wheel` option | camera distance 2–14 m (default 5) | chase distance | — |
| W / ↑, S / ↓ | — | forward / back | throttle / brake, then reverse | — |
| A / D | — | strafe | steer | — |
| ← / → | — | turn the camera | steer | — |
| Space | — | jump, hold to repeat on landing | brake (handbrake) | — |
| E | — | Interact / Exit interact (section 4) | get out (only when slow) | — |
| T | — | open the teleport menu | — | — |
| C | — | — | — | swap the chase and cockpit views |
| G / F | start or stop walk / ride (from any mode) | | | |
| Esc | closes an open menu, then leaves the mode (or fullscreen fill) | | | |
| Double-click | — | — | — | face forward again |

On-foot numbers: you always run, at 7 m/s. Jumps rise up to 1.1 m (lower under a ceiling), with gravity at 16 m/s².
You can step up 0.7 m (more while in the air). Camera pitch ranges from −1.2 to 1.25 rad. Walk mode uses a 50° FOV,
orbit 35°, the cockpit 62°. Shift only matters in free flight (section 3.4).

### 3.2 Touch screens (`pointer: coarse`)

| Gesture | Orbit | Walk | In a vehicle | Plane ride |
|---|---|---|---|---|
| One-finger drag | orbit | turn the camera | turn the camera; a sideways drag also steers (70 px = full lock) | turn the view |
| Pinch | zoom | zooms the telescope while looking through one | — | — |
| **Move button** (bottom left, 96 px round) | — | hold to walk the way the camera faces | throttle | — |
| **Jump button** (bottom right, raised 96 px) | — | jump, hold to repeat on landing | hold to brake, then reverse once stopped | — |
| Tap | — | tap a coin telescope within ~7 m to walk up and look through it | — | — |
| Double-tap | — | — | — | face forward again |

Every on-screen button does what its key does (Interact = E, Teleport = T, ✕ = Esc, camera = C). Under 600 px wide,
the ride hint is hidden, toasts move to the bottom (120 px up), and the toolbars get tighter padding with no separators.

### 3.3 HUD layout (all inside the container)
- **Top left:** Settings button (gear). Its menu is described in section 8.
- **Top right:** Fullscreen button, with the performance readout to its left.
- **Top left (orbit only):** title heading and a one-line how-to. **The title changes to "XiaoxiHome - Toronto"** (was "Toronto after
  dark"); it is still an `h2` by default and follows the `title` option.
- **Bottom centre, a pill toolbar:** Orbit: Camera views ▸ menu · Walk · Ride the plane · Streetcar driver. Walk:
  Interact (only while something is in reach) · Teleport ▸ menu · ✕ Exit. Ride: Cockpit/Chase · ✕ End the ride.
- **Walk and ride:** a location readout pill at the top left ("Walking in Nathan Phillips Square", "Driving the Model 3"…),
  a hint line, and a live hint (`aria-live`) for the current interaction.
- **Car:** a battery/speed panel at the top centre (charge %, range, km/h, "R" in reverse, charging status).
- **Toasts** (top centre): short notices such as "The streetcar is full." or the wheel-modifier hint.
- All menus are `role="menu"`, close on Esc (returning focus to their button), on a pick, or on a click elsewhere.
  Buttons carry `aria-label`, `title` with the shortcut, and `aria-pressed` / `aria-expanded`.

### 3.4 Teleport, camera views and free flight
- **Teleport (walk mode):** T or the button opens a list of spots (today: City Hall, Rogers Centre, CN Tower, YorkU,
  Centre Island, Hiking island, Cabin, Mimico, Glass tunnel, Niagara Falls, Falls lookout). Picking one plays a 1.6 s
  effect: a light column rises, you stretch thin and vanish in a screen flash, then reappear at the new spot (instant
  with reduced motion). If the spot is blocked, it searches outward in rings for a free one. Teleporting is disabled on
  a ladder, in an automatic elevator ride, on the streetcar, at a telescope and in bed.
- **Camera views (orbit mode):** a menu of named views, each a camera position and target, flown to in 1.4 s with an
  ease-in-out curve (with an arc for long jumps). On a narrow screen a view widens its FOV (up to 96°) or backs off, so
  the subject still fits; a view can also define a separate framing for portrait screens. The first view on load is the
  Cabin, picked instantly and framed for the screen's shape. While nobody has moved the camera, a resize re-frames the
  current view. A **Spin** switch in the same menu turns on slow auto-rotate (off on load).
- Orbit limits: distance 2.5–260 m, damping 0.07, zoom to cursor, at most 8° below the horizon. The camera never goes
  under the ground or water.
- **Free flight (hidden):** five quick clicks on the credit line in Settings toggle it. You fly through everything at
  14 m/s (Shift ×3), climbing or diving with the camera's tilt, and Space still hops. It's a dev and showcase tool; keep it.

### 3.5 The walk camera
A third-person chase camera behind and above you. It is pushed in front of walls and kept out of solid objects. In
tight spots (stairs, classrooms, lifts) it blends into **first person** by itself, and back out once there's room
(about 1.15 m of free space to go in, 1.6 m to come out). Vehicles have their own chase cameras that swing round
after the vehicle, kept above the ground and water and under tunnel ceilings.

## 4. The interaction system (must stay)

One key (**E**) and one button (**Interact**) do everything. The button appears only when something is in reach and
"breathes" while it offers an action. Once you're in, the same button becomes **Exit interact** (a door icon) and gets
you back out. The live hint line always says what E will do ("Press E or Interact to get on the bike.").

**Priority** when several things are in reach, first match wins:
1. Get out of what you're in: telescope → bed → car → bike → boat → streetcar (only at a stop) → seat.
2. Board the streetcar → drive the car → mount a bike → board a boat → climb a ladder → look through a telescope →
   lie in the bed → take the nearest free seat.
3. Nothing in reach: show a hint listing where you can sit, for 1.6 s.

**General rules:**
- No interacting while climbing, in an automatic elevator ride, or mid-teleport.
- Moving or jumping also gets you out of a seat, a telescope or (at a stop) the streetcar.
- Vehicles only let you out below a speed (car 0.6 m/s, bike and boat 0.8 m/s); otherwise the hint says "Stop the car
  first to get out." When leaving, you're placed at the first free spot beside the vehicle (left, right, behind, ahead).
- Seats are claimed (`who`), so a seat held by an NPC or another player isn't offered.
- Automatic sequences (ladders, elevators, lifts) take away control, walk you in, carry you, walk you out, and hand
  control back. The hint line narrates them.

## 5. Interactable objects today (content: reference for the remake)

| Object | In reach when | What happens |
|---|---|---|
| **Benches and chairs** (rink benches, hot dog stand chairs, garden and fountain benches, council chamber seats, hilltop bench) | within 1.2 m of a free seat, at its height | you sit facing the seat's direction; move, jump or E to stand (you step out 0.75 m) |
| **Stadium seat** | anywhere inside the Rogers Centre, on the field | teleport effect up to a seat in the stands, facing the field; the roof starts opening; standing takes you back down to the field |
| **Streetcar** (runs round the outer ring and stops at each stop for 8 s) | within 2.2 m of a door while it waits | you take the nearest free seat and view from inside (drag or arrows to look). You can only get off at a stop; the driver's view is a toolbar button |
| **GO train** (shuttle between two stations, 18 s waits, doors open at the platform) | inside the car, or at an open door | take the nearest free seat; the train carries you; stand up into the aisle |
| **Car** (Model 3, parked in a lot) | within 2.4 m, at road level | drive. Top speed 130 km/h on the dial; the battery drains with distance (570 km range) and you crawl when it's empty; it charges when parked at a Supercharger (faster below 50% and 80%), with a cable and port light; the HUD shows charge, range and speed. It drives on the ring road, the lot and the tunnel road; collisions slide or bounce |
| **Bikes** (two, at the hiking island dock) | within 1.4 m | pedal (top speed ~36 km/h); slopes slow you uphill and speed you up downhill; the bike leans into turns |
| **Speedboats** (two, at a dock) | beside the hull, within 3 m | drive on open water (14 m/s); it only turns while moving, rides the swell and banks. Getting out needs a dock, shore or ring nearby; otherwise it returns to its own dock and you step off there |
| **Ladders** (CN Tower: deck → patio → SkyPod) | at the foot or the top | automatic climb up or down (1.6 m/s), the camera swings behind you, then you step off |
| **Glass elevator** (CN Tower) | walk up to the tube | the cab comes to your floor; step in and it turns you to the door, rides to the other stop and walks you out |
| **Lifts** (City Hall, one per tower) | near the doors on the ground floor or a roof | call by walking up; the doors open; step in and you're walked in to face a floor screen, carried up or down (7 s, the screen counts floors), and walked out |
| **Escalator** (City Hall lobby → council chamber) | stand on it | it carries you up at 0.72 m/s |
| **Sliding doors** (City Hall front, Vari Hall front and back) | within ~3 m | they slide open while you're near and shut after |
| **Coin telescopes** (mountain lookout: the city across the lake; cave balcony: the falls) | standing behind or beside one; or tap it | look through a round eyepiece view, starting aimed at its sight. Arrows or drag turn it within limits; wheel or pinch zoom; moving steps back. The city telescope moves the culling and fog focus to the far city so it shows |
| **Bed** (the cabin) | beside the bed, inside | a fixed view from the pillow out through the doorway, with slow breathing; no other controls |
| **Ferry** (between a city pier and Centre Island) | walk aboard while docked | it carries anyone on deck along, turning you with it; the readout says "On the ferry" |

## 6. Things that react to you (content)

- **Puppy** (the cabin's yard): runs laps, sits, eats from its bowl, play-bows. When you enter its yard it bounds over,
  stops 0.75 m short and greets you. Now and then it visits the cabin, sniffs round and looks up at you if you're inside.
- **Pigeons:** take off in a loop and land near home when you come within 1.8 m. **Geese** on grass turn to face you
  and raise their heads within 2.2 m; swimming geese paddle on. Neither reacts while you're in the car or boat.
- **City Hall clerk:** types, then looks up and gestures when you're within 4.5 m.
- **Vari Hall roof fans:** spin up while you're on a wing roof and run down when you leave.
- **Vari Hall classes:** students and a pacing professor writing on the board, built only when you're near.

## 7. Ambient life and timed events (content)

Plane tour (takes off, circles the city, lands, waits 8 s, goes again) · streetcar and GO train schedules · ferry
crossings riding the waves · stadium roof cycle (15 s to open, 60 s open, 15 s to close, 60 s shut) with fireworks each
time it opens · a ball game on the field (pitch, swing, sometimes a hit) · skaters on the rink (one spinning) · hot dog
cook · ice cream vendor (a nine-second cone loop) · people on benches turning their heads · fountain of glowing cubes ·
flag ripple · koi pond · aquarium fish, rays and jellyfish · fish outside the glass tunnel (only near) · campfire and
peace-garden flames · CN beacon and City Hall red light blinking · moon, stars and faceted clouds.

## 8. Graphics settings and rendering (must stay)

### 8.1 Settings menu (gear, top left)

| Setting | Options (default **bold**) | Saved as (`localStorage`) |
|---|---|---|
| Performance info | **on** (the page's `stats` default) / off | `tor3d.stats` |
| Upscaling (FSR 1 style) | **on** / off | `tor3d.fsr` |
| Anti-aliasing (4× MSAA) | **on** / off | `tor3d.aa` |
| Resolution | **Auto** / Low / Med / High | `tor3d.res` |
| Shadows | **Auto** / Off / Low / Med / High | `tor3d.shadows` |
| Time | Night / **Dusk** / Day / Auto | `tor3d.time` |
| Reset settings | restores every default, then clears `localStorage` and `sessionStorage`; shows "Settings reset" for 1.5 s | — |

The menu ends with the credit "Crafted by Xiaoxi Yu and Claude" and a link to xiaoxihome.com (five clicks on the
credit toggle free flight). Storage failures (private mode) are ignored.

**Performance readout** (top right, monospace, updated every 0.5 s):
`60 fps  16.7 ms` / `123 draws  high res + FSR  shadows med`.

### 8.2 Resolution, upscaling and anti-aliasing
- Pixel ratio cap `RES_HI = min(devicePixelRatio, 2)`. The levels are Low = `RES_HI/4`, Med = `RES_HI/2`, High = `RES_HI`.
- **Upscaling on:** the canvas stays at full `RES_HI`; below High the scene renders into a smaller target, which is
  tone-mapped and sRGB-encoded there, then upscaled with **EASU** (edge-adaptive) and sharpened with **RCAS**. Star
  point sizes scale so they keep their size on screen. **Off:** the canvas itself shrinks and the browser stretches it.
- **Anti-aliasing on:** the scene renders into a 4× multisampled target (the upscaler's, or at full resolution a
  separate one that is copied to the screen). **Off:** no MSAA anywhere, and at full resolution it renders straight to
  the screen. The renderer itself is created with `antialias: false`, `powerPreference: 'high-performance'`.
- Any reflective surface (today, the rink mirror) renders at half the scene's current resolution each way and skips
  objects that can't appear in it.

### 8.3 Auto quality (keep the exact behaviour)
- With Resolution and Shadows both on Auto, one ladder raises them in turn:
  `[low res, shadows off] → [low, low] (start) → [med, low] → [med, med] → [high, med] → [high, high]`.
  With only one of them on Auto, it climbs its own levels (resolution starts at Low; shadows start at Low).
- It steps **up** when the 2 s average holds at ≥ 52 fps, and **down** when the 1 s average drops under 38 fps.
- After each change it waits 1 s before counting again (1.5 s when shadows switch on or off, because shaders recompile).
- A level it had to step down from is blocked for 8 s, doubling on each failure up to 60 s, and reset to 8 s once a
  level has held for 30 s.
- A frame over 250 ms (a stall or a hidden tab) restarts the window instead of counting as slow.
- In the preview, moving the camera keeps the current Auto level and measurement history. Subsequent changes follow measured frame times.

### 8.4 Shadows and lights
- One directional light (sun by day, moon by night) casts **PCF soft** shadows. Map size Low 1024 / Med 2048 /
  High 3072; frustum ±85 m, near 1, far 260; bias −0.0004, normal bias 0.03. Off removes the shadow map.
- The shadow map is **rendered on demand** (`autoUpdate` off). It redraws when the time of day moves (every 0.5 s in
  Auto; every 0.1 s during a 3 s time change), when culling changes what casts shadows, and when the level changes.
- A hemisphere light fills the shadows. Lamps and other small lights are **baked into vertex colours** once at build
  time (faces near a lamp are split for smooth falloff) and then removed, so there are no point lights at run time.
  Moving objects and NPCs light themselves instead.

### 8.5 Colour, time of day and atmosphere
- ACES Filmic tone mapping, exposure 1.15 at night and dusk, down to 0.95 in full daylight. Lit materials are
  `toneMapped = false` so their authored colours hold.
- Time of day runs on one phase (0 midnight, 0.25 sunrise, 0.5 noon, 0.75 sunset). Dusk holds at 0.745 (the sun
  touching the western horizon); Day at 10:00; Auto runs a full day in 120 s, starting in the morning. Changing the
  setting fast-forwards the clock (always forward) over 3 s. The sun drives the key light colour, the hemisphere colours,
  sky and fog colours, star and moon opacity (the moon follows the sun half a day on), and dims every emissive material
  by up to 65% in daylight.
- **Atmosphere fog** in every material's shader: a mix toward the air colour from 82 m to 465 m (additive materials
  fade out instead).
- **View distance 380 m:** objects beyond it are hidden on the CPU each frame by their world bounding box (moving
  objects by position plus radius), and the last 36 m dissolve with a screen-space dither so nothing pops.
- The camera's near plane moves with the orbit distance (0.3–3 m) to avoid z-fighting at range; far plane 2600 m.

### 8.6 Performance techniques to keep
Merge static geometry by material (one draw per material per area); use instanced meshes for crowds, birds, fish and
sparks; build interiors only when the camera is near; render reflections at reduced resolution with their own culling;
pre-upload textures and pre-compile shaders behind the loader; cap the frame delta at 50 ms.

## 9. Multiplayer: not in this remake

Shared sessions (up to 4 visitors, with name tags and remote avatars) are planned for later through an optional
`handle.onMultiplayerReady(lobby | null)` method. Don't build it now, and don't add that method to the handle: the
page only turns multiplayer on when the method exists. To keep it easy to add later, keep the player's state
(position, heading, mode, seat or vehicle) in one place that could be sent as a small JSON object, and let seats be
claimed by someone other than the local player.

## 10. Acceptance checklist for the remake

- [ ] `init` / handle / options exactly as in section 1, with the same defaults and fallbacks; one scene per page; full `dispose()`.
- [ ] Works under the page as it is: the svh container, the text layer on top, auto-pause, the manual pause, reduced
      motion starting paused, the fullscreen callback, the loader pictures.
- [ ] Orbit, walk and ride modes with every desktop key and touch gesture in section 3; G, F, E, T, C and Esc as listed.
- [ ] Touch move and jump buttons on coarse pointers, clear of the page's bottom-left and bottom-right buttons.
- [ ] One Interact/Exit button and E key, the priority order and the live hints from section 4.
- [ ] Teleport menu with the light-column effect; a camera-views menu with Spin; portrait framing; free flight.
- [ ] HUD title "XiaoxiHome - Toronto".
- [ ] The Settings menu, its defaults, the `tor3d.*` storage keys, Reset, the readout format, and the credit line
      unchanged ("Crafted by Xiaoxi Yu and Claude" with its xiaoxihome.com link) that toggles free flight on five clicks.
- [ ] Auto quality ladder, FSR, MSAA, on-demand shadows, baked lights, time of day, fog, 380 m view distance with dither.
- [ ] Lighthouse on the page stays at 100 for accessibility and best practices (labelled buttons, no console errors).
- [ ] Each new build ships as a new file name, with a short note on what changed.
