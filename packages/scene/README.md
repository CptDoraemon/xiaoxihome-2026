# Toronto islands

The portfolio, `xh-scene`, and `xh-multiplayer` share the root npm lockfile. Run commands from the repository root with Node 22 or newer.

- `npm run dev` serves the portfolio. Open `/?scene=preview` or select Technical Preview to load the workspace scene on demand. Editing scene source invalidates the development bundle.
- `npm run build:scene` writes a standalone script into this package's ignored `dist/` directory.
- `npm run build` runs the multiplayer checks, compiles the scene, renders static HTML and writes the complete site to `docs/`. The site build compiles from source independently of the standalone build.
- `npm run preview` serves that build. GitHub Pages continues to serve `main /docs`.

The client loads Three.js 0.160 from the existing jsDelivr origin. The package has no additional npm dependencies. The loader uses the original wide and tall WebP images in `public/scene/`. All scene geometry, surface colours, canvas signs, sky lighting, lake shading and character parts are generated in this package.

## Explore

Drag to orbit and pinch or scroll to zoom. The camera menu includes individual landmarks and Spin. G enters walking mode, WASD moves, arrows turn, Space or the mobile Jump button jumps once when tapped and repeats on landing when held, E interacts, and T opens travel. Travel takes 1.6 seconds and locks interaction while rings and sparks rise around the visitor. Reduced motion skips the transition. The car is in the York car park and the boat is at the marina. Stop beside the York or cave charger to replenish the sedan’s estimated 570 km range. Use W/S and A/D to drive. Stop near a walkable surface to exit. F starts a plane tour and C switches the camera. Escape returns to the overview. Five quick clicks on the credit in Settings enable free flight.

## Checks

Run `node packages/scene/check.mjs /path/to/three.module.mjs` with a local ES module copy of the same Three.js version. The checks construct the world, verify destinations, exercise traffic updates, and search the collision surface for routes from the bridge. They also check the York stairs, classroom and terrace routes, blocked edges and parking clearance. The CN Tower checks cover both directions on the lift and ladders, hatches, deck edges and camera state reset. The checks also cover stadium and aquarium routes, batting, roof movement, TTC and boat clearances, airport access, flight, avatar poses and tree visibility. They stub the canvas text API and do not test WebGL.

## Current scope

This is a playable technical preview. The main islands, Equinox bridge, outer destinations, transit, and interiors are stylized approximations. The four primary islands follow the concept's compass layout with the crossing recentered at the origin. City Hall has a connected lobby, escalator, terrace, council chamber and two roof lifts. In Walk mode use Travel for direct access or E at the doors, escalator or lifts. York has a walk-through Vari Hall atrium, glazed stairs, classrooms, wing terraces and a rear gate to the waterfront garden. The car is in the three-space lot by the rear garden. At the CN Tower, use Interact at the lobby entrance, glass lift and either ladder. The lift leads to Centre Pod, and the two ladders reach the patio and SkyPod. Walk → Travel also includes four direct tower stops. At Rogers Centre, use E at the gate to control the roof or at Home plate to start batting. Swing with E, Space or Swing when the marker crosses green. Use Escape or Leave to stop. Elsewhere on the field E takes you to the stands and back. The aquarium lobby connects to the garden through the glass tunnel. Walk west from Cave station to the Niagara lookout. The cliff stairs lead to Lumi entrance. Follow the switchbacks through the statue to Lumi summit and return on foot. Travel includes all three stops. The fixture samples the route both ways and checks overhead clearance.

Choose TTC loop to follow the car, or Streetcar to ride in the driver seat. Travel to a TTC platform and approach either door during a stop to board as a passenger. Use E or Interact to board, and E, Space or movement to get off at an open door. The airport terminal connects to the island road. Travel to Departure lounge and press E at Gate 1 during boarding to follow an outbound jet. Jets arrive from the southwest over water, turn at the crossing and depart northwest. The airport view resumes when it leaves. Fly joins the separate Centre Island tour. Travel to Island airstrip and press E to start from the runway. C switches cockpit and chase views.

