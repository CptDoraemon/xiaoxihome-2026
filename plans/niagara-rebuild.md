# Niagara mountain rebuild · approved handover

Continue autonomously in this thread on main, starting at ceb1953. 40117e5 added portal travel, cube fountain, running stride and jump arcs. ceb1953 completed the portal style change. Preserve both. The live homepage uses the rebuilt scene. Never modify the archive. Commit verified source and regenerated docs locally. No new publication request for this milestone.

1. Replace the small gorge with a Canadian mountain wilderness in the same low-poly palette. Use deterministic, layered terrain, a detailed forested foreground, forest valleys and distant snow-tipped ridges with haze. Hide terrain edges and retain Toronto's ocean horizon. Outer mountains are scenery.
2. Aim for a 90–110 m horseshoe crest and 30–35 m drop, upper river, individual streams, rapids, plunge pool, foam and downstream river. Coordinate the lake cutout, cave, cliffs and river.
3. Animate rising mist, wind spray, daylight rainbow and nighttime lighting. Share the existing water clock and light settings.
4. Preserve Lumi, Lulu, summit, telescope, cave station, railway, underwater tunnel, and travel. Add a forest route, mist walk, crest and mountain overlooks and suspension bridge. Make them reachable and collision tested.
5. Create a cinematic Niagara preset for landscape and portrait. Check the journey and all viewpoints, map, clipping, transitions, day/dusk/night and distance culling. Batch terrain, instance vegetation and warm materials during loading.
6. Use only Codex built-in browser for visuals. Run geometry, route, layout and production checks. Document physical-device limits. Update interface, README, plan and checkpoint.

## Progress

- Preflight complete. Main clean at ceb1953 before this handover. No implementation yet. Old gorge is in packages/scene/src/niagara.js, local offset (-270,230) from regions.js. Old lake discard is in studio.js. Start by inspecting world.js, main.js, niagara.js, view-range.js, hud-map.js and western.js.

- First integration. Horseshoe faces north, x -216 ±50, lip z 32–61, y 16.5 to -15.5. Five connected paths and cinematic view. New visual suites Niagara and NiagaraPhone, Valley test pending. Next check performance, heights and tunnel, frames, radar and sight lines. New files are untracked until verified.

- After automatic compaction, checked main at ceb1953 and reread the handover. Initial IAB Niagara and NiagaraPhone revealed skyline cleft, poorly aimed forest stop and high railing. Updated terrain, tunnel channel, height guard, framing, radar and walking routes. Geometry including new ray tests passed after clearing the forest junction. Next run Valley, retest visuals, refine effects and verify builds.

- IAB Valley round trip passed. Through, Lumi, Lookouts and FarArrival completed. Refined signposts, suspension cables, cliff ledges, forest, water, portrait field of view and telescope. Geometry passed at 874243 instanced triangles. Added ValleyPhone and OrbitFalls for review.

- ValleyPhone and OrbitFalls completed. Added rapids, downstream bend, directional rainbow, lighter spray, telescope lens and README. Geometry passed. Final verification pending.

- Final sightlines clear after excluding the near deck only from the telescope image and trimming a ledge at the crest. End rail tests pass. IAB Niagara, NiagaraPhone, Valley, ValleyPhone, Lookouts, OrbitFalls, Through, Lumi, Aerial, PhoneArrival, FarArrival and Rink complete without console errors. 96 simulated coarse layouts passed. Investigate iframe MutationObserver log independently.

- Complete for local review. Desktop and simulated touch controls passed 96 layouts each. Both embedded control fixtures logged a MutationObserver type error without a source URL. It did not reproduce on the standalone homepage, walkthrough or in the application source. Lifecycle passed including context restoration. Reviewed the local homepage at desktop and 375×812, trimmed the cables to the towers, repeated all five Niagara suites. Geometry (880875 instanced triangles across the world), standalone, multiplayer, Vite production build toronto-S2wikWlD.js and diff checks passed. The outer ranges are scenic. The magnified telescope omits the foreground deck. Physical mobile frame pacing and touch hardware remain untested. No push.

- Guardian follow-up from 0920109. Baseline profile at 1280×720 DPR1 Niagara 38 draws 254k tris 16.7 ms mean 17.0 p95. Symmetric guarded spurs, new Lumi stairs orientation, Lulu lookout and six-sided fir crowns underway. Check both portrait and landscape, rerun profile and production.

- Guardians face north at x -174 and -258, z 16.5. Adjusted telescope focus beyond ledge. IAB Valley, ValleyPhone, Lumi summit to glass tunnel, Niagara, NiagaraPhone, Lookouts, OrbitFalls, Through and FarArrival completed. Fixed the walkthrough steering around the rotated summit hatch. Desktop full profile at 1280×720 high Niagara 60 fps 16.7 ms mean 16.9 ms p95 43 draws 235k tris. Portrait profile.html?niagara at 390×844 DPR1 auto medium upscaled 60 fps 16.7 ms mean 16.9 ms p95 37 draws 232k tris. Built-in browser only, six seconds steady after two seconds settling per stop. No physical handset or thermal test.

### Upstream guardians and open tangerine summit

- Lumi and Lulu now stand at (-162.5, 44) and (-269.5, 44) in gorge coordinates. Sculpted both banks, covered the exposed cave vault and retained the station, telescope and suspension bridge. Follow Cliff walk to Lumi or Forest trail toward Falls overlook for the Lulu ascent.
- The fruit itself is the outdoor deck. Seven flights reach local elevation 18 above the guardian origin, with a protected hatch and a perimeter rail. No glass enclosure. The bridge offers Falls panorama.
- In-app browser, 1280 by 720 automatic medium upscaled, six seconds after settling. Niagara averaged 16.7 ms, p95 17.5 ms, 45 draws, 269k triangles. This is a desktop sample, not a phone benchmark.
- Follow-up to 9d65935. Both guardians share a tangerine profile with radii 1.89 and 1.86 and one green leaf. Lumi has a small open landing at local height 17.32 and a narrow central stair after six turns. This supersedes the larger deck at 18.

## Falls tour · 2026-12-19

The signed branch off Lumi approach starts at a level T junction and climbs to a fitted polygonal pad at valley coordinates (-146, 5.7, 6). Keep the rim profile in sync with the last planks. The 107-second helicopter circuit uses passenger and chase cameras and lands back at the pad. Walkthrough cases Heli and HeliPhone cover the approach, controls, landing and early return. Geometry checks sample the two joins, rotor clearance and Lumi entrance arch.

## Upper Niagara · 2026-12-19

The river curves through five pine islands into a high mountain basin upstream of the existing crest. The upper function in highlands.js supplies the centre and half width for the riverbed, both water meshes, radar and cockpit map. The lake joins at local z 228. Keep the shared edge aligned and the outer mesh edges buried in the banks. Only the near channel needs the detailed foam shader. The forest uses instanced crowns. The lake stays visible throughout the tour.

The flight crosses the lip, rounds the outlet near local z 244 and follows the rapids downstream. The return panorama widens on narrow screens around 65–71 seconds. Upstream and UpstreamPhone capture the passenger view in daylight. Heli and HeliPhone cover both camera modes, approach, landing and early exit.
