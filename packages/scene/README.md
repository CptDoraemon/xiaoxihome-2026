# Toronto islands

The portfolio, `xh-scene`, and `xh-multiplayer` share the root npm lockfile. Run commands from the repository root with Node 22 or newer.

- `npm run dev` serves the portfolio and compiles the classic scene script on demand. Editing scene source invalidates the development bundle.
- `npm run build:scene` writes a standalone script into this package's ignored `dist/` directory.
- `npm run build` runs the multiplayer checks, compiles the scene, renders static HTML and writes the complete site to `docs/`. The site build compiles from source independently of the standalone build.
- `npm run preview` serves that build. GitHub Pages continues to serve `main /docs`.

The client loads Three.js 0.160 from the existing jsDelivr origin. The package has no additional npm dependencies. The loader uses the original wide and tall WebP images in `public/scene/`. All scene geometry, surface colours, canvas signs, sky lighting, lake shading and character parts are generated in this package.

## Explore

Drag to orbit and pinch or scroll to zoom. The camera menu includes individual landmarks and Spin. G enters walking mode, WASD moves, arrows turn, Space jumps, E interacts, and T opens travel. The car is in the York car park and the boat is at the marina. Use W/S and A/D to drive. Stop near a walkable surface to exit. F starts a plane tour and C switches the camera. Escape returns to the overview. Five quick clicks on the credit in Settings enable free flight.

## Checks

Run `node packages/scene/check.mjs /path/to/three.module.mjs` with a local ES module copy of the same Three.js version. The checks construct the world, verify destinations, exercise room switching and traffic updates, and search the collision surface for routes from the bridge. They stub the canvas text API and do not test WebGL.

## Current scope

This is an initial playable build. The main islands, Equinox bridge, outer destinations, transit, and interiors are stylized approximations. The four primary islands follow the concept's compass layout with the crossing recentered at the origin. City Hall has a connected lobby, escalator, terrace, council chamber and two roof lifts. In Walk mode use Travel for direct access or E at the doors, escalator or lifts. Other indoor spaces are separate sets. Enter and exit near the marked doors. The tower, rooftops and summit use direct viewpoint transitions. The flight is an automatic tour.

The guide's continuous multi-storey layouts, animated lift and ladder traversal, full vehicle systems, crowd simulation, interactive baseball game, detailed waterfall and underwater environments, and full graphics parity remain incomplete. Upscaling uses a custom sharpening pass. Shadow maps are updated on configuration changes. The desktop and narrow browser previews do not establish performance on physical phones. Multiplayer is not exposed by this build.