The vehicle and crowd simulations are simplified. Baseball is a batting activity, and the waterfall and glass tunnel use stylized materials. Below native resolution the FSR-style path reconstructs edges from twelve samples and applies contrast-adaptive sharpening. World geometry fades with a screen-space dither from 344 to 380 m. Sky, lake and distant glow use their own horizon shading. Shadow maps refresh on lighting, quality and roof changes. Near the rink a half-resolution reflection pass includes local architecture, the visitor and skaters. It excludes fine detail and stops when the rink is out of view. The desktop and narrow browser previews do not establish performance on physical phones. Multiplayer is not exposed by this build.

For the ferry, use Walk → Travel → City ferry pier or Island ferry pier. Walk through the open gate onto the lower deck. Move down the aisle toward a red bench and press E or Interact to sit. Use E, Space, Stand or movement to return to the aisle. Walk off through the opposite gate at arrival. The path past the lighthouse leads across a footbridge to the island airstrip.

The scene opens centered on Hiking Island. The Cabin view looks past the dock toward the puppy, teal doghouse and roof dish. Walk → Travel → Hiking Island starts on the jetty facing the cabin. Follow the loop across the porch to Pine ridge for a view of Toronto to the southwest, then continue to Deer meadow by the shore. Choose Campfire to visit the stone firepit on the summit. Cabin starts indoors facing the window desk, plant and jetty. Turn around to see the Nikon kit on the back shelf and the wood stove. The puppy wanders in through the door and naps on the rug between trips to the bowl. Press E to rest by the bed. Pine ridge and Falls telescope both offer a telescope with E. Drag or use the arrow keys to aim and scroll or pinch to zoom. E, Space or movement steps away. Walk up to a bench at the rink, Equinox, York, Centre Island, the ridge or the falls and press E to sit. Travel includes Fountain bench, Island bench and the staffed Ice cream truck.

Walk → Travel → GO Station starts beside a Mimico door. Press E or Interact while the doors are open to ride to Cave station. Look around from the lower deck by dragging. E exits during a stop. Each stop lasts 18 seconds and travel time depends on the length of the southwest tunnel. The car route leaves the west side of the streetcar loop south of the raised crossing. The station platform and track are separate from the road. The offline checks include both road lanes, the train schedule, door landings and the crossing to the cave mouth.


## Driving and sailing

In Walk choose Car park or Marina and press E. Use W and S for forward and reverse, A and D to steer, and Space to brake. On touch screens hold Move or Reverse, drag on the scene to steer and hold Brake to stop. Slow down beside a safe landing to exit with E. Away from shore, stop and choose Return to marina to bring the boat back and step off.

## Preview diagnostics

Open /packages/scene/walkthrough.html in Vite dev. Select a route to capture the scene through its movement and interaction controls. Bridge starts at Equinox and uses a continuous W/A/S/D sequence between all four approaches, checking each district arrival. The test uses 50 ms simulation steps and only captures the canvas. Use the actual portfolio to assess controls, overlays and frame timing.

With the Vite dev server running, open /packages/scene/lifecycle.html for the page loader and controller smoke test. It simulates reduced motion and document visibility in its own tab, checks manual pause priority and recreates the scene after disposal. It also checks keyboard focus, simulated fullscreen denial and WebGL context restoration when supported.

Open /packages/scene/controls.html to check the actual hero and a simulated coarse pointer at six viewport sizes. It compares control bounds for the intro, orbit, both lenses, batting, driving and sailing. It leaves the sedan ready for pointer input. This does not emulate a phone GPU or multitouch.

Open /packages/scene/profile.html for a four-view browser sample. Keep the tab visible. Each view gets two seconds to settle followed by six seconds of animation-frame measurements. The report shows median, mean, p95, maximum and the last HUD sample for each view. Draw calls and triangles include the scene, shadow redraws and fullscreen resolve. Hover the readout for internal and output pixel sizes, MSAA and renderer resource counts. Use /packages/scene/profile.html?tour for three one-minute passes with ten-second warmups. Automatic settings can change during a sample. These pages are for development and stay outside the production build.

York’s west wing teaches calculus, econometrics and accounting from bottom to top. The east wing covers microeconomics, public economics and macroeconomics. Teachers point to their course boards. Pigeons take flight near the fountain. Look for Canada geese on Centre Island and swimming west of York. A green shuttle circulates between the stations on the shared road. It yields to the visitor and the sedan. It is ambient traffic and cannot be boarded.
