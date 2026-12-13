/*
  Toronto and Niagara. Explore the city and falls on foot, by road, rail, boat or plane.
  Crafted by Xiaoxi Yu and Claude.

  It brings its own styles, controls and 3D engine (three.js 0.160).
  The page only provides an element with a size and calls init with its id:

    <div id="3d-scene-container"></div>
    <script src="toronto.js"></script>
    <script>xiaoxihomeToronto.init('3d-scene-container');</script>

  The scene fills the element and follows it when it is resized. One scene per page.

  init(target, options) returns a promise of a handle: { pause(), resume(), paused, dispose() }.
    target    an element, or its id
    stats     the fps and draw-call readout: shown by default unless false (default true); a choice saved in Settings wins
    title     { level: 1-6 } for the heading's level (default 2), or false for no heading
    keyboard  'focus' (default): shortcuts work only while the scene has focus or the pointer is over it; 'global': always
    wheel     'zoom' (default): the wheel always zooms; 'modifier': Ctrl or Cmd + wheel zooms and the plain wheel scrolls the page;
              'after-click': the wheel zooms once the scene is clicked, until the pointer leaves it
    font      a CSS font-family for the interface, or false to inherit the page's font; either skips Google Fonts
    onFullscreenChange(fullscreen)  called when the scene enters or leaves full screen. The button in the top right uses the
              Fullscreen API on the container; where there is none (iPhone Safari, an iframe without allowfullscreen) the
              container fills the window instead, and this is the page's cue to stop its own scrolling
  loader    { wide, tall } picture URLs for the loading screen, or false for none. Default: loader-wide.webp and loader-tall.webp next to
            toronto.js. If a picture fails, the copy next to toronto.js is tried, then a plain twilight gradient shows instead
  pause() stops the render loop and all input to the scene, so the wheel scrolls the page; resume() picks up where it was.
*/
(function () {
  'use strict';
  const SELF = (document.currentScript && document.currentScript.src) || location.href;   // the loader's pictures sit next to this file
  const relUrl = f => { try { return new URL(f, SELF).href; } catch (e) { return f; } };
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0';
  const ESM = p => THREE_URL + p + '/+esm';   // jsDelivr's ES module builds: the add-ons import three from the same URL, so there is one copy
  const CSS = ".xht{position:relative;overflow:hidden;isolation:isolate}.xht{--xf:Archivo,system-ui,sans-serif;color-scheme:dark;--ink:#eef1f6;--mute:#9aa3b2;--pill:rgba(24,27,34,.72);--line:rgba(255,255,255,.14);--acc:#ff4a5a}.xht,.xht *{box-sizing:border-box;min-width:0}.xht{background:#000;color:var(--ink);font:15px/1.5 var(--xf);overflow:hidden}.xht #stage{position:absolute;inset:0}.xht #stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}.xht #stage canvas:active{cursor:grabbing}.xht .hud{position:absolute;top:max(16px,2.5vw);left:max(16px,2.5vw);max-width:min(420px,calc(100vw - 32px));pointer-events:none}.xht:focus{outline:none}.xht:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}.xht .hud .ttl{margin:0 0 4px;font-size:clamp(22px,3.2vw,34px);line-height:1.05;font-weight:700;letter-spacing:-.01em}.xht .hud p{margin:0;color:var(--mute);font-size:14px}.xht .views{position:absolute;left:50%;bottom:max(16px,2.5vw);transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;padding:6px;border-radius:999px;background:var(--pill);border:1px solid var(--line);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);width:max-content;max-width:calc(100vw - 24px)}.xht .views button{font:600 14px var(--xf);color:var(--ink);background:transparent;border:0;border-radius:999px;min-height:40px;padding:0 14px;cursor:pointer}.xht .views button:hover{background:rgba(255,255,255,.08)}.xht .views button[aria-pressed=true]{background:var(--ink);color:#111}.xht .views button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}.xht .views .sep{width:1px;background:var(--line);margin:6px 2px}.xht [hidden]{display:none!important}.xht .jumpBtn{position:absolute;right:max(16px,2.5vw);bottom:calc(max(16px,2.5vw) + 96px);width:96px;height:96px;padding:0;border-radius:50%;background:var(--pill);border:1px solid var(--line);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:none;place-items:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.xht .jumpBtn::before{content:\"\";position:absolute;inset:9px;border-radius:50%;border:1.5px solid var(--mute);opacity:.25;pointer-events:none}.xht .jumpBtn .knob{width:60px;height:60px;border-radius:50%;background:#fff;opacity:.9;box-shadow:0 2px 10px rgba(0,0,0,.35);pointer-events:none;transition:transform .12s ease-out}.xht .jumpBtn:active .knob,.xht .jumpBtn.on .knob{transform:scale(.88) translateY(2px);transition:none}@media(pointer:coarse){.xht .jumpBtn{display:grid}}.xht .moveBtn{right:auto;left:max(16px,2.5vw)}.xht .moveBtn .knob{display:grid;place-items:center}.xht .views button.go{background:var(--acc);color:#fff}.xht .views button.sit{background:var(--ink);color:#111}.xht .views button.sit.offer{animation:xht-breathe 1.8s ease-in-out infinite}.xht #sit:not([data-mode=act]) .ico-act,.xht #sit:not([data-mode=stand]) .ico-exit{display:none}@keyframes xht-breathe{0%,100%{box-shadow:0 0 0 0 rgba(255,236,200,0);transform:scale(1)}50%{box-shadow:0 0 16px 5px rgba(255,236,200,.75);transform:scale(1.07)}}@media (prefers-reduced-motion:reduce){.xht .views button.sit.offer{animation:none;box-shadow:0 0 12px 3px rgba(255,236,200,.6)}}.xht .views [hidden]{display:none}.xht .views button.go:hover{background:#ff6573}.xht .carhud{position:absolute;top:max(16px,2.5vw);left:50%;transform:translateX(-50%);padding:8px 14px 9px;border-radius:14px;background:var(--pill);border:1px solid var(--line);font:600 14px var(--xf);font-variant-numeric:tabular-nums;text-align:center;min-width:230px;z-index:5}.xht .carhud[hidden]{display:none}.xht .carhud .bat{height:8px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden;margin-bottom:6px}.xht .carhud .bat i{display:block;height:100%;width:64%;background:#3ad06a;transition:width .3s}.xht .carhud .bat i[data-low=\"1\"]{background:#e8322a}.xht .carhud .bat i[data-chg=\"1\"]{animation:xht-carchg 1.2s ease-in-out infinite}@keyframes xht-carchg{50%{opacity:.5}}.xht .carhud p{margin:0;white-space:nowrap}.xht #carHudSub{font-weight:500;font-size:12px;opacity:.82;margin-top:3px}.xht #carHudSub:empty{display:none}.xht .fly .readout{position:absolute;top:max(16px,2.5vw);left:max(16px,2.5vw);margin:0;padding:8px 14px;border-radius:999px;background:var(--pill);border:1px solid var(--line);font:600 15px var(--xf);font-variant-numeric:tabular-nums;white-space:pre}.xht .fly .hint{position:absolute;top:calc(max(16px,2.5vw) + 48px);left:max(16px,2.5vw);margin:0;max-width:min(380px,calc(100vw - 32px));color:var(--mute);font-size:13px;pointer-events:none}.xht .toast{position:absolute;left:50%;top:max(16px,2.5vw);transform:translate(-50%,-8px);padding:9px 16px;border-radius:999px;background:rgba(255,74,90,.92);color:#fff;font-weight:600;font-size:14px;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;max-width:calc(100vw - 32px);text-align:center}.xht .toast.on{opacity:1;transform:translate(-50%,0)}@media(max-width:600px){.xht .fly .hint{display:none}.xht .toast{top:auto;bottom:120px}}.xht .tpmenu{position:absolute;left:50%;bottom:calc(max(16px,2.5vw) + 64px);transform:translateX(-50%);display:flex;flex-direction:column;gap:4px;padding:6px;border-radius:18px;background:var(--pill);border:1px solid var(--line);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);min-width:210px}.xht .tpmenu p{margin:4px 10px 2px;color:var(--mute);font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}.xht .tpmenu button{font:600 14px var(--xf);color:var(--ink);background:transparent;border:0;border-radius:12px;min-height:40px;padding:0 14px;text-align:left;cursor:pointer}.xht .tpmenu button:hover{background:rgba(255,255,255,.08)}.xht .tpmenu button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}.xht .views button#tpBtn[aria-expanded=true]{background:var(--ink);color:#111}.xht .views button#tpBtn{display:inline-grid;place-items:center;min-width:44px;padding:0 6px}.xht .views button.iconBtn{display:inline-grid;place-items:center;width:44px;height:44px;min-width:44px;padding:0;border-radius:50%;align-self:center}.xht .views button#walkExit,.xht .views button.exitBtn{display:inline-grid;place-items:center;width:44px;height:44px;min-width:44px;padding:0;border-radius:50%;align-self:center;margin-left:26px;position:relative}.xht .views button#walkExit::before,.xht .views button.exitBtn::before{content:\"\";position:absolute;left:-14px;top:8px;bottom:8px;width:1px;background:var(--line);pointer-events:none}.xht .flyNav{align-items:center}.xht .views button#cam[aria-pressed=true]{background:var(--ink);color:#111}.xht .speedTag{font:600 14px var(--xf);font-variant-numeric:tabular-nums;min-width:44px;text-align:center;color:var(--ink);opacity:.9}.xht .views button#camBtnMain[aria-expanded=true]{background:rgba(255,255,255,.18)}.xht #camMenu{overscroll-behavior:contain;left:max(16px,2.5vw);transform:none;z-index:6}.xht .tpmenu button[aria-pressed=true]:not(.swRow){background:rgba(255,255,255,.14)}.xht .tpmenu .msep{height:1px;background:var(--line);margin:2px 8px}.xht .swRow{display:flex;align-items:center;justify-content:space-between;gap:12px}.xht .swRow .sw{position:relative;width:34px;height:20px;border-radius:999px;background:rgba(255,255,255,.18);transition:background .2s}.xht .swRow .sw::after{content:\"\";position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:var(--ink);transition:transform .2s}.xht .swRow[aria-pressed=true] .sw{background:var(--acc)}.xht .swRow[aria-pressed=true] .sw::after{transform:translateX(14px)}.xht #setBtn,.xht #fsBtn{position:absolute;top:8px;left:8px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;padding:0;color:var(--ink);background:var(--pill);border:1px solid var(--line);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;z-index:7}.xht #setBtn:hover,.xht #fsBtn:hover{background:rgba(255,255,255,.12)}.xht #setBtn[aria-expanded=true]{background:var(--ink);color:#111}.xht #setBtn:focus-visible,.xht #fsBtn:focus-visible{outline:2px solid var(--acc);outline-offset:2px}.xht #setBtn svg{transition:transform .3s}.xht #setBtn[aria-expanded=true] svg{transform:rotate(60deg)}.xht #setMenu{top:60px;bottom:auto;left:8px;transform:none;z-index:7;min-width:250px;max-height:calc(100% - 76px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}#setMenu>*{flex-shrink:0}.xht .tpmenu .seg{display:flex;gap:4px;padding:0 2px}.xht .tpmenu .seg button{flex:1;text-align:center;padding:0 6px}.xht #setMenu .credit{margin:4px 10px 6px;color:var(--mute);font-size:12px;line-height:1.5}.xht #setMenu .credit a{color:var(--ink);text-decoration:underline;text-underline-offset:2px}.xht #setMenu .credit a:focus-visible{outline:2px solid var(--acc);outline-offset:2px;border-radius:3px}.xht #tpFlash{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 55%,rgba(235,252,255,.95) 0%,rgba(140,225,255,.7) 28%,rgba(60,120,255,.25) 60%,rgba(20,30,80,0) 85%)}.xht .hud,.xht .fly .readout,.xht .fly .hint{display:none!important}.xht #fps{position:absolute;top:6px;right:60px;font:500 11px/1.3 ui-monospace,Menlo,Consolas,monospace;color:rgba(255,255,255,.72);text-shadow:0 1px 2px rgba(0,0,0,.8);font-variant-numeric:tabular-nums;pointer-events:none;z-index:20;text-align:right;white-space:pre}.xht #msg{position:absolute;inset:0;z-index:40;overflow:hidden;background:#0b1236 linear-gradient(180deg,#141d63 0%,#2a35a6 46%,#7a56c8 59%,#ee9bb6 64.5%,#3a3f9e 65.5%,#1a2370 80%,#0b1236 100%);color:#eef1f6;transition:opacity .7s ease}.xht #msg.done{opacity:0;pointer-events:none}.xht .ldPic{position:absolute;inset:0;transition:transform .8s ease-in}.xht #msg.done .ldPic{transform:scale(1.05)}.xht .ldPic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .9s ease;animation:xhtKb 20s cubic-bezier(.2,.6,.3,1) forwards}.xht .ldPic img.in{opacity:1}@keyframes xhtKb{from{transform:scale(1.09)}to{transform:scale(1)}}.xht .ldFoot{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;gap:12px;padding:64px 24px max(28px,6vh);background:linear-gradient(rgba(6,9,32,0),rgba(6,9,32,.6));text-align:center}.xht #ldTxt{font:600 13px/1.3 var(--xf);letter-spacing:.12em;text-transform:uppercase;text-shadow:0 1px 8px rgba(0,0,0,.6);animation:xhtBreath 2.4s ease-in-out infinite}@keyframes xhtBreath{50%{opacity:.62}}.xht .ldBar{position:relative;width:min(320px,70%);height:3px;border-radius:2px;background:rgba(255,255,255,.2);overflow:hidden}.xht .ldBar>i{position:absolute;inset:0;background:linear-gradient(90deg,#ff7ad9,#ffc36b);transform:scaleX(.04);transform-origin:left;transition:transform .5s ease}.xht .ldBar::after{content:\"\";position:absolute;top:0;bottom:0;left:0;width:30%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);animation:xhtShine 1.8s linear infinite}@keyframes xhtShine{from{transform:translateX(-100%)}to{transform:translateX(340%)}}.xht #msg.err .ldBar{display:none}.xht #msg.err #ldTxt{animation:none;text-transform:none;letter-spacing:0;font-weight:500;font-size:15px}@media (prefers-reduced-motion:reduce){.xht #msg,.xht .ldPic,.xht .ldPic img,.xht .ldBar>i{transition:none}.xht .ldPic img,.xht #ldTxt,.xht .ldBar::after{animation:none}.xht #msg.done .ldPic{transform:none}}@media(max-width:600px){.xht .views{border-radius:18px}.xht .views .sep{display:none}.xht .views button{padding:0 11px;font-size:13px}.xht .hud p{font-size:13px}}.xht #fsBtn{left:auto;right:8px}.xht #fsBtn .off,.xht #fsBtn[aria-pressed=true] .on{display:none}.xht #fsBtn[aria-pressed=true] .off{display:block}.xht.xht-fill{position:fixed!important;inset:0!important;width:auto!important;height:auto!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;margin:0!important;transform:none!important;z-index:2147483000!important}.xht.xht-paused *{pointer-events:none!important}";
  const HTML = "<div id=\"stage\"></div>\n<div id=\"tpFlash\" aria-hidden=\"true\"></div>\n<header class=\"hud\">\n  <h2 class=\"ttl\">Toronto after dark</h2>\n  <p>City Hall, the CN Tower, Rogers Centre and York University's Vari Hall by the lake at night. Drag to orbit, scroll or pinch to zoom. Press G to walk around or F to ride along on the plane's tour, and drag to look around while you ride.</p>\n</header>\n<div class=\"tpmenu\" id=\"camMenu\" role=\"menu\" aria-label=\"Camera\" hidden>\n  <p>Views</p>\n  <button role=\"menuitemradio\" data-v=\"overview\" aria-pressed=\"false\">Overview</button>\n  <button role=\"menuitemradio\" data-v=\"hall\" aria-pressed=\"false\">City Hall</button>\n  <button role=\"menuitemradio\" data-v=\"cn\" aria-pressed=\"false\">CN Tower</button>\n  <button role=\"menuitemradio\" data-v=\"dome\" aria-pressed=\"false\">Rogers Centre</button>\n  <button role=\"menuitemradio\" data-v=\"york\" aria-pressed=\"false\">YorkU</button>\n  <button role=\"menuitemradio\" data-v=\"isle\" aria-pressed=\"false\">Centre Island</button>\n  <button role=\"menuitemradio\" data-v=\"hike\" aria-pressed=\"false\">Hiking island</button>\n    <button role=\"menuitemradio\" data-v=\"cabin\" aria-pressed=\"true\">Cabin</button>\n    <span class=\"msep\"></span>\n  <p>Niagara Falls</p>\n  <button role=\"menuitemradio\" data-v=\"falls\" aria-pressed=\"false\">Guardian Gate</button>\n  <button role=\"menuitemradio\" data-v=\"great\" aria-pressed=\"false\">Great Falls</button>\n  <button role=\"menuitemradio\" data-v=\"panorama\" aria-pressed=\"false\">Niagara Panorama</button>\n  <button role=\"menuitemradio\" data-v=\"gorge\" aria-pressed=\"false\">Canyon View</button>\n  <span class=\"msep\"></span>\n  <button role=\"menuitemcheckbox\" id=\"spin\" class=\"swRow\" aria-pressed=\"false\">Spin<span class=\"sw\" aria-hidden=\"true\"></span></button>\n</div>\n<nav class=\"views\" id=\"viewsNav\" aria-label=\"Camera and modes\">\n  <button id=\"camBtnMain\" class=\"iconBtn\" aria-expanded=\"false\" aria-controls=\"camMenu\" aria-label=\"Camera views\" title=\"Camera views\"><svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 8.5A2 2 0 0 1 5 6.5h2.4l1.6-2.2h6l1.6 2.2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"/><circle cx=\"12\" cy=\"13\" r=\"3.6\"/></svg></button>\n  <span class=\"sep\"></span>\n  <button id=\"walkBtn\" class=\"mode iconBtn\" aria-label=\"Walk around\" title=\"Walk around (G)\"><svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"13.2\" cy=\"3.6\" r=\"2.4\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M12.4 7.8 10.8 14\"/><path d=\"M7.6 11.2l3.6-3.3 2.9 2.6 2.7.6\"/><path d=\"M10.8 14l-3 6.4M10.8 14l3.4 2.6v4.2\"/></svg></button>\n  <button id=\"flyBtn\" class=\"mode iconBtn\" aria-label=\"Ride the plane\" title=\"Ride the plane (F)\"><svg width=\"30\" height=\"30\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M4 10.6 17.4 10.8 19.6 11.6 20 12.9 19.6 14.2 17.4 15H6.8Z\"/><path d=\"M1.6 6.6h2.6l2.6 4.4H3Z\"/><rect x=\"7.6\" y=\"5.2\" width=\"10.6\" height=\"2.4\" rx=\"1.2\"/><rect x=\"7.6\" y=\"16.4\" width=\"10.6\" height=\"2.4\" rx=\"1.2\"/><rect x=\"12.2\" y=\"6.5\" width=\"1.8\" height=\"11\" rx=\".6\"/><rect x=\"20.8\" y=\"7.6\" width=\"1.9\" height=\"10.6\" rx=\".95\"/></svg></button>\n  <button id=\"rideBtn\" class=\"mode iconBtn\" aria-label=\"Streetcar driver's view\" title=\"Streetcar driver's view\"><svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 2.5h6M12 2.5v3\"/><rect x=\"4\" y=\"5.5\" width=\"16\" height=\"13\" rx=\"3\" fill=\"currentColor\" fill-opacity=\".18\"/><path d=\"M4 12h16\"/><path d=\"M7.5 8.5h2.5M14 8.5h2.5\"/><circle cx=\"8\" cy=\"15.3\" r=\".9\" fill=\"currentColor\"/><circle cx=\"16\" cy=\"15.3\" r=\".9\" fill=\"currentColor\"/><path d=\"M7 18.5 5.5 21.5M17 18.5l1.5 3M3 21.5h18\"/></svg></button>\n</nav>\n<section id=\"walk\" class=\"fly\" hidden aria-label=\"Walking controls\">\n  <p class=\"readout\" id=\"walkWhere\">Walking in Nathan Phillips Square</p>\n  <p class=\"hint\">Move with WASD or the arrow keys, drag to swing the camera, scroll to zoom, Space to jump, T to teleport to another island, E to interact (sit on a bench or chair, climb a ladder, drive, ride a bike or board a boat), Esc to exit. The bridge in the middle links all four islands, the tunnel under the ROGERS CENTRE sign leads onto the field, where the roof slides open and shut every minute, and a ramp on the far left climbs to City Hall. Walk into the CN Tower lobby and step into the glass elevator: it turns you to face the door, rides up to the observation deck by itself and walks you out (and the same on the way down). From there, press E or Climb at the foot of the ladder to climb up to the patio on the pod's roof, and from the patio up the shaft to the SkyPod; the climb runs by itself. The City Hall front doors slide open as you walk up to them, an escalator in an alcove at the back of the lobby rides up into the glass council chamber, and the lifts at either end of the back wall take over once you walk in: they carry you straight up to the tower roof, showing the floor as you pass, and walk you out at the top. On the York University island, Vari Hall's glass doors slide open too: walk into the tall wood-lined rotunda, climb the stairs in the glass stairwells either side to the balconies on the two upper floors, and go through to the classrooms in the wings, or out the back door into the lamp-lit rear garden. In tight spots like the stairs and classrooms the view switches to first person by itself, and back once there is room. On the outer ring, the ferry from the dock by the City Hall stop runs out to Centre Island past the Rogers Centre, where the little plane takes off and lands on its runway, and the red Model 3 in the YorkU parking lot is yours to drive round the ring: E gets in and out, its battery runs down as you drive, and it refills when you park it at the Supercharger. North of the CN Tower, a speedboat waits at a dock off the ring: E steps aboard and off, W is the throttle, S slows and reverses, A and D steer. Drive across to the hiking island, where two bikes stand at the dock to ride up the trail, round the little lake and over the summit.</p>\n  <p class=\"hint\" id=\"elevHint\" aria-live=\"polite\"></p>\n  <p class=\"hint\" id=\"sitHint\" aria-live=\"polite\"></p>\n  <div class=\"carhud\" id=\"carHud\" hidden role=\"status\" aria-label=\"Model 3 battery\"><div class=\"bat\"><i id=\"carHudBar\"></i></div><p id=\"carHudTxt\"></p><p id=\"carHudSub\"></p></div>\n  <button class=\"jumpBtn moveBtn\" id=\"moveBtn\" aria-label=\"Move forward\"><span class=\"knob\"><svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#151820\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 19V5M6 11l6-6 6 6\"/></svg></span></button>\n  <button class=\"jumpBtn\" id=\"jumpBtn\" aria-label=\"Jump\"><span class=\"knob\"></span></button>\n  <nav class=\"views\">\n    <button id=\"sit\" class=\"sit iconBtn\" data-mode=\"act\" aria-label=\"Interact\" title=\"Interact (E)\" hidden><svg class=\"ico-act\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"10.6\" cy=\"4.2\" r=\"1\" stroke-width=\"1.6\" opacity=\"0\"><animate attributeName=\"r\" values=\"1;1;5.2\" keyTimes=\"0;0.3;1\" dur=\"1.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;0.9;0\" keyTimes=\"0;0.3;1\" dur=\"1.8s\" repeatCount=\"indefinite\"/></circle><circle cx=\"10.6\" cy=\"4.2\" r=\"1\" stroke-width=\"1.6\" opacity=\"0\"><animate attributeName=\"r\" values=\"1;1;5.2\" keyTimes=\"0;0.3;1\" dur=\"1.8s\" begin=\"0.45s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0;0.6;0\" keyTimes=\"0;0.3;1\" dur=\"1.8s\" begin=\"0.45s\" repeatCount=\"indefinite\"/></circle><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 1.4;0 1.4;0 0;0 1.4\" keyTimes=\"0;0.12;0.3;1\" calcMode=\"spline\" keySplines=\".4 0 .2 1;.4 0 .2 1;.4 0 .2 1\" dur=\"1.8s\" repeatCount=\"indefinite\"/><path d=\"M9 13.2V5.8a1.6 1.6 0 0 1 3.2 0V11.4M12.2 10.6v-.6a1.6 1.6 0 0 1 3.2 0v1.4M15.4 11.2a1.6 1.6 0 0 1 3.2 0v3.4c0 3.9-2.6 6.9-6.4 6.9h-1c-2.1 0-3.4-.8-4.6-2.3l-2.7-3.3a1.5 1.5 0 0 1 2.3-1.9L9 15.6\"/></g></svg><svg class=\"ico-exit\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2.5 21.5h12M4 21.5V3h9.6v18.5\"/><path d=\"M5 4.2 12 4.2 12 20.8 5 20.8Z\" fill=\"currentColor\" fill-opacity=\".35\" stroke-width=\"1.6\"><animate attributeName=\"d\" values=\"M5 4.2 12 4.2 12 20.8 5 20.8Z;M5 4.2 12 4.2 12 20.8 5 20.8Z;M5 4.2 8.6 5.8 8.6 19.6 5 20.8Z;M5 4.2 8.6 5.8 8.6 19.6 5 20.8Z;M5 4.2 12 4.2 12 20.8 5 20.8Z;M5 4.2 12 4.2 12 20.8 5 20.8Z\" keyTimes=\"0;0.2;0.4;0.75;0.92;1\" calcMode=\"spline\" keySplines=\".4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1\" dur=\"2.4s\" repeatCount=\"indefinite\"/></path><g opacity=\"0\"><animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.2;0.4;0.75;0.92;1\" calcMode=\"spline\" keySplines=\".4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1\" dur=\"2.4s\" repeatCount=\"indefinite\"/><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-3 0;-3 0;0 0;1 0;1 0;-3 0\" keyTimes=\"0;0.2;0.4;0.75;0.92;1\" calcMode=\"spline\" keySplines=\".4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1;.4 0 .2 1\" dur=\"2.4s\" repeatCount=\"indefinite\"/><path d=\"M14.6 12.5h6M17.7 9.6l2.9 2.9-2.9 2.9\"/></g></svg></button>\n    <span class=\"sep\" id=\"sitSep\" hidden></span>\n    <button id=\"tpBtn\" aria-expanded=\"false\" aria-controls=\"tpMenu\" aria-label=\"Teleport\" title=\"Teleport (T)\"><svg width=\"30\" height=\"30\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"3.7\" r=\"2.7\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M12 7.6V13\" stroke-width=\"3\"/><path d=\"M7.4 5.6 12 9l4.6-3.4M8 17l4-4 4 4\" stroke-width=\"2.6\"/><ellipse cx=\"12\" cy=\"20.8\" rx=\"10\" ry=\"2.1\" stroke-width=\"2.2\"/></svg></button>\n    <button id=\"walkExit\" class=\"go\" aria-label=\"Exit\" title=\"Exit (Esc)\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.4\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg></button>\n  </nav>\n  <div class=\"tpmenu\" id=\"tpMenu\" role=\"menu\" hidden>\n    <p>Teleport to</p>\n    <button role=\"menuitem\" data-tp=\"hall\">City Hall</button>\n    <button role=\"menuitem\" data-tp=\"dome\">Rogers Centre</button>\n    <button role=\"menuitem\" data-tp=\"cn\">CN Tower</button>\n    <button role=\"menuitem\" data-tp=\"york\">YorkU</button>\n    <button role=\"menuitem\" data-tp=\"isle\">Centre Island</button>\n    <button role=\"menuitem\" data-tp=\"hike\">Hiking island</button>\n    <button role=\"menuitem\" data-tp=\"cabin\">Cabin</button>\n    <button role=\"menuitem\" data-tp=\"mimico\">Mimico</button><button role=\"menuitem\" data-tp=\"tunnel\">Glass tunnel</button>\n    <button role=\"menuitem\" data-tp=\"falls\">Niagara Falls</button>\n    <button role=\"menuitem\" data-tp=\"lookout\">Falls lookout</button>\n  </div>\n</section>\n<section id=\"fly\" class=\"fly\" hidden aria-label=\"Plane ride\">\n  <p id=\"readout\" class=\"readout\">Waiting on the runway</p>\n  <p class=\"hint\">You're riding along on the plane's tour: it takes off from the Centre Island runway, flies round the city, lands and goes again. C swaps between the tail and cockpit views, Esc ends the ride.</p>\n  <nav class=\"views flyNav\">\n    <button id=\"cam\" class=\"iconBtn\" aria-pressed=\"false\" aria-label=\"Cockpit view\" title=\"Cockpit view (C)\"><svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 8.5A2 2 0 0 1 5 6.5h2.4l1.6-2.2h6l1.6 2.2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"/><circle cx=\"12\" cy=\"13\" r=\"3.6\"/></svg></button>\n    <button id=\"exit\" class=\"go iconBtn exitBtn\" aria-label=\"End the ride\" title=\"End the ride (Esc)\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.4\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg></button>\n  </nav>\n</section>\n<div id=\"toast\" class=\"toast\" role=\"status\" aria-live=\"polite\"></div>\n<div id=\"msg\" role=\"status\"><picture class=\"ldPic\" id=\"ldPic\" aria-hidden=\"true\"><img alt=\"\" decoding=\"async\" fetchpriority=\"high\"></picture><div class=\"ldFoot\"><div id=\"ldTxt\">Loading the 3D engine\u2026</div><div class=\"ldBar\" aria-hidden=\"true\"><i id=\"ldBarI\"></i></div></div></div>\n<div id=\"fps\"></div>\n<button id=\"setBtn\" aria-expanded=\"false\" aria-controls=\"setMenu\" aria-label=\"Settings\" title=\"Settings\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z\"/></svg></button>\n<button id=\"fsBtn\" aria-pressed=\"false\" aria-label=\"Full screen\" title=\"Full screen\"><svg class=\"on\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5\"/></svg><svg class=\"off\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5\"/></svg></button>\n<div class=\"tpmenu\" id=\"setMenu\" role=\"menu\" aria-label=\"Settings\" hidden>\n  <p>Graphics</p>\n  <button role=\"menuitemcheckbox\" id=\"optFps\" class=\"swRow\" aria-pressed=\"true\" title=\"Frame rate, frame time, draw calls, resolution and shadows, top right\">Performance info<span class=\"sw\" aria-hidden=\"true\"></span></button>\n  <button role=\"menuitemcheckbox\" id=\"optFsr\" class=\"swRow\" aria-pressed=\"true\" title=\"Sharpen the image when drawing below full resolution (FSR 1 style)\">Upscaling<span class=\"sw\" aria-hidden=\"true\"></span></button>\n  <button role=\"menuitemcheckbox\" id=\"optAa\" class=\"swRow\" aria-pressed=\"true\" title=\"Smooth jagged edges (4x multisampling)\">Anti-aliasing<span class=\"sw\" aria-hidden=\"true\"></span></button>\n  <p id=\"resHead\">Resolution</p>\n  <div class=\"seg\" role=\"group\" aria-labelledby=\"resHead\">\n    <button data-res=\"auto\" aria-pressed=\"true\" title=\"Start at Low and step up while the frame rate holds\">Auto</button>\n    <button data-res=\"low\" aria-pressed=\"false\" title=\"Always render at a quarter resolution\">Low</button>\n    <button data-res=\"med\" aria-pressed=\"false\" title=\"Always render at half resolution\">Med</button>\n    <button data-res=\"high\" aria-pressed=\"false\" title=\"Always render at full resolution\">High</button>\n  </div>\n  <p id=\"shdHead\">Shadows</p>\n  <div class=\"seg\" role=\"group\" aria-labelledby=\"shdHead\">\n    <button data-shd=\"auto\" aria-pressed=\"true\" title=\"Rises and falls with the frame rate, together with Auto resolution\">Auto</button>\n    <button data-shd=\"off\" aria-pressed=\"false\" title=\"No shadows\">Off</button>\n    <button data-shd=\"low\" aria-pressed=\"false\" title=\"Soft, blurry shadows (1024 map)\">Low</button>\n    <button data-shd=\"med\" aria-pressed=\"false\" title=\"Medium shadows (2048 map)\">Med</button>\n    <button data-shd=\"high\" aria-pressed=\"false\" title=\"Sharp shadows (3072 map)\">High</button>\n  </div>\n  <p id=\"timeHead\">Time</p>\n  <div class=\"seg\" role=\"group\" aria-labelledby=\"timeHead\">\n    <button id=\"timeNight\" data-time=\"night\" aria-pressed=\"false\" title=\"Always night\">Night</button>\n    <button id=\"timeDusk\" data-time=\"dusk\" aria-pressed=\"true\" title=\"Always dusk\">Dusk</button>\n    <button id=\"timeDay\" data-time=\"day\" aria-pressed=\"false\" title=\"Always day\">Day</button>\n    <button id=\"timeAuto\" data-time=\"auto\" aria-pressed=\"false\" title=\"A full day every 2 minutes\">Auto</button>\n  </div>\n  <span class=\"msep\"></span>\n  <button role=\"menuitem\" id=\"optReset\" title=\"Clear saved settings and browser storage, and go back to the defaults\">Reset settings</button>\n  <span class=\"msep\"></span>\n  <div class=\"credit\">Crafted by Xiaoxi Yu and Claude<br><a href=\"https://xiaoxihome.com\" target=\"_blank\" rel=\"noopener\">xiaoxihome.com</a></div>\n</div>\n";
  let started = null;

  function init(target, options) {
    const root = typeof target === 'string' ? document.getElementById(target) : target;
    if (!root || root.nodeType !== 1) return Promise.reject(new Error('xiaoxihomeToronto.init: no element ' + (typeof target === 'string' ? 'with id "' + target + '"' : 'given')));
    if (started) return started;   // one scene per page; dispose() frees the page for another
    const o = options || {};
    const OPT = {
      stats: o.stats !== false,
      title: o.title === false ? false : [1, 2, 3, 4, 5, 6].includes(+(o.title && o.title.level)) ? +o.title.level : 2,
      keyboard: o.keyboard === 'global' ? 'global' : 'focus',
      wheel: o.wheel === 'modifier' || o.wheel === 'after-click' ? o.wheel : 'zoom',
      font: typeof o.font === 'string' && o.font.trim() ? o.font : o.font === false ? false : null,
      onFullscreenChange: typeof o.onFullscreenChange === 'function' ? o.onFullscreenChange : null,
      loader: o.loader === false ? false : { wide: (o.loader && o.loader.wide) || relUrl('loader-wide.webp'), tall: (o.loader && o.loader.tall) || relUrl('loader-tall.webp') },
    };
    if (!document.getElementById('xht-style')) {
      const st = document.createElement('style'); st.id = 'xht-style'; st.textContent = CSS; document.head.appendChild(st);
    }
    if (OPT.font === null && !document.getElementById('xht-font')) {
      const ln = document.createElement('link'); ln.id = 'xht-font'; ln.rel = 'stylesheet'; ln.href = 'https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700&display=swap'; document.head.appendChild(ln);
    }
    const pageFont = getComputedStyle(root).fontFamily;   // read before the scene's own styles apply
    root.classList.add('xht'); root.innerHTML = HTML;
    if (OPT.font !== null) root.style.setProperty('--xf', OPT.font || pageFont);
    { const h = root.querySelector('.hud .ttl');
      if (OPT.title === false) h.remove();
      else if (OPT.title !== 2) { const n = document.createElement('h' + OPT.title); n.className = 'ttl'; n.textContent = h.textContent; h.replaceWith(n); } }
    const msg = root.querySelector('#msg');
    { const pic = msg.querySelector('#ldPic'), img = pic && pic.querySelector('img');   // the loading picture: the tall one on a portrait screen, faded in once it has arrived
      if (!OPT.loader || !img) { if (pic) pic.remove(); }
      else {
        // try the page's pictures first, then our own copies next to this file; if every one fails, the picture goes
        // and the twilight gradient behind it stays, so the loader never shows a broken image
        const tall = window.matchMedia && matchMedia('(orientation: portrait)').matches, own = { wide: relUrl('loader-wide.webp'), tall: relUrl('loader-tall.webp') };
        const tries = [...new Set((tall ? [OPT.loader.tall, own.tall, OPT.loader.wide, own.wide] : [OPT.loader.wide, own.wide]).filter(Boolean))];
        let k = 0;
        img.addEventListener('load', () => img.classList.add('in'));
        img.addEventListener('error', () => { if (++k < tries.length) img.src = tries[k]; else pic.remove(); });
        img.src = tries[0];
      } }
    const say = t => { const e = msg.querySelector('#ldTxt'); if (e) e.textContent = t; };
    let ready = false, gone = false;
    const onErr = () => { if (!ready && msg.isConnected) { msg.classList.add('err'); say('The 3D scene could not load here. Try reloading the page.'); } };
    window.addEventListener('error', onErr);
    let building = false;
    const slowT = setTimeout(() => { if (!ready && !building && msg.isConnected) say('Still loading the 3D engine. If nothing appears, reload the page.'); }, 12000);
    const onReady = () => { ready = true; clearTimeout(slowT); window.removeEventListener('error', onErr); };
    const p = Promise.all([
      import(ESM('')),
      import(ESM('/examples/jsm/controls/OrbitControls.js')),
      import(ESM('/examples/jsm/objects/Reflector.js')),
      import(ESM('/examples/jsm/geometries/ConvexGeometry.js')),
    ]).then(async ([THREE, oc, rf, cg]) => {
      // let the loader say what's happening before the city is built, which holds the page for a moment
      building = true; const t = root.querySelector('#ldTxt'), b = root.querySelector('#ldBarI');
      if (t) t.textContent = 'Building the city\u2026'; if (b) b.style.transform = 'scaleX(.35)';
      await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
      const h = startScene(root, THREE, oc.OrbitControls, rf.Reflector, cg.ConvexGeometry, OPT, onReady);
      const free = h.dispose;
      h.dispose = () => {
        if (gone) return; gone = true; free();
        clearTimeout(slowT); window.removeEventListener('error', onErr);
        root.classList.remove('xht'); root.style.removeProperty('--xf');
        if (started === p) started = null;
      };
      return h;
    }).catch(e => { onErr(); if (started === p) started = null; throw e; });
    started = p;
    return p;
  }
  window.xiaoxihomeToronto = { init };

// ---- scene start ----
function startScene(root, THREE, OrbitControls, Reflector, ConvexGeometry, OPT, onReady) {
const byId = id => root.querySelector('[id="' + id + '"]');   // the scene's own elements, looked up inside its container
const offs = [];   // listeners on the page, the window and the container itself, taken off again by dispose()
const on = (t, type, fn, o) => { t.addEventListener(type, fn, o); offs.push(() => t.removeEventListener(type, fn, o)); };
// keyboard: with 'focus', shortcuts work only while the scene holds focus or the pointer is over it, so the page keeps its own keys
let hover = false, paused = false, disposed = false;
const keysOn = () => !paused && (OPT.keyboard === 'global' || hover || root.contains(document.activeElement));
const ownTab = OPT.keyboard !== 'global' && root.nodeType === 1 && !root.hasAttribute('tabindex');
if (ownTab) root.tabIndex = 0;

const msg = byId('msg');
const wrap = byId('stage');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); }
catch (e) { msg.classList.add('err'); const t = byId('ldTxt'); if (t) t.textContent = 'This browser cannot show 3D graphics (WebGL is off).'; else msg.textContent = 'This browser cannot show 3D graphics (WebGL is off).'; throw e; }
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
wrap.appendChild(renderer.domElement);

const VIEW_DISTANCE = 380;   // metres from camera to the nearest point of a model or terrain tile
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02040b);
const camera = new THREE.PerspectiveCamera(35, 1, 0.3, 2600);

/* ---------- helpers ---------- */
let seed = 7;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const deg = Math.PI / 180;
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, ...o });
// Niagara's greenery and props for the rest of the scene (see ART-GUIDE.md): [colour, glow] pairs. Leaves are the Niagara pines' greens,
// self-lit a little so night keeps them readable; trunks and lamp posts the lamp-post brown, benches warm timber, flowers pink and cream.
const NG = { leaf: [[0x608132, 0x30451a], [0x80a139, 0x435c1b], [0x6f9136, 0x3a501a]], shrub: [0x557a2e, 0x2a3e16], hedge: [0x4f732b, 0x263a14],
  cherry: [0xff97ae, 0x4a2430], trunk: [0x744833, 0x2b1b10], wood: [0x9b6a43, 0x4a2e1d], iron: [0x673e37, 0x2a1a17], mound: [0xad8082, 0x2e1c20],
  flowers: [0xffaea2, 0xffe9b4, 0xff97ae, 0xffe9b4, 0xffaea2, 0xffc335] };
const ngM = ([c, e], o = {}) => M(c, { roughness: 1, metalness: 0, flatShading: true, emissive: e, emissiveIntensity: 1, ...o });
// Niagara's ground look for the rest of the scene (see ART-GUIDE.md): a flat surface is painted as a sheet of low-poly facets, one colour per
// triangle of a jittered world-space grid (3 m, corners moved up to 30% of a cell), coloured the way the mountain's facets are: a lerp between a
// palette's low and high colour by a slow wave plus a per-facet random, and a per-facet brightness. Upright faces take the same pattern laid
// along the face. Done in the material's shader, so merged and baked meshes keep it; the material's own colour and glow are replaced.
const FACET_KIND = {
  turf:  { lo: 0x779d49, hi: 0xd4d85b, a: .34, w: .24, r: .32, s: 3.5 },   // the mountain's grass
  stone: { lo: 0x9a8796, hi: 0xe3c9a4, a: .36, w: .22, r: .30, s: 3.0 },   // paving: mauve grey to warm sand
  rock:  { lo: 0x424369, hi: 0xbf837b, a: .23, w: .18, r: .27, s: 3.5 },   // the mountain's cliffs, for the islands' and causeways' sides
};
// one shared material per kind and side, so every lawn (or paving, or rock face) on an island still merges into one draw
const _facetMats = new Map();
function facet(kind, m) {
  const fk = kind + '|' + m.side; if (_facetMats.has(fk)) return _facetMats.get(fk); _facetMats.set(fk, m);
  const K = FACET_KIND[kind], lo = new THREE.Color(K.lo), hi = new THREE.Color(K.hi), v3 = c => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
  m.color.set(0xffffff); if (m.emissive) m.emissive.set(0); m.flatShading = true; m.metalness = 0; m.roughness = 1;
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vFacetW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 facetP = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        facetP = instanceMatrix * facetP;
      #endif
      vFacetW = (modelMatrix * facetP).xyz;`);
    sh.fragmentShader = `varying vec3 vFacetW;
      vec2 facetH(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      vec2 facetC(vec2 c){ return c + (facetH(c) - .5) * .6; }
      float facetE(vec2 p, vec2 a, vec2 b){ return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x); }
      bool facetIn(vec2 p, vec2 a, vec2 b, vec2 c){ float d1 = facetE(p, a, b), d2 = facetE(p, b, c), d3 = facetE(p, c, a);
        return !((d1 < -1e-4 || d2 < -1e-4 || d3 < -1e-4) && (d1 > 1e-4 || d2 > 1e-4 || d3 > 1e-4)); }
      vec3 facetCell(vec2 p){   // the facet p falls in: its centroid (cell units) and a random number of its own
        // walk from p's grid cell to the jittered cell that holds it (once for most pixels, rarely twice), so only 4 corners are worked out
        vec2 b = floor(p), A = vec2(0.), B = A, C = A, D = A;
        for (int k = 0; k < 4; k++) {
          A = facetC(b); B = facetC(b + vec2(1., 0.)); C = facetC(b + 1.); D = facetC(b + vec2(0., 1.));
          vec2 s = vec2(float(facetE(p, B, C) < 0.) - float(facetE(p, D, A) < 0.), float(facetE(p, C, D) < 0.) - float(facetE(p, A, B) < 0.));
          if (s.x == 0. && s.y == 0.) break;
          b += s;
        }
        if (facetE(p, A, C) < 0.) { if (facetIn(p, A, C, B)) return vec3((A + C + B) / 3., facetH(b + .71).y); }
        else if (facetIn(p, A, D, C)) return vec3((A + D + C) / 3., facetH(b + .37).x);
        b = floor(p);   // a bent cell (a few pixels in a million): search the 3 x 3 cells round p
        for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
          vec2 c = b + vec2(float(i), float(j)); A = facetC(c); B = facetC(c + vec2(1., 0.)); C = facetC(c + 1.); D = facetC(c + vec2(0., 1.));
          if (facetIn(p, A, D, C)) return vec3((A + D + C) / 3., facetH(c + .37).x);
          if (facetIn(p, A, C, B)) return vec3((A + C + B) / 3., facetH(c + .71).y);
        }
        return vec3(p, .5);
      }
      vec3 facetColor(vec3 w){
        vec3 n = normalize(cross(dFdx(w), dFdy(w)));
        vec2 uv = abs(n.y) > .7 ? w.xz : vec2(dot(w.xz, normalize(vec2(-n.z, n.x) + 1e-5)), w.y);
        vec3 f = facetCell(uv / ${K.s.toFixed(2)}); vec2 c = f.xy * ${K.s.toFixed(2)};
        float t = clamp(${K.a} + ${K.w} * sin(c.x * .19 + c.y * .09) + ${K.r} * f.z, 0., 1.);
        float k = .83 + .24 * f.z${kind === 'rock' ? ' * (.62 + .38 * smoothstep(-4., .5, w.y))' : ''};
        return mix(${v3(lo)}, ${v3(hi)}, t) * k;
      }
    ` + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb *= facetColor(vFacetW);');
  };
  m.customProgramCacheKey = () => 'facet-' + kind;
  return m;
}
const glow = (hex, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (rt, rb, h, m, seg = 32, open = false, ts = 0, tl = Math.PI * 2) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open, ts, tl), m);
const put = (o, x = 0, y = 0, z = 0, p = scene) => { o.position.set(x, y, z); p.add(o); return o; };
const tube = (pts, r, m, seg = 64) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 8, false), m);
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// the cabin desk's screen: a dark code editor with a file tree, coloured lines of code and a terminal, drawn once
function deskScreenTex() {
  return canvasTex(512, 240, (g, w, h) => {
    let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    g.fillStyle = '#1b1f2a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#12151d'; g.fillRect(0, 0, w, 14); for (const [x, c] of [[8, '#ff5f57'], [20, '#febc2e'], [32, '#28c840']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 7, 3.2, 0, 7); g.fill(); }
    g.fillStyle = '#151922'; g.fillRect(0, 14, 92, h - 14);   // the file tree
    for (let i = 0; i < 15; i++) { const ind = [0, 8, 8, 16, 16, 8, 0, 8, 16, 16, 16, 8, 0, 8, 8][i]; g.fillStyle = i === 4 ? '#2b3242' : 'transparent'; g.fillRect(0, 20 + i * 13 - 3, 92, 12);
      g.fillStyle = ind ? '#8a93a6' : '#c8cdd8'; g.fillRect(8 + ind, 20 + i * 13, 34 + r() * 30 - ind, 5); }
    g.fillStyle = '#20252f'; g.fillRect(92, 14, w - 92, 14); g.fillStyle = '#1b1f2a'; g.fillRect(96, 16, 70, 12); g.fillStyle = '#d7dbe4'; g.fillRect(104, 20, 46, 4);   // the open tab
    const C = ['#c792ea', '#82aaff', '#c3e88d', '#f78c6c', '#89ddff', '#d7dbe4', '#ffcb6b', '#6c7590'];
    for (let i = 0; i < 12; i++) { const y = 36 + i * 11; g.fillStyle = '#4a5162'; g.fillRect(98, y, 10, 5);   // line numbers, then a line of code in a few coloured tokens
      if (i % 5 === 4) continue; let x = 116 + [0, 12, 12, 24, 24, 12, 0][i % 7];
      for (let k = 0, n = 2 + Math.floor(r() * 4); k < n && x < w - 30; k++) { const tw = 10 + r() * 46; g.fillStyle = i % 5 === 0 && k === 0 ? '#6c7590' : C[Math.floor(r() * 7)]; g.fillRect(x, y, tw, 5); x += tw + 5; } }
    g.fillStyle = '#11141b'; g.fillRect(92, 172, w - 92, h - 172); g.fillStyle = '#20252f'; g.fillRect(92, 172, w - 92, 2);   // the terminal
    for (let i = 0; i < 5; i++) { const y = 182 + i * 11; g.fillStyle = '#7fdc8a'; g.fillRect(100, y, 6, 5); g.fillStyle = i === 4 ? '#d7dbe4' : '#9aa3b5'; g.fillRect(112, y, i === 4 ? 6 : 60 + r() * 160, 5); }
    g.fillStyle = '#3a7bd5'; g.fillRect(0, h - 8, w, 8);   // the status bar
  });
}
function windowTex(cols, rows, on = [255, 198, 128], bg = '#24201c', chance = 0.86) {
  return canvasTex(cols * 16, rows * 16, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = rnd() < chance ? 0.55 + rnd() * 0.45 : 0.06 + rnd() * 0.08;
      g.fillStyle = `rgb(${on.map(v => Math.round(v * k)).join(',')})`;
      g.fillRect(c * 16 + 3, r * 16 + 2, 10, 12);
    }
  });
}
const litMat = (tex, k = 1.3) => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: k, roughness: 0.55 });
/* ---------- lights ---------- */
// One diffuse palette for the city, islands and falls. The lake and sky use the same clock.
// A single atmosphere for the city, islands and gorge. Blend in linear colour
// before the display transform. Sky objects and the lake have their own horizons.
const airColor = { value: new THREE.Color() };
const airOffset = { value: 0 };
const airNight = new THREE.Color(.018,.036,.102);
const airDay = new THREE.Color(.36,.66,1);
const airDusk = new THREE.Color(.17,.22,.52);
// How much light twilight (dawn and dusk) adds on top of the daylight, in every lit shader and the lights: lower is a darker twilight.
const TW_LIT = .26;
// A fixed screen-space pattern dissolves the last 36 metres before CPU culling.
// Use the same coverage for lake openings so they close as the land disappears.
const rangeGLSL = `
  bool beyondRange(float metres) {
    if (metres <= ${(VIEW_DISTANCE - 36).toFixed(1)}) return false;
    float threshold = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715))));
    return threshold < smoothstep(${(VIEW_DISTANCE - 36).toFixed(1)}, ${VIEW_DISTANCE.toFixed(1)}, metres);
  }`;
function applyAtmosphere(material) {
  const previous = material.onBeforeCompile, key = material.customProgramCacheKey();
  const additive = material.blending === THREE.AdditiveBlending;
  material.customProgramCacheKey = () => key + (additive ? '|airGlow' : '|air');
  material.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.uniforms.uAirColor = airColor;
    shader.uniforms.uAirOffset = airOffset;
    // Recover the eye-space vector from the final projected position. This also
    // follows instanced meshes and vertices animated in custom water shaders.
    shader.vertexShader = 'varying vec3 vAirView;\n' + shader.vertexShader.replace(/}\s*$/, `
      vAirView = vec3(gl_Position.x / projectionMatrix[0][0],
                      gl_Position.y / projectionMatrix[1][1], gl_Position.w);
    }`);
    const blend = `
      float airDistance = max(0., length(vAirView) - uAirOffset);
      if (beyondRange(airDistance)) discard;
      float airAmount = smoothstep(82., 465., airDistance);
      ${additive ? 'gl_FragColor.rgb *= 1. - airAmount;' : 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uAirColor, airAmount);'}
    `;
    const output = '#include <colorspace_fragment>';
    const frag = shader.fragmentShader;
    shader.fragmentShader = `
      varying vec3 vAirView;
      uniform float uAirOffset;
      uniform vec3 uAirColor;
      ${rangeGLSL}
    ` + (frag.includes(output) ? frag.replace(output, blend + output) : frag.replace(/}\s*$/, blend + '}'));
  };
}
const daylight = { value: new THREE.Vector2() };
const sunDirection = { value: new THREE.Vector3() };
const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, Math.PI);
scene.add(hemi);
const moon = new THREE.DirectionalLight(0x9fb2ff, 1.0);
moon.position.set(-40, 75, 33); moon.target.position.set(0, 0, -21); scene.add(moon.target);
moon.castShadow = true;
moon.shadow.mapSize.set(3072, 3072);
Object.assign(moon.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 1, far: 260 });
moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.03;
scene.add(moon);
const pl = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); scene.add(l); return l; };
const BAKED_PL = [], plB = (...a) => { const l = pl(...a); BAKED_PL.push(l); return l; };   // lights that are worked into the still surfaces once, then removed (see the bake below)

/* ---------- slabs ---------- */
const slabTop = facet('stone', M(0x8f9399, { roughness: 0.95 })), slabSide = facet('rock', M(0x22252b, { roughness: 1 }));
// island corners are rounded: 4 m, or 3 m on the corner that faces the bridge hub, where the bridge comes down close to it
const ISL_R = 4, ISL_RH = 3;
function inIsland(x, z) {   // on top of one of the four islands
  const ax = Math.abs(x), dz = Math.abs(z + 21);
  if (!(ax > 3 && ax < 43 && dz > 3 && dz < 39)) return false;
  const R = ax < 23 && dz < 21 ? ISL_RH : ISL_R, lx = Math.abs(ax - 23) - (20 - R), lz = Math.abs(dz - 21) - (18 - R);
  return lx <= 0 || lz <= 0 || lx * lx + lz * lz < R * R;
}
const slab = (w, d, x, z) => {
  // corner radii in shape space (x right, y = -z): the hub corner is the one nearest (0, -21)
  const hx = w / 2, hd = d / 2, sx = -Math.sign(x), sz = Math.sign(-21 - z);   // world direction of the hub
  const sh = new THREE.Shape();
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([cx, cy], i) => {               // corners anticlockwise in shape space (shape y = world -z)
    const R = cx === sx && -cy === sz ? ISL_RH : ISL_R;
    sh.absarc(cx * (hx - R), cy * (hd - R), R, i * Math.PI / 2, (i + 1) * Math.PI / 2, false);
  });
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 6, bevelEnabled: false, curveSegments: 6 });
  g.rotateX(-Math.PI / 2);                                                       // shape y becomes -z, the extrusion runs up
  const m = new THREE.Mesh(g, [slabTop, slabSide]); m.receiveShadow = true; m.userData.noCast = true;
  return put(m, x, -6, z);
};
// four identical islands, mirrored about the bridge hub at (0, -21), with the same 6-unit gap on every side
for (const [x, z] of [[-23, 0], [23, 0], [-23, -42], [23, -42]]) slab(40, 36, x, z);

/* ---------- Shared sky, faceted clouds, stars and moon ---------- */
const moonDir = new THREE.Vector3(-0.55, 0.2, -0.8).normalize();   // set by the clock: the moon runs the sun's path half a day apart, so it rises in the east as the sun sets in the west
const skyGroup = new THREE.Group(); scene.add(skyGroup);
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { moonDir: {value: moonDir}, sunDir: sunDirection, daylight },
  vertexShader: `varying vec3 vP;
    void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform vec2 daylight; uniform vec3 moonDir, sunDir; varying vec3 vP;
    void main(){
      vec3 ray = normalize(vP);
      float h=ray.y, tw=daylight.y, d=clamp(daylight.x+tw*${(TW_LIT * 1.3).toFixed(3)},0.,1.);
      vec3 night=mix(vec3(.0044,.0086,.0296),vec3(.0021,.0052,.0194),smoothstep(0.,.22,h));
      night=mix(night,vec3(.0003,.0009,.003),smoothstep(.22,.85,h));
      night+=vec3(.018,.045,.112)*pow(max(dot(ray,moonDir),0.),12.)*smoothstep(-.06,.04,moonDir.y);
      vec3 sky=mix(vec3(.48,.77,1.),vec3(.66,.46,.58),tw);
      sky=mix(sky,mix(vec3(.18,.49,1.),vec3(.27,.29,.66),tw),smoothstep(-.01,.14,h));
      sky=mix(sky,mix(vec3(.08,.32,.88),vec3(.04,.12,.45),tw),smoothstep(.024,.235,h));
      float ds=max(dot(ray,sunDir),0.);
      sky+=vec3(1.,.45,.16)*(pow(ds,18.)*.35+pow(ds,140.)*.99);
      sky=mix(sky,vec3(3.,2.3,1.),smoothstep(.99965,.99972,ds));
      gl_FragColor=vec4(mix(night,sky,d),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
}));
skyGroup.add(skyDome);
// Lambert's flat normals use the same hemisphere and directional light as city materials.
const terrainPaint = new THREE.MeshLambertMaterial({side:THREE.DoubleSide, flatShading:true, vertexColors:true, toneMapped:false});
// the clouds drift: the whole ring of them turns slowly round the sky (one lap in 15 minutes, about 5 m a second
// at their distance), each cloud rising and sinking a little as it goes. cloudT counts seconds and is advanced in the frame loop.
const cloudT = { value: 0 };
const cloudPaint = new THREE.ShaderMaterial({
  uniforms:{daylight, cloudT}, toneMapped:false, side:THREE.DoubleSide,
  vertexShader:`varying vec3 vP; uniform float cloudT;
    void main(){ vec3 p=position; float a=cloudT*.0069813, c=cos(a), s=sin(a);   // 2 pi / 900 s
      p.y+=sin(cloudT*.0698132+atan(p.z,p.x)*3.)*3.;   // a 90 s rise and fall, out of step round the ring
      p.xz=mat2(c,-s,s,c)*p.xz; vP=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
  fragmentShader:`varying vec3 vP;uniform vec2 daylight;
    void main(){
      float up=normalize(cross(dFdx(vP),dFdy(vP))).y*.5+.5;
      vec3 c=mix(vec3(.64,.28,.34),vec3(1.,.86,.56),up);
      gl_FragColor=vec4(c*(.055+.945*clamp(daylight.x+${TW_LIT}*daylight.y,0.,1.)),1.);
      #include <colorspace_fragment>
    }`
});
const dotTex = canvasTex(32, 32, (g, w) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
function stars(n, size, opacity) {
  const pos = [], col = [];
  for (let i = 0; i < n; i++) {
    const y = 0.02 + rnd() * 0.98, a = rnd() * Math.PI * 2, s = Math.sqrt(1 - y * y);
    pos.push(Math.cos(a) * s * 1000, y * 1000, Math.sin(a) * s * 1000);
    const c = new THREE.Color().setHSL(0.58 + rnd() * 0.12, 0.4 * rnd(), 0.75 + rnd() * 0.25); col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size, sizeAttenuation: false, map: dotTex, vertexColors: true, transparent: true, opacity, depthWrite: false }));
}
const starPts = [stars(2600, 2.2, 0.8), stars(500, 3.6, 1), stars(60, 5.5, 1)]; skyGroup.add(...starPts);
const moonDisc = put(new THREE.Mesh(new THREE.SphereGeometry(18, 32, 16), new THREE.MeshBasicMaterial({ color: 0xf3efe2 })), moonDir.x * 900, moonDir.y * 900, moonDir.z * 900, skyGroup);
const haloTex = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(0.25, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0x9fb3e6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
halo.scale.setScalar(240); halo.position.copy(moonDisc.position); skyGroup.add(halo);
moonDisc.material.transparent = true;
/* ---------- Lake Ontario ---------- */
const WATER_Y = -2.2;
// low-poly lake: jittered triangles, flat shaded, waves moved in the vertex shader
const waterU = { time: { value: 0 }, cutouts: { value: 1 } };
// seven wave trains at uneven angles, lengths and speeds, plus a slow warp of the surface, so no two stretches of lake rise alike.
// The ferry reads the same sum through waveH, so it rides exactly the swell that is drawn.
const WAVES = [ // [direction in degrees, wave number, speed, height]
  [17, 0.150, 1.30, 0.43], [113, 0.121, 1.05, 0.39], [251, 0.083, 0.70, 0.35], [59, 0.290, 2.10, 0.22],
  [197, 0.213, 1.62, 0.22], [331, 0.371, 2.63, 0.13], [151, 0.051, 0.45, 0.21]].map(([a, k, w, h]) => [Math.cos(a * Math.PI / 180) * k, Math.sin(a * Math.PI / 180) * k, w, h]);
const WARP = [0.031, 0.23, 0.027, 0.19, 3.2];
const waveH = (x, z, t) => {
  const wx = x + WARP[4] * Math.sin(z * WARP[0] + t * WARP[1]), wz = z + WARP[4] * Math.sin(x * WARP[2] - t * WARP[3]);
  let h = 0; for (const [kx, kz, w, a] of WAVES) h += Math.sin(wx * kx + wz * kz + t * w) * a;
  return h;
};
const f3 = v => v.toFixed(5);
const WAVE_GLSL = `vec2 wq = vec2(wp.x + ${f3(WARP[4])} * sin(wp.y * ${f3(WARP[0])} + uTime * ${f3(WARP[1])}), wp.y + ${f3(WARP[4])} * sin(wp.x * ${f3(WARP[2])} - uTime * ${f3(WARP[3])}));
    float h = 0.0;` + WAVES.map(([kx, kz, w, a]) => `\n    h += sin(wq.x * ${f3(kx)} + wq.y * ${f3(kz)} + uTime * ${f3(w)}) * ${f3(a)};`).join('');
const W_SIZE = 1300, W_SEG = 200, cell = W_SIZE / W_SEG;
// the jitter and the shading repeat every W_PER cells, so the lake can follow the camera a whole repeat at a time and look the same: it never ends
const W_PER = 20, W_STEP = W_PER * cell;
const wHash = (i, j, k) => { let h = Math.imul((i % W_PER) + 1, 374761393) ^ Math.imul((j % W_PER) + 1, 668265263) ^ Math.imul(k + 1, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// the lake is fine near the middle, where you are, and coarser further out: 6.5 m cells out to 260 m, then 13 m, then 26 m at the far edge.
// Where a coarse block meets a finer one it fans from its centre to every vertex on that side, so the waves never open a crack.
const W_FINE = 40, W_MID = 64;   // in cells from the centre
const wLv = (i, j) => { if (i < 0 || j < 0 || i >= W_SEG || j >= W_SEG) return 0; const d = Math.max(Math.abs(i + 0.5 - W_SEG / 2), Math.abs(j + 0.5 - W_SEG / 2)); return d < W_FINE ? 1 : d < W_MID ? 2 : 4; };
const wGeo = new THREE.BufferGeometry();
{
  for (let q = 0; q < (W_SEG + 1) * (W_SEG + 1) * 2 + W_SEG * W_SEG * 2; q++) rnd();   // the draws the old even sheet made, kept so everything placed after the lake comes out as before
  const V = (i, j) => { let x = i * cell - W_SIZE / 2, z = j * cell - W_SIZE / 2;
    if (i > 0 && j > 0 && i < W_SEG && j < W_SEG) { x += (wHash(i, j, 1) - 0.5) * cell * 0.7; z += (wHash(i, j, 2) - 0.5) * cell * 0.7; }
    return [x, z]; };
  const pos = [], cols = [];
  const tri = (A, B, C, k) => {
    // keep every face looking up
    if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0) { const t = B; B = C; C = t; }
    for (const P of [A, B, C]) { pos.push(P[0], 0, P[1]); cols.push(k, k, k); }
  };
  for (let I = 0; I < W_SEG; I += 4) for (let J = 0; J < W_SEG; J += 4) {
    const b = wLv(I, J);
    for (let i0 = I; i0 < I + 4; i0 += b) for (let j0 = J; j0 < J + 4; j0 += b) {
      const k = t => 0.82 + wHash(i0, j0, 3 + t) * 0.32;
      // the step along each side: the finer of this block and the one across that side
      const sS = Math.min(b, wLv(i0, j0 - 1) || b), sE = Math.min(b, wLv(i0 + b, j0) || b), sN = Math.min(b, wLv(i0, j0 + b) || b), sW = Math.min(b, wLv(i0 - 1, j0) || b);
      const pa = V(i0, j0), pb = V(i0, j0 + b), pc = V(i0 + b, j0 + b), pd = V(i0 + b, j0);
      if (sS === b && sE === b && sN === b && sW === b) { tri(pa, pb, pd, k(0)); tri(pb, pc, pd, k(1)); continue; }
      const ring = [];
      for (let t = 0; t < b; t += sS) ring.push(V(i0 + t, j0));
      for (let t = 0; t < b; t += sE) ring.push(V(i0 + b, j0 + t));
      for (let t = b; t > 0; t -= sN) ring.push(V(i0 + t, j0 + b));
      for (let t = b; t > 0; t -= sW) ring.push(V(i0, j0 + t));
      const C = V(i0 + b / 2, j0 + b / 2);
      for (let r = 0; r < ring.length; r++) tri(C, ring[r], ring[(r + 1) % ring.length], k(r));
    }
  }
  wGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  wGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  wGeo.computeBoundingSphere();
}
// One continuous lake. Cutouts expose the tunnels and gorge only where geometry is drawn.
function makeLakeMaterial() {
  return new THREE.ShaderMaterial({
  vertexColors:true, uniforms:{ uTime:waterU.time, daylight, sunDir:sunDirection, cutouts:waterU.cutouts },
  vertexShader:`uniform float uTime; flat varying float glint; varying vec3 vWP;
    void main(){
      vec2 wp=(modelMatrix*vec4(position,1.)).xz;
      ${WAVE_GLSL}
      ${TN_WAVE_DAMP_GLSL()}
      if(max(abs(position.x),abs(position.z)) > ${f3(W_SIZE/2-2)})
        wp=cameraPosition.xz+normalize(wp-cameraPosition.xz)*1160.;
      vWP=vec3(wp.x,modelMatrix[3].y+h,wp.y);
      glint=smoothstep(.2,.78,clamp(h*.5+.5,0.,1.)+.8*(color.r-1.));
      gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.);
    }`,
  fragmentShader:`uniform vec2 daylight; uniform float cutouts; uniform vec3 sunDir;
    flat varying float glint; varying vec3 vWP;
    ${rangeGLSL}
    void main(){
      ${TN_WATER_GLSL()}
      float d=clamp(daylight.x+${TW_LIT}*daylight.y,0.,1.);
      vec3 v=normalize(vWP-cameraPosition);
      float sun=pow(max(0.,dot(v.xz/max(.001,length(v.xz)),normalize(sunDir.xz))),142.)*daylight.y;
      vec3 tint=mix(vec3(.004,.31,.39),vec3(.016,.71,.75),glint);
      tint=mix(tint,vec3(.11,.41,.63),1.-smoothstep(.01,.135,-v.y));
      tint=mix(tint,vec3(.008,.465,.50),1.-smoothstep(16.,45.,length(vWP.xz-vec2(${TN_FALL.x.toFixed(2)},${TN_APP.z0.toFixed(2)}))));
      tint+=vec3(1.45,.38,.015)*sun*(.035+glint*.84);
      vec3 c=mix(tint*vec3(.055,.102,.28),tint,d);
      vec3 horizon = mix(vec3(.008,.018,.045), mix(vec3(.45,.69,1.),vec3(.40,.38,.62),daylight.y),d);
      c = mix(c, horizon, smoothstep(360.,1050.,length(vWP-cameraPosition)));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
});
}

/* ---------- City Hall ---------- */
const concrete = M(0xbdb8af, { roughness: 0.9 });
const CH = new THREE.Vector3(-24, 2.2, -9);
const chFirst = scene.children.length;   // everything City Hall adds from here is shifted back at the end
// podium: a roof slab, walls and a solid back block, leaving a walk-in lobby along the front
const CH_R = 5.6, CH_H = 2.2, CH_RR = 6.3, CH_OFF = 2.2;   // council chamber radius, wall height, roof radius; how far each tower sits out from the middle
// escalator in an alcove at the back of the lobby: from the floor at x0 it rises left to right, up through the floor at the back of the council chamber at x1
const ESC = { x0: -27, x1: -23, z: -13, top: CH.y + 0.055, hole0: -26.2, hw: 0.75 };   // hw: half the width of the opening in the floor
const ALC = { x0: -29.5, x1: -18.5, z0: -14 };   // the alcove cut into the back block for the escalator
// two lifts at the ends of the lobby's back wall, each running non-stop up through its tower to the roof
const LIFTS = [[-33.5, 17, -CH_OFF], [-14.5, 22, CH_OFF]].map(([x, h, ox]) => ({ x, z: -10.75, h, ox, roofY: CH.y + h + 0.25,
  y: 0, level: 0, moving: false, from: 0, to: 0, k: 0, rider: false, armed: true, wait: 0, open: 0, panels: [], cab: null, w0: 0, w1: 0, mastA: 0 }));
LIFTS[0].floors = 20; LIFTS[1].floors = 27;   // the west tower is the shorter one, as at the real City Hall
const liftSteel = M(0xa3a7ad, { metalness: 0.25, roughness: 0.5, emissive: 0x55585e });   // plain steel: an even mid grey with a soft sheen and a glow of its own, so it stays bright without live lights
function liftDoors(L, y0, zf, top) {   // a frame and two sliding steel panels
  const fr = liftSteel;
  put(box(1.24, 0.1, 0.1, fr), L.x, y0 + 1.85, zf);
  for (const sd of [-1, 1]) put(box(0.1, 1.85, 0.1, fr), L.x + sd * 0.57, y0 + 0.925, zf);
  for (const sd of [-1, 1]) {
    const g = put(box(0.5, 1.8, 0.05, liftSteel), L.x + sd * 0.25, y0 + 0.9, zf + 0.01);
    g.userData.home = L.x + sd * 0.25; g.userData.dir = sd; g.userData.top = top; L.panels.push(g);
  }
}
// roof slab with the escalator opening
put(box(26, 0.2, 12.19, concrete), -24, 2.1, -4.095);
for (const [a, b] of [[-37, -34.06], [-32.94, -15.06], [-13.94, -11]]) put(box(b - a, 0.2, 2.06, concrete), (a + b) / 2, 2.1, -11.22);   // leaving the lift shafts open
put(box(26, 0.2, 3.25, concrete), -24, 2.1, -15.375);
put(box(ESC.hole0 + 37, 0.2, ESC.hw * 2, concrete), (ESC.hole0 - 37) / 2, 2.1, ESC.z);
put(box(-11 - ESC.x1, 0.2, ESC.hw * 2, concrete), (ESC.x1 - 11) / 2, 2.1, ESC.z);
{ // line the opening from the lobby ceiling up to the chamber floor, so there's no gap to see through
  const lin = M(0x8d8a84, { roughness: 0.9, side: THREE.DoubleSide }), y = 2.125, hh = 0.27;
  for (const sd of [-1, 1]) put(box(ESC.x1 - ESC.hole0, hh, 0.02, lin), (ESC.hole0 + ESC.x1) / 2, y, ESC.z + sd * ESC.hw);
  for (const x of [ESC.hole0, ESC.x1]) put(box(0.02, hh, ESC.hw * 2, lin), x, y, ESC.z);
}
// solid back block, with the alcove left open in the middle
for (const [a, b, hx] of [[-37, ALC.x0, -33.5], [ALC.x1, -11, -14.5]]) {   // each side piece has a lift shaft cut in from the lobby
  put(box(hx - 0.56 - a, 2.0, 7, concrete), (a + hx - 0.56) / 2, 1.0, -13.5);
  put(box(b - hx - 0.56, 2.0, 7, concrete), (hx + 0.56 + b) / 2, 1.0, -13.5);
  put(box(1.12, 2.0, 5.69, concrete), hx, 1.0, -14.155);
  put(box(1.12, 0.2, 0.19, concrete), hx, 1.9, -10.095);   // lintel over the lift door
}
put(box(ALC.x1 - ALC.x0, 2.0, ALC.z0 + 17, concrete), -24, 1.0, (ALC.z0 - 17) / 2);
for (const x of [-36.8, -11.2]) put(box(0.4, 2.0, 12, concrete), x, 1.0, -4);
put(box(11.5, 2.0, 0.2, concrete), -31.25, 1.0, 1.9);
put(box(11.5, 2.0, 0.2, concrete), -16.75, 1.0, 1.9);
put(box(3.0, 0.1, 0.2, concrete), -24, 1.95, 1.9);
// front of the podium: lit windows either side of the sliding glass doors, under a canopy on square columns
put(new THREE.Mesh(new THREE.PlaneGeometry(10.6, 1.7), litMat(windowTex(17, 2, [255, 205, 140], '#3a3128', 0.95), 1.1)), -31.15, 0.95, 2.02);
put(new THREE.Mesh(new THREE.PlaneGeometry(10.6, 1.7), litMat(windowTex(17, 2, [255, 205, 140], '#3a3128', 0.95), 1.1)), -16.85, 0.95, 2.02);
put(box(26.6, 0.3, 1.9, concrete), -24, 2.35, 2.85);
const hallDoors = { k: 0, panels: [] };
{
  const colM = M(0xd4cfc6, { roughness: 0.8 });
  for (let i = 0; i < 9; i++) {
    if (i === 4) continue;   // no column in front of the doors
    const x = -36.4 + i * 3.1;
    put(box(0.36, 2.2, 0.36, colM), x, 1.1, 3.45);
    put(box(0.5, 0.06, 0.5, glow(0xffd9a8, 1.4)), x, 0.03, 3.45);
  }
  // door frame and two sliding glass panels
  const frame = liftSteel;   // stainless steel, like the lift doors
  put(box(3.4, 0.14, 0.24, frame), -24, 1.9, 2.08);
  for (const s of [-1, 1]) put(box(0.14, 1.9, 0.24, frame), -24 + s * 1.62, 0.95, 2.08);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xd6ecff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const g = new THREE.Group();
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.8), glassM); pane.position.y = 0.92; g.add(pane);
    for (const [w, h, x, y] of [[1.5, 0.06, 0, 0.03], [1.5, 0.06, 0, 1.8], [0.06, 1.8, -0.72, 0.92], [0.06, 1.8, 0.72, 0.92], [0.04, 0.5, -s * 0.6, 0.95]])
      { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), liftSteel); b.position.set(x, y, 0); g.add(b); }
    g.position.set(-24 + s * 0.75, 0, 2.16); g.userData.home = -24 + s * 0.75; g.userData.dir = s;
    g.traverse(o => { o.userData.noCast = true; });
    scene.add(g); hallDoors.panels.push(g);
  }
  // CITY HALL letters on the canopy edge
  const nameTex = canvasTex(1024, 64, (g, w, h) => {
    g.fillStyle = '#efe9df'; g.font = '700 44px Archivo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('C I T Y   H A L L', w / 2, h / 2 + 2);
  });
  nameTex.premultiplyAlpha = false;
  put(new THREE.Mesh(new THREE.PlaneGeometry(7, 0.44), new THREE.MeshBasicMaterial({ map: nameTex, transparent: true, color: new THREE.Color(1.4, 1.35, 1.25), depthWrite: false })), -24, 2.35, 3.81);
}
function cookStep(t) {
  if (!hotdogCook) return;
  const { c, armL, armR } = hotdogCook, ph = t % 14;
  // about 10 s at the grill flipping sausages, then a turn to the counter to serve, then back
  const toFront = ph < 10 ? 0 : ph < 10.8 ? (ph - 10) / 0.8 : ph < 13.2 ? 1 : 1 - (ph - 13.2) / 0.8;
  const e = toFront * toFront * (3 - 2 * toFront);
  c.rotation.y = Math.PI * (1 - e);
  if (toFront === 0) {
    const flip = Math.max(0, Math.sin(t * 3.2));
    armR.rotation.x = -1.1 - flip * 0.45; armR.rotation.z = 0.1;
    armL.rotation.x = -0.6 + Math.sin(t * 1.3) * 0.08; armL.rotation.z = -0.1;
  } else {
    armR.rotation.x = -0.2 - e * 0.9; armR.rotation.z = 0;
    armL.rotation.x = -e * 1.2; armL.rotation.z = 0;   // holding a hot dog out over the counter
  }
  c.position.y = Math.abs(Math.sin(t * 1.6)) * 0.01;
}
function clerkStep(t) {
  if (!hallClerk) return;
  const { c, head, armL, armR } = hallClerk, p = walker.position;
  const dx = p.x - c.position.x, dz = p.z - c.position.z, near = walk.on && walk.y < 1.1 && Math.hypot(dx, dz) < 4.5;
  const want = near ? clamp(Math.atan2(dx, dz), -1.1, 1.1) : Math.sin(t * 0.35) * 0.25;
  hallClerk.look += (want - hallClerk.look) * 0.06;
  head.rotation.y = hallClerk.look * 0.7; c.rotation.y = hallClerk.look * 0.3;
  head.rotation.x = near ? -0.05 : 0.18;   // looks down at the screen until you come near
  const type = near ? 0 : Math.sin(t * 11) * 0.06;
  armL.rotation.x = -0.75 + type; armR.rotation.x = -0.75 - type;
  if (near) { armR.rotation.x = -0.3 - Math.max(0, Math.sin(t * 6)) * 0.15; armR.rotation.z = 0; }   // a small welcoming gesture
}
function hallDoorStep(dt) {
  const p = walker.position, near = walk.on && Math.hypot(p.x + 24, (p.z - 1) * 1.4) < 3.4;
  hallDoors.k += ((near ? 1 : 0) - hallDoors.k) * (1 - Math.exp(-dt * 5));
  for (const g of hallDoors.panels) g.position.x = g.userData.home + g.userData.dir * 1.45 * hallDoors.k;
}

/* the lobby inside: stone floor, lit ceiling, a round information desk, a mural, elevators, flags, benches and plants */
const HALL = { x0: -36.6, x1: -11.4, z0: -9.75, z1: 1.65, h: 2.0 };
const HALL_PANEL_PL = [];   // the lobby's baked lights: ceiling panels and the even fill
const LOBBY_FILL = 0.35;   // strength of the lobby's even fill
const hallItems = [];   // [x, z, radius] obstacles for walking
let hallClerk = null;
{
  const floorTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#d9d2c6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `rgba(${150 + rnd() * 40 | 0},${140 + rnd() * 30 | 0},${125 + rnd() * 30 | 0},${0.1 + rnd() * 0.15})`; g.fillRect(i * 32, j * 32, 32, 32); }
    g.strokeStyle = 'rgba(90,80,70,.35)'; g.lineWidth = 1.5;
    for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); }
    for (let j = 0; j <= 8; j++) { g.beginPath(); g.moveTo(0, j * 32); g.lineTo(w, j * 32); g.stroke(); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 2.6);
  const fl = put(new THREE.Mesh(new THREE.PlaneGeometry(25.6, 11.8), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.22, metalness: 0.1, emissive: 0x4a4a4a, emissiveMap: floorTex })), -24, 0.012, -4.05);
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
  { const af = put(new THREE.Mesh(new THREE.PlaneGeometry(ALC.x1 - ALC.x0, -10 - ALC.z0), fl.material), -24, 0.012, (ALC.z0 - 10) / 2); af.rotation.x = -Math.PI / 2; af.receiveShadow = true; }
  const ceilShape = new THREE.Shape([[-36.8, -9.95], [ALC.x0, -9.95], [ALC.x0, ALC.z0], [ALC.x1, ALC.z0], [ALC.x1, -9.95], [-11.2, -9.95], [-11.2, 1.85], [-36.8, 1.85]].map(([a, b]) => new THREE.Vector2(a, b)));
  ceilShape.holes.push(new THREE.Path([[ESC.hole0, ESC.z - ESC.hw], [ESC.x1, ESC.z - ESC.hw], [ESC.x1, ESC.z + ESC.hw], [ESC.hole0, ESC.z + ESC.hw]].map(([a, b]) => new THREE.Vector2(a, b))));
  const ceil = put(new THREE.Mesh(new THREE.ShapeGeometry(ceilShape), M(0xe8e4dc, { roughness: 0.9, emissive: 0x7a766c, side: THREE.DoubleSide })), 0, HALL.h - 0.01, 0); ceil.rotation.x = Math.PI / 2;
  const panel = glow(0xfff3e0, 1.5);
  for (const x of [-33, -28.5, -19.5, -15]) for (const z of [-7.5, -3.5, 0]) put(box(2.2, 0.03, 0.7, panel), x, HALL.h - 0.03, z);
  for (const x of [-21.5, -19.8]) put(box(0.7, 0.03, 2.4, panel), x, HALL.h - 0.03, -11.9);   // over the alcove, clear of the opening
  // a downward panel light under each ceiling panel, baked: kept to the lobby below the ceiling, with a soft cone like the spot lights they were reviewed as (72 degrees each way, fading to the edge)
  for (const [x, z] of [...[-33, -28.5, -19.5, -15].flatMap(x => [-7.5, -3.5, 0].map(z => [x, z])), [-21.5, -11.9], [-19.8, -11.9]]) {
    const l = plB(0xfff3e0, 9, 8, x, HALL.h - 0.06, z); HALL_PANEL_PL.push(l);
    l.userData.box = [HALL.x0 - 0.05, HALL.x1 + 0.05, -1, HALL.h - 0.08, ALC.z0 - 0.05, HALL.z1 + 0.4];   // z is moved with City Hall below
    l.userData.cone = [0, -1, 0, Math.cos(1.25), 1];   // aim, then where the cone ends and where it is full strength
  }
  // an even baked fill so the whole lobby reads bright, walls and columns included (no fall-off with distance)
  for (const x of [-34, -29, -24, -19, -14]) for (const z of [-7.5, -1]) {
    const l = plB(0xfff1e2, LOBBY_FILL, 7, x, 1.1, z); l.decay = 0; HALL_PANEL_PL.push(l);
    l.userData.box = [HALL.x0 - 0.05, HALL.x1 + 0.05, -1, HALL.h - 0.08, ALC.z0 - 0.05, HALL.z1 + 0.4];
  }
  // night windows on the inside of the front wall
  const nightTex = canvasTex(512, 64, (g, w, h) => {
    g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3a3d45'; for (let i = 0; i <= 16; i++) g.fillRect(i * 32 - 2, 0, 4, h); g.fillRect(0, h - 8, w, 8);
  });
  for (const cx of [-31.15, -16.85]) { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(10.6, 1.6), new THREE.MeshBasicMaterial({ map: nightTex })), cx, 0.95, 1.79); m.rotation.y = Math.PI; }
  // square columns
  const colM = M(0xe8e2d8, { roughness: 0.5, emissive: 0x3a3832 });
  for (const x of [-32, -16]) for (const z of [-6.5, -1.5]) { put(box(0.4, HALL.h, 0.4, colM), x, HALL.h / 2, z); hallItems.push([x, z, 0.45]); }
  // round information desk under a ring of light
  const D = [-24, -4.05], DT = 0.8, gs = Math.PI + 0.6, gl = Math.PI * 2 - 1.2;   // in the middle of the lobby; the gap for the clerk is at the back
  put(cyl(1.25, 1.25, DT - 0.03, M(0xf0ebe2, { roughness: 0.4, emissive: 0x6a665e }), 40, true, gs, gl), D[0], (DT - 0.03) / 2, D[1]).material.side = THREE.DoubleSide;
  { const top = put(new THREE.Mesh(new THREE.RingGeometry(0.98, 1.38, 48, 1, gs - Math.PI / 2, gl), M(0x8a6248, { roughness: 0.4, emissive: 0x4a3426, side: THREE.DoubleSide })), D[0], DT, D[1]); top.rotation.x = -Math.PI / 2; }
  put(cyl(1.38, 1.38, 0.06, M(0x7a5440, { roughness: 0.4, emissive: 0x3e2a1e }), 48, true, gs, gl), D[0], DT - 0.03, D[1]).material.side = THREE.DoubleSide;
  put(cyl(1.27, 1.27, 0.05, glow(0x7fc4ff, 1.6), 40, true, gs, gl), D[0], 0.1, D[1]).material.side = THREE.DoubleSide;
  // a screen on the counter, facing the clerk
  put(box(0.4, 0.26, 0.03, M(0x1a1b20)), D[0] + 0.15, DT + 0.2, D[1] + 1.05);
  put(new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.22), glow(0x9fd0ff, 1.3)), D[0] + 0.15, DT + 0.2, D[1] + 1.03).rotation.y = Math.PI;
  put(box(0.04, 0.08, 0.04, M(0x1a1b20)), D[0] + 0.15, DT + 0.04, D[1] + 1.05);
  // the clerk: navy blazer, white shirt, a name badge; looks up at you as you come near
  {
    const c = new THREE.Group(), skin = M(0xd59a76, { roughness: 0.8, emissive: 0x6a4834 }), coat = M(0x2a3c66, { roughness: 0.75, emissive: 0x1e2c4c }), dark = M(0x34363d, { roughness: 0.8, emissive: 0x24262c });
    for (const x of [-0.08, 0.08]) put(box(0.13, 0.5, 0.15, dark), x, 0.25, 0, c);
    put(box(0.36, 0.5, 0.22, coat), 0, 0.76, 0, c);                                       // blazer
    put(box(0.12, 0.3, 0.02, M(0xf2efe8, { roughness: 0.8, emissive: 0x7a7872 })), 0, 0.86, 0.115, c);         // shirt
    put(box(0.04, 0.2, 0.02, M(0x8a1f2a, { emissive: 0x4a1016 })), 0, 0.84, 0.122, c);                             // tie
    put(box(0.08, 0.04, 0.01, glow(0xffd27a, 1.4)), 0.11, 0.9, 0.115, c);                  // name badge
    put(cyl(0.05, 0.05, 0.08, skin, 8), 0, 1.04, 0, c);
    const head = new THREE.Group(); head.position.set(0, 1.16, 0); c.add(head);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), skin), 0, 0, 0, head).scale.y = 1.1;
    put(new THREE.Mesh(new THREE.SphereGeometry(0.128, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0x3a2a20, { roughness: 0.9, emissive: 0x22170f })), 0, 0.03, -0.01, head);   // hair
    for (const x of [-0.045, 0.045]) put(new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), dark), x, 0.02, 0.11, head);
    const arm = sd => {
      const g = new THREE.Group(); g.position.set(sd * 0.22, 0.98, 0); c.add(g);
      put(box(0.1, 0.42, 0.11, coat), 0, -0.2, 0, g); put(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), skin), 0, -0.43, 0, g);
      return g;
    };
    const armL = arm(-1), armR = arm(1);
    c.traverse(o => { o.userData.noCast = true; });
    put(c, D[0], 0, D[1] + 0.5);
    hallClerk = { c, head, armL, armR, look: 0 };
  }
  const infoTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#16314f'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '700 36px Archivo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('INFO', w / 2, h / 2 + 1); });
  put(new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshBasicMaterial({ map: infoTex })), D[0], 0.42, D[1] + 1.27);
  { const r = put(new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.05, 6, 64), glow(0xfff1dd, 2)), D[0], HALL.h - 0.06, D[1]); r.rotation.x = Math.PI / 2; }
  put(cyl(2.1, 2.1, 0.02, M(0x8a1f2a, { roughness: 0.8 }), 48), D[0], 0.022, D[1]);   // red carpet round the desk
  hallItems.push([D[0], D[1], 1.5]);
  // a mural across the back wall
  const muralTex = canvasTex(1024, 160, (g, w, h) => {
    g.fillStyle = '#1b1d24'; g.fillRect(0, 0, w, h);
    const pal = ['#d8342c', '#f2c230', '#2f6fd8', '#e8e8ec', '#3c8a5a', '#ff7aa2', '#7a5cd8'];
    for (let i = 0; i < 160; i++) {
      const x = rnd() * w, bw = 8 + rnd() * 40, bh = 20 + rnd() * 120;
      g.fillStyle = pal[(rnd() * pal.length) | 0]; g.globalAlpha = 0.55 + rnd() * 0.4; g.fillRect(x, h - bh - 6, bw, bh);
    }
    g.globalAlpha = 1; g.strokeStyle = '#d9cfa8'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  });
  put(new THREE.Mesh(new THREE.PlaneGeometry(9, 1.4), new THREE.MeshStandardMaterial({ map: muralTex, emissiveMap: muralTex, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.7 })), -24, 1.05, ALC.z0 + 0.02);
  // elevator doors with lit call buttons
  const steel = liftSteel;
  // the two lifts: doors on the back wall, a cab, and a shaft that runs up to the tower roof
  for (const L of LIFTS) {
    liftDoors(L, 0, -9.94, false);
    put(box(0.06, 0.1, 0.03, glow(0xffb347, 2)), L.x + 0.72, 0.95, -9.95);
    { // the shaft: four inward-facing walls and a cap, set just inside the concrete round it and stopping under the penthouse roof
      const sm = M(0x2a2c31, { roughness: 0.9 }), y0 = -0.2, y1 = L.roofY + 2.15, hw = 0.54;
      const wall = (w, h, x, y, z, ry) => { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(w, h), sm), x, y, z); m.rotation.y = ry; m.userData.noCast = true; return m; };
      wall(hw * 2, y1 - y0, L.x, (y0 + y1) / 2, L.z - hw, 0);                                // back
      wall(hw * 2, y1 - y0, L.x - hw, (y0 + y1) / 2, L.z, Math.PI / 2);                      // sides
      wall(hw * 2, y1 - y0, L.x + hw, (y0 + y1) / 2, L.z, -Math.PI / 2);
      wall(hw * 2, L.roofY - 1.85, L.x, (1.85 + L.roofY) / 2, L.z + hw, Math.PI);            // front, between the lobby door and the roof door
      const cap = put(new THREE.Mesh(new THREE.PlaneGeometry(hw * 2, hw * 2), sm), L.x, y1, L.z); cap.rotation.x = Math.PI / 2;
    }
    const cab = new THREE.Group(), cm = M(0xe8e6e1, { metalness: 0.1, roughness: 0.5, emissive: 0x8a857c, side: THREE.DoubleSide });   // lit by its own glow: no lamp in the car
    put(box(0.98, 0.06, 0.98, M(0xc4bcae, { roughness: 0.5, emissive: 0x6a6358 })), 0, -0.018, 0, cab);   // top sits 1 cm above the floor it stops at
    put(box(1.0, 1.95, 0.04, cm), 0, 0.975, -0.5, cab);
    for (const sd of [-1, 1]) put(box(0.04, 1.95, 1.0, cm), sd * 0.5, 0.975, 0, cab);
    put(box(1.0, 0.05, 1.0, cm), 0, 1.97, 0, cab);
    put(box(0.9, 0.02, 0.9, glow(0xfff6e8, 2.6)), 0, 1.94, 0, cab);   // a bright ceiling panel
    for (const sd of [-1, 1]) put(box(0.02, 1.7, 0.03, glow(0xfff1dc, 2)), sd * 0.47, 1.0, -0.47, cab);   // light strips in the back corners
    put(box(0.8, 0.04, 0.04, M(0xc9ccd2, { roughness: 0.35, metalness: 0.2, emissive: 0x6a6c72 })), 0, 0.9, -0.46, cab);   // handrail
    // floor screen on the back wall
    put(box(0.5, 0.34, 0.02, M(0x1a1b20)), 0, 1.5, -0.47, cab);
    const scrTex = canvasTex(256, 160, () => {});
    put(new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.29), new THREE.MeshBasicMaterial({ map: scrTex })), 0, 1.5, -0.455, cab);
    L.scr = scrTex; L.scrKey = '';
    liftScreen(L);
    cab.traverse(o => { o.userData.noCast = true; });
    put(cab, L.x, 0, L.z); L.cab = cab;
  }
  // flags of Canada and Toronto on poles beside the mural
  const flagTex = (draw) => canvasTex(128, 64, draw);
  const canada = flagTex((g, w, h) => {
    g.fillStyle = '#d52b1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(w / 4, 0, w / 2, h);
    g.fillStyle = '#d52b1e'; g.beginPath();
    const cx = w / 2, cy = h / 2 + 2, s = 0.9;
    [[0, -24], [4, -15], [9, -17], [7, -6], [15, -12], [17, -8], [22, -10], [19, 0], [22, 2], [10, 10], [12, 14], [2, 12], [2, 22], [-2, 22], [-2, 12], [-12, 14], [-10, 10], [-22, 2], [-19, 0], [-22, -10], [-17, -8], [-15, -12], [-7, -6], [-9, -17], [-4, -15]]
      .forEach(([x, y], i) => i ? g.lineTo(cx + x * s, cy + y * s) : g.moveTo(cx + x * s, cy + y * s));
    g.closePath(); g.fill();
  });
  const toronto = flagTex((g, w, h) => {
    g.fillStyle = '#1b4f9c'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(w * 0.28, h * 0.82); g.quadraticCurveTo(w * 0.32, h * 0.2, w * 0.46, h * 0.16); g.lineTo(w * 0.46, h * 0.82); g.fill();
    g.beginPath(); g.moveTo(w * 0.72, h * 0.82); g.quadraticCurveTo(w * 0.68, h * 0.3, w * 0.54, h * 0.26); g.lineTo(w * 0.54, h * 0.82); g.fill();
    g.fillStyle = '#d52b1e'; g.fillRect(w * 0.42, h * 0.6, w * 0.16, h * 0.22);
  });
  for (const [x, tex] of [[-32, canada], [-16, toronto]]) {
    put(cyl(0.025, 0.03, 1.85, steel, 6), x, 0.93, -9.2);
    put(cyl(0.14, 0.16, 0.06, M(0x3a3c42), 12), x, 0.03, -9.2);
    const f = put(new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.36, 6, 1), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 })), x + 0.37, 1.6, -9.2);
    const pos = f.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) + 0.35) * 7) * 0.04 * (pos.getX(i) + 0.35));
    f.geometry.computeVertexNormals();
    hallItems.push([x, -9.2, 0.3]);
  }
  // benches by the front windows and potted trees in the corners
  const wood = M(0x8a6a4e, { roughness: 0.6 });
  for (const x of [-34, -29, -19, -14]) {
    put(box(1.6, 0.1, 0.45, wood), x, 0.42, 0.95);
    for (const s of [-0.65, 0.65]) put(box(0.08, 0.38, 0.4, M(0x3a3c42)), x + s, 0.19, 0.95);
    hallItems.push([x - 0.5, 0.95, 0.4], [x, 0.95, 0.4], [x + 0.5, 0.95, 0.4]);
  }
  const leaf = M(0x356b38, { roughness: 0.9, flatShading: true });
  for (const [x, z] of [[-36, 1.1], [-12, 1.1], [-36, -9.1], [-12, -9.1]]) {
    put(cyl(0.28, 0.22, 0.4, M(0xd9d2c6, { roughness: 0.6 }), 12), x, 0.2, z);
    const c = put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), leaf), x, 0.85, z); c.scale.y = 1.4; c.rotation.y = rnd() * 3;
    hallItems.push([x, z, 0.4]);
  }
}
const escSteps = [];
{
  const L = ESC.x1 - ESC.x0, H = ESC.top, ang = Math.atan2(H, L), len = Math.hypot(L, H), mx = (ESC.x0 + ESC.x1) / 2, my = H / 2;
  const steel = M(0xb4b8c0, { metalness: 0.3, roughness: 0.4, emissive: 0x4a4c52 }), rubber = M(0x5a5d66, { roughness: 0.5, emissive: 0x2c2e34 });
  const glassE = new THREE.MeshStandardMaterial({ color: 0xd6ecff, transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
  // the run rises toward +x: tilt about z, and offset along the slope's up direction
  const slope = (o, off, z) => { o.rotation.z = ang; o.position.set(mx - Math.sin(ang) * off, my + Math.cos(ang) * off, z); scene.add(o); o.userData.noCast = true; return o; };
  slope(box(len, 0.5, 1.2, steel), -0.3, ESC.z);   // ends at the landings, so it stays under the chamber floor                                     // truss
  for (const sd of [-1, 1]) {
    slope(box(len + 0.3, 0.85, 0.03, glassE), 0.48, ESC.z + sd * 0.53);                 // glass balustrade
    slope(box(len + 0.4, 0.06, 0.09, rubber), 0.93, ESC.z + sd * 0.53);                 // handrail
    slope(box(len, 0.03, 0.02, glow(0x7fc4ff, 1.8)), 0.05, ESC.z + sd * 0.47);          // skirt light
  }
  put(box(0.9, 0.04, 1.15, steel), ESC.x0 - 0.45, 0.02, ESC.z);
  put(box(0.9, 0.04, 1.15, steel), ESC.x1 + 0.45, H + 0.02, ESC.z);
  for (const [x, y] of [[ESC.x0 + 0.02, 0.03], [ESC.x1 - 0.02, H + 0.03]]) put(box(0.05, 0.02, 0.9, glow(0xffc36a, 2)), x, y, ESC.z);   // comb plates
  // black ribbed treads with a yellow safety strip down each side (texture v runs across the step's width)
  const stepTex = canvasTex(64, 128, (g, w, h) => {
    g.fillStyle = '#121316'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#26282d'; for (let y = 16; y < h - 16; y += 6) g.fillRect(0, y, w, 2);   // the grooves, running along the travel
    g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 12, w, 12);
  });
  const stepM = M(0xffffff, { map: stepTex, roughness: 0.6, metalness: 0.15, emissive: 0x6a6a6a, emissiveMap: stepTex });
  for (let i = 0; i < 16; i++) { const st = put(box(0.27, 0.16, 0.86, stepM), 0, 0, ESC.z); st.userData.noCast = true; escSteps.push(st); }
}
function escStep(t) {
  const L = ESC.x1 - ESC.x0;
  escSteps.forEach((st, i) => { const u = (i / escSteps.length + t * 0.18) % 1; st.position.set(ESC.x0 + u * L, u * ESC.top - 0.085, ESC.z); });
}
{ const ang = Math.atan2(2.2, 3.5), r = put(box(Math.hypot(3.5, 2.2), 0.25, 8, concrete), -38.75, 1.02, -8); r.rotation.z = ang; }

// curtain wall for the inner faces: one row per floor, frames between windows, offices lit warm, cool or dark
function officeTex(cols, floors) {
  const cw = 24, fh = 22;
  return canvasTex(cols * cw, floors * fh, (g, w, h) => {
    g.fillStyle = '#14171d'; g.fillRect(0, 0, w, h);
    for (let f = 0; f < floors; f++) {
      const y = f * fh, bandOn = rnd() < 0.3;   // some floors are mostly lit, others mostly dark
      g.fillStyle = '#3b3e45'; g.fillRect(0, y, w, 5);                                          // floor slab
      for (let c = 0; c < cols; c++) {
        const r = rnd(), on = bandOn ? r < 0.85 : r < 0.42, x = c * cw;
        let col = '#1c2430';
        if (on) {
          const t = rnd();
          col = t < 0.55 ? `rgb(${235 + rnd() * 20 | 0},${190 + rnd() * 30 | 0},${120 + rnd() * 40 | 0})`
            : t < 0.85 ? `rgb(${215 + rnd() * 25 | 0},${228 + rnd() * 20 | 0},${245 + rnd() * 10 | 0})`
            : `rgb(${200 + rnd() * 30 | 0},${200 + rnd() * 30 | 0},${190 + rnd() * 30 | 0})`;
        } else if (rnd() < 0.3) col = '#26303d';
        g.fillStyle = col; g.fillRect(x + 3, y + 6, cw - 6, fh - 8);
        if (on && rnd() < 0.5) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 3, y + 6, cw - 6, (fh - 8) * (0.2 + rnd() * 0.4)); }   // blinds
      }
      g.fillStyle = '#596069'; for (let c = 0; c <= cols; c++) g.fillRect(c * cw - 1, y, 3, fh);  // mullions
    }
  });
}

const chRed = glow(0xff3030, 0.9), chRedBase = new THREE.Color(0xff3030);   // the four red roof lights share one material and blink together
function tower(thetaStart, thetaLen, h, ox, L) {
  const R = 6.6, T = 1.7, g = new THREE.Group();
  const arcShell = (r0, r1, t0, tl, hh, hole) => {
    const ps = t0 - Math.PI / 2, pe = ps + tl;
    const s = new THREE.Shape(); s.absarc(0, 0, r1, ps, pe, false); s.absarc(0, 0, r0, pe, ps, true);
    if (hole) { const [hx, hz, w] = hole, hy = -hz;   // shape y is -local z once the shell is turned flat
      s.holes.push(new THREE.Path([[hx - w, hy - w], [hx + w, hy - w], [hx + w, hy + w], [hx - w, hy + w]].map(([a, b]) => new THREE.Vector2(a, b)))); }
    const geo = new THREE.ExtrudeGeometry(s, { depth: hh, bevelEnabled: false, curveSegments: 40 }); geo.rotateX(-Math.PI / 2);
    return geo;
  };
  // the lift shaft runs up through the solid shell, so cut it out (a little wider than the shaft lining, so the cut's own walls hide behind it)
  const shaftHole = [L.x - CH.x - ox, L.z - CH.z, 0.56];
  g.add(new THREE.Mesh(arcShell(R, R + T, thetaStart, thetaLen, h, shaftHole), concrete));
  // inner glass face
  const floors = Math.round((h - 0.8) / 0.62);
  const face = cyl(R - 0.04, R - 0.04, h - 0.8, litMat(officeTex(26, floors), 1.3), 64, true, thetaStart + 0.03, thetaLen - 0.06);
  face.material.side = THREE.BackSide; face.position.y = h / 2 - 0.1; face.userData.noCast = true; g.add(face);
  // thin edge lines up the glass ends and along the top
  const edge = glow(0x9fb6e8, 1.6);
  const arc = []; for (let i = 0; i <= 24; i++) { const a = thetaStart + thetaLen * i / 24; arc.push(new THREE.Vector3(Math.sin(a) * (R - 0.06), h - 0.15, Math.cos(a) * (R - 0.06))); }
  g.add(tube(arc, 0.05, edge, 48));
  for (const a of [thetaStart + 0.02, thetaStart + thetaLen - 0.02]) put(cyl(0.05, 0.05, h - 0.3, edge, 6), Math.sin(a) * (R - 0.06), h / 2, Math.cos(a) * (R - 0.06), g);
  // vertical concrete ribs down the curved back
  const ribM = M(0xc9c4ba, { roughness: 0.85 }), n = Math.round(thetaLen * (R + T) / 0.42);
  const ribGeo = new THREE.BoxGeometry(0.34, h - 0.5, 0.2);
  for (let i = 1; i < n; i++) {
    const a = thetaStart + thetaLen * i / n, rib = new THREE.Mesh(ribGeo, ribM);
    rib.position.set(Math.sin(a) * (R + T + 0.15), (h - 0.5) / 2 + 0.25, Math.cos(a) * (R + T + 0.15)); rib.rotation.y = a; g.add(rib);
  }
  // shallow parapet and a stepped rooftop level
  g.add(put(new THREE.Mesh(arcShell(R - 0.05, R + T + 0.3, thetaStart, thetaLen, 0.25, shaftHole), M(0xa9a49b, { roughness: 0.9 })), 0, h, 0));
  // the lift comes up at L.a; the low plant level with vents sits behind it, the front part of the roof is open with railings
  const a1 = thetaStart + thetaLen, backAtStart = ox < 0;
  L.a = Math.atan2(L.x - CH.x - ox, L.z - CH.z); if (L.a < 0) L.a += Math.PI * 2;
  const [pt0, pt1] = backAtStart ? [thetaStart + 0.03, L.a - 0.12] : [L.a + 0.12, a1 - 0.03], ptl = pt1 - pt0;
  [L.w0, L.w1] = backAtStart ? [L.a, a1 - 0.035] : [thetaStart + 0.035, L.a];
  L.mastA = backAtStart ? a1 - 0.07 : thetaStart + 0.07;
  g.add(put(new THREE.Mesh(arcShell(R + 0.35, R + T - 0.25, pt0, ptl, 1.15), M(0x8f8b85, { roughness: 0.9 })), 0, h + 0.25, 0));
  const vent = M(0x5d6067, { roughness: 0.6, metalness: 0.4 });
  for (let i = 0; i < 2; i++) {
    const a = pt0 + ptl * (i + 0.5) / 2;
    put(box(0.7, 0.4, 0.6, vent), Math.sin(a) * (R + T / 2), h + 1.6, Math.cos(a) * (R + T / 2), g).rotation.y = a;
  }
  { const a = backAtStart ? pt0 + 0.02 : pt1 - 0.02; put(new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), chRed), Math.sin(a) * (R + T / 2), h + 1.5, Math.cos(a) * (R + T / 2), g); }
  { const a = L.mastA, mr = R + T / 2;   // the second red light on a short mast at the front end of the roof
    put(cyl(0.05, 0.06, 1.2, M(0x5d6067), 6), Math.sin(a) * mr, h + 0.85, Math.cos(a) * mr, g);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), chRed), Math.sin(a) * mr, h + 1.5, Math.cos(a) * mr, g); }
  { // railings round the open part of the roof
    const railM = M(0xc9ccd2, { metalness: 0.7, roughness: 0.35 }), ry = h + 0.25 + 0.95, [r0, r1] = [L.w0, L.w1];
    for (const rr of [R + 0.05, R + T + 0.2]) {
      const pts = []; for (let i = 0; i <= 24; i++) { const a = r0 + (r1 - r0) * i / 24; pts.push(new THREE.Vector3(Math.sin(a) * rr, ry, Math.cos(a) * rr)); }
      g.add(tube(pts, 0.03, railM, 48));
      const n = Math.ceil((r1 - r0) * rr / 0.9);
      for (let i = 0; i <= n; i++) { const a = r0 + (r1 - r0) * i / n; put(cyl(0.018, 0.018, 0.95, railM, 5), Math.sin(a) * rr, ry - 0.475, Math.cos(a) * rr, g); }
    }
    const ea = backAtStart ? r1 : r0;
    g.add(tube([new THREE.Vector3(Math.sin(ea) * (R + 0.05), ry, Math.cos(ea) * (R + 0.05)), new THREE.Vector3(Math.sin(ea) * (R + T + 0.2), ry, Math.cos(ea) * (R + T + 0.2))], 0.03, railM, 4));
  }
  { // the lift penthouse, its door facing along the roof toward the front
    const pm = M(0xd4cfc6, { roughness: 0.8 }), Y = L.roofY;
    put(box(1.6, 0.12, 1.6, pm), L.x, Y + 2.26, L.z);
    put(box(1.6, 2.2, 0.1, pm), L.x, Y + 1.1, L.z - 0.75);
    for (const sd of [-1, 1]) put(box(0.1, 2.2, 1.6, pm), L.x + sd * 0.75, Y + 1.1, L.z);
    for (const sd of [-1, 1]) put(box(0.2, 2.2, 0.1, pm), L.x + sd * 0.6, Y + 1.1, L.z + 0.75);
    put(box(1.6, 0.35, 0.1, pm), L.x, Y + 2.025, L.z + 0.75);
    put(box(0.9, 0.05, 0.03, glow(0xffd9a8, 2)), L.x, Y + 2.0, L.z + 0.81);
    liftDoors(L, Y, L.z + 0.81, true);
  }
  return put(g, CH.x + ox, CH.y, CH.z);
}
tower(232 * deg, 78 * deg, 17, -CH_OFF, LIFTS[0]);
tower(50 * deg, 78 * deg, 22, CH_OFF, LIFTS[1]);
// which tower (if any) a point is inside, padded by r: 17 for the west tower, 22 for the east, else 0
function chTower(x, z, r0, r1) {
  for (const [ox, a0, a1, h] of [[-CH_OFF, 230, 312, 17], [CH_OFF, 48, 130, 22]]) {
    const dx = x - CH.x - ox, dz = z - CH.z, d = Math.hypot(dx, dz); let a = Math.atan2(dx, dz); if (a < 0) a += Math.PI * 2;
    if (d > r0 && d < r1 && a > a0 * deg && a < a1 * deg) return h;
  }
  return 0;
}

const chamberItems = [];   // [x, z, radius] obstacles inside the council chamber
const chamberSeats = [];   // the councillors' seats you can sit in, added to SEATS once that exists
const CH_TIER = [3.4, 5.0], CH_TIER_A = [[0.66, Math.PI - 0.72], [Math.PI + 0.72, Math.PI * 2 - 0.66]];   // the step under the back row: radii and the two arcs it covers
/* council chamber: a large glass-walled drum set straight on the podium between the towers, under a low faceted roof */
{
  const CR = CH_R, CHH = CH_H, RR = CH_RR;   // drum radius, wall height, roof radius
  const white = M(0xe6e2da, { roughness: 0.6, flatShading: true, side: THREE.DoubleSide });
  // a low lit wall behind the outer desks
  const inner = canvasTex(512, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6dcb0'); gr.addColorStop(1, '#c99a68');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(80,50,30,.35)'; for (let i = 0; i < 32; i++) g.fillRect(i * 16 + 4, h * 0.55, 8, h * 0.45);
  });
  inner.wrapS = THREE.RepeatWrapping; inner.repeat.set(4, 1);
  put(cyl(CR - 0.35, CR - 0.35, 0.6, new THREE.MeshBasicMaterial({ map: inner, color: new THREE.Color(1.15, 1.1, 1.05), side: THREE.DoubleSide }), 64, true), CH.x, CH.y + 0.3, CH.z).userData.noCast = true;
  const FY = CH.y + 0.055;
  { // wooden floor with the escalator opening at the front
    const fs = new THREE.Shape(); fs.absarc(0, 0, CR, 0, Math.PI * 2, false);
    const h0 = ESC.hole0 - CH.x, h1 = ESC.x1 - CH.x, s0 = -(ESC.z + ESC.hw - CH.z), s1 = -(ESC.z - ESC.hw - CH.z);   // floor is turned flat, so shape y = -world dz
    fs.holes.push(new THREE.Path([[h0, s0], [h0, s1], [h1, s1], [h1, s0]].map(([a, b]) => new THREE.Vector2(a, b))));
    const fl = put(new THREE.Mesh(new THREE.ShapeGeometry(fs, 64), M(0x7a5638, { roughness: 0.6, emissive: 0x3a2414, emissiveIntensity: 0.8, side: THREE.DoubleSide })), CH.x, FY, CH.z);
    fl.rotation.x = -Math.PI / 2;
    // red carpet in the middle of the room
    const cp = put(new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), M(0x8a2a2e, { roughness: 0.9 })), CH.x, FY + 0.004, CH.z); cp.rotation.x = -Math.PI / 2;
    // the opening's glass railing
    const gR = new THREE.MeshStandardMaterial({ color: 0xd6ecff, transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
    const rail = M(0x5a5d66, { roughness: 0.5, emissive: 0x2c2e34 }), L = ESC.x1 - ESC.hole0, mx = (ESC.hole0 + ESC.x1) / 2;
    for (const sd of [-1, 1]) {
      put(box(L, 0.85, 0.03, gR), mx, CH.y + 0.48, ESC.z + sd * (ESC.hw + 0.04)).userData.noCast = true;
      put(box(L, 0.05, 0.07, rail), mx, CH.y + 0.92, ESC.z + sd * (ESC.hw + 0.04));
    }
    put(box(0.03, 0.85, ESC.hw * 2 + 0.08, gR), ESC.hole0 - 0.02, CH.y + 0.48, ESC.z).userData.noCast = true;
    put(box(0.07, 0.05, ESC.hw * 2 + 0.1, rail), ESC.hole0 - 0.02, CH.y + 0.92, ESC.z);
  }
  // councillors' desks in three curved rows round the room, facing the middle; open at the front for the Speaker and at the back for the escalator
  {
    // a seat with a desk in front, sized for a person to sit at: [geometry, material, x, y, z] in the seat's own frame, facing +z
    const seatM = M(0x8a2a2e, { roughness: 0.8 }), deskM = M(0x6b4a34, { roughness: 0.5 }), stemM = M(0x2a2c31);
    const parts = [
      [new THREE.BoxGeometry(0.46, 0.08, 0.44), seatM, 0, 0.44, 0],        // seat
      [new THREE.BoxGeometry(0.46, 0.52, 0.07), seatM, 0, 0.74, -0.2],     // seat back
      [new THREE.BoxGeometry(0.07, 0.4, 0.07), stemM, 0, 0.2, 0],          // stem
      [new THREE.BoxGeometry(0.4, 0.04, 0.36), stemM, 0, 0.02, 0],         // foot
      [new THREE.BoxGeometry(0.64, 0.05, 0.3), deskM, 0, 0.78, 0.44],      // desk top
      [new THREE.BoxGeometry(0.64, 0.75, 0.05), deskM, 0, 0.375, 0.58],    // desk front
    ];
    // an open book on each desk: two cream pages of text either side of the spine, on a red cover
    const bookTex = canvasTex(256, 160, (g, w, h) => {
      let sd = 11; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h);
      for (const x0 of [0, w / 2]) {   // each page darkens toward the spine
        const gr = g.createLinearGradient(x0, 0, x0 + w / 2, 0);
        const inner = x0 === 0 ? 1 : 0; gr.addColorStop(inner, 'rgba(120,96,60,.35)'); gr.addColorStop(inner ? 0.82 : 0.18, 'rgba(120,96,60,0)'); gr.addColorStop(1 - inner, 'rgba(120,96,60,0)');
        g.fillStyle = gr; g.fillRect(x0, 0, w / 2, h);
        g.fillStyle = '#5a5248'; g.fillRect(x0 + 18, 16, 50 + r() * 30, 7);   // a heading
        for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(70,64,56,.7)'; g.fillRect(x0 + 18, 32 + i * 8.6, (i % 5 === 4 ? 40 + r() * 40 : 86 + r() * 6), 3.2); }
      }
      g.fillStyle = 'rgba(90,70,40,.6)'; g.fillRect(w / 2 - 1, 0, 2, h);   // the spine
    });
    const bookM = M(0xffffff, { map: bookTex, roughness: 0.9, emissive: 0x6a6252, emissiveMap: bookTex });
    // two curved rows, the back one up on a step, with room to walk between the seats
    const TIER = 0.18;
    for (const [r, y0, gap] of [[2.6, 0, 0.95], [4.2, TIER, 1.0]]) for (const [t0, t1] of [[0.74, Math.PI - 0.8], [Math.PI + 0.8, Math.PI * 2 - 0.74]]) {
      const n = Math.max(1, Math.round((t1 - t0) * r / gap));
      for (let i = 0; i <= n; i++) {
        const th = t0 + (t1 - t0) * i / n, cx = CH.x + Math.sin(th) * r, cz = CH.z + Math.cos(th) * r, ry = th + Math.PI;
        const g = new THREE.Group();
        for (const [geo, mat, ox, oy, oz] of parts) put(new THREE.Mesh(geo, mat), ox, oy, oz, g);
        put(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.01, 0.17), seatM), 0.1, 0.807, 0.44, g).userData.noCast = true;   // the book's cover
        const pg = put(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.16), bookM), 0.1, 0.818, 0.44, g); pg.userData.noCast = true; pg.rotation.y = Math.PI;  // its open pages, turned to read from the seat
        g.rotation.y = ry; put(g, cx, FY + y0, cz);
        chamberSeats.push({ x: cx, z: cz, face: ry, out: th, y: ESC.top + y0 });
        chamberItems.push([cx, cz, 0.3]);
        chamberItems.push([cx + Math.sin(ry) * 0.46, cz + Math.cos(ry) * 0.46, 0.3]);   // the desk
      }
    }
    // the step under the back row, with a riser facing into the room
    { const stepM = M(0x6a3a3a, { roughness: 0.85, side: THREE.DoubleSide });
      for (const [t0, t1] of CH_TIER_A) {
        const tier = put(new THREE.Mesh(new THREE.RingGeometry(CH_TIER[0], CH_TIER[1], 32, 1, t0 - Math.PI / 2, t1 - t0), stepM), CH.x, FY + TIER, CH.z);
        tier.rotation.x = -Math.PI / 2;
        const pos = [], N = 24, R = CH_TIER[0];   // the riser, wound so its face looks in toward the middle of the room
        for (let i = 0; i < N; i++) {
          const a0 = t0 + (t1 - t0) * i / N, a1 = t0 + (t1 - t0) * (i + 1) / N, x0 = Math.sin(a0) * R, z0 = Math.cos(a0) * R, x1 = Math.sin(a1) * R, z1 = Math.cos(a1) * R;
          pos.push(x0, 0, z0, x1, TIER, z1, x1, 0, z1, x0, 0, z0, x0, TIER, z0, x1, TIER, z1);
        }
        const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.computeVertexNormals();
        put(new THREE.Mesh(rg, M(0x5a3030, { roughness: 0.85 })), CH.x, FY, CH.z);
      }
    }
    // the Speaker's desk at the front, facing back into the room, with a lit city board behind it that shows on both faces
    const wood = M(0x6b4a34, { roughness: 0.5 }), SZ = CH.z + 3.5;
    put(box(1.8, 0.6, 0.5, wood), CH.x, FY + 0.3, SZ);
    put(box(1.9, 0.04, 0.58, M(0x4a3426)), CH.x, FY + 0.62, SZ);
    put(box(0.34, 0.7, 0.32, M(0x8a2a2e, { roughness: 0.8 })), CH.x, FY + 0.35, SZ + 0.42);
    put(box(1.2, 0.18, 0.5, M(0x5a3d2b, { roughness: 0.6 })), CH.x, FY + 0.09, SZ + 0.25);   // raised dais
    const boardTex = canvasTex(512, 224, (g, w, h) => {
      g.fillStyle = '#132a48'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#d9c38a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#f2efe6';   // the two curved towers and the chamber between them
      g.beginPath(); g.moveTo(198, 150); g.quadraticCurveTo(206, 54, 244, 44); g.lineTo(244, 150); g.fill();
      g.beginPath(); g.moveTo(314, 150); g.quadraticCurveTo(306, 70, 268, 60); g.lineTo(268, 150); g.fill();
      g.fillStyle = '#d52b1e'; g.beginPath(); g.ellipse(256, 132, 22, 12, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#f2efe6'; g.font = '700 30px Archivo, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('CITY OF TORONTO', w / 2, 196);
    });
    const boardM = new THREE.MeshBasicMaterial({ map: boardTex, color: new THREE.Color(1.25, 1.2, 1.15) }), frameM = M(0x2a2c31);
    put(new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.05, 0.06), [frameM, frameM, frameM, frameM, boardM, boardM]), CH.x, FY + 1.3, CH.z + 4.75).userData.noCast = true;
    for (const dx of [-1.25, 1.25]) put(box(0.06, 1.85, 0.06, frameM), CH.x + dx, FY + 0.92, CH.z + 4.75);
    for (const dx of [-0.6, 0, 0.6]) chamberItems.push([CH.x + dx, SZ - 0.05, 0.42]);
    chamberItems.push([CH.x, SZ + 0.45, 0.3]);
    for (const dx of [-1.25, 1.25]) chamberItems.push([CH.x + dx, CH.z + 4.75, 0.2]);
  }
  // the glass wall with slim dark mullions and a transom line
  put(cyl(CR, CR, CHH, new THREE.MeshStandardMaterial({ color: 0xbcd6ea, transparent: true, opacity: 0.3, roughness: 0.06, metalness: 0.4, side: THREE.DoubleSide, depthWrite: false }), 80, true), CH.x, CH.y + CHH / 2, CH.z).userData.noCast = true;
  const mull = M(0xc4c8d0, { roughness: 0.45, metalness: 0.2, emissive: 0x4a4c54 });
  for (let i = 0; i < 56; i++) {
    const a = i / 56 * Math.PI * 2;
    put(box(0.08, CHH, 0.1, mull), CH.x + Math.sin(a) * CR, CH.y + CHH / 2, CH.z + Math.cos(a) * CR).rotation.y = a;
  }
  for (const y of [0.06, CHH * 0.72, CHH - 0.04]) { const r = put(new THREE.Mesh(new THREE.TorusGeometry(CR, 0.045, 4, 80), mull), CH.x, CH.y + y, CH.z); r.rotation.x = Math.PI / 2; }
  { // base kerb: an open ring round the drum, so its top doesn't cover the floor and the escalator opening
    const km = M(0x8f8b85, { roughness: 0.9 });
    put(cyl(CR + 0.12, CR + 0.18, 0.12, km, 64, true), CH.x, CH.y + 0.06, CH.z);
    const kt = put(new THREE.Mesh(new THREE.RingGeometry(CR - 0.02, CR + 0.12, 64), km), CH.x, CH.y + 0.12, CH.z); kt.rotation.x = -Math.PI / 2; }
  // a lit ceiling inside the drum with two rings of light
  { const c = put(new THREE.Mesh(new THREE.CircleGeometry(CR, 64), M(0xefe3cf, { roughness: 0.8, emissive: 0x2a2016, emissiveIntensity: 1 })), CH.x, CH.y + CHH - 0.02, CH.z); c.rotation.x = Math.PI / 2;
    for (const rr of [2.0, 3.8]) { const r = put(new THREE.Mesh(new THREE.TorusGeometry(rr, 0.045, 6, 72), glow(0xfff1dd, 2.2)), CH.x, CH.y + CHH - 0.06, CH.z); r.rotation.x = Math.PI / 2; } }
  // roof: overhanging white rim with a band of windows, a dark soffit with downlights, and a low faceted dome
  const RY = CH.y + CHH;
  const soffit = new THREE.Mesh(new THREE.RingGeometry(CR - 0.05, RR, 64), M(0x2b2d33, { roughness: 0.8, side: THREE.DoubleSide }));
  soffit.rotation.x = Math.PI / 2; put(soffit, CH.x, RY + 0.01, CH.z);
  for (let i = 0; i < 32; i++) { const a = (i + 0.5) / 32 * Math.PI * 2; put(new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), glow(0xffe4bf, 2.2)), CH.x + Math.sin(a) * (RR - 0.35), RY - 0.02, CH.z + Math.cos(a) * (RR - 0.35)); }
  // a smooth white fascia: flush panels with faint joints, a dark shadow reveal at the base and one continuous warm light line
  const bandTex = canvasTex(1024, 48, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4f2ee'); gr.addColorStop(1, '#dedad3');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(60,55,50,.10)'; for (let i = 0; i < 24; i++) g.fillRect(i * w / 24, 0, 1, h);   // panel joints
    g.fillStyle = '#2a2b30'; g.fillRect(0, h - 5, w, 5);                                                  // shadow reveal along the bottom
  });
  put(cyl(RR, RR, 0.5, new THREE.MeshStandardMaterial({ map: bandTex, roughness: 0.35, metalness: 0.15 }), 64, true), CH.x, RY + 0.25, CH.z);
  put(cyl(RR + 0.006, RR + 0.006, 0.028, glow(0xfff1dc, 2.4), 64, true), CH.x, RY + 0.16, CH.z).userData.noCast = true;   // the light line
  const dome = [[RR, 0.5], [RR + 0.1, 0.6], [RR * 0.86, 0.95], [RR * 0.61, 1.3], [RR * 0.3, 1.52], [0.01, 1.58]].map(([r, y]) => new THREE.Vector2(r, y));
  put(new THREE.Mesh(new THREE.LatheGeometry(dome, 16), white), CH.x, RY, CH.z);
  put(cyl(0.8, 0.95, 0.22, white, 8), CH.x, RY + 1.64, CH.z);
  { // an even fill inside the chamber: a soft light in the middle and four round it, none fading with distance, kept to the inside of the drum
    const room = [CH.x, CH.z, CR + 0.05, CH.y - 0.1, CH.y + CHH + 0.1, true];
    const fill = (I, x, z) => { const l = plB(0xffd9a8, I, 9, x, CH.y + 1.6, z); l.decay = 0; l.userData.cyl = room; l.userData.chFill = true; };
    fill(2.2, CH.x, CH.z);
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; fill(1.4, CH.x + Math.sin(a) * 3.6, CH.z + Math.cos(a) * 3.6); }
  }
}

/* green roof on the podium: lawns with low hedges, paths and a few small trees */
{
  const lawn = facet('turf', M(0x3f6b3c, { roughness: 0.95, flatShading: true })), hedge = ngM(NG.hedge), leaves = [ngM(NG.leaf[0]), ngM(NG.leaf[1])], trunk = ngM(NG.trunk);
  const Y = 2.225;   // a little clear of the roof slab, so the two don't fight in the distance
  const plot = (x0, x1, z0, z1, trees) => {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const m = put(new THREE.Mesh(new THREE.PlaneGeometry(w, d), lawn), cx, Y, cz); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
    for (const [hx, hz, hw, hd] of [[cx, z0 + 0.1, w, 0.2], [cx, z1 - 0.1, w, 0.2], [x0 + 0.1, cz, 0.2, d], [x1 - 0.1, cz, 0.2, d]]) put(box(hw, 0.28, hd, hedge), hx, Y + 0.14, hz);
    for (let i = 0; i < trees; i++) {
      const tx = x0 + 0.8 + rnd() * (w - 1.6), tz = z0 + 0.8 + rnd() * (d - 1.6);
      put(cyl(0.06, 0.08, 0.6, trunk, 6), tx, Y + 0.3, tz);
      const c = put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + rnd() * 0.2, 0), leaves[i % 2]), tx, Y + 0.95, tz);
      c.rotation.set(rnd() * 3, rnd() * 3, 0); c.scale.y = 1.2;
    }
  };
  plot(-36.4, -26.2, -0.3, 1.7, 3);           // front lawns either side of the centre path
  plot(-21.8, -11.6, -0.3, 1.7, 3);
  plot(-28, -20, -16.85, -15.55, 0);           // behind the chamber, between the tower ends
  plot(-36.6, -35.0, -16.6, -12.8, 0);         // west side, leaving the ramp landing clear
  plot(-36.6, -35.0, -3.6, -1.0, 0);
  plot(-13.0, -11.4, -16.6, -1.0, 0);          // east side
  // pale paving paths across the roof
  const pave = facet('stone', M(0xa7a399, { roughness: 0.95 }));
  for (const [x, z, w, d] of [[-24, 0.7, 4.2, 2.0]]) { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(w, d), pave), x, Y - 0.006, z); m.rotation.x = -Math.PI / 2; }
}
{ const l = plB(0xffb070, 60, 20, CH.x, CH.y + 1.4, CH.z + 3); l.userData.cyl = [CH.x, CH.z, CH_R + 0.05, CH.y - 0.1, CH.y + CH_H + 0.1, false];   // lights the podium round the front, but not inside the chamber, which has its own even fill
  l.userData.box = [-1e4, 1e4, CH.y - 0.15, 1e4, -1e4, 1e4]; }   // and nothing below the podium deck, so it can't shine through onto the lobby ceiling and floor
{ // push the whole of City Hall back 1 unit so the podium sits flush with the island's back edge, leaving more room for the rink
  const DZ = -1;
  for (const o of scene.children.slice(chFirst)) o.position.z += DZ;
  CH.z += DZ; HALL.z0 += DZ; HALL.z1 += DZ; ESC.z += DZ; ALC.z0 += DZ;
  for (const L of LIFTS) L.z += DZ;
  for (const it of hallItems) it[1] += DZ;
  for (const it of chamberItems) it[1] += DZ;
  for (const st of chamberSeats) st.z += DZ;
  for (const c of new Set(BAKED_PL.map(l => l.userData.cyl).filter(Boolean))) c[1] += DZ;
  for (const l of HALL_PANEL_PL) { l.userData.box[4] += DZ; l.userData.box[5] += DZ; }   // the lobby panel lights' box too   // the chamber's light limits move with it (only City Hall's lights carry one so far)
}

/* ---------- Nathan Phillips Square ---------- */
const pool = new Reflector(new THREE.PlaneGeometry(16, 8), { clipBias: 0.003, textureWidth: 512, textureHeight: 256, color: 0xa8b8c8 });   // resized every frame to half the scene's resolution (see poolSize)
pool.rotation.x = -Math.PI / 2; pool.userData.noCast = true;
put(pool, -23, 0.07, 10);
const rim = M(0xe6eaee, { roughness: 0.6 });
put(box(16.6, 0.22, 0.3, rim), -23, 0.11, 5.85); put(box(16.6, 0.22, 0.3, rim), -23, 0.11, 14.15);
put(box(0.3, 0.22, 8.6, rim), -31.15, 0.11, 10); put(box(0.3, 0.22, 8.6, rim), -14.85, 0.11, 10);
// the pool frozen into a skating rink: a frosty, scratched sheet over the mirror
{
  const iceTex = canvasTex(1024, 480, (g, w, h) => {
    g.fillStyle = 'rgba(214,230,246,0.42)'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.07})`; const r = 4 + rnd() * 26; g.beginPath(); g.arc(rnd() * w, rnd() * h, r, 0, Math.PI * 2); g.fill(); }
    for (let i = 0; i < 340; i++) {
      g.strokeStyle = `rgba(255,255,255,${0.12 + rnd() * 0.35})`; g.lineWidth = 0.8 + rnd() * 1.6;
      const r = 40 + rnd() * 360, a = rnd() * Math.PI * 2;
      g.beginPath(); g.arc(rnd() * w, rnd() * h, r, a, a + 0.15 + rnd() * 0.7); g.stroke();
    }
    const edge = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(250,252,255,0.85)'); gr.addColorStop(1, 'rgba(250,252,255,0)'); return gr; };
    g.fillStyle = edge(0, 0, 0, 40); g.fillRect(0, 0, w, 40); g.fillStyle = edge(0, h, 0, h - 40); g.fillRect(0, h - 40, w, 40);
    g.fillStyle = edge(0, 0, 40, 0); g.fillRect(0, 0, 40, h); g.fillStyle = edge(w, 0, w - 40, 0); g.fillRect(w - 40, 0, 40, h);
  });
  const ice = put(new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshStandardMaterial({ map: iceTex, transparent: true, depthWrite: false, roughness: 0.12, metalness: 0, emissive: 0xa9c2dc, emissiveMap: iceTex, emissiveIntensity: 0.45 })), -23, 0.085, 10);
  ice.rotation.x = -Math.PI / 2; ice.userData.noCast = true;
}
// skaters going round the rink, plus one spinning in place
const skaters = [];
{
  const skinM = M(0xe0b08c, { roughness: 0.8 }), dk = M(0x1c1d22), blade = M(0xdfe6ee, { metalness: 0.8, roughness: 0.2 });
  const outfits = [[0xd8342c, 0x23262e, 0xf2f2f2], [0x2f6fd8, 0x2a2a30, 0xf2c230], [0xf2c230, 0x3a3f4a, 0xd8342c], [0xe8e8ec, 0x30343c, 0xd8342c]];
  const limb = (w, h, d, m) => { const g = new THREE.Group(), b = box(w, h, d, m); b.position.y = -h / 2; g.add(b); return g; };
  outfits.forEach(([coat, pants, hat], i) => {
    const s = new THREE.Group(), body = new THREE.Group(); s.add(body);
    const cm = M(coat, { roughness: 0.7 }), pm = M(pants), hm = M(hat);
    const legs = [limb(0.13, 0.46, 0.15, pm), limb(0.13, 0.46, 0.15, pm)];
    legs.forEach((lg, k) => { lg.position.set(k ? 0.08 : -0.08, 0.52, 0); put(box(0.12, 0.08, 0.26, dk), 0, -0.47, 0.03, lg); put(box(0.02, 0.04, 0.3, blade), 0, -0.53, 0.03, lg); body.add(lg); });
    put(box(0.34, 0.42, 0.2, cm), 0, 0.74, 0, body);
    const arms = [limb(0.09, 0.38, 0.1, cm), limb(0.09, 0.38, 0.1, cm)];
    arms.forEach((a, k) => { a.position.set(k ? 0.22 : -0.22, 0.93, 0); body.add(a); });
    put(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), skinM), 0, 1.06, 0, body);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.117, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), hm), 0, 1.08, 0, body);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), hm), 0, 1.21, 0, body);
    put(box(0.3, 0.06, 0.22, hm), 0, 0.96, 0, body);
    s.scale.setScalar(0.95 + rnd() * 0.1);
    s.traverse(o => { o.userData.noCast = true; });
    put(s, -23, 0.11, 10);
    skaters.push({ s, body, legs, arms, spin: i === 3, rx: 5 + rnd() * 2, rz: 1.9 + rnd() * 1.6, sp: 0.26 + rnd() * 0.16, ph: i * 2.1 + rnd() });
  });
}
function skateStep(t) {
  for (const [i, k] of skaters.entries()) {
    const st = t * 3.6 + i * 1.7;
    if (k.spin) {
      k.s.position.set(-27.2, 0.11, 10); k.s.rotation.y = t * 7;
      k.body.rotation.set(0, 0, 0);
      k.arms[0].rotation.z = -1.35; k.arms[1].rotation.z = 1.35; k.arms[0].rotation.x = k.arms[1].rotation.x = 0;
      k.legs[0].rotation.z = k.legs[1].rotation.z = 0;
      continue;
    }
    const a = k.ph + k.sp * t, c = Math.cos(a), sn = Math.sin(a);
    k.s.position.set(-23 + k.rx * c, 0.11, 10 + k.rz * sn);
    k.s.rotation.y = Math.atan2(-k.rx * sn, k.rz * c);
    const push = Math.sin(st);
    k.legs[0].rotation.z = -Math.max(0, push) * 0.42; k.legs[1].rotation.z = Math.max(0, -push) * 0.42;
    k.arms[0].rotation.x = push * 0.55; k.arms[1].rotation.x = -push * 0.55;
    k.arms[0].rotation.z = k.arms[1].rotation.z = 0;
    k.body.rotation.set(0.22, 0, push * 0.07 + 0.1);
  }
}

const archMat = M(0xdcdad4, { roughness: 0.7, side: THREE.DoubleSide });
// a flat band with a rectangular section, bent along a curve in the y-z plane at a given x: w wide across, t thick
function bentBand(x, pts, w, t, mat) {
  const pos = [], idx = [], n = pts.length;
  const side = (pick) => {   // one face of the band as a strip of quads, with its own vertices so it shades flat
    const base = pos.length / 3;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], tz = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tz, ty);
      const nz = -ty / l, ny = tz / l;   // the curve's normal in the y-z plane
      for (const [sx, sn] of pick) pos.push(x + sx * w / 2, pts[i][1] + ny * sn * t / 2, pts[i][0] + nz * sn * t / 2);
    }
    for (let i = 0; i < n - 1; i++) { const k = base + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  };
  side([[-1, 1], [1, 1]]); side([[1, -1], [-1, -1]]); side([[-1, -1], [-1, 1]]); side([[1, 1], [1, -1]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return put(new THREE.Mesh(g, mat), 0, 0, 0);
}
for (const x of [-20.2, -18, -15.8]) {   // flat concrete ribbons bent over the rink, legs running down into the paving
  const z0 = 5.45, z1 = 14.55, R = (z1 - z0) / 2, zc = (z0 + z1) / 2, pts = [];
  for (let i = 0; i <= 64; i++) { const a = -0.06 + (Math.PI + 0.12) * i / 64; pts.push([zc - R * Math.cos(a), 0.05 + R * 0.95 * Math.sin(a)]); }
  bentBand(x, pts, 0.45, 0.14, archMat);
  // one continuous light strip along the underside of each arch
      const strip = [];
      for (let i = 1; i < pts.length - 1; i++) {
        const [z, y] = pts[i]; if (y < 0.2) continue;
        const tz = pts[i + 1][0] - pts[i - 1][0], ty = pts[i + 1][1] - pts[i - 1][1], l = Math.hypot(tz, ty);
        strip.push(new THREE.Vector3(x, y - (tz / l) * 0.08, z + (ty / l) * 0.08));   // just inside the band's inner face
      }
      const st = tube(strip, 0.022, glow(0xfff0c8, 2.6), 96); st.userData.noCast = true; scene.add(st);
  for (const z of [z0, z1]) put(box(0.7, 0.06, 0.34, M(0xb9b6ae, { roughness: 0.8 })), x, 0.03, z);
}

/* stone benches round the rink, two of them with people sitting */
const SEATS = [], sitters = [];
{
  const stone = M(0x9c978e, { roughness: 0.95, flatShading: true }), top = M(0xb8b3a8, { roughness: 0.85, flatShading: true });
  for (const [x, z, face] of [[-26.5, 15.4, Math.PI], [-23.6, 15.4, Math.PI], [-13.3, 8.5, -Math.PI / 2], [-13.3, 11.5, -Math.PI / 2]]) {
    const g = new THREE.Group();
    put(box(1.75, 0.13, 0.58, top), 0, 0.415, 0, g);
    for (const lx of [-0.62, 0.62]) put(box(0.32, 0.36, 0.5, stone), lx, 0.18, 0, g);
    g.rotation.y = face; put(g, x, 0, z);
    for (const lx of [-0.45, 0.45]) SEATS.push({ x: x + lx * Math.cos(face), z: z - lx * Math.sin(face), face, who: null });
  }
  const skinM = M(0xd9a581, { roughness: 0.8 }), dk = M(0x1c1d22);
  const sitter = (seat, coat, pants, hat, cup) => {
    const g = new THREE.Group(), cm = M(coat, { roughness: 0.75 }), pm = M(pants, { roughness: 0.8 }), hm = M(hat);
    for (const sx of [-0.08, 0.08]) {
      put(box(0.13, 0.13, 0.42, pm), sx, 0.55, 0.12, g);       // thigh
      put(box(0.12, 0.44, 0.13, pm), sx, 0.27, 0.3, g);        // shin
      put(box(0.12, 0.08, 0.24, dk), sx, 0.04, 0.36, g);       // shoe
    }
    put(box(0.34, 0.44, 0.21, cm), 0, 0.8, -0.06, g);
    for (const sx of [-0.22, 0.22]) { const a = put(box(0.09, 0.36, 0.1, cm), sx, 0.78, 0.02, g); a.rotation.x = -0.55; }
    const head = new THREE.Group(); head.position.set(0, 1.12, -0.06); g.add(head);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), skinM), 0, 0, 0, head);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.117, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), hm), 0, 0.02, 0, head);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), hm), 0, 0.15, 0, head);
    put(box(0.3, 0.06, 0.22, hm), 0, -0.1, 0, head);   // scarf
    if (cup) { put(cyl(0.035, 0.03, 0.1, M(0xf2efe6), 10), 0.12, 0.72, 0.22, g); put(cyl(0.036, 0.036, 0.015, M(0x3a2c22), 10), 0.12, 0.78, 0.22, g); }
    g.rotation.y = seat.face; g.traverse(o => { o.userData.noCast = true; }); put(g, seat.x, 0, seat.z);
    seat.who = g; sitters.push({ head, ph: rnd() * 6 });
  };
  sitter(SEATS[1], 0x3c6e9e, 0x2a2b30, 0xd8342c, true);
  sitter(SEATS[6], 0x9b4a7a, 0x34363e, 0xf2f2f2, false);
  SEATS.push(...chamberSeats);   // the council chamber's seats, after the two rink sitters so their places stay the same
}
function sitterStep(t) { for (const s of sitters) s.head.rotation.y = Math.sin(t * 0.35 + s.ph) * 0.5; }
// TORONTO sign, built from cubes
const glyph = {
  T: ['#####', '..#..', '..#..', '..#..', '..#..'],
  O: ['.###.', '#...#', '#...#', '#...#', '.###.'],
  R: ['####.', '#...#', '####.', '#..#.', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'],
};
const hues = [0.55, 0.0, 0.13, 0.75, 0.38, 0.07, 0.92];
const letterMats = [];
// all seven letters are one mesh: each cube carries its letter's hue, and the shader turns hue and the clock into the glow, so the colours still drift
const letterU = { t: { value: 0 } };
{
  const cube = new THREE.BoxGeometry(0.17, 0.17, 0.22).toNonIndexed(), cp = cube.attributes.position, cn = cube.attributes.normal, pos = [], nrm = [], hue = [];
  'TORONTO'.split('').forEach((ch, li) => glyph[ch].forEach((row, r) => [...row].forEach((c, k) => {
    if (c !== '#') return;
    const x = -29 + li * 1.0 + k * 0.17, y = 0.3 + (4 - r) * 0.17;
    for (let i = 0; i < cp.count; i++) { pos.push(cp.getX(i) + x, cp.getY(i) + y, cp.getZ(i) + 4.6); nrm.push(cn.getX(i), cn.getY(i), cn.getZ(i)); hue.push(hues[li]); }
  })));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('lhue', new THREE.Float32BufferAttribute(hue, 1));
  const mat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffffff, emissiveIntensity: 2.4 });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uLt = letterU.t;
    sh.vertexShader = 'attribute float lhue;\nuniform float uLt;\nvarying vec3 vLE;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { float h = fract(lhue + uLt); vec3 c = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
      c = 0.55 + (c - 0.5) * 0.9;   // lightness 0.55 at full saturation, as setHSL gives
      vLE = mix(c * 0.0773993808, pow(c * 0.9478672986 + 0.0521327014, vec3(2.4)), step(0.04045, c)); }`);
    sh.fragmentShader = 'varying vec3 vLE;\n' + sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vLE;');
  };
  const m = put(new THREE.Mesh(g, mat), 0, 0, 0); m.userData.merged = true;   // already one draw
}
put(box(7.2, 0.2, 0.5, M(0x55585e)), -25.6, 0.1, 4.6);
// hot dog stand, table, lamps
const red = M(0xd2352c, { roughness: 0.6 }), white = M(0xf0ece4);
const HD = { x: -37.2, z: 12.2, yaw: 1.33 };
let hotdogCook = null;
const hdLocal = (x, z) => { const dx = x - HD.x, dz = z - HD.z, c = Math.cos(HD.yaw), s = Math.sin(HD.yaw); return [dx * c - dz * s, dx * s + dz * c]; };
{
  const hd = new THREE.Group();
  const stripes = n => { const t = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#f6f1e8' : '#d8322a'; g.fillRect(i * w / n, 0, w / n + 1, h); } }); return t; };
  const plank = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b89a76'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { g.fillStyle = `rgb(${170 + rnd() * 30 | 0},${138 + rnd() * 25 | 0},${100 + rnd() * 22 | 0})`; g.fillRect(i * 32 + 2, 0, 28, h); }
    g.fillStyle = 'rgba(60,40,25,.55)'; for (let i = 0; i <= 8; i++) g.fillRect(i * 32 - 1, 0, 3, h);
  });
  const wood = new THREE.MeshStandardMaterial({ map: plank, roughness: 0.85 });
  const metal = M(0xb8bcc4, { metalness: 0.7, roughness: 0.3 }), blackM = M(0x1b1c20, { roughness: 0.6 }), orange = M(0xe5602c, { roughness: 0.5 });
  const ketchup = M(0xc4231c, { roughness: 0.35 }), mustard = M(0xf2c21a, { roughness: 0.35, emissive: 0x403000 });
  // the wooden kiosk, open at the front
  put(box(2.3, 2.0, 0.1, wood), 0, 1.0, -0.7, hd);
  put(box(0.1, 2.0, 1.5, wood), -1.1, 1.0, 0, hd);
  // right-hand wall (seen from the front) with a staff door
  put(box(0.1, 2.0, 0.3, wood), 1.1, 1.0, -0.6, hd);
  put(box(0.1, 2.0, 0.5, wood), 1.1, 1.0, 0.5, hd);
  put(box(0.1, 0.25, 0.7, wood), 1.1, 1.875, -0.1, hd);
  {
    const trim = M(0xf0ece4, { roughness: 0.6 });
    put(box(0.12, 0.06, 0.82, trim), 1.12, 1.78, -0.1, hd);
    for (const z of [-0.48, 0.28]) put(box(0.12, 1.78, 0.06, trim), 1.12, 0.89, z, hd);
    put(box(0.06, 1.73, 0.68, red), 1.12, 0.875, -0.1, hd);                                  // the door, painted red
    put(box(0.02, 0.36, 0.3, glow(0xffb48a, 1.1)), 1.155, 1.35, -0.1, hd);                  // small lit window
    for (const [y, h] of [[1.54, 0.03], [1.16, 0.03]]) put(box(0.025, h, 0.34, trim), 1.16, y, -0.1, hd);
    for (const z of [-0.265, 0.065]) put(box(0.025, 0.41, 0.03, trim), 1.16, 1.35, z, hd);
    for (const [y, z] of [[0.5, -0.1], [0.82, -0.1]]) put(box(0.02, 0.22, 0.5, M(0xb0291f, { roughness: 0.6 })), 1.155, y, z, hd);   // panels
    put(cyl(0.025, 0.025, 0.06, metal, 8), 1.18, 0.95, 0.17, hd).rotation.z = Math.PI / 2;   // knob
    put(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), metal), 1.21, 0.95, 0.17, hd);
    put(box(0.3, 0.06, 0.8, M(0x8a8f96, { roughness: 0.8 })), 1.27, 0.03, -0.1, hd);           // step
  }
  put(box(2.3, 0.95, 0.1, wood), 0, 0.475, 0.7, hd);
  put(box(2.3, 0.3, 0.1, wood), 0, 1.85, 0.7, hd);
  put(box(2.5, 0.1, 1.7, M(0xe9e4dc)), 0, 2.05, 0, hd);
  put(box(2.12, 0.9, 0.02, glow(0xff5a4a, 1.25)), 0, 1.4, -0.64, hd);          // warm red glow inside
  put(box(1.3, 0.12, 0.45, metal), 0.2, 0.98, -0.38, hd);                        // grill
  for (let i = 0; i < 4; i++) { const s = put(new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.22, 4, 8), M(0xa8432a)), -0.15 + i * 0.16, 1.08, -0.38, hd); s.rotation.x = Math.PI / 2; }
  put(box(2.5, 0.06, 0.42, M(0xd8c3a0, { roughness: 0.7 })), 0, 0.98, 0.86, hd);  // counter
  for (const [x, m] of [[-0.75, ketchup], [-0.62, mustard], [0.55, ketchup], [0.68, mustard]]) {
    put(cyl(0.045, 0.05, 0.2, m, 10), x, 1.11, 0.88, hd); put(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 8), m), x, 1.25, 0.88, hd);
  }
  // striped awning with a scalloped edge
  const awnTex = stripes(12);
  const awn = put(new THREE.Mesh(new THREE.PlaneGeometry(2.6, Math.hypot(0.75, 0.38)), new THREE.MeshStandardMaterial({ map: awnTex, side: THREE.DoubleSide, roughness: 0.7 })), 0, 1.83, 1.12, hd);
  awn.rotation.x = -(Math.PI / 2 - Math.atan2(0.38, 0.75));
  put(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.14), new THREE.MeshStandardMaterial({ map: awnTex, side: THREE.DoubleSide })), 0, 1.57, 1.5, hd);
  for (let i = 0; i < 13; i++) {
    const sc = put(new THREE.Mesh(new THREE.CircleGeometry(0.1, 10, Math.PI, Math.PI), i % 2 ? white : red), -1.2 + i * 0.2, 1.5, 1.5, hd);
    sc.material = sc.material.clone(); sc.material.side = THREE.DoubleSide;
  }
  // lit HOT DOG sign on the roof
  const signTex = canvasTex(512, 160, (g, w, h) => {
    g.fillStyle = '#8f1512'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffd9c8'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    g.font = '800 96px Archivo, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#ff6a50'; g.shadowBlur = 18; g.fillStyle = '#fff4ec'; g.fillText('HOT DOG', w / 2, h / 2 + 4);
  });
  put(box(1.56, 0.5, 0.08, M(0x5a0e0c)), 0, 2.36, 0.78, hd);
  put(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.46), new THREE.MeshBasicMaterial({ map: signTex, color: new THREE.Color(1.5, 1.5, 1.5) })), 0, 2.36, 0.825, hd);
  // the giant hot dog on top
  for (const x of [-0.55, 0.55]) put(cyl(0.04, 0.04, 0.55, metal, 6), x, 2.36, -0.15, hd);
  const bun = put(new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.6, 6, 18), M(0xd99a52, { roughness: 0.7 })), 0, 2.82, -0.15, hd);
  bun.rotation.z = Math.PI / 2; bun.scale.x = 0.72;
  const dog = put(new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 2.05, 6, 16), M(0xb24128, { roughness: 0.45, emissive: 0x3a0a04 })), 0, 3.0, -0.15, hd);
  dog.rotation.z = Math.PI / 2;
  const zz = [];
  for (let i = 0; i <= 40; i++) { const x = -0.98 + 1.96 * i / 40, z = 0.1 * Math.sin(i * Math.PI / 3); zz.push(new THREE.Vector3(x, 3.0 + Math.sqrt(Math.max(0, 0.029 - z * z)) + 0.015, -0.15 + z)); }
  put(tube(zz, 0.028, mustard, 160), 0, 0, 0, hd);
  // bistro table with a striped umbrella and two orange chairs
  const T = [0.35, 2.5];
  put(cyl(0.5, 0.5, 0.04, metal, 28), T[0], 0.74, T[1], hd);
  put(cyl(0.04, 0.04, 0.72, metal, 8), T[0], 0.37, T[1], hd);
  put(cyl(0.26, 0.3, 0.03, metal, 20), T[0], 0.015, T[1], hd);
  put(cyl(0.02, 0.02, 1.6, white, 6), T[0], 1.5, T[1], hd);
  const umbM = new THREE.MeshStandardMaterial({ map: stripes(12), side: THREE.DoubleSide, roughness: 0.7 });
  put(new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.38, 12, 1, true), umbM), T[0], 2.25, T[1], hd);
  put(new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.1, 12, 1, true), umbM), T[0], 2.02, T[1], hd);
  put(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), white), T[0], 2.46, T[1], hd);
  put(cyl(0.035, 0.04, 0.16, ketchup, 8), T[0] - 0.1, 0.84, T[1] + 0.05, hd); put(cyl(0.035, 0.04, 0.16, mustard, 8), T[0] + 0.02, 0.84, T[1] - 0.08, hd);
  const chair = (x, z, yaw) => {
    const c = new THREE.Group();
    put(box(0.4, 0.04, 0.4, orange), 0, 0.46, 0, c);
    put(box(0.4, 0.3, 0.03, orange), 0, 0.74, -0.19, c);
    for (const [lx, lz, h] of [[-0.18, -0.18, 0.92], [0.18, -0.18, 0.92], [-0.18, 0.18, 0.46], [0.18, 0.18, 0.46]]) put(cyl(0.014, 0.014, h, blackM, 5), lx, h / 2, lz, c);
    c.rotation.y = yaw; put(c, x, 0, z, hd);
    // a seat for the walker: the chair's spot and facing in world space; standing up steps back off the chair
    const cs = Math.cos(HD.yaw), sn = Math.sin(HD.yaw);
    SEATS.push({ x: HD.x + x * cs + z * sn, z: HD.z - x * sn + z * cs, face: HD.yaw + yaw, out: HD.yaw + yaw + Math.PI, who: null });
  };
  chair(T[0] - 0.78, T[1], Math.PI / 2); chair(T[0] + 0.78, T[1], -Math.PI / 2);
  // chalkboard menu and a bin
  const menuTex = canvasTex(256, 384, (g, w, h) => {
    g.fillStyle = '#1c1f1d'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2efe6'; g.font = '700 30px Archivo, Arial, sans-serif'; g.textAlign = 'center';
    g.fillText('SAUSAGES', w / 2, 52); g.fillText('HOT DOG', w / 2, 212);
    g.font = '400 20px Archivo, Arial, sans-serif'; g.textAlign = 'left';
    [['Bratwurst', 6], ['Polish', 6], ['Italian', 6]].forEach(([n, p], i) => { g.fillText(n, 30, 98 + i * 32); g.fillText('$' + p, 196, 98 + i * 32); });
    [['Classic', 4], ['Jumbo', 5], ['Veggie', 5], ['Chili', 6]].forEach(([n, p], i) => { g.fillText(n, 30, 256 + i * 30); g.fillText('$' + p, 196, 256 + i * 30); });
  });
  const menu = new THREE.Group();
  for (const sd of [-1, 1]) { const b = put(box(0.5, 0.78, 0.03, M(0x3a2c22)), 0, 0.38, sd * 0.09, menu); b.rotation.x = -sd * 0.2; }   // A-frame: the tops meet, the feet splay
  const face = put(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.64), new THREE.MeshStandardMaterial({ map: menuTex, emissiveMap: menuTex, emissive: 0xffffff, emissiveIntensity: 0.35 })), 0, 0.4, 0.108, menu);
  face.rotation.x = -0.2;
  menu.rotation.y = 0.3; put(menu, -1.05, 0, 1.75, hd);
  put(cyl(0.2, 0.17, 0.6, blackM, 14), -1.5, 0.3, 0.55, hd);                                   // closed bin body
  put(cyl(0.215, 0.215, 0.05, M(0x2a2c31, { roughness: 0.5, metalness: 0.3 }), 18), -1.5, 0.625, 0.55, hd);   // lid
  put(box(0.16, 0.03, 0.05, metal), -1.5, 0.665, 0.55, hd);                                     // lid handle
  put(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 20), metal), -1.5, 0.6, 0.55, hd).rotation.x = Math.PI / 2;
  // the cook: white jacket, apron and chef's hat, working the grill and turning now and then to the counter
  {
    const c = new THREE.Group(), skin = M(0xd9a581, { roughness: 0.8 }), coat = M(0xf4f1ea, { roughness: 0.8 }), dark = M(0x2b2d33, { roughness: 0.8 });
    const leg = x => { const g = new THREE.Group(); put(box(0.13, 0.5, 0.15, dark), 0, -0.25, 0, g); g.position.set(x, 0.5, 0); return put(g, x, 0.5, 0, c); };
    leg(-0.08); leg(0.08);
    put(box(0.36, 0.5, 0.22, coat), 0, 0.76, 0, c);                                          // jacket
    put(box(0.32, 0.4, 0.02, M(0xc4372e, { roughness: 0.8 })), 0, 0.7, 0.115, c);             // red apron
    for (let i = 0; i < 3; i++) put(new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 4), dark), 0.07, 0.95 - i * 0.07, 0.112, c);
    put(cyl(0.05, 0.05, 0.08, skin, 8), 0, 1.04, 0, c);
    const head = put(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), skin), 0, 1.16, 0, c); head.scale.y = 1.1;
    put(cyl(0.11, 0.115, 0.08, coat, 14), 0, 1.27, 0, c);                                     // chef's hat band
    put(new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), coat), 0, 1.38, 0, c).scale.y = 0.75;
    for (const x of [-0.045, 0.045]) put(new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), dark), x, 1.18, 0.11, c);
    const arm = (sd) => {
      const g = new THREE.Group(); g.position.set(sd * 0.22, 0.98, 0); c.add(g);
      put(box(0.1, 0.42, 0.11, coat), 0, -0.2, 0, g); put(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), skin), 0, -0.43, 0, g);
      return g;
    };
    const armL = arm(-1), armR = arm(1);
    // spatula in the right hand
    put(cyl(0.012, 0.012, 0.3, M(0x3a2c22), 6), 0, -0.45, 0.13, armR).rotation.x = Math.PI / 2;
    put(box(0.1, 0.01, 0.12, metal), 0, -0.45, 0.32, armR);
    c.scale.setScalar(1.12);
    c.traverse(o => { o.userData.noCast = true; });
    put(c, 0.1, 0, 0.05, hd);
    c.traverse(o => { if (o.isMesh) o.material = vhLitMat(o.material); });   // the stand's lamps are baked into the still surfaces, so the cook carries a little light of his own
    hotdogCook = { c, armL, armR };
  }
  hd.rotation.y = HD.yaw; put(hd, HD.x, 0, HD.z); hd.updateMatrixWorld(true);
  const at = (x, y, z) => hd.localToWorld(new THREE.Vector3(x, y, z));
  { const p = at(0, 1.4, 0.1); plB(0xff7a5a, 11, 5, p.x, p.y, p.z); }
  { const p = at(0, 2.5, 1.6); plB(0xffb08a, 8, 6, p.x, p.y, p.z); }
  { const p = at(T[0], 1.9, T[1]); plB(0xffd2a0, 6.5, 4, p.x, p.y, p.z); }
}
const lampHead = glow(0xffd59a, 3), pole = M(0x2a2c31);
for (const [x, z] of [[-38.5, 7], [-40.5, 16.5]]) { put(cyl(0.06, 0.08, 3, pole, 8), x, 1.5, z); put(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), lampHead), x, 2.9 + 0.2, z);
  plB(0xffd59a, 16, 9, x, 2.9, z); }   // each lamp's own pool of light, baked (just under the head, so the head's own faces don't take it)

plB(0xffc27a, 22, 12, -35.5, 3, 11);   // the square's warm light over the hot dog stand, baked

/* ---------- central bridge (rough shape): the Equinox Bridge, from City Hall's corner to the CN Tower island's ---------- */
// one S-shaped walkway, and over it a steel arch that follows the mirror S: from above the two read as an infinity sign,
// crossing in the middle where the arch is at its highest
const BR_A = [-6, -14], BR_B = [6, -28], DECK = 1.35;
const HUB = new THREE.Vector3((BR_A[0] + BR_B[0]) / 2, 0, (BR_A[1] + BR_B[1]) / 2);   // the crossing in the middle
const BR_L = Math.hypot(BR_B[0] - BR_A[0], BR_B[1] - BR_A[1]);
const BR_U = [(BR_B[0] - BR_A[0]) / BR_L, (BR_B[1] - BR_A[1]) / BR_L], BR_P = [-BR_U[1], BR_U[0]];   // along the bridge, and across it
const BR_EDGES = [], BR_N = 96, BR_W = 5.5, BR_STUB = 1.2, BR_RAMP = 3.5, ARCH_H = 10, ARCH_FOOT = 3.5, ARCH_W = 1.8;   // the arch bends much less than the walkway, so it reads narrow from above
const brT = s => Math.min(1, Math.max(0, (s - BR_STUB) / (BR_L - 2 * BR_STUB)));
const brAt = (s, off) => [BR_A[0] + BR_U[0] * s + BR_P[0] * off, BR_A[1] + BR_U[1] * s + BR_P[1] * off];
{
  const pts = [];
  for (let i = 0; i <= BR_N; i++) {
    // past either end of the S the path carries straight on along the curve's own direction, so there's no turn onto the land
    const s = i / BR_N * BR_L, t = (s - BR_STUB) / (BR_L - 2 * BR_STUB), off = t < 0 ? BR_W * 2 * Math.PI * t : t > 1 ? BR_W * 2 * Math.PI * (t - 1) : BR_W * Math.sin(2 * Math.PI * t);
    const [x, z] = brAt(s, off);
    pts.push({ t: brT(s), s, x, z, y: DECK * Math.min(1, s / BR_RAMP, (BR_L - s) / BR_RAMP) });   // ramps at both ends
  }
  pts.forEach((p, i) => {   // horizontal normal, to the left of the direction of travel
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(BR_N, i + 1)], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz);
    p.nx = -tz / l; p.nz = tx / l;
  });
  BR_EDGES.push({ pts, wide: true, lo: -0.75, hi: 0.75 });
}
// short ramps from the other two islands (Rogers Centre, YorkU): the S bulges out until its edge is just off each shore,
// and a short ramp runs straight across from there onto the island
for (const [tq, sd, shore] of [[0.315, 1, 3], [0.685, -1, -3]]) {
  const s1 = BR_STUB + tq * (BR_L - 2 * BR_STUB), o = BR_W * Math.sin(2 * Math.PI * tq), [jx, jz] = brAt(s1, o), [, ez] = brAt(s1, o + sd * 0.75);
  const land = [shore + sd * 1.5, ez], L = Math.hypot(jx - land[0], jz - land[1]), n = 8, pts = [];
  for (let i = 0; i <= n; i++) { const s = i / n * L; pts.push({ t: i / n, s, x: land[0] + (jx - land[0]) * s / L, z: land[1] + (jz - land[1]) * s / L, y: DECK * Math.min(1, s / (L - 0.7)) - 0.01 }); }
  pts.forEach(p => { p.nx = -(jz - land[1]) / L; p.nz = (jx - land[0]) / L; });
  BR_EDGES.push({ pts, wide: false, lo: -0.75, hi: 0.75, n });
}
// the arch: the mirror S in plan, its feet on the landings just beside the walkway, rising to ARCH_H over the crossing
const BR_ARCH = [];
for (let i = 0; i <= 96; i++) {
  const t = i / 96, s = BR_STUB + t * (BR_L - 2 * BR_STUB), [x, z] = brAt(s, -ARCH_W * Math.sin(2 * Math.PI * t) + ARCH_FOOT * (2 * t - 1));
  BR_ARCH.push(new THREE.Vector3(x, ARCH_H * Math.sin(Math.PI * t), z));
}
const BR_FEET = [BR_ARCH[0], BR_ARCH[96]], BR_BENCH = [], BR_RAILS = [];   // BR_RAILS: the glass railings as polylines, solid to walk into
{
  const deckM = M(0xd6d9dc, { roughness: 0.6, emissive: 0x1c1e22 }), steel = M(0xeef1f4, { metalness: 0.6, roughness: 0.3 });
  const tris = [], timberT = [], glowT = [], railT = [], glassT = [];
  // a strip along the walkway between lateral offsets a..b at height ya (yb at b), as two triangles per step, wound to face `want`;
  // `keep`, if given, leaves out the steps whose ends aren't both kept (gaps in the railings)
  const strip = (E, a, b, ya, yb, vert, want, T = tris, keep = null) => {
    const P = E.pts, at = (p, l, y) => [p.x + p.nx * l, p.y + y, p.z + p.nz * l];
    for (let i = 0; i < P.length - 1; i++) {
      if (keep && !(keep[i] && keep[i + 1])) continue;
      const p = P[i], q = P[i + 1];
      const A = at(p, a, ya), B = vert ? at(p, a, yb) : at(p, b, yb), C = vert ? at(q, a, yb) : at(q, b, yb), D = at(q, a, ya);
      const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
      const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
      const w = want === 'up' ? cy : want === 'down' ? -cy : want === 'out' ? cx * p.nx + cz * p.nz : -(cx * p.nx + cz * p.nz);
      T.push(...(w >= 0 ? [...A, ...B, ...C, ...A, ...C, ...D] : [...A, ...C, ...B, ...A, ...D, ...C]));
    }
  };
  const noCast = o => { o.userData.noCast = true; return o; };
  // railings: gaps where each ramp meets the walkway, and none on the bit of a ramp that lies inside the walkway
  const MAIN = BR_EDGES[0], ramps = BR_EDGES.slice(1);
  const posts = [];
  for (const E of BR_EDGES) {
    strip(E, E.lo, E.hi, 0, 0, false, 'up', timberT); strip(E, E.lo, E.hi, -0.3, -0.3, false, 'down');   // timber deck, steel underside
    strip(E, E.lo, 0, -0.3, 0, true, 'in'); strip(E, E.hi, 0, -0.3, 0, true, 'out');                       // the two sides
    strip(E, E.lo - 0.006, 0, -0.17, -0.11, true, 'in', glowT); strip(E, E.hi + 0.006, 0, -0.17, -0.11, true, 'out', glowT);   // a light line down each side
  }
  // railings as exact polylines: each ramp's two rails run right up to the walkway's rail and the walkway's rail is cut
  // exactly between them, so the glass closes with no gap where a ramp joins
  const railOf = (E, lat) => E.pts.map(p => ({ x: p.x + p.nx * lat, y: p.y, z: p.z + p.nz * lat, nx: p.nx, nz: p.nz }));
  const hit = (R, a, b) => {   // first crossing of segment a->b with polyline R: [index+frac along R, frac along a->b]
    let best = null;
    for (let i = 0; i < R.length - 1; i++) {
      const p = R[i], q = R[i + 1], rx = b.x - a.x, rz = b.z - a.z, sx = q.x - p.x, sz = q.z - p.z, d = rx * sz - rz * sx;
      if (Math.abs(d) < 1e-9) continue;
      const v = ((p.x - a.x) * sz - (p.z - a.z) * sx) / d, u = ((p.x - a.x) * rz - (p.z - a.z) * rx) / d;
      if (u >= 0 && u <= 1 && v >= 0 && v <= 1 && (!best || v < best[1])) best = [i + u, v];
    }
    return best;
  };
  const lerpP = (R, u) => { const i = Math.min(R.length - 2, Math.floor(u)), f = u - i, p = R[i], q = R[i + 1];
    return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, z: p.z + (q.z - p.z) * f, nx: p.nx + (q.nx - p.nx) * f, nz: p.nz + (q.nz - p.nz) * f }; };
  const slice = (R, u0, u1) => { const out = [lerpP(R, u0)]; for (let i = Math.floor(u0) + 1; i < u1; i++) out.push(R[i]); out.push(lerpP(R, u1)); return out.length > 1 && u1 > u0 ? out : []; };
  const rails = [], mainRails = [railOf(MAIN, MAIN.lo + 0.04), railOf(MAIN, MAIN.hi - 0.04)], cuts = [[], []];
  for (const E of ramps) {
    for (const lat of [E.lo + 0.04, E.hi - 0.04]) {
      const R = railOf(E, lat), a = R[0], b = R[R.length - 1], far = { x: b.x + (b.x - a.x), z: b.z + (b.z - a.z) };
      let got = null;
      mainRails.forEach((M2, k) => { const h = hit(M2, a, far); if (h && (!got || h[1] < got[1])) got = [h[0], h[1], k]; });
      if (!got) { rails.push(R); continue; }
      cuts[got[2]].push(got[0]);
      const v = got[1] * 2 * (R.length - 1);   // the far point doubled the segment, so scale back to this rail's own steps
      const end = lerpP(mainRails[got[2]], got[0]); end.nx = R[0].nx; end.nz = R[0].nz;
      const ramp = slice(R, 0, Math.min(R.length - 1, v)); ramp[ramp.length - 1] = end; rails.push(ramp);
    }
  }
  mainRails.forEach((R, k) => {
    const c = cuts[k].sort((a, b) => a - b); let u = 0;
    for (let i = 0; i + 1 < c.length; i += 2) { rails.push(slice(R, u, c[i])); u = c[i + 1]; }
    rails.push(slice(R, u, R.length - 1));
  });
  for (const Q of rails) if (Q.length > 1) BR_RAILS.push(Q.map(p => ({ x: p.x, y: p.y, z: p.z })));
  for (const Q of rails) {
    if (Q.length < 2) continue;
    // the polyline's own normal (from its direction), so each rail faces the same way along its length
    Q.forEach((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1; p.nx = -tz / l; p.nz = tx / l; });
    const E = { pts: Q };
    strip(E, -0.035, 0.035, 1.0, 1.0, false, 'up', railT);                         // handrail: top and both faces
    strip(E, -0.035, 0, 0.94, 1.0, true, 'in', railT); strip(E, 0.035, 0, 0.94, 1.0, true, 'out', railT);
    strip(E, 0, 0, 0.08, 0.92, true, 'out', glassT);                               // glass infill
    let run = 0;
    Q.forEach((p, i) => { if (i) run += Math.hypot(p.x - Q[i - 1].x, p.z - Q[i - 1].z);
      if (i === 0 || i === Q.length - 1 || run > 0.75) { posts.push([p.x, p.y + 0.5, p.z]); run = 0; } });
  }
  const mesh = (T, m, normals = true) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); if (normals) g.computeVertexNormals(); const o = new THREE.Mesh(g, m); scene.add(o); return o; };
  mesh(tris, deckM);
  mesh(timberT, M(0x9c6b45, { roughness: 0.85, emissive: 0x2b1b10, emissiveIntensity: 1 }));
  noCast(mesh(glowT, glow(0xbfe6ff, 2.2)));
  mesh(railT, steel);
  noCast(mesh(glassT, new THREE.MeshStandardMaterial({ color: 0xcfe6f5, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false })));
  { const pm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1.0, 0.05), steel, posts.length), o = new THREE.Object3D();
    posts.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); }); scene.add(pm); }
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(BR_ARCH), 192, 0.22, 10), steel));
  // a light strip along the underside of the arch
  noCast(put(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(BR_ARCH.map(v => v.clone().setY(v.y - 0.22))), 192, 0.045, 6), glow(0xe4f4ff, 2.4)), 0, 0, 0));
  // cable sheet, as in the reference: one straight cable from each arch point to the walkway's outer edge at the same point
  // along the bridge, on the arch's side, so together they form one smooth twisting sail (no cables where the arch is at a foot)
  { const seg = [], P = MAIN.pts, ds = P[1].s - P[0].s;
    for (let n = 0; n < 22; n++) {
      const k = Math.round(3 + n * 90 / 21), t = k / 96, s = BR_STUB + t * (BR_L - 2 * BR_STUB), A = BR_ARCH[k];
      const j = Math.min(P.length - 2, Math.floor(s / ds)), f = s / ds - j, p = P[j], q = P[j + 1];
      const x = p.x + (q.x - p.x) * f, z = p.z + (q.z - p.z) * f, y = p.y + (q.y - p.y) * f, nx = p.nx + (q.nx - p.nx) * f, nz = p.nz + (q.nz - p.nz) * f;
      const sd = t < 0.5 ? -1 : 1, lat = (A.x - x) * nx + (A.z - z) * nz, side = Math.abs(lat) > 0.05 ? Math.sign(lat) : sd;
      seg.push(A.x, A.y - 0.12, A.z, x + nx * side * 0.79, y - 0.02, z + nz * side * 0.79);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xf2f6fa, transparent: true, opacity: 0.9 }))); }
  // timber benches along the outside of each bulge
  const bench = ngM(NG.wood, { roughness: 0.8, flatShading: false });   // a box looks the same either way, and smooth keeps it in the ring's merged family
  for (const [t, sd] of [[0.2, 1], [0.8, -1]]) {
    const i = Math.round(t * (MAIN.pts.length - 1)), p = MAIN.pts[i], q = MAIN.pts[i + 1], a = Math.atan2(q.x - p.x, q.z - p.z), x = p.x + p.nx * sd * 0.47, z = p.z + p.nz * sd * 0.47;
    const b = put(box(0.4, 0.42, 1.4, bench), x, p.y + 0.21, z); b.rotation.y = a;
    BR_BENCH.push({ x, z, a });
  }
  for (const f of BR_FEET) put(cyl(0.4, 0.5, 0.3, steel, 12), f.x, 0.15, f.z);   // a footing at each end
}
// how close the walker's body at (x, z) comes to a railing it could touch at this height (99 when none is near)
function railDist(x, z) {
  const hx = x - HUB.x, hz = z - HUB.z;
  if (hx * hx + hz * hz > 196) return 99;
  let best = 99;
  for (const Q of BR_RAILS) for (let i = 0; i < Q.length - 1; i++) {
    const a = Q[i], b = Q[i + 1], sx = b.x - a.x, sz = b.z - a.z, l2 = sx * sx + sz * sz || 1e-9;
    if (Math.abs(x - a.x) > 2 + Math.abs(sx) || Math.abs(z - a.z) > 2 + Math.abs(sz)) continue;
    const k = clamp(((x - a.x) * sx + (z - a.z) * sz) / l2, 0, 1), y = a.y + (b.y - a.y) * k;
    if (walk.y > y + 1.0 || walk.y + 1.7 < y) continue;   // over the top of it, or under the deck
    best = Math.min(best, Math.hypot(x - a.x - sx * k, z - a.z - sz * k));
  }
  return best;
}
// where you stand on the bridge: null off it, else the deck height (no timber steps yet, so never a step)
function bridgeAt(x, z) {
  const hx = x - HUB.x, hz = z - HUB.z;
  if (hx * hx + hz * hz > 144) return null;
  let best = null;
  for (const E of BR_EDGES) {   // the nearest point on this path's middle line, then how far out to the side
    const P = E.pts; let d2 = Infinity, hit = null;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1], sx = b.x - a.x, sz = b.z - a.z;
      const k = clamp(((x - a.x) * sx + (z - a.z) * sz) / (sx * sx + sz * sz), 0, 1), qx = a.x + sx * k, qz = a.z + sz * k;
      const dd = (x - qx) ** 2 + (z - qz) ** 2;
      if (dd < d2) { d2 = dd; hit = { i, k, qx, qz }; }
    }
    const a = P[hit.i], b = P[hit.i + 1], nx = a.nx + (b.nx - a.nx) * hit.k, nz = a.nz + (b.nz - a.nz) * hit.k;
    const lat = Math.sqrt(d2) * ((x - hit.qx) * nx + (z - hit.qz) * nz < 0 ? -1 : 1);
    if (lat < E.lo + 0.08 || lat > E.hi - 0.08) continue;
    const y = a.y + (b.y - a.y) * hit.k;
    if (!best || y > best.y) best = { y, step: false };
  }
  return best;
}

/* ---------- outer ring: a causeway with rounded corners round all four islands, carrying one TTC streetcar ---------- */
// inner edge 6 out from the islands, 5 wide: a planted strip on each edge, light strips along both sides of the road, the track down the middle
const RING = { x: 51.5, z0: -68.5, z1: 26.5, w: 5, r: 8 };                       // middle line of the road and its corner radius
// a little bridge from each island to the ring, 6 long: its middle and the way it runs (ax 'z': north or south side, 'x': the west side).
// City Hall's comes off the island's west side, behind the hot dog stand; the other three off the islands' outer north and south sides
const RING_BR = [{ x: -46, z: 12, ax: 'x' }, { x: 23, z: 21, ax: 'z' }, { x: -23, z: -63, ax: 'z' }, { x: 23, z: -63, ax: 'z' }];
// a platform beside the track at each bridge, on the track's inner side: n points from the platform out to the track, t runs along it
const RING_STOPS = [
  { x: -RING.x + 1.5, z: 12, n: [-1, 0], t: [0, 1], name: 'City Hall' },
  { x: 23, z: RING.z1 - 1.5, n: [0, 1], t: [1, 0], name: 'Rogers Centre' },
  { x: -23, z: RING.z0 + 1.5, n: [0, -1], t: [1, 0], name: 'York University' },
  { x: 23, z: RING.z0 + 1.5, n: [0, -1], t: [1, 0], name: 'CN Tower' }];
const stopLocal = (S, x, z) => { const dx = x - S.x, dz = z - S.z; return [dx * S.t[0] + dz * S.t[1], dx * S.n[0] + dz * S.n[1]]; };   // [along, out]
const stopWorld = (S, u, v) => [S.x + u * S.t[0] + v * S.n[0], S.z + u * S.t[1] + v * S.n[1]];
// the middle line pushed out by o (in by -o), as a closed list of points going round anticlockwise from above
function ringLoop(o, per = 12) {
  const { x: X, z0, z1, r } = RING, R = r + o, c = [[X - r, z1 - r], [-X + r, z1 - r], [-X + r, z0 + r], [X - r, z0 + r]], pts = [];
  for (let k = 0; k < 4; k++) for (let i = 0; i <= per; i++) { const a = (k + i / per) * Math.PI / 2; pts.push(new THREE.Vector3(c[k][0] + R * Math.cos(a), 0, c[k][1] + R * Math.sin(a))); }
  return pts;
}
// two low humps in the ring road, one on the middle of each long side (z = -21), over a channel cut through the causeway that lines up
// with the canal between the islands, so a boat can sail from the lake into the inner canal. H: the crest's height, C: half the flat
// crest's length, R: each ramp's length, hw: half the channel's width, deck: the road's thickness over the channel
const RING_TUN = { H: 1.0, C: 3.4, R: 9, hw: 3, deck: 0.35, z: (RING.z0 + RING.z1) / 2 };
const ringLift = (x, z) => {   // how far the road is raised here: 0 off the two humps
  if (Math.abs(Math.abs(x) - RING.x) > RING.w / 2 + 0.6) return 0;
  const d = Math.abs(z - RING_TUN.z) - RING_TUN.C; if (d <= 0) return RING_TUN.H; if (d >= RING_TUN.R) return 0;
  const t = 1 - d / RING_TUN.R; return RING_TUN.H * t * t * (3 - 2 * t);
};
const ringParapet = (x, z, m) => Math.abs(z - RING_TUN.z) < RING_TUN.C + m && Math.abs(Math.abs(x) - RING.x) < RING.w / 2 + 0.6 && Math.abs(ringD(x, z)) > RING.w / 2 - 0.18 - m;   // on a hump's low wall
const inRingTunnel = (x, z) => Math.abs(z - RING_TUN.z) < RING_TUN.hw && Math.abs(Math.abs(x) - RING.x) < RING.w / 2 + 0.6;   // the open channel under the road
// the ring sampled for building: ringLoop's own points, with the straights cut every half metre where they climb a hump, so a line pushed
// out by any offset o has its points level with the middle line's (each sample is [index, t] along ringLoop's segments)
const RING_SAMPLES = (() => {
  const P = ringLoop(0, 16), n = P.length, all = [];
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], m = Math.max(1, Math.ceil(a.distanceTo(b) / 0.5));
    for (let k = 0; k < m; k++) { const t = k / m; all.push({ i, t, y: ringLift(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t) }); } }
  return all.filter((q, j) => q.t === 0 || q.y > 0 || all[(j + all.length - 1) % all.length].y > 0 || all[(j + 1) % all.length].y > 0).map(q => [q.i, q.t]);
})();
function ringPts(o) { const L = ringLoop(o, 16), n = L.length; return RING_SAMPLES.map(([i, t]) => L[i].clone().lerp(L[(i + 1) % n], t)); }
const TRAM_PATH = ringPts(0), TRAM_D = [];
{ let d = 0; TRAM_PATH.forEach((p, i) => { TRAM_D.push(d); d += p.distanceTo(TRAM_PATH[(i + 1) % TRAM_PATH.length]); }); TRAM_D.push(d); }
const TRAM_LEN = TRAM_D[TRAM_D.length - 1];
function tramAt(d) {   // a point on the track, d metres round from the east side's north end
  d = ((d % TRAM_LEN) + TRAM_LEN) % TRAM_LEN;
  let i = 0; while (TRAM_D[i + 1] < d) i++;
  const a = TRAM_PATH[i], b = TRAM_PATH[(i + 1) % TRAM_PATH.length], k = (d - TRAM_D[i]) / (TRAM_D[i + 1] - TRAM_D[i]);
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k };
}
const ringD = (x, z) => {   // signed distance from the road's middle line (+ outward)
  const { x: X, z0, z1, r } = RING, qx = Math.abs(x) - (X - r), qz = Math.abs(z - (z0 + z1) / 2) - ((z1 - z0) / 2 - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
};
const onRing = (x, z) => Math.abs(ringD(x, z)) <= RING.w / 2;
const onRingBridge = (x, z) => RING_BR.some(B => B.ax === 'z' ? Math.abs(x - B.x) < 1.15 && Math.abs(z - B.z) < 3.1 : Math.abs(z - B.z) < 1.15 && Math.abs(x - B.x) < 3.1);
const onStop = (x, z) => RING_STOPS.find(S => { const [u, v] = stopLocal(S, x, z); return Math.abs(u) < 3 && Math.abs(v) < 0.6; });
// the streetcar: shorter than before so it takes the corners cleanly; its seats in its own frame (+z is the front, -x the door side)
const TRAM = { L: 5.6, W: 1.5, F: 0.355, bogie: 1.9 };
const TRAM_SEATS = [[0.42, -2.4], [0.42, -1.5], [0.42, -0.6], [0.42, 0.3], [0.42, 1.15], [-0.42, -2.4], [-0.42, -0.6], [-0.42, 1.15]].map(([x, z]) => ({ x, z, who: null }));
const TRAM_DOORS = [-1.6, 0.4];
const TRAM_DRIVER = { x: 0, z: 1.82, eye: 1.32, pitch: 0.46, driver: true, who: null };   // the driver's view: just behind the seat, over the dash and windscreen
const tram = { d: 0, v: 0, wait: 0, next: 0, g: new THREE.Group(), folk: false };
// static pieces are baked into one mesh per material, in world space for the ring and in the car's own frame for the car
function bakeInto(bins, parent) {
  for (const [m, b] of bins) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
    if (b.k) g.setAttribute('bake', new THREE.Float32BufferAttribute(b.k, 3));   // light baked per vertex: the merge adds it to the glow
    const mesh = new THREE.Mesh(g, m); parent.add(mesh);
    if (parent === scene) mesh.receiveShadow = true;
  }
}
function binAdd(bins, geo, m, mat4) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(mat4);
  let b = bins.get(m); if (!b) bins.set(m, b = { p: [], n: [] });
  b.p.push(...g.attributes.position.array); b.n.push(...g.attributes.normal.array);
}
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _Y = new THREE.Vector3(0, 1, 0), _v2 = new THREE.Vector3();
const bakeBox = (bins, w, h, d, m, x, y, z, ry = 0) => binAdd(bins, new THREE.BoxGeometry(w, h, d), m, _m4.compose(_v.set(x, y, z), _q.setFromAxisAngle(_Y, ry), _s));
{
  const bins = new Map();
  const asphalt = M(0x3a3d44, { roughness: 0.9 }), grass = facet('turf', M(0x86c46e, { roughness: 1, emissive: 0x1c2a14, emissiveIntensity: 1 })), railM = M(0x9aa0a8, { metalness: 0.7, roughness: 0.35 });
  const plat = M(0xb9b4aa, { roughness: 0.9 }), shelterM = M(0x2b2f36, { metalness: 0.4, roughness: 0.5 }), strip = glow(0xbfe6ff, 2.2);
  // the causeway: the islands' grey slab, as one rounded ring
  // built as strips round the ring so it can rise over the two humps; over each channel it is only a deck, with a wall at either side
  { const A = ringPts(-RING.w / 2), B = ringPts(RING.w / 2), C = ringPts(0), n = C.length, top = [], side = [], { deck } = RING_TUN, _n = new THREE.Vector3();
    const quad = (out, p, q, r, s, want) => {   // p q r s round the edge; turned to face the way 'want' points
      _n.subVectors(q, p).cross(_v2.subVectors(r, p)); if (_n.dot(want) < 0) { const t = q; q = s; s = t; }
      for (const v of [p, q, r, p, r, s]) out.push(v.x, v.y, v.z);
    };
    const V = (p, y) => new THREE.Vector3(p.x, y, p.z), up = new THREE.Vector3(0, 1, 0), dn = new THREE.Vector3(0, -1, 0);
    const ch = j => { const a = C[j], b = C[(j + 1) % n]; return inRingTunnel((a.x + b.x) / 2, (a.z + b.z) / 2); };
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n, ya = ringLift(C[j].x, C[j].z), yb = ringLift(C[k].x, C[k].z), open = ch(j);
      const ba = open ? ya - deck : -6, bb = open ? yb - deck : -6, out = _v.subVectors(B[j], A[j]);
      quad(top, V(A[j], ya), V(B[j], ya), V(B[k], yb), V(A[k], yb), up);
      quad(side, V(B[j], ba), V(B[k], bb), V(B[k], yb), V(B[j], ya), out.clone());
      quad(side, V(A[j], ba), V(A[k], bb), V(A[k], yb), V(A[j], ya), out.clone().negate());
      if (open) quad(side, V(A[j], ba), V(B[j], ba), V(B[k], bb), V(A[k], bb), dn);   // the channel's ceiling
      if (open !== ch((j + n - 1) % n)) { const along = _v2.subVectors(C[k], C[j]).normalize().multiplyScalar(open ? 1 : -1).clone(), y = ya - deck;   // the wall at the channel's end
        quad(side, V(A[j], -6), V(B[j], -6), V(B[j], y), V(A[j], y), along); }
    }
    for (const [arr, m] of [[top, slabTop], [side, slabSide]]) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals();
      const me = new THREE.Mesh(g, m); me.receiveShadow = true; me.userData.noCast = true; scene.add(me);
    }
    // a low parapet along both edges over each channel, past its ends onto the crest
    const wallM = M(0xb9b4aa, { roughness: 0.9 });
    for (const sx of [-1, 1]) for (const e of [-1, 1]) bakeBox(bins, 0.18, 0.5, 2 * RING_TUN.C, wallM, sx * (RING.x + e * (RING.w / 2 - 0.09)), RING_TUN.H + 0.25, RING_TUN.z);
  }
  // the road's bands: grass, asphalt, grass, with a light strip along each side of the asphalt
  const band = (a, b, m, y) => {   // a strip between offsets a and b, y over the road, rising with it over the humps
    const A = ringPts(a), B = ringPts(b), n = A.length, pos = [];
    for (let j = 0; j < n; j++) { const k = (j + 1) % n, P = [[A[j]], [B[j]], [B[k]], [A[k]]].map(([p]) => [p.x, y + ringLift(p.x, p.z), p.z]);
      for (const q of [0, 2, 1, 0, 3, 2]) pos.push(...P[q]); }   // wound to face up (the ring runs anticlockwise from above, a inside b)
    const e1 = _v.set(pos[3] - pos[0], pos[4] - pos[1], pos[5] - pos[2]), e2 = _v2.set(pos[6] - pos[0], pos[7] - pos[1], pos[8] - pos[2]);
    if (e1.cross(e2).y < 0) for (let i = 0; i < pos.length; i += 9) for (let c = 0; c < 3; c++) { const t = pos[i + 3 + c]; pos[i + 3 + c] = pos[i + 6 + c]; pos[i + 6 + c] = t; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    binAdd(bins, g, m, _m4.identity());
  };
  // spaced well apart in height (and above the slab's top at 0) so they never flicker against each other from far away
  band(-2.5, -1.5, grass, 0.06); band(1.5, 2.5, grass, 0.06); band(-1.5, 1.5, asphalt, 0.035);
  band(-1.56, -1.44, strip, 0.08); band(1.44, 1.56, strip, 0.08);
  // the two rails along every piece of the track
  const _re = new THREE.Euler(0, 0, 0, 'YXZ');
  TRAM_PATH.forEach((a, i) => {
    const b = TRAM_PATH[(i + 1) % TRAM_PATH.length], L = a.distanceTo(b), ang = Math.atan2(b.x - a.x, b.z - a.z), ya = ringLift(a.x, a.z), yb = ringLift(b.x, b.z);
    const tilt = Math.atan2(yb - ya, L), q = new THREE.Quaternion().setFromEuler(_re.set(-tilt, ang, 0));
    for (const g of [-0.45, 0.45]) binAdd(bins, new THREE.BoxGeometry(0.08, 0.05, Math.hypot(L, yb - ya) + 0.04), railM,
      _m4.compose(_v.set((a.x + b.x) / 2 + Math.cos(ang) * g, (ya + yb) / 2 + 0.045, (a.z + b.z) / 2 - Math.sin(ang) * g), q, _s));
  });
  // a stop at each bridge: a platform, a shelter and a pole
  // a box in a stop's own frame: w along the platform, d across it, centred u along and v out toward the track
  const stopBox = (S, w, h, d, m, u, y, v) => { const [x, z] = stopWorld(S, u, v), al = Math.abs(S.t[0]) > 0.5; bakeBox(bins, al ? w : d, h, al ? d : w, m, x, y, z); };
  for (const S of RING_STOPS) {
    stopBox(S, 6, 0.25, 1.2, plat, 0, 0.125, 0);
    stopBox(S, 3, 0.08, 1.0, shelterM, 0, 2.3, 0);
    for (const px of [-1.4, 1.4]) stopBox(S, 0.08, 2.05, 0.08, shelterM, px, 1.275, -0.5);
    stopBox(S, 0.06, 2.4, 0.06, shelterM, 2.6, 1.45, -0.5);
  }
  // stop lights and names: a lit strip under each shelter roof, a warm line along the platform edge, a soft pool of light,
  // a red TTC name board on the roof and a stop flag on the pole (the boards and flags share one texture and one mesh)
  {
    const lamp = glow(0xfff1d6, 2.4), edge = glow(0xffd27a, 1.8);
    for (const S of RING_STOPS) {
      stopBox(S, 2.8, 0.03, 0.14, lamp, 0, 2.245, 0);
      stopBox(S, 5.9, 0.02, 0.07, edge, 0, 0.258, 0.55);
    }
    const tex = canvasTex(512, 512, (g, w) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 512);
      RING_STOPS.forEach((S, i) => {
        const y = i * 96; g.fillStyle = '#da251d'; g.fillRect(0, y, w, 96); g.fillStyle = '#ffffff'; g.fillRect(0, y + 84, w, 5);
        g.textBaseline = 'middle'; g.font = 'bold 30px sans-serif'; g.fillText('TTC', 18, y + 43); g.fillRect(92, y + 20, 3, 46);
        g.font = 'bold 42px sans-serif'; g.fillText(S.name, 112, y + 44);
      });
      // the stop flag: a red band with TTC, a streetcar sign and STOP
      g.fillStyle = '#da251d'; g.fillRect(0, 384, 128, 34); g.fillStyle = '#ffffff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TTC', 64, 402);
      g.fillStyle = '#da251d'; g.fillRect(30, 428, 68, 34); g.fillStyle = '#ffffff'; g.fillRect(38, 434, 14, 12); g.fillRect(57, 434, 14, 12); g.fillRect(76, 434, 14, 12);
      g.fillStyle = '#111111'; g.font = 'bold 24px sans-serif'; g.fillText('STOP', 64, 490);
    });
    const pos = [], uv = [], nor = [];
    const quad = (x, y, z, w, h, ry, u0, v0, u1, v1) => {   // a flat rectangle facing +z, turned by ry, with its own piece of the texture
      const c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly) => [x + lx * c, y + ly, z - lx * s];
      const BL = at(-w / 2, -h / 2), BR = at(w / 2, -h / 2), TR = at(w / 2, h / 2), TL = at(-w / 2, h / 2);
      pos.push(...BL, ...BR, ...TR, ...BL, ...TR, ...TL); uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
      for (let i = 0; i < 6; i++) nor.push(s, 0, c);
    };
    RING_STOPS.forEach((S, i) => {
      const v1 = 1 - i * 96 / 512, v0 = 1 - (i * 96 + 89) / 512;
      for (const f of [1, -1]) {
        const [bx, bz] = stopWorld(S, 0, f * 0.03), [fx, fz] = stopWorld(S, 2.6 + f * 0.06, -0.2);
        quad(bx, 2.6, bz, 2.6, 0.45, Math.atan2(f * S.n[0], f * S.n[1]), 0, v0, 1, v1);               // name board, both faces
        quad(fx, 2.35, fz, 0.44, 0.44, Math.atan2(f * S.t[0], f * S.t[1]), 0, 0, 0.25, 0.25);         // stop flag, both faces
      }
      stopBox(S, 2.66, 0.5, 0.02, shelterM, 0, 2.6, 0);   // the board's dark backing
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const signs = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, color: 0xe6e6e6 })); signs.userData.noCast = true; scene.add(signs);
    // a soft pool of light on each platform, added on top of the paving
    const pool = canvasTex(128, 64, (c, w, h) => { const r = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,214,150,0.55)'); r.addColorStop(1, 'rgba(255,214,150,0)'); c.save(); c.scale(1, h / w); c.fillStyle = r; c.fillRect(0, 0, w, w); c.restore(); });
    const pp = [], pu = [], pn = [];
    for (const S of RING_STOPS) {
      const hx = Math.abs(S.t[0]) * 2.4 + Math.abs(S.n[0]) * 0.6, hz = Math.abs(S.t[1]) * 2.4 + Math.abs(S.n[1]) * 0.6;
      const x0 = S.x - hx, x1 = S.x + hx, z0 = S.z - hz, z1 = S.z + hz, y = 0.285;
      pp.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0); pu.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); for (let i = 0; i < 6; i++) pn.push(0, 1, 0);
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); pg.setAttribute('normal', new THREE.Float32BufferAttribute(pn, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(pu, 2));
    const pools = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: pool, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    pools.userData.noCast = true; scene.add(pools);
  }
  // the little bridges, island edge to the causeway, at deck level with low side walls
  for (const B of RING_BR) {
    const al = B.ax === 'z';
    bakeBox(bins, al ? 2.4 : 6, 0.5, al ? 6 : 2.4, plat, B.x, -0.25, B.z);
    for (const o of [-1.15, 1.15]) bakeBox(bins, al ? 0.1 : 6, 0.7, al ? 6 : 0.1, plat, B.x + (al ? o : 0), 0.35, B.z + (al ? 0 : o));
  }
  bakeInto(bins, scene);
}
{   // the streetcar body, in TTC Flexity colours: red skirt and roof, a white belt and swoosh, a dark window band,
    // a sloped windscreen under a rounded red cap, an orange route sign and the car number
  const { L, W, F } = TRAM, hl = L / 2, hw = W / 2, bins = new Map(), I = (w, h, d, m, x, y, z) => bakeBox(bins, w, h, d, m, x, y, z);
  const red = M(0xd8231f, { roughness: 0.35, metalness: 0.1 }), white = M(0xf2f2ef, { roughness: 0.4 }), black = M(0x16181c, { roughness: 0.6 });
  const dark = M(0x1b1d22, { roughness: 0.7 }), floorM = M(0x4c5058, { roughness: 0.9, emissive: 0x24262b, emissiveIntensity: 1 }), greyM = M(0x6a6e76, { metalness: 0.5, roughness: 0.4 });
  const seatM = M(0x2f4f8f, { roughness: 0.8, emissive: 0x141e36, emissiveIntensity: 1 }), metal = M(0xc9ccd2, { metalness: 0.6, roughness: 0.35, emissive: 0x2c2e33, emissiveIntensity: 1 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x2a3440, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.4, side: THREE.DoubleSide, depthWrite: false });
  const clearGlass = new THREE.MeshStandardMaterial({ color: 0xe8f2ff, transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
  const tilt = (w, h, d, m, x, y, z, rx) => binAdd(bins, new THREE.BoxGeometry(w, h, d), m, _m4.compose(_v.set(x, y, z), _q.setFromAxisAngle(_v2.set(1, 0, 0), rx), _s));
  // a flat panel on one side of the car, as a polygon of (z, y) points, laid just outside the wall
  const panel = (m, sx, pts, out = 0.005) => {
    const P = pts.map(([z, y]) => [sx * (hw + out), y, z]), pos = [], nor = [];
    // a true triangulation: the swoosh is not convex, and a plain fan would lay white over the red that wraps under it
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(pts.map(([z, y]) => new THREE.Vector2(z, y)), [])) {
      let A = P[i], B = P[j], C = P[k];
      const cx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]);
      if (cx * sx < 0) [B, C] = [C, B];
      pos.push(...A, ...B, ...C); nor.push(sx, 0, 0, sx, 0, 0, sx, 0, 0);
    }
    let b = bins.get(m); if (!b) bins.set(m, b = { p: [], n: [] }); b.p.push(...pos); b.n.push(...nor);
  };
  const NOSE = 0.32;                                          // how far the windscreen leans back at each end
  I(W - 0.1, 0.22, L - 0.5, dark, 0, 0.16, 0);                // under-frame
  I(W - 0.1, 0.05, L - 0.12, floorM, 0, F - 0.025, 0);        // floor
  // side walls: red skirt, white belt, glass window band with black pillars, white upper band; doors on the door side
  const doorGap = z => TRAM_DOORS.some(dz => Math.abs(z - dz) < 0.45);
  for (const sx of [-1, 1]) {
    const x = sx * (hw - 0.03);
    let z = -hl + NOSE; const cuts = sx < 0 ? [...TRAM_DOORS, hl - NOSE + 0.45] : [hl - NOSE + 0.45];
    for (const dz of cuts) { const z1 = dz - 0.45; if (z1 > z) { I(0.06, 0.55, z1 - z, red, x, 0.33, (z + z1) / 2); I(0.06, 0.34, z1 - z, white, x, 0.77, (z + z1) / 2); } z = dz + 0.45; }
    I(0.03, 0.8, L - 2 * NOSE, glass, x, 1.34, 0);
    // a few plain pillars, set back a little from the frame so no two faces share a plane
    for (let pz = -hl + NOSE + 1.0; pz < hl - NOSE - 0.6; pz += 1.9) if (!doorGap(pz)) I(0.05, 0.73, 0.1, black, x, 1.345, pz);
    I(0.07, 0.04, L - 2 * NOSE, black, x, 0.96, 0); I(0.07, 0.04, L - 2 * NOSE, black, x, 1.73, 0);
    I(0.06, 0.2, L - 2 * NOSE, white, x, 1.85, 0);
    // the white swoosh at each end, sweeping from the bottom corner up into the belt, and the red that wraps under it
    for (const sz of [-1, 1]) {
      const e = sz * (hl - NOSE), f = sz * 0.9;
      panel(white, sx, [[e, 0.1], [e, 0.6], [e - f * 0.5, 0.94], [e - f * 1.4, 0.94], [e - f * 1.4, 0.6], [e - f * 0.6, 0.6], [e - f * 0.25, 0.32]], 0.008);
      panel(red, sx, [[e - f * 1.4, 0.6], [e - f * 0.6, 0.6], [e - f * 0.25, 0.32], [e, 0.1], [e - f * 1.4, 0.1]], 0.006);
    }
    I(0.02, 0.13, 0.26, red, sx * (hw + 0.012), 1.85, 0.35);   // the TTC mark on the white band
    I(0.02, 0.03, 0.34, red, sx * (hw + 0.014), 1.85, 0.35);
    for (const bz of [-TRAM.bogie, TRAM.bogie]) I(0.05, 0.34, 0.9, red, sx * (hw + 0.01), 0.26, bz);   // wheel skirts
  }
  for (const dz of TRAM_DOORS) {   // dark glazed doors, split down the middle
    I(0.03, 1.55, 0.86, glass, -hw + 0.03, 0.95, dz); I(0.07, 1.6, 0.05, black, -hw + 0.03, 0.95, dz);
    I(0.07, 0.05, 0.9, black, -hw + 0.03, 1.74, dz); I(0.07, 1.6, 0.05, black, -hw + 0.03, 0.95, dz - 0.45); I(0.07, 1.6, 0.05, black, -hw + 0.03, 0.95, dz + 0.45);
  }
  // roof: red, with a grey equipment box (no pantograph)
  I(W, 0.14, L - 2 * NOSE + 0.1, red, 0, 2.02, 0);
  I(0.9, 0.16, 1.6, greyM, 0, 2.17, -0.6);
  // both ends: bumper, white apron, red light band, sloped windscreen, rounded red cap, white corner pillars
  for (const sz of [-1, 1]) {
    const e = sz * (hl - NOSE), front = sz > 0;
    I(W, 0.08, NOSE + 0.08, red, 0, 0.12, e + sz * (NOSE / 2));             // red lip
    I(W - 0.04, 0.42, NOSE - 0.04, white, 0, 0.37, e + sz * (NOSE / 2 - 0.02));   // white apron
    I(W + 0.02, 0.32, NOSE + 0.1, red, 0, 0.74, e + sz * (NOSE / 2 + 0.03));   // red light band, standing proud
    tilt(W - 0.16, 1.0, 0.03, clearGlass, 0, 1.4, e + sz * (NOSE * 0.5), sz * -0.28);   // windscreen, leaning back, clear
    tilt(W, 0.24, 0.34, red, 0, 2.0, e + sz * 0.02, sz * -0.5);   // red cap over the windscreen
    binAdd(bins, new THREE.CylinderGeometry(0.15, 0.15, W, 10).rotateZ(Math.PI / 2), red, _m4.makeTranslation(0, 1.97, e + sz * 0.12));
    for (const sx of [-1, 1]) tilt(0.07, 1.1, 0.3, white, sx * (hw - 0.045), 1.38, e + sz * (NOSE * 0.4), sz * -0.28);   // the white curve framing the windscreen, its outer face a centimetre in from the red cap's ends so the two never share a plane
    for (const sx of [-0.52, 0.52]) {   // round lamps and LED bars
      I(0.12, 0.12, 0.02, glow(front ? 0xfff6dc : 0xff2a1c, front ? 2.6 : 2), sx, 0.76, e + sz * (NOSE + 0.09));
      I(0.26, 0.03, 0.02, glow(front ? 0xfff6dc : 0xff2a1c, 2), sx * 0.45, 0.76, e + sz * (NOSE + 0.09));
    }
    I(0.06, 0.06, 0.02, glow(0x3a7bff, 2.2), -0.4, 2.02, e + sz * 0.2); I(0.06, 0.06, 0.02, glow(0x3a7bff, 2.2), 0.4, 2.02, e + sz * 0.2);   // blue marker lamps
  }
  I(0.04, 0.5, 0.02, black, 0.28, 1.2, hl - NOSE + 0.2);   // wiper
  I(0.3, 0.02, L - 1.6, glow(0xfff3d6, 1.6), 0, 1.92, -0.2);    // ceiling light
  // seats, facing forward on both sides of the aisle, and a pole by each door
  for (const S of TRAM_SEATS) { I(0.44, 0.08, 0.42, seatM, S.x, F + 0.42, S.z); I(0.44, 0.5, 0.06, seatM, S.x, F + 0.7, S.z - 0.21); I(0.3, 0.38, 0.3, dark, S.x, F + 0.19, S.z); }
  for (const dz of TRAM_DOORS) I(0.04, 1.6, 0.04, metal, -0.2, F + 0.8, dz);
  // the driver's cab: a low partition, a seat and a console
  I(W - 0.12, 1.0, 0.05, red, 0, F + 0.5, 1.62);
  I(0.44, 0.08, 0.42, dark, 0, F + 0.42, 2.15); I(0.44, 0.5, 0.06, dark, 0, F + 0.7, 1.94);
  I(1.1, 0.3, 0.26, dark, 0, F + 0.75, 2.45); I(0.5, 0.02, 0.16, glow(0x9fd0ff, 1.2), 0, F + 0.91, 2.44);
  bakeInto(bins, tram.g);
  // route sign behind the top of each windscreen, and the car number on the front cap
  const sign = (txt, num) => canvasTex(256, 48, (g, w, h) => {
    g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffab2e'; g.font = 'bold 30px monospace'; g.textBaseline = 'middle';
    g.fillText(num, 10, h / 2 + 1); g.font = 'bold 22px monospace'; g.fillText(txt, 78, h / 2 + 1);
  });
  for (const [sz, txt] of [[1, 'SPADINA'], [-1, 'QUEEN']]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.19), new THREE.MeshBasicMaterial({ map: sign(txt, sz > 0 ? '510' : '501'), toneMapped: false }));
    m.position.set(0, 1.78, sz * (hl - NOSE * 0.62)); m.rotation.set(sz * -0.28, sz > 0 ? 0 : Math.PI, 0); tram.g.add(m);
  }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.13), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(128, 32, (g, w, h) => { g.fillStyle = '#ffffff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4425', w / 2, h / 2 + 1); }) }));
    m.position.set(0, 2.06, hl - 0.02); m.rotation.x = -0.5; tram.g.add(m); }
  tram.g.traverse(c => { if (c.isMesh) c.userData.noCast = true; });
  scene.add(tram.g);
  for (const S of RING_STOPS) { let best = 0, bd = Infinity; for (let d = 0; d < TRAM_LEN; d += 0.25) { const p = tramAt(d), e = Math.hypot(p.x - S.x, p.z - S.z); if (e < bd) { bd = e; best = d; } } S.d = best; }
  RING_STOPS.sort((a, b) => a.d - b.d);
  tramPlace();
}
function tramPlace() {   // the car sits between its two bogies, so it follows the curve on the corners
  const f = tramAt(tram.d + TRAM.bogie), b = tramAt(tram.d - TRAM.bogie);
  const yf = ringLift(f.x, f.z), yb = ringLift(b.x, b.z);   // up and over the humps, tipped to the slope
  tram.g.position.set((f.x + b.x) / 2, (yf + yb) / 2, (f.z + b.z) / 2); tram.g.rotation.order = 'YXZ'; tram.g.rotation.y = Math.atan2(f.x - b.x, f.z - b.z);
  tram.g.rotation.x = -Math.atan2(yf - yb, 2 * TRAM.bogie);
}
function tramFolk() {   // the driver and a few passengers, baked into the car's own meshes (made once the people's materials exist)
  tram.folk = true;
  const P = PPL, bins = new Map(), tmp = new THREE.Group();
  const rider = (x, z, drive) => {
    const st = new THREE.Group(), skin = pick(P.skins), top = drive ? P.navy : pick(P.tops), pt = pick(P.pants);
    for (const sx of [-0.085, 0.085]) { put(box(0.13, 0.12, 0.42, pt), sx, 0.52, 0.14, st); put(box(0.12, 0.46, 0.12, pt), sx, 0.27, 0.33, st); put(box(0.12, 0.06, 0.2, P.shoe), sx, 0.03, 0.39, st); }
    put(box(0.34, 0.42, 0.2, top), 0, 0.72, -0.07, st); put(cyl(0.045, 0.045, 0.07, skin, 8), 0, 0.96, -0.05, st);
    const head = vhHead(skin, pick(P.hairs), !drive && Math.random() < 0.45, 0.105); head.position.set(0, 1.08, -0.04); st.add(head);
    if (drive) put(box(0.26, 0.06, 0.28, P.navy), 0, 0.13, 0.02, head);   // a cap
    for (const sd of [-1, 1]) { const a = put(new THREE.Group(), sd * 0.215, 0.9, -0.05, st); a.rotation.x = drive ? -1.1 : -0.35; put(box(0.09, 0.36, 0.1, top), 0, -0.17, 0, a); put(new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), skin), 0, -0.37, 0, a); }
    st.position.set(x, TRAM.F - 0.04, z); tmp.add(st);
  };
  for (const i of [1, 3, 6]) { const S = TRAM_SEATS[i]; S.who = 'rider'; rider(S.x, S.z, false); }
  tmp.updateMatrixWorld(true);
  tmp.traverse(o => { if (o.isMesh) binAdd(bins, o.geometry, o.material, o.matrixWorld); });
  bakeInto(bins, tram.g);
  // the driver on their own, so the figure can be hidden while you take the driver's view
  tmp.clear(); bins.clear(); rider(0, 2.15, true); tmp.updateMatrixWorld(true);
  tmp.traverse(o => { if (o.isMesh) binAdd(bins, o.geometry, o.material, o.matrixWorld); });
  tram.driverG = new THREE.Group(); bakeInto(bins, tram.driverG); tram.g.add(tram.driverG);
  if (walk.ride && walk.ride.driver) tram.driverG.visible = false;
  tram.g.traverse(c => { if (c.isMesh) c.userData.noCast = true; });
}
// drive round, easing in and out of each stop and waiting there a few seconds
function tramStep(dt) {
  if (!tram.folk) tramFolk();
  if (tram.wait > 0) { tram.wait -= dt; return; }
  if (carOnTrackAhead()) { tram.v = 0; return; }   // the Model 3 is on the track just ahead: wait for it
  const S = RING_STOPS[tram.next], gap = ((S.d - tram.d) % TRAM_LEN + TRAM_LEN) % TRAM_LEN;
  const want = Math.min(6, Math.sqrt(2 * 1.2 * gap) + 0.3);
  tram.v += clamp(want - tram.v, -2.5 * dt, 1.2 * dt);
  const step = Math.min(tram.v * dt, gap);
  tram.d = (tram.d + step) % TRAM_LEN;
  if (gap - step < 0.02) { tram.d = S.d; tram.v = 0; tram.wait = 8; tram.next = (tram.next + 1) % RING_STOPS.length; }
  tramPlace();
}
const tramHit = (x, z) => {   // inside the streetcar's footprint
  const dx = x - tram.g.position.x, dz = z - tram.g.position.z, a = tram.g.rotation.y;
  return Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < TRAM.W / 2 + 0.1 && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < TRAM.L / 2 + 0.1;
};

/* ---------- a parking lot by the YorkU stop with a Tesla Supercharger, and a Model 3 you can drive round the ring ---------- */
const LOT = { x0: -19.4, x1: -10.2, z0: -80, z1: -71 };                               // just outside the ring's south side, by the YorkU stop
const LOT_STALLS = Array.from({ length: 3 }, (_, i) => ({ x: -17.2 + i * 1.9, z: -77.6, sc: i === 0 }));   // three stalls, the first with a Supercharger
const SC_POSTS = LOT_STALLS.filter(s => s.sc).map(s => [s.x, -79.45]);          // centred at the head of the stall
// every Supercharger stall: where the car stops to charge (x, z, y) and where its post stands (px, pz, turned ry); the cave station adds its own
const SC_SPOTS = LOT_STALLS.filter(s => s.sc).map(s => ({ x: s.x, z: s.z, y: 0, px: s.x, pz: -79.45, ry: 0 }));
const LOT_LAMPS = [[-18.9, -75.5], [-10.7, -75.5]];
const LOT_SIGN = [-19.31, -71.25];   // a no right turn sign at the exit, on the driver's right as they leave for the ring road
const onLot = (x, z) => x > LOT.x0 && x < LOT.x1 && z > LOT.z0 && z <= LOT.z1 + 0.05;
const CAR = { L: 2.8, W: 1.12, WB: 1.75, R: 0.21 };
const car = { x: LOT_STALLS[2].x, z: LOT_STALLS[2].z, h: 0, v: 0, steer: 0, bat: 100, charging: null, brake: 0, spin: 0, g: new THREE.Group(), parts: null };
const carFwd = h => [Math.sin(h), Math.cos(h)], carRight = h => [-Math.cos(h), Math.sin(h)];
// one small step of a car or a bike, turning about its rear axle as real ones do, so steering away from a wall swings the nose clear
// instead of swinging the tail into it. If that pose doesn't fit, it tries turning a little more or less, then sliding off at an
// angle with the heading kept, then turning on the spot, then turning while easing back. Returns the pose it took, or null if it is boxed in.
function vehStep(fits, x, z, h, ds, turn, wb, pref) {
  const at = (h1, d, h2) => { const [ax, az] = carFwd(h1), [bx, bz] = carFwd(h), [cx, cz] = carFwd(h2);
    const rx = x - bx * wb / 2 + ax * d, rz = z - bz * wb / 2 + az * d; return [rx + cx * wb / 2, rz + cz * wb / 2, h2]; };   // rear axle moves d along h1, body ends at h2
  const nh = h + turn, tries = [at(h, ds, nh)];
  const steering = Math.abs(turn) > 1e-5;   // while you steer it never turns itself the other way, which would undo your turn
  for (const d of [0.03, 0.06, 0.1, 0.15, 0.21]) for (const sg of steering ? [pref] : [pref, -pref]) tries.push(at(nh + sg * d, ds, nh + sg * d));
  for (const a of [0.2, 0.45, 0.75, 1.1]) for (const sg of [pref, -pref]) for (const h2 of [nh, h]) { const d = ds * Math.cos(a), [fx, fz] = carFwd(h + sg * a), [bx, bz] = carFwd(h), [cx, cz] = carFwd(h2);
    tries.push([x - bx * wb / 2 + fx * d + cx * wb / 2, z - bz * wb / 2 + fz * d + cz * wb / 2, h2]); }
  tries.push(at(h, 0, nh), at(h, ds, h));
  if (steering) tries.push(at(h, -ds * 0.5, h + turn * 2));   // nose against something and steering: shuffle back a touch while turning, so it comes round
  for (let i = 0; i < tries.length; i++) { const [tx, tz, th] = tries[i]; if (fits(tx, tz, th)) return { x: tx, z: tz, h: th, k: i === 0 ? 1 : i <= (steering ? 5 : 10) ? 0.985 : 0.95 }; }
  return null;
}
// can a bit of the car stand here? the lot (inside its curbs, clear of the chargers and lamps) or the ring road (not the stop platforms, not the streetcar)
function carFree(x, z) {
  if (onLot(x, z)) {
    if (x < LOT.x0 + 0.2 || x > LOT.x1 - 0.2 || z < -79.1) return false;   // the wheel stops
    return !SC_POSTS.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.32) && !LOT_LAMPS.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.25);
  }
  if (Math.abs(ringD(x, z)) > 2.5) return tnRoad(x, z, car.g.position.y) !== null;   // off the ring: the road out to Mimico and the tunnel's lane to the falls
  if (ringParapet(x, z, 0)) return false;                                          // the low walls over the two channels
  if (RING_STOPS.some(S => { const [u, v] = stopLocal(S, x, z); return Math.abs(u) < 3.15 && Math.abs(v) < 0.75; })) return false;
  return !tramHit(x, z);
}
function carFits(x, z, h) {
  const [fx, fz] = carFwd(h), [rx, rz] = carRight(h);
  for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0, 0.5], [0, -0.5], [-0.5, 0], [0.5, 0], [-0.5, 0.25], [0.5, 0.25], [-0.5, -0.25], [0.5, -0.25]])
    if (!carFree(x + rx * a * CAR.W + fx * b * CAR.L, z + rz * a * CAR.W + fz * b * CAR.L)) return false;
  return true;
}
const carHit = (x, z) => { const dx = x - car.x, dz = z - car.z, [fx, fz] = carFwd(car.h), [rx, rz] = carRight(car.h);
  return Math.abs(dx * rx + dz * rz) < CAR.W / 2 + 0.12 && Math.abs(dx * fx + dz * fz) < CAR.L / 2 + 0.12; };
const lotBlocked = (x, z) => onLot(x, z) && (SC_POSTS.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.3) || [...LOT_LAMPS, LOT_SIGN].some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.2));
// is the car on the track just ahead of the streetcar? then the streetcar waits
const carOnTrackAhead = () => { for (let k = 3.0; k <= 6.2; k += 0.4) { const p = tramAt(tram.d + k); if (Math.hypot(car.x - p.x, car.z - p.z) < 1.45) return true; } return false; };
const scStall = () => SC_SPOTS.find(s => Math.hypot(car.x - s.x, car.z - s.z) < 1.5 && Math.abs(car.g.position.y - s.y) < 1.5) || null;

/* ---------- the island ferry: a dock off the ring by the City Hall stop (west side), a small island out past the Rogers Centre, and a low-poly two-deck ferry between them ---------- */
// double-ended like the Toronto Island ferries, so it never turns round: it runs out along its route and back along the same route
const FERRY = { x: -64.65, zc: 12, xi: 23, zi: 60.45, hl: 5.55, hw: 2.1, P: 2.0, R: 3.95 };   // docked at the city (x, zc) or the island (xi, zi); half length/width; promenade floor and roof heights
const ISLE = { x: 23, z: 80, r: 7.8 };
// the city pier, west off the ring at the City Hall stop, and the island pier (both 2.8 wide); ax: the way it runs, fe: the ferry's end
const PIERS = [{ x0: -59.1, x1: -54.0, z0: 10.6, z1: 13.4, ax: 'x', fe: -1 }, { x0: 21.6, x1: 24.4, z0: 66.0, z1: 72.6, ax: 'z', fe: -1 }];
const onPier = (x, z) => PIERS.some(P => P.ax === 'x' ? x >= P.x0 && x <= P.x1 + 0.05 && z > P.z0 && z < P.z1 : x > P.x0 && x < P.x1 && z > P.z0 && z <= P.z1);
const ISLE_TREES = [[-4.6, -3.6], [-5.4, 1.2], [-3.2, 5.6], [3.7, -4.0], [5.2, 0.4], [2.0, 6.4]].map(([x, z]) => [ISLE.x + x, ISLE.z + z]);
const ISLE_HOUSE = [ISLE.x + 4.1, ISLE.z + 4.6];                                      // the little stone lighthouse
const ISLE_BENCH = [[ISLE.x - 1.9, ISLE.z, 0.25, 0.75], [ISLE.x + 1.9, ISLE.z, 0.25, 0.75]];   // [x, z, half width, half length]
// Centre Island's runway: a strip on piles running east-west behind (south of) the island, with a wide turning pad at its east end
// and a short paved walk across from the island. Laid out along u (from the east end, westward) and v (across, positive to the south).
const RWY = { x0: 9.5, L: 32.5, z: 96, hw: 3.5, y: 0, padL: 10, padHW: 5.5, link: { x: 23, hw: 1.2, z0: 86 } };
RWY.x1 = RWY.x0 + RWY.L;
const rwyW = (u, v) => [RWY.x1 - u, RWY.z + v];   // runway frame to world x, z
const onRunway = (x, z) => (x > RWY.x0 && x < RWY.x1 && (Math.abs(z - RWY.z) < RWY.hw || (x > RWY.x1 - RWY.padL && Math.abs(z - RWY.z) < RWY.padHW)))
  || (Math.abs(x - RWY.link.x) < RWY.link.hw && z > RWY.link.z0 && z <= RWY.z - RWY.hw + 0.05);
// the route: out west from the city pier, a wide half turn round to the east clear of the ring's north-west corner, east along the lake,
// then a left turn onto the island pier, arriving heading north. Laid out as straights and arcs, then smoothed so the turns ease in and
// out instead of starting all at once; sampled every 0.25 m with a heading and a speed limit that keeps the turns gentle
const FERRY_ROUTE = (() => {
  const ST = 0.25, raw = []; let x = FERRY.x, z = FERRY.zc, h = -Math.PI / 2;   // h: heading, atan2(dx, dz)
  raw.push([x, z]);
  const line = L => { const n = Math.max(1, Math.round(L / ST)); for (let i = 0; i < n; i++) { x += Math.sin(h) * L / n; z += Math.cos(h) * L / n; raw.push([x, z]); } };
  const arc = (R, turn) => { const n = Math.ceil(Math.abs(turn) * R / ST), dh = turn / n, c = 2 * R * Math.sin(Math.abs(dh) / 2);
    for (let i = 0; i < n; i++) { const hm = h + dh / 2; x += Math.sin(hm) * c; z += Math.cos(hm) * c; h += dh; raw.push([x, z]); } };
  const R1 = 12, R2 = 13, lead = 6;
  line(lead); arc(R1, Math.PI); line(FERRY.xi - R2 - x); arc(R2, -Math.PI / 2); line(FERRY.zi - z);
  raw[raw.length - 1] = [FERRY.xi, FERRY.zi];
  // smooth: a Gaussian over about 2.5 m, the window shrinking at the two ends so they stay put and leave straight
  const n = raw.length, sg = 2.5 / ST, W = Math.ceil(sg * 3), pts = [];
  for (let i = 0; i < n; i++) {
    const w = Math.min(W, i, n - 1 - i); let sx = 0, sz = 0, sw = 0;
    for (let j = -w; j <= w; j++) { const k = Math.exp(-j * j / (2 * sg * sg)); sx += raw[i + j][0] * k; sz += raw[i + j][1] * k; sw += k; }
    pts.push({ x: sx / sw, z: sz / sw, s: 0, h: 0, v: 0 });
  }
  for (let i = 1; i < n; i++) pts[i].s = pts[i - 1].s + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
  const D = 4;   // headings from 1 m either side, so they turn smoothly
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - D)], b = pts[Math.min(n - 1, i + D)]; pts[i].h = Math.atan2(b.x - a.x, b.z - a.z); }
  pts[0].h = -Math.PI / 2; pts[n - 1].h = 0;
  // speed: 4.6 m/s on the straights, slower in the turns (sideways pull under 0.5 m/s²), easing down by 0.1 m/s a metre before each turn from either way
  const VMAX = 4.6, cap = pts.map((p, i) => { const a = pts[Math.max(0, i - D)], b = pts[Math.min(n - 1, i + D)], dh = Math.abs(Math.atan2(Math.sin(b.h - a.h), Math.cos(b.h - a.h))), k = dh / Math.max(0.01, b.s - a.s);
    return Math.min(VMAX, Math.sqrt(0.5 / Math.max(k, 1e-4))); });
  const A = Math.round(VMAX / 0.1 / ST);
  for (let i = 0; i < n; i++) { let m = VMAX; for (let j = Math.max(0, i - A); j <= Math.min(n - 1, i + A); j++) m = Math.min(m, cap[j] + 0.1 * Math.abs(i - j) * ST); pts[i].v = m; }
  return { pts, L: pts[n - 1].s };
})();
function ferryPose(s) {   // position, heading and speed limit at distance s along the route
  const R = FERRY_ROUTE.pts, sc = clamp(s, 0, FERRY_ROUTE.L);
  let lo = 0, hi = R.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R[m].s < sc) lo = m; else hi = m; }
  const a = R[lo], b = R[hi], t = b.s > a.s ? (sc - a.s) / (b.s - a.s) : 0;
  return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, h: a.h + Math.atan2(Math.sin(b.h - a.h), Math.cos(b.h - a.h)) * t, v: a.v + (b.v - a.v) * t };
}
const ferry = { s: 0, x: FERRY.x, z: FERRY.zc, h: -Math.PI / 2, v: 0, wait: 10, at: 0, gS: 1, gN: 0, g: new THREE.Group(), gates: [], aboard: false, y: 0, pitch: 0, roll: 0 };
// how far a spot on the ferry's decks has risen or dropped as it rides the waves (small angles)
const ferryLift = (lx, lz) => ferry.y + lx * Math.sin(ferry.roll) - lz * Math.sin(ferry.pitch);
const ferryLocal = (x, z) => {   // the ferry's own frame: +lz toward its island end, +lx to its left
  const dx = x - ferry.x, dz = z - ferry.z, c = Math.cos(ferry.h), sn = Math.sin(ferry.h), lx = dx * c - dz * sn, lz = dx * sn + dz * c;
  return Math.abs(lx) < FERRY.hw && Math.abs(lz) < FERRY.hl ? { lx, lz } : null;
};
function ferryCamSolid(x, y, z) {   // inside the ferry's hull, cabin or roof (the camera only, from outside the boat)
  const L = ferryLocal(x, z); if (!L) return false; const b = ferryLift(L.lx, L.lz);
  return y > b - 1.2 && y < b + FERRY.R + 0.35 + (Math.abs(L.lz) > FERRY.hl - 1.6 ? 1.3 : 0);   // the wheelhouses stand up at both ends
}
const ferryWorld = (lx, lz) => { const c = Math.cos(ferry.h), sn = Math.sin(ferry.h); return [ferry.x + lx * c + lz * sn, ferry.z - lx * sn + lz * c]; };
// one stair in the middle of the cabin, climbing toward the island end
const STAIR = { hw: 0.55, z0: -1.4, z1: 1.4 };
const stairH = (lx, lz) => Math.abs(lx) < STAIR.hw && lz > STAIR.z0 && lz < STAIR.z1 ? FERRY.P * (lz - STAIR.z0) / (STAIR.z1 - STAIR.z0) : null;
function ferryHeight(x, z) {
  const L = ferryLocal(x, z); if (!L) return null;
  const s = stairH(L.lx, L.lz); if (s !== null) return s + ferryLift(L.lx, L.lz);
  return (walk.y > 1.0 ? FERRY.P : 0) + ferryLift(L.lx, L.lz);
}
// null when the ferry has nothing to do with this step; otherwise whether the step is blocked
function ferryBlocked(x, z) {
  const T = ferryLocal(x, z), C = ferryLocal(walker.position.x, walker.position.z);
  if (!T && !C) return null;
  if (!T || !C) {   // on or off the ferry: only through the open gate at the end that's at a pier
    const L = T || C, open = L.lz < 0 ? ferry.gS > 0.9 : ferry.gN > 0.9;
    return !(open && Math.abs(L.lx) < 1.3 && Math.abs(L.lz) > 4.9 && walk.y < 0.5);
  }
  const sT = stairH(T.lx, T.lz), sC = stairH(C.lx, C.lz);
  if (sT !== null && sC !== null) return false;
  if (sT !== null) return walk.y > 1.0 ? !(sT > 1.6 && C.lz >= STAIR.z1 - 0.1) : !(sT < 0.4 && C.lz <= STAIR.z0 + 0.1);   // onto the stair only at its bottom from the main deck or its top from the promenade
  if (sC !== null) return !(sC < 0.4 ? T.lz <= STAIR.z0 : sC > 1.6 ? T.lz >= STAIR.z1 : false);                           // and off it only at either end, not over the handrails
  const { lx, lz } = T, az = Math.abs(lz);
  if (walk.y > 1.0) return Math.abs(lx) > 1.85 || az > 4.45;   // the promenade, inside its railings
  if (Math.abs(lx) > 1.85 - Math.max(0, az - 5.1)) return true;                                    // the bulwarks, cut in at the corners
  if (az > 5.35) return !((lz < 0 ? ferry.gS : ferry.gN) > 0.9 && Math.abs(lx) < 1.3);            // the end gates
  return Math.abs(az - 3.6) < 0.14 && Math.abs(lx) > 0.6;                                         // the cabin's end walls, with a doorway
}
function isleBlocked(x, z) {
  if (Math.hypot(x - ISLE.x, z - ISLE.z) > ISLE.r + 0.5) return false;
  if (ISLE_TREES.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 0.4)) return true;
  if (Math.hypot(x - ISLE_HOUSE[0], z - ISLE_HOUSE[1]) < 1.15) return true;
  return ISLE_BENCH.some(([bx, bz, hx, hz]) => Math.abs(x - bx) < hx && Math.abs(z - bz) < hz);
}
function ferryStep(dt) {
  const ease = (v, to, r) => v + clamp(to - v, -r * dt, r * dt);
  // who is aboard, and where in the ferry's frame, before it moves
  const on = walk.on && !walk.ride && !walk.car && !walk.bike && !walk.boat && !!ferryLocal(walker.position.x, walker.position.z);
  const wl = on ? ferryLocal(walker.position.x, walker.position.z) : null, x0 = ferry.x, z0 = ferry.z, h0 = ferry.h;
  if (ferry.wait > 0) {   // at a pier: the gate on that end lowers onto it, and goes back up just before leaving
    ferry.wait -= dt;
    const want = ferry.wait > 1.6 ? 1 : 0;
    if (ferry.at) ferry.gN = ease(ferry.gN, want, 1.1); else ferry.gS = ease(ferry.gS, want, 1.1);
  } else {
    const to = ferry.at ? 0 : FERRY_ROUTE.L, gap = Math.abs(to - ferry.s), sg = Math.sign(to - ferry.s);
    const want = Math.min(ferryPose(ferry.s).v, Math.sqrt(2 * 0.7 * gap) + 0.15);
    ferry.v += clamp(want - ferry.v, -1.6 * dt, 0.7 * dt);
    const step = Math.min(ferry.v * dt, gap); ferry.s += sg * step;
    if (gap - step < 0.005) { ferry.s = to; ferry.v = 0; ferry.at = 1 - ferry.at; ferry.wait = 14; }
  }
  const P = ferryPose(ferry.s); ferry.x = P.x; ferry.z = P.z; ferry.h = P.h;
  // ride the waves: heave with the water under the hull, pitch bow to stern and roll side to side; tied up at a pier it holds still
  { const t = waterU.time.value, c = Math.cos(ferry.h), sn = Math.sin(ferry.h), at = (lx, lz) => waveH(ferry.x + lx * c + lz * sn, ferry.z - lx * sn + lz * c, t);
    const bow = at(0, 4.5), stern = at(0, -4.5), port = at(1.8, 0), stbd = at(-1.8, 0), mid = at(0, 0);
    const k = Math.min(1, Math.min(ferry.s, FERRY_ROUTE.L - ferry.s) / 8);
    ferry.y = k * 0.32 * (mid * 0.4 + (bow + stern + port + stbd) * 0.15);
    ferry.pitch = k * clamp(Math.atan2((bow - stern) * 0.3, 9), -0.05, 0.05);
    ferry.roll = k * clamp(Math.atan2((port - stbd) * 0.3, 3.6), -0.06, 0.06); }
  ferry.g.position.set(ferry.x, ferry.y, ferry.z); ferry.g.rotation.set(ferry.pitch, ferry.h, ferry.roll, 'YXZ');
  ferry.gates[0].rotation.x = -ferry.gS * Math.PI / 2; ferry.gates[1].rotation.x = ferry.gN * Math.PI / 2;
  // carry anyone aboard along with it: same spot on the deck, turned with the ferry, the camera swinging round with them
  if (on && (ferry.x !== x0 || ferry.z !== z0 || ferry.h !== h0)) {
    const [wx, wz] = ferryWorld(wl.lx, wl.lz), dh = ferry.h - h0, c = Math.cos(dh), sn = Math.sin(dh);
    walker.position.x = wx; walker.position.z = wz;
    const ox = camera.position.x - x0, oz = camera.position.z - z0;
    camera.position.x = ferry.x + ox * c + oz * sn; camera.position.z = ferry.z - ox * sn + oz * c;
    walk.yaw += dh; walk.face += dh; walker.rotation.y += dh;
  }
  if (walk.on && !walk.ride && !walk.car && !walk.bike && !walk.boat && on !== ferry.aboard) {
    ferry.aboard = on;
    walkWhere.textContent = on ? 'On the ferry' : Math.hypot(walker.position.x - ISLE.x, walker.position.z - ISLE.z) < ISLE.r + 6 ? 'On Centre Island' : 'At the ferry dock';
  }
}
{
  const bins = new Map(), ib = new Map();
  const hullM = M(0x17191d, { roughness: 0.7 }), whiteM = M(0xeef0ee, { roughness: 0.55, emissive: 0x2a2c30, emissiveIntensity: 1 });
  const woodM = M(0x7a6452, { roughness: 0.85, emissive: 0x20170f, emissiveIntensity: 1 }), blueM = M(0x1f3f8c, { metalness: 0.3, roughness: 0.45, emissive: 0x0a1430, emissiveIntensity: 1 });
  const greyM = M(0x7f868e, { metalness: 0.4, roughness: 0.5 }), darkM = hullM;
  const warm = glow(0xffe2b0, 1.8), cool = glow(0x9cc8ea, 1.1), orange = M(0xe8452a, { emissive: 0x401808, emissiveIntensity: 1, flatShading: true }), navR = glow(0xff3030, 2), navG = glow(0x40ff70, 2);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0x7a5426, emissiveIntensity: 1, transparent: true, opacity: 0.42, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false });
  const B = (w, h, d, m, x, y, z, ry = 0) => bakeBox(bins, w, h, d, m, x, y, z, ry);
  const seg = (m, x0, z0, x1, z1, y, h, t = 0.08) => { const L = Math.hypot(x1 - x0, z1 - z0); B(t, h, L, m, (x0 + x1) / 2, y, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0)); };
  const { hl, hw, P, R } = FERRY, c = 0.45;
  // hull: a long octagon in plan, black below and a white band at the deck edge
  const plan = () => { const s = new THREE.Shape(); [[-hw + c, -hl], [hw - c, -hl], [hw, -hl + c], [hw, hl - c], [hw - c, hl], [-hw + c, hl], [-hw, hl - c], [-hw, -hl + c]].forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); return s; };
  for (const [m, y0, y1] of [[hullM, -4.2, -0.45], [whiteM, -0.45, -0.02]]) {
    const g = new THREE.ExtrudeGeometry(plan(), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); binAdd(bins, g, m, _m4.identity());
  }
  B(2 * hw - 0.3, 0.04, 2 * hl - 0.5, woodM, 0, 0, 0);                               // main deck
  // open ends: bulwarks along the sides and round the corners
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) {
    seg(whiteM, sx * 1.97, sz * 3.6, sx * 1.97, sz * 5.1, 0.47, 0.95);
    seg(whiteM, sx * 1.97, sz * 5.1, sx * 1.47, sz * 5.55, 0.47, 0.95);
  }
  // the cabin: window rows down both sides, end walls with a doorway, two warm light strips on the ceiling
  for (const sx of [-1, 1]) {
    B(0.1, 0.75, 7.2, whiteM, sx * 1.95, 0.375, 0); B(0.1, 0.5, 7.2, whiteM, sx * 1.95, 1.7, 0);
    for (let i = 0; i <= 8; i++) B(0.1, 0.7, 0.25, whiteM, sx * 1.95, 1.1, -3.4 + i * 0.85);
    for (let i = 0; i < 8; i++) binAdd(bins, new THREE.BoxGeometry(0.04, 0.68, 0.58), glassM, _m4.makeTranslation(sx * 1.95, 1.1, -2.975 + i * 0.85));
  }
  for (const sz of [-1, 1]) { for (const sx of [-1, 1]) B(1.35, 1.95, 0.12, whiteM, sx * 1.275, 0.975, sz * 3.6); B(1.2, 0.25, 0.12, whiteM, 0, 1.825, sz * 3.6); }
  for (const sx of [-1, 1]) B(0.07, 0.02, 6.6, warm, sx * 0.95, 1.925, 0);   // two light strips along the ceiling, parallel to the sides
  // the stair: one solid flight of ten steps in the middle of the cabin, with a handrail on each side
  { const z0 = STAIR.z0, L = STAIR.z1 - STAIR.z0, W = 2 * STAIR.hw - 0.04;
    for (let i = 0; i < 10; i++) { const h = P * (i + 1) / 10; B(W, h, L / 10, greyM, 0, h / 2, z0 + (i + 0.5) * L / 10); }
    for (const sx of [-1, 1]) {
      const ax = sx * (STAIR.hw - 0.02);
      binAdd(bins, new THREE.BoxGeometry(0.04, 0.04, Math.hypot(L, P)), darkM, _m4.compose(_v.set(ax, P / 2 + 0.9, z0 + L / 2), _q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.atan2(P, L)), _s));
      for (const t of [0.1, 0.5, 0.9]) B(0.04, 0.9, 0.04, darkM, ax, P * t + 0.45, z0 + L * t);
    } }
  // the promenade deck: its floor (with the stair opening in the middle), blue posts and railings, life rings
  const fl = (x0, x1, z0, z1) => B(x1 - x0, 0.06, z1 - z0, woodM, (x0 + x1) / 2, P - 0.03, (z0 + z1) / 2);
  { const h = STAIR.hw; fl(-2.05, -h, -4.6, 4.6); fl(h, 2.05, -4.6, 4.6); fl(-h, h, -4.6, STAIR.z0); fl(-h, h, STAIR.z1, 4.6); }
  for (const sx of [-1, 1]) for (let i = 0; i <= 3; i++) B(0.09, R - P, 0.09, blueM, sx * 1.955, (P + R) / 2, -4.4 + i * 8.8 / 3);
  const railRun = (x0, z0, x1, z1) => { for (const [y, h] of [[P + 0.98, 0.06], [P + 0.1, 0.16]]) seg(blueM, x0, z0, x1, z1, y, h, 0.05); };
  for (const sx of [-1, 1]) railRun(sx * 2.0, -4.6, sx * 2.0, 4.6);
  for (const sz of [-1, 1]) railRun(-2.0, sz * 4.6, 2.0, sz * 4.6);
  { const h = STAIR.hw; railRun(-h, STAIR.z0, -h, STAIR.z1); railRun(h, STAIR.z0, h, STAIR.z1); railRun(-h, STAIR.z0, h, STAIR.z0); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) binAdd(bins, new THREE.TorusGeometry(0.17, 0.05, 6, 12), orange, _m4.compose(_v.set(sx * 2.05, P + 0.62, sz * 1.0), _q.setFromAxisAngle(_Y, Math.PI / 2), _s));
  // the roof, lit from below, with wheelhouses at both ends, the funnel, lifeboats and masts on top
  B(2 * hw, 0.13, 9.5, whiteM, 0, R + 0.065, 0);
  for (const sx of [-1, 1]) B(0.08, 0.02, 8.6, warm, sx * 1.2, R - 0.01, 0);
  for (const sz of [-1, 1]) {
    B(1.9, 1.3, 1.2, whiteM, 0, R + 0.78, sz * 3.75); B(1.94, 0.42, 1.24, cool, 0, R + 1.05, sz * 3.75); B(2.15, 0.08, 1.45, whiteM, 0, R + 1.47, sz * 3.75);
    for (const sx of [-1, 1]) B(0.06, 0.1, 0.12, sx > 0 ? navG : navR, sx * 0.99, R + 1.3, sz * 3.75);
  }
  binAdd(bins, new THREE.CylinderGeometry(0.48, 0.55, 2.3, 12), whiteM, _m4.makeTranslation(0, R + 1.28, 0));
  const MAST_H = R + 4.6;
  for (const sz of [-1, 1]) {
    binAdd(bins, new THREE.CylinderGeometry(0.04, 0.07, MAST_H - R, 6), darkM, _m4.makeTranslation(0, (MAST_H + R) / 2, sz * 2.45));
    binAdd(bins, new THREE.SphereGeometry(0.07, 6, 4), warm, _m4.makeTranslation(0, MAST_H + 0.05, sz * 2.45));
  }
  bakeInto(bins, ferry.g);
  // the blue funnel band with the name, and the two flags (Toronto's and Canada's)
  { const tex = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#2f86d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TORONTO', w / 4, h / 2 + 2); g.fillText('TORONTO', w * 3 / 4, h / 2 + 2); });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.545, 0.55, 12, 1, true), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35, roughness: 0.5 })); band.position.set(0, R + 2.05, 0); ferry.g.add(band); }
  const flagTex = draw => canvasTex(192, 96, draw);
  const canada = flagTex((g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d52b1e'; g.fillRect(0, 0, w / 4, h); g.fillRect(w * 3 / 4, 0, w / 4, h);
    const cx = w / 2, cy = h / 2, s = h / 100;   // a simple maple leaf
    const P2 = [[0, -40], [8, -24], [18, -28], [14, -6], [30, -18], [28, -8], [40, -10], [32, 4], [38, 8], [10, 18], [12, 26], [2, 22], [2, 40], [-2, 40], [-2, 22], [-12, 26], [-10, 18], [-38, 8], [-32, 4], [-40, -10], [-28, -8], [-30, -18], [-14, -6], [-18, -28], [-8, -24]];
    g.beginPath(); P2.forEach(([x, y], i) => i ? g.lineTo(cx + x * s, cy + y * s) : g.moveTo(cx + x * s, cy + y * s)); g.closePath(); g.fill();
  });
  const toronto = flagTex((g, w, h) => {
    g.fillStyle = '#1f4fa8'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(w * 0.2, h * 0.18); g.lineTo(w * 0.8, h * 0.18); g.lineTo(w * 0.8, h * 0.32); g.lineTo(w * 0.58, h * 0.32); g.quadraticCurveTo(w * 0.5, h * 0.55, w * 0.52, h * 0.86); g.lineTo(w * 0.48, h * 0.86); g.quadraticCurveTo(w * 0.5, h * 0.55, w * 0.42, h * 0.32); g.lineTo(w * 0.2, h * 0.32); g.closePath(); g.fill();
    g.fillStyle = '#d52b1e'; g.beginPath(); g.arc(w * 0.5, h * 0.7, h * 0.08, 0, Math.PI * 2); g.fill();
  });
  for (const [tex, sz] of [[toronto, -1], [canada, 1]]) {
    const fm = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.3, side: THREE.DoubleSide });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), fm); f.userData.noCast = true;
    f.position.set(0, MAST_H - 0.35, sz * 2.45 + sz * 0.47); f.rotation.y = Math.PI / 2; ferry.g.add(f);
  }
  // the end gates: hinged at the deck, they fold down flat onto the pier as a gangway
  for (const sz of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(0, 0.04, sz * hl); ferry.g.add(piv);
    const gate = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.95, 0.08), greyM); gate.position.y = 0.475; piv.add(gate);
    ferry.gates.push(piv);
  }
  ferry.g.position.set(ferry.x, 0, ferry.z); ferry.g.rotation.y = ferry.h; scene.add(ferry.g);

  // the two piers: a concrete deck on a dark base, a light strip down each side, bollards and lamps
  const platM = M(0xc4bba8, { roughness: 0.9, emissive: 0x24201a, emissiveIntensity: 1, flatShading: true }), stripM = glow(0xbfe6ff, 2.2), lampM = warm, poleM = hullM;
  for (const P of PIERS) {
    // in the pier's own frame: u along it (its middle at 0), v across; pb lays a box w across, d along
    const al = P.ax === 'z', a0 = al ? P.z0 : P.x0, a1 = al ? P.z1 : P.x1, c0 = al ? (P.x0 + P.x1) / 2 : (P.z0 + P.z1) / 2, L = a1 - a0, ac = (a0 + a1) / 2;
    const at = (u, v) => al ? [c0 + v, ac + u] : [ac + u, c0 + v];
    const pb = (w, h, d, m, u, y, v) => { const [x, z] = at(u, v); bakeBox(ib, al ? w : d, h, al ? d : w, m, x, y, z); };
    pb(2.8, 0.3, L, platM, 0, -0.15, 0); pb(2.6, 5.7, L, slabSide, 0, -3.15, 0);
    for (const sx of [-1, 1]) {
      pb(0.06, 0.02, L, stripM, 0, 0.012, sx * 1.37);
      const [bx, bz] = at(P.fe * (L / 2 - 0.35), sx * 1.15);   // bollards at the end the ferry ties up to
      binAdd(ib, new THREE.CylinderGeometry(0.13, 0.16, 0.45, 8), poleM, _m4.makeTranslation(bx, 0.22, bz));
      pb(0.07, 2.6, 0.07, poleM, 0, 1.3, sx * 1.25); pb(0.22, 0.14, 0.22, lampM, 0, 2.65, sx * 1.25);
    }
  }
  // the island: a round grassy slab with a stone rim, a path up from the pier to a little plaza, trees, benches, lamps and a lighthouse
  { const g = new THREE.CylinderGeometry(ISLE.r, ISLE.r, 6, 14); binAdd(ib, g, slabSide, _m4.makeTranslation(ISLE.x, -3.02, ISLE.z));
    binAdd(ib, new THREE.CylinderGeometry(ISLE.r, ISLE.r, 0.04, 14), slabTop, _m4.makeTranslation(ISLE.x, 0.0, ISLE.z));
    binAdd(ib, new THREE.CylinderGeometry(ISLE.r - 0.5, ISLE.r - 0.5, 0.04, 14), M(0x86c46e, { roughness: 1, emissive: 0x1c2a14, emissiveIntensity: 1 }), _m4.makeTranslation(ISLE.x, 0.03, ISLE.z)); }
  const pathM = platM;
  bakeBox(ib, 1.6, 0.04, 6.4, pathM, ISLE.x, 0.05, ISLE.z - 4.6);
  binAdd(ib, new THREE.CylinderGeometry(2.4, 2.4, 0.04, 14), pathM, _m4.makeTranslation(ISLE.x, 0.07, ISLE.z));
  { const c = ISLE_HOUSE; bakeBox(ib, 1.4, 0.04, 4.4, pathM, (c[0] + ISLE.x + 2) / 2, 0.05, (c[1] + ISLE.z + 1) / 2, Math.atan2(c[0] - ISLE.x - 2, c[1] - ISLE.z - 1)); }
  const leafM = ngM(NG.leaf[1]), trunkM = woodM;
  ISLE_TREES.forEach(([x, z], i) => {
    const h = 1.6 + (i % 3) * 0.35;
    binAdd(ib, new THREE.CylinderGeometry(0.12, 0.16, h, 5), trunkM, _m4.makeTranslation(x, h / 2, z));
    binAdd(ib, new THREE.IcosahedronGeometry(0.95 + (i % 2) * 0.25, 0), leafM, _m4.makeTranslation(x, h + 0.6, z));
  });
  const benchM = woodM;
  for (const [x, z, hx, hz] of ISLE_BENCH) { bakeBox(ib, hx * 1.6, 0.42, hz * 2, benchM, x, 0.21, z); bakeBox(ib, 0.08, 0.5, hz * 2, benchM, x + Math.sign(x - ISLE.x) * hx * 0.8, 0.6, z); }
  for (const [x, z] of [[ISLE.x - 1.2, ISLE.z - 6.2], [ISLE.x + 1.2, ISLE.z - 6.2], [ISLE.x - 2.6, ISLE.z + 1.2], [ISLE.x + 2.6, ISLE.z - 1.2]]) {
    bakeBox(ib, 0.07, 2.4, 0.07, poleM, x, 1.2, z); bakeBox(ib, 0.22, 0.14, 0.22, lampM, x, 2.45, z);
  }
  { const [x, z] = ISLE_HOUSE, stone = platM, red = orange;
    binAdd(ib, new THREE.CylinderGeometry(0.62, 1.0, 5.2, 6), stone, _m4.makeTranslation(x, 2.6, z));
    binAdd(ib, new THREE.CylinderGeometry(0.78, 0.78, 0.12, 6), poleM, _m4.makeTranslation(x, 5.25, z));
    binAdd(ib, new THREE.CylinderGeometry(0.45, 0.45, 0.7, 6), warm, _m4.makeTranslation(x, 5.66, z));
    binAdd(ib, new THREE.ConeGeometry(0.62, 0.7, 6), red, _m4.makeTranslation(x, 6.36, z));
    bakeBox(ib, 0.55, 1.0, 0.1, darkM, x - 0.05, 0.5, z - 0.92, 0.35); }
  // Centre Island's runway: asphalt on a dark base, painted edges, centre dashes and threshold bars, edge lights, approach lights and a windsock
  { const asph = M(0x34373e, { roughness: 0.92, emissive: 0x0e0f12, emissiveIntensity: 1 }), paint = M(0xe9e9e4, { roughness: 0.8, emissive: 0x2a2a28, emissiveIntensity: 1 });
    const rb = (wv, h, du, m, u, y, v) => { const [x, z] = rwyW(u, v); bakeBox(ib, du, h, wv, m, x, y, z); };   // a box in the runway's frame
    const L = RWY.L, P = RWY.padL, pw = RWY.padHW * 2;
    // the strip and the pad butt up against each other, so no two tops share a plane
    rb(RWY.hw * 2, 0.3, L - P, asph, (L + P) / 2, -0.14, 0); rb(RWY.hw * 2 - 0.2, 5.7, L - P, slabSide, (L + P) / 2, -3.15, 0);
    rb(pw, 0.3, P, asph, P / 2, -0.14, 0); rb(pw - 0.2, 5.7, P - 0.2, slabSide, P / 2, -3.15, 0);
    { // the walk across from the island: its top starts at the island's rim and stops at the runway's edge, so it never lies under
      // the island's top or over the asphalt. The rim is the 14-sided slab's edge, so the walk's north end follows that edge.
      const K = RWY.link, ze = RWY.z - RWY.hw, n = 14, a = 2 * Math.PI / n, R = ISLE.r;
      const rimZ = dx => { const k = Math.floor((Math.atan2(dx, R) + 1e-9) / a);   // the slab edge's z at x offset dx
        const th0 = k * a, th1 = th0 + a, x0 = R * Math.sin(th0), z0 = R * Math.cos(th0), x1 = R * Math.sin(th1), z1 = R * Math.cos(th1);
        return ISLE.z + z0 + (z1 - z0) * (dx - x0) / (x1 - x0); };
      const outline = [[-K.hw, ze], [K.hw, ze], [K.hw, rimZ(K.hw)], [0, rimZ(0)], [-K.hw, rimZ(-K.hw)]];
      const sh = new THREE.Shape(outline.map(([dx, z]) => new THREE.Vector2(dx, -z)));
      const walkG = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false });
      walkG.rotateX(-Math.PI / 2);   // shape y (-z) becomes world z, extrusion becomes +y
      binAdd(ib, walkG, platM, _m4.makeTranslation(K.x, -0.29, 0));
      const z0 = rimZ(0) - 0.6;
      bakeBox(ib, K.hw * 2 - 0.2, 5.7, RWY.z - RWY.hw + 0.1 - z0, slabSide, K.x, -3.15, (z0 + RWY.z - RWY.hw + 0.1) / 2); }
    const ur0 = P + 0.5, ur1 = L - 0.5;
    for (const sv of [-1, 1]) rb(0.14, 0.012, ur1 - ur0, paint, (ur0 + ur1) / 2, 0.016, sv * (RWY.hw - 0.35));
    for (let u = ur0 + 6; u < ur1 - 7; u += 6) rb(0.2, 0.012, 3, paint, u + 1.5, 0.016, 0);
    for (const ut of [ur0 + 1.6, ur1 - 1.6]) for (let i = 0; i < 4; i++) for (const sv of [-1, 1]) rb(0.32, 0.012, 3, paint, ut, 0.016, sv * (0.7 + i * 0.62));
    const edgeW = glow(0xfff0c8, 2.2), endR = glow(0xff3a30, 2.4), endG = glow(0x46ff7a, 2.4), taxiB = glow(0x4aa8ff, 2.2);
    for (let u = ur0; u <= ur1 + 0.01; u += 7.25) for (const sv of [-1, 1]) { if (u > 0 && Math.abs(rwyW(u, 0)[0] - RWY.link.x) < 1.6 && sv < 0) continue; rb(0.16, 0.14, 0.16, edgeW, u, 0.07, sv * (RWY.hw - 0.12)); }
    for (let i = -3; i <= 3; i++) { rb(0.18, 0.12, 0.18, endR, L - 0.15, 0.06, i * 0.95); rb(0.18, 0.12, 0.18, endG, P + 0.15, 0.06, i * 0.95); }
    for (const sv of [-1, 1]) for (let u = 1; u < P; u += 4.5) rb(0.14, 0.12, 0.14, taxiB, u, 0.06, sv * (pw / 2 - 0.15));
    for (let k = 1; k <= 3; k++) {   // approach lights on posts out in the lake, leading in from the west
      const u = L + 3 + k * 4.5; rb(0.14, 2.6, 0.14, poleM, u, -0.9, 0);
      for (let i = -k; i <= k; i++) rb(0.18, 0.14, 0.18, edgeW, u, 0.45, i * 0.6);
      rb(k * 1.2 + 0.3, 0.08, 0.1, poleM, u, 0.36, 0);
    }
    { const [wx, wz] = rwyW(0.35, -(RWY.padHW - 0.35));   // windsock on the pad's north-east corner, the one corner the plane's wings never sweep as it turns
      bakeBox(ib, 0.08, 3.2, 0.08, poleM, wx, 1.6, wz);
      const sock = new THREE.ConeGeometry(0.32, 1.5, 6, 1, true); sock.rotateZ(Math.PI / 2); binAdd(ib, sock, orange, _m4.compose(_v.set(wx + 0.68, 3.05, wz - 0.32), _q.setFromAxisAngle(_Y, 0.45), _s)); }
  }
  // a sign at the foot of the city pier
  { const tex = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#1f3f8c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText('ISLAND FERRY', w / 2, 42); g.font = '22px Arial'; g.fillText('Centre Island', w / 2, 76); });
    const sm = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.45 });
    for (const back of [0, 1]) {   // two one-sided faces back to back, so the words read the right way round from both sides
      const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), sm); s.position.set(PIERS[0].x1 - 0.6 + (back ? 0.006 : -0.006), 1.9, PIERS[0].z1 + 0.5); s.rotation.y = back ? Math.PI / 2 : -Math.PI / 2; s.userData.noCast = true; scene.add(s);
    }
  }
  bakeBox(ib, 0.07, 1.6, 0.07, poleM, PIERS[0].x1 - 0.6, 0.8, PIERS[0].z1 + 0.5);
  // the YorkU parking lot: an asphalt slab on a dark base, curbs, painted stalls, two lamps and four Superchargers
  { const asph = M(0x34373e, { roughness: 0.92, emissive: 0x0e0f12, emissiveIntensity: 1 }), w = LOT.x1 - LOT.x0, d = LOT.z1 - LOT.z0, cx = (LOT.x0 + LOT.x1) / 2, cz = (LOT.z0 + LOT.z1) / 2;
    bakeBox(ib, w, 0.3, d, asph, cx, -0.14, cz); bakeBox(ib, w - 0.2, 5.7, d - 0.2, slabSide, cx, -3.15, cz);
    bakeBox(ib, w, 0.14, 0.18, platM, cx, 0.07, LOT.z0 + 0.09); bakeBox(ib, 0.18, 0.14, d, platM, LOT.x0 + 0.09, 0.07, cz); bakeBox(ib, 0.18, 0.14, d, platM, LOT.x1 - 0.09, 0.07, cz);
    bakeBox(ib, w, 0.02, 0.06, stripM, cx, 0.012, LOT.z0 + 0.25);
    const yel = M(0xd9b43c, { roughness: 0.8, emissive: 0x3a2e0c, emissiveIntensity: 1 });
    for (let i = 0; i <= LOT_STALLS.length; i++) bakeBox(ib, 0.06, 0.012, 3.2, yel, LOT_STALLS[0].x - 0.95 + i * 1.9, 0.008, -77.75);
    for (const st of LOT_STALLS) if (!st.sc) {   // black wheel stops with white stripes (none in the Supercharger stall)
      bakeBox(ib, 1.0, 0.1, 0.16, hullM, st.x, 0.05, -79.35);
      for (const k of [-0.3, 0, 0.3]) bakeBox(ib, 0.12, 0.012, 0.165, whiteM, st.x + k, 0.105, -79.35);
    }
    for (const [x, z] of LOT_LAMPS) { bakeBox(ib, 0.08, 3.0, 0.08, poleM, x, 1.5, z); bakeBox(ib, 0.5, 0.08, 0.22, poleM, x + Math.sign(cx - x) * 0.22, 3.0, z); bakeBox(ib, 0.36, 0.03, 0.18, lampM, x + Math.sign(cx - x) * 0.27, 2.955, z); }
    // the no right turn sign: a white square with a black right-turn arrow under a red ring and slash, facing cars on their way out
    { const [x, z] = LOT_SIGN, H = 2.05;
      bakeBox(ib, 0.06, H + 0.3, 0.06, poleM, x, (H + 0.3) / 2, z);
      const tex = canvasTex(128, 128, (g, w) => {
        g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, w); g.strokeStyle = '#111'; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, w - 8);
        g.lineWidth = 11; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(52, 104); g.lineTo(52, 64); g.quadraticCurveTo(52, 46, 70, 46); g.lineTo(80, 46); g.stroke();
        g.fillStyle = '#111'; g.beginPath(); g.moveTo(98, 46); g.lineTo(78, 30); g.lineTo(78, 62); g.closePath(); g.fill();
        g.strokeStyle = '#d62a1e'; g.lineWidth = 10; g.beginPath(); g.arc(64, 64, 46, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.moveTo(64 - 32.5, 64 - 32.5); g.lineTo(64 + 32.5, 64 + 32.5); g.stroke();
      });
      const front = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35, roughness: 0.6 }));
      front.position.set(x, H, z - 0.035); front.rotation.y = Math.PI; front.userData.noCast = true; scene.add(front);
      bakeBox(ib, 0.6, 0.6, 0.02, greyM, x, H, z - 0.02); }
  }
  for (const sp of SC_SPOTS) scPostBuild(ib, scene, sp, whiteM, platM, hullM);   // the Supercharger in the lot
  bakeInto(ib, scene);
}
// a Supercharger, after the V3 posts: a tall white slab with a round top and a round-ended opening lined in red,
// a steel strip down one edge, the cable hanging in the opening, a concrete base and TESLA in red near the top.
// sp: {px, pz, y, ry}, the post's foot and its turn; its face looks along local +z, at the stall
function scPostBuild(bins, parent, sp, whiteM, platM, hullM) {
  const W = 0.42, H = 1.22, D = 0.2, r = W / 2, hw = 0.12, h0 = 0.3, h1 = 1.0;
  const S = scPostBuild.S || (scPostBuild.S = (() => {
    const stadium = (path, w2, y0, y1, n = 8) => { const rr = w2; path.moveTo(w2, y0 + rr); for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; path.lineTo(Math.cos(a) * rr, y1 - rr + Math.sin(a) * rr); } for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; path.lineTo(Math.cos(a) * rr, y0 + rr + Math.sin(a) * rr); } return path; };
    const outer = new THREE.Shape(); outer.moveTo(-r, 0.04); outer.lineTo(r, 0.04); for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; outer.lineTo(Math.cos(a) * r, H - r + Math.sin(a) * r); } outer.lineTo(-r, 0.04);
    outer.holes.push(stadium(new THREE.Path(), hw, h0, h1));
    const lining = stadium(new THREE.Shape(), hw, h0, h1); lining.holes.push(stadium(new THREE.Path(), hw - 0.03, h0 + 0.03, h1 - 0.03));
    const redM = M(0xc8161d, { roughness: 0.45, emissive: 0x7a0a0e, emissiveIntensity: 1 }), steelM = M(0xb9bec4, { metalness: 0.85, roughness: 0.3, emissive: 0x2a2c30, emissiveIntensity: 1 });
    const tt = canvasTex(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#d4141c'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('T E S L A', w / 2, h / 2 + 2); });
    return { outer, lining, redM, steelM, tm: new THREE.MeshBasicMaterial({ map: tt, transparent: true, depthWrite: false }) }; })());
  const T = new THREE.Matrix4().makeRotationY(sp.ry).setPosition(sp.px, sp.y, sp.pz), at = (x, y, z, m = null) => { const k = T.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)); return m ? k.multiply(m) : k; };
  binAdd(bins, new THREE.ExtrudeGeometry(S.outer, { depth: D, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -D / 2), whiteM, T.clone());
  binAdd(bins, new THREE.ExtrudeGeometry(S.lining, { depth: D - 0.02, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -(D - 0.02) / 2), S.redM, T.clone());
  binAdd(bins, new THREE.BoxGeometry(0.035, H - 0.3, D + 0.01), S.steelM, at(r - 0.01, 0.04 + (H - 0.3) / 2, 0));   // the steel edge
  binAdd(bins, new THREE.BoxGeometry(0.62, 0.08, 0.34), platM, at(0, 0.04, 0));                                  // concrete base
  // the cable: down from the top of the opening, with the connector resting in its holster
  binAdd(bins, new THREE.BoxGeometry(0.03, 0.62, 0.03), hullM, at(0.01, 0.66, 0, new THREE.Matrix4().makeRotationZ(0.18)));
  binAdd(bins, new THREE.BoxGeometry(0.06, 0.16, 0.06), hullM, at(-0.07, 0.86, 0));
  for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.075), S.tm); m.position.set(0, 1.07, sx * (D / 2 + 0.004)).applyMatrix4(T);
    m.rotation.y = sp.ry + (sx > 0 ? 0 : Math.PI); m.userData.noCast = true; parent.add(m); }
}
const _wm = new THREE.Matrix4(), _wq = new THREE.Quaternion(), _we = new THREE.Euler(0, 0, 0, 'YXZ'), _wp = new THREE.Vector3(), _ws = new THREE.Vector3(1, 1, 1);
// the Model 3: a low-poly lofted body in silver, an all-glass roof sweeping back to a short trunk, instanced black aero wheels,
// fan headlights, wraparound tail lights, and a charge port that glows while it charges
{
  const paint = M(0xb7bcc3, { metalness: 0.75, roughness: 0.3, emissive: 0x26282c, emissiveIntensity: 1, flatShading: true, side: THREE.DoubleSide });
  const glass = new THREE.MeshStandardMaterial({ color: 0x0b0f15, metalness: 0.75, roughness: 0.1, transparent: true, opacity: 0.8, flatShading: true, side: THREE.DoubleSide });
  const trim = M(0x111215, { roughness: 0.6 }), white = glow(0xf4f8ff, 2.4), seatM = M(0xd8d8d2, { roughness: 0.8, emissive: 0x202020, emissiveIntensity: 1 });
  // a loft: one closed ring of points per station along the car, joined into faces, with the two ends capped
  const loft = rows => {
    const P = [], n = rows[0].length, tri = (a, b, c) => P.push(...a, ...b, ...c);
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = rows[i][j], b = rows[i][(j + 1) % n], c = rows[i + 1][(j + 1) % n], d = rows[i + 1][j]; tri(a, b, c); tri(a, c, d); }
    for (const R of [rows[0], rows[rows.length - 1]]) { const c = [0, 1, 2].map(k => R.reduce((t, p) => t + p[k], 0) / n); for (let j = 0; j < n; j++) tri(c, R[j], R[(j + 1) % n]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
  };
  // body stations: [z, half width, bottom, widest point height, top at the centre line (nose, hood, belt, deck)]
  const BODY = [[1.40, 0.36, 0.17, 0.25, 0.31], [1.33, 0.47, 0.13, 0.27, 0.39], [1.18, 0.54, 0.12, 0.30, 0.46], [0.90, 0.56, 0.12, 0.32, 0.51],
                [0.50, 0.56, 0.12, 0.33, 0.545], [0.0, 0.56, 0.12, 0.33, 0.56], [-0.5, 0.56, 0.12, 0.335, 0.575], [-0.9, 0.555, 0.12, 0.34, 0.595],
                [-1.18, 0.54, 0.14, 0.35, 0.615], [-1.34, 0.5, 0.18, 0.36, 0.62], [-1.40, 0.44, 0.23, 0.37, 0.6]];
  const body = new THREE.Mesh(loft(BODY.map(([z, hw, yb, ym, yt]) => [[0, yb, z], [0.85 * hw, yb, z], [hw, ym, z], [0.93 * hw, yt - 0.035, z], [0, yt, z], [-0.93 * hw, yt - 0.035, z], [-hw, ym, z], [-0.85 * hw, yb, z]])), paint);
  const beltAt = z => { for (let i = 0; i < BODY.length - 1; i++) { const A = BODY[i], C = BODY[i + 1]; if (z <= A[0] && z >= C[0]) return A[4] + (C[4] - A[4]) * (A[0] - z) / (A[0] - C[0]); } return 0.56; };
  // the glasshouse: [z, half width at the belt, half width at the roof, roof height]; windscreen low and raked, roof long, rear glass running down to the deck
  const GH = [[0.62, 0.5, 0.49, 0.53], [0.34, 0.5, 0.41, 0.79], [0.08, 0.5, 0.4, 0.865], [-0.38, 0.5, 0.4, 0.87], [-0.72, 0.495, 0.405, 0.81], [-1.0, 0.485, 0.42, 0.71], [-1.2, 0.46, 0.43, 0.625]];
  const gh = new THREE.Mesh(loft(GH.map(([z, hb, ht, yt]) => { const yb = beltAt(z) - 0.012, top = Math.max(yt, yb + 0.005); return [[0, yb - 0.03, z], [hb, yb, z], [ht, top - 0.035, z], [0, top, z], [-ht, top - 0.035, z], [-hb, yb, z]]; })), glass);
  car.g.add(body, gh);
  const tb = new Map(), B = (w, h, d, m, x, y, z, ry = 0) => bakeBox(tb, w, h, d, m, x, y, z, ry);
  B(0.62, 0.07, 0.06, trim, 0, 0.19, 1.385); B(0.8, 0.06, 0.05, trim, 0, 0.26, -1.385);                  // the slim black lower intake and rear diffuser
  B(0.7, 0.025, 0.05, paint, 0, 0.625, -1.36);                                                             // a small lip on the trunk
  for (const s of [-1, 1]) {
    B(0.035, 0.05, 1.7, trim, s * 0.535, 0.145, 0);                                                        // black sills
    B(0.12, 0.065, 0.09, paint, s * 0.6, 0.585, 0.52); B(0.06, 0.03, 0.04, trim, s * 0.55, 0.57, 0.52);   // body-colour mirrors on a black stalk
    for (const z of [0.12, -0.42]) B(0.012, 0.02, 0.11, trim, s * 0.565, 0.47, z);                         // flush door handles
  }
  B(0.38, 0.4, 0.38, seatM, 0.24, 0.4, 0.02); B(0.38, 0.4, 0.38, seatM, -0.24, 0.4, 0.02); B(0.9, 0.36, 0.36, seatM, 0, 0.38, -0.62);   // pale seats, seen through the glass
  B(0.2, 0.12, 0.012, white, 0, 0.61, 0.3);                                                                // the centre screen
  for (const s of [-1, 1]) {   // headlights: a slim swept light strip at each front corner, curving back along the fender
    const curve = new THREE.CatmullRomCurve3([[0.2, 0.3, 1.408], [0.33, 0.292, 1.392], [0.445, 0.318, 1.338], [0.507, 0.362, 1.245]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z)));
    binAdd(tb, new THREE.TubeGeometry(curve, 10, 0.016, 4, false), white, _m4.identity());
  }
  bakeInto(tb, car.g);
  // tail lights wrapping round the rear corners, one mesh, brighter while braking
  const tail = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2020).multiplyScalar(1.3) });
  { const tl = new Map(); for (const s of [-1, 1]) { bakeBox(tl, 0.24, 0.05, 0.03, tail, s * 0.29, 0.5, -1.395); bakeBox(tl, 0.03, 0.05, 0.14, tail, s * 0.47, 0.5, -1.33); } bakeInto(tl, car.g); }
  // wheels: black tyres and dark aero covers, four instances each, turned and spun every frame
  const tyres = new THREE.InstancedMesh(new THREE.CylinderGeometry(CAR.R, CAR.R, 0.17, 12).rotateZ(Math.PI / 2), trim, 4);
  const rims = new THREE.InstancedMesh(new THREE.CylinderGeometry(CAR.R * 0.74, CAR.R * 0.74, 0.18, 10).rotateZ(Math.PI / 2), M(0x2a2d32, { metalness: 0.6, roughness: 0.35 }), 4);
  car.g.add(tyres, rims);
  // headlight beam on the road ahead, as a soft additive pool
  // the beam on the road: a soft rounded fan that starts as wide as the nose and spreads out, fading at its edges (no square corners)
  const beamTex = canvasTex(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h), ax = w / 2, ay = h * 0.02, c01 = v => Math.min(1, Math.max(0, v));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      // measured from a short line across the nose (about the car's width), not from a point, so the near end is wide
      const dx = Math.max(0, Math.abs(x - ax) / w - 0.14), dy = (y - ay) / h, r = Math.hypot(dx, dy), a = Math.abs(Math.atan2(dx, dy));
      const radial = Math.max(0, 1 - r / 0.88) ** 1.4, ang = c01((0.62 - a) / 0.3), near = c01(dy / 0.06);
      const k = radial * ang * ang * (3 - 2 * ang) * near, i = (y * w + x) * 4;
      img.data[i] = 255; img.data[i + 1] = 248; img.data[i + 2] = 230; img.data[i + 3] = Math.round(k * 235);
    }
    g.putImageData(img, 0, 0);
  });
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.1, 1.32 + 1.75);   // above the ring's road and grass bands beam.userData.noCast = true; car.g.add(beam);
  // the charge port (rear left) and a cable from the Supercharger while it charges
  const portM = new THREE.MeshBasicMaterial({ color: 0x30ff70 }), port = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 0.1), portM);
  port.position.set(0.565, 0.5, -1.12); port.visible = false; car.g.add(port);
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9 * 3), 3));
  const cable = new THREE.Line(cg, new THREE.LineBasicMaterial({ color: 0x0a0a0a })); cable.visible = false; cable.frustumCulled = false; scene.add(cable);
  car.parts = { tyres, rims, tail, port, portM, cable };
  scene.add(car.g); carPlace();
}
function carY(x, z) { return onLot(x, z) || Math.abs(ringD(x, z)) <= 2.5 ? ringLift(x, z) : tnRoad(x, z, car.g.position.y) ?? 0; }   // the road's height under a wheel: the ring's humps, or the tunnel's ramps
function carPlace() {
  { const [fx, fz] = carFwd(car.h), yf = carY(car.x + fx * 0.9, car.z + fz * 0.9), yb = carY(car.x - fx * 0.9, car.z - fz * 0.9);
    car.g.position.set(car.x, (yf + yb) / 2, car.z); car.g.rotation.order = 'YXZ'; car.g.rotation.y = car.h; car.g.rotation.x = -Math.atan2(yf - yb, 1.8); }
  const { tyres, rims } = car.parts;
  [[0.48, 0.875, 1], [-0.48, 0.875, 1], [0.48, -0.875, 0], [-0.48, -0.875, 0]].forEach(([x, z, front], i) => {
    _we.set(car.spin, front ? car.steer : 0, 0); _wq.setFromEuler(_we); _wm.compose(_wp.set(x, CAR.R, z), _wq, _ws);
    tyres.setMatrixAt(i, _wm); rims.setMatrixAt(i, _wm);
  });
  tyres.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true;
  car.parts.tail.color.setHex(0xff2020).multiplyScalar(car.brake > 0.1 ? 3.2 : 1.3);
}
// every frame: charging at a Supercharger (driven or not), the port light and the cable
function carTick(dt, t) {
  const st = Math.abs(car.v) < 0.05 ? scStall() : null;
  car.charging = st && car.bat < 100 ? st : null;
  if (car.charging) car.bat = Math.min(100, car.bat + (car.bat < 50 ? 4 : car.bat < 80 ? 2.5 : 1.2) * dt);
  const { port, portM, cable } = car.parts;
  port.visible = cable.visible = !!st;
  if (st) {
    portM.color.setHex(car.charging ? 0x30ff70 : 0x40a0ff).multiplyScalar(car.charging ? 0.7 + 0.5 * Math.sin(t * 4) : 1);
    const c = Math.cos(st.ry), sn = Math.sin(st.ry), a = new THREE.Vector3(st.px + 0.07 * c + 0.05 * sn, st.y + 0.8, st.pz - 0.07 * sn + 0.05 * c), b = port.getWorldPosition(new THREE.Vector3());
    const P = cable.geometry.attributes.position;
    for (let i = 0; i < 9; i++) { const k = i / 8; P.setXYZ(i, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 0.45, a.z + (b.z - a.z) * k); }
    P.needsUpdate = true;
  }
}
const carHud = byId('carHud'), carHudTxt = byId('carHudTxt'), carHudBar = byId('carHudBar'), carHudSub = byId('carHudSub');
function carHudUpdate() {
  const b = Math.round(car.bat), kmh = Math.round(Math.abs(car.v) * 3.6 * 1.6);
  const txt = `${b}%  ·  ${Math.round(car.bat * 5.7)} km  ·  ${kmh} km/h${car.v < -0.05 ? '  R' : ''}`;
  if (carHudTxt.textContent !== txt) carHudTxt.textContent = txt;
  carHudBar.style.width = Math.max(0, Math.min(100, car.bat)) + '%';
  carHudBar.dataset.low = car.bat < 15 ? '1' : '0'; carHudBar.dataset.chg = car.charging ? '1' : '0';
  const kw = car.bat < 50 ? 250 : car.bat < 80 ? 170 : 60;
  const sub = car.charging ? `Supercharging at ${kw} kW` : scStall() && car.bat >= 100 ? 'Fully charged' : car.bat <= 0 ? 'Battery empty: crawling. Superchargers are in the YorkU lot and at Niagara station.' : car.bat < 15 ? 'Battery low. Superchargers are in the YorkU lot and at Niagara station.' : '';
  if (carHudSub.textContent !== sub) carHudSub.textContent = sub;
}
const canDrive = () => walk.on && !walk.sit && !walk.ride && !walk.car && walk.y < 0.6 && Math.abs(walk.y - car.g.position.y) < 1.2 && Math.hypot(walker.position.x - car.x, walker.position.z - car.z) < 2.4;
const carCam = new THREE.Vector3(), carLook = new THREE.Vector3();
function enterCar() {
  walk.car = true; walker.visible = false; walk.jy = walk.vy = 0; car.brake = 0;
  carHud.hidden = false; carHudUpdate();
  walkWhere.textContent = 'Driving the Model 3';
  const [fx, fz] = carFwd(car.h); carCam.set(car.x - fx * 5, 2.3, car.z - fz * 5);
}
function exitCar(force = false) {
  if (!walk.car) return;
  if (!force && Math.abs(car.v) > 0.6) { walk.sitMsg = 1.6; return; }
  car.v = 0; car.brake = 0; walk.car = false; carHud.hidden = true;
  const [fx, fz] = carFwd(car.h), [rx, rz] = carRight(car.h);
  const spots = [[-rx, -rz, 1.05], [rx, rz, 1.05], [-fx, -fz, 1.9], [fx, fz, 1.9]].map(([dx, dz, k]) => [car.x + dx * k, car.z + dz * k]);
  const [x, z] = spots.find(([x, z]) => walkHeight(x, z) !== WATER_Y && !carHit(x, z) && !walkBlocked(x, z, 0)) || spots[0];
  walker.position.set(x, 0, z); walk.y = walkHeight(x, z); walker.position.y = walk.y; walker.visible = true;
  walk.face = walker.rotation.y = car.h; walk.yaw = car.h + Math.PI; walk.pitch = 0.32;
  walkWhere.textContent = onLot(x, z) ? 'In the YorkU parking lot' : Math.abs(ringD(x, z)) <= 2.6 ? 'On the ring road' : car.g.position.y < -0.5 ? 'In the Niagara tunnel' : 'On the road to Mimico';
  placeWalkCam(1);
}
function carDrive(dt) {
  const k = c => keys.has(c) ? 1 : 0, pad = walk.pad;
  const thr = clamp(k('KeyW') + k('ArrowUp') + pad.f - k('KeyS') - k('ArrowDown') - pad.b, -1, 1);
  const steerIn = clamp(k('KeyA') + k('ArrowLeft') + pad.l - k('KeyD') - k('ArrowRight') - pad.r, -1, 1);
  const hand = k('Space') || walk.jumpReq ? 1 : 0; walk.jumpReq = false;
  const vmax = car.bat <= 0 ? 1.4 : 130 / 5.76;   // 130 km/h on the dial (the dial reads metres a second × 5.76)
  let a = 0; car.brake = 0;
  if (hand) { a = -Math.sign(car.v) * Math.min(Math.abs(car.v) / dt, 12); car.brake = 1; }
  else if (thr > 0) { if (car.v < -0.1) { a = 9 * thr; car.brake = 1; } else a = (car.bat <= 0 ? 1.5 : 4.5) * thr * Math.min(1, 2.5 * (1 - Math.max(0, car.v) / vmax)); }   // full pull up to about 80 km/h, easing off to the top speed
  else if (thr < 0) { if (car.v > 0.1) { a = 9 * thr; car.brake = 1; } else a = 3 * thr * (1 + Math.min(0, car.v) / 4); }
  else a = -Math.sign(car.v) * Math.min(Math.abs(car.v) / dt, 1.4 + 0.015 * car.v * car.v);
  car.v = clamp(car.v + a * dt, -4, vmax);
  if (Math.abs(car.v) < 0.02 && !thr) car.v = 0;
  const want = steerIn * 0.55 * (1 - Math.min(0.55, Math.abs(car.v) / 26));
  car.steer += clamp(want - car.steer, -2.4 * dt, 2.4 * dt);
  // move in small steps; a step that would hit something stops the car with a little bounce
  const n = Math.max(1, Math.ceil(Math.abs(car.v) * dt / 0.15)), h0 = car.x, z0 = car.z;
  for (let i = 0; i < n; i++) {
    const ds = car.v * dt / n, turn = ds / CAR.WB * Math.tan(car.steer);
    const p = vehStep(carFits, car.x, car.z, car.h, ds, turn, CAR.WB, Math.sign(car.steer) * Math.sign(ds) || 1);   // blocked: it turns or slides along the wall, scraping off speed
    if (p) { car.x = p.x; car.z = p.z; car.h = p.h; car.v *= p.k; continue; }
    car.v = -car.v * 0.15; break;   // head on into something: a small bounce back
  }
  const moved = Math.hypot(car.x - h0, car.z - z0);
  car.bat = Math.max(0, car.bat - (moved * 0.05 + Math.max(0, thr) * dt * 0.04 * (car.v > 0 ? 1 : 0)) * 490 / 570);   // 570 km on a full charge
  car.spin += car.v * dt / CAR.R;
  carPlace();
  { const ly = carY(car.x, car.z); walker.position.set(car.x, ly, car.z); walk.y = ly; }
  // chase camera: behind and above, swinging round after the car
  const [fx, fz] = carFwd(car.h), back = 1, dist = clamp(walk.dist, 3, 9) * 0.9 + 1.2;
  const cy = car.g.position.y, want2 = _v2.set(car.x - fx * dist * back, cy + 1.2 + dist * 0.28, car.z - fz * dist * back);
  carCam.lerp(want2, 1 - Math.exp(-dt * 3.5));
  if (cy < -0.5) {   // down in the tunnel: keep the chase camera under the glass and the rock, close behind on the lane
    if (tnCeil(car.x, car.z)) { const c = tnCeil(carCam.x, carCam.z); if (!c) carCam.lerp(_v2.set(car.x - fx * 2.2, cy + 1.6, car.z - fz * 2.2), 0.5);
      else carCam.y = Math.min(carCam.y, c - 0.2); } }
  camera.position.copy(carCam); carLook.set(car.x + fx * 1.6 * back, cy + 0.7, car.z + fz * 1.6 * back); camera.lookAt(carLook);
  carHudUpdate();
  walk.sitMsg = Math.max(0, (walk.sitMsg || 0) - dt);
  sitBtnState(Math.abs(car.v) < 0.6, 'Get out');
  sitHintText(walk.sitMsg > 0 ? 'Stop the car first to get out.' : 'Driving. W and S or the move button to drive and reverse, A and D to steer, Space to brake, E to get out.');
}

/* ---------- to Niagara: a road from the ring out to a small station in the lake, a glass tunnel under the lake far to the south-west, and a cave station inside the mountains by the falls ---------- */
// A road leaves the ring's west side on a causeway and runs out to a small station further west. From there one slim tube carries a single
// road lane and a single rail lane: it dives in an open cut while still on the station's land, so the glass only starts deep under the lake,
// runs a long way south-west, and goes into the mountains through a rock portal under the water. Inside the rock it climbs to a small cave
// station. A short passage leads from the cave to a balcony on the canyon wall below the falls, and a trail climbs the wall from there to a
// lookout on the rim.
// TN: deck height down deep, deck half width, glass radius and the height of its centre over the deck, the cut's half width, the water box
// round the tube (its lid just under the waves, its floor the lake bed, its half width), the line the road leaves the ring on, and the deck
// height at which the ramp leaves the land (the whole tube is then under the slab and the lowest waves)
const TN = { deep: -14, hw: 5.2, R: 5.2, cy: 1.0, tw: 5.8, lid: -4.6, bed: -26, sw: 13, z: -40, shoreY: -11 };
const TN_O = { lane0: -3.6, lane1: 0, bar: 0.25, rail: 2.4, plat: 5.4 };   // across the deck: the road lane, the barrier, the rail, the platforms
const TN_SC = { spot: null };   // the cave station's Supercharger stall, once it's built
const TN_RD = { c: -1.8 };   // the middle of the road out from the ring, across the route
function tnPath(x, z, h) {   // a route of points a metre or so apart: straight runs and arcs; heading h faces (sin h, cos h), so 0 is south
  const P = [{ x, z, h, s: 0 }], marks = {}; let s = 0;
  const add = () => P.push({ x, z, h, s });
  const api = {
    line(L) { const n = Math.max(1, Math.round(L)); for (let i = 0; i < n; i++) { x += Math.sin(h) * L / n; z += Math.cos(h) * L / n; s += L / n; add(); } return api; },
    arc(R, turn) { const n = Math.max(2, Math.ceil(Math.abs(turn) * R)), dh = turn / n, c = 2 * R * Math.sin(Math.abs(dh) / 2);
      for (let i = 0; i < n; i++) { const hm = h + dh / 2; x += Math.sin(hm) * c; z += Math.cos(hm) * c; h += dh; s += c; add(); } return api; },
    to(axis, v) { return api.line(Math.abs((axis === 'x' ? x : z) - v)); },
    mark(k) { marks[k] = s; return api; },
    get pts() { return P; }, marks,
  };
  return api;
}
const TN_ROUTE = (() => {
  // the causeway road to the station (st), the platform (pl0 .. pl1), the ramp down (p0 .. d1), the long run under the lake, the portal
  // into the rock (port), the climb inside the mountain (u0 .. p1), and the cave station (p1 .. end)
  const R = tnPath(-54, TN.z, -Math.PI / 2);
  R.to('x', -150).mark('st').line(3).mark('pl0').line(10).mark('pl1').line(2).mark('p0').line(70).mark('d1')
    .line(78).arc(300, Math.PI / 2).line(200).mark('port').line(4).mark('u0').line(88).mark('p1').line(38).mark('end');
  const m = R.marks, P = R.pts;
  // the deck's height: level on the causeway and at the station, a straight ramp with short easings top and bottom, level down deep, and the climb in the rock
  const K = [[0, 0], [m.p0, 0], [m.p0 + 8, -0.7], [m.d1 - 8, TN.deep + 0.7], [m.d1, TN.deep], [m.u0, TN.deep], [m.u0 + 8, TN.deep + 0.7], [m.p1 - 8, -0.7], [m.p1, 0], [m.end + 1, 0]];
  for (const p of P) { let y = 0; for (let i = 0; i < K.length - 1; i++) if (p.s <= K[i + 1][0]) { const t = (p.s - K[i][0]) / Math.max(1e-6, K[i + 1][0] - K[i][0]); y = K[i][1] + (K[i + 1][1] - K[i][1]) * t; break; } p.y = y; }
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; p.g = (b.y - a.y) / Math.max(1e-6, b.s - a.s); });   // the slope, for heights between points
  // where the ramp leaves the land: the deck at shoreY on the way down
  const sAt = (s0, s1, y) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (b.s <= s0 || a.s >= s1) continue;
    if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) return a.s + (b.s - a.s) * (y - a.y) / (b.y - a.y); } return s0; };
  m.a = sAt(m.p0, m.d1, TN.shoreY); m.c0 = m.p1;   // c0: where the cave begins
  return { pts: P, m, len: P[P.length - 1].s };
})();
function tnAt(s) {   // the route at distance s: position, heading and deck height
  const P = TN_ROUTE.pts; s = THREE.MathUtils.clamp(s, 0, TN_ROUTE.len);
  let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const md = (lo + hi) >> 1; if (P[md].s <= s) lo = md; else hi = md; }
  const a = P[lo], b = P[hi], t = (s - a.s) / Math.max(1e-6, b.s - a.s);
  return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, h: a.h + (b.h - a.h) * t, y: a.y + (b.y - a.y) * t };
}
const tnLat = (p, o) => ({ x: p.x - Math.cos(p.h) * o, z: p.z + Math.sin(p.h) * o });   // o to the right of the heading
// the two pieces of land, each along a straight stretch of the route: a .. b along it, o0 .. o1 across, the open cut c0 .. c1 in it (none on the
// causeway), and the height of its top
const TN_LAND = (() => { const m = TN_ROUTE.m;
  const mk = (sf, a, b, o0, o1, c0, c1, top, R) => { const p = tnAt(sf); return { sf, x: p.x, z: p.z, h: p.h, a, b, o0, o1, c0, c1, top, R, cut: c1 > c0 }; };
  // the road out from the ring is the ring's own width (5 m) round the road lane's middle; the station is just wide enough for the cut and the platform
  return [mk(0, 0, m.st, TN_RD.c - 2.5, TN_RD.c + 2.5, 0, 0, -0.02, 0.01), mk(m.st, m.st, m.a, -7, 7, m.p0 - 0.5, m.a, 0, 3)]; })();
function tnOnLand(x, z, pad) {   // {L, s, o} on one of the two pieces of land (pad metres round it too), or null
  for (const L of TN_LAND) { const dx = x - L.x, dz = z - L.z, s = L.sf + dx * Math.sin(L.h) + dz * Math.cos(L.h), o = -(dx * Math.cos(L.h) - dz * Math.sin(L.h));
    if (s > L.a - pad && s < L.b + pad && o > L.o0 - pad && o < L.o1 + pad) return { L, s, o }; }
  return null;
}
// the mountain end: from the portal on the route runs straight (south) through the rock and the cave, so one frame covers it all
const TN_CAVE = (() => { const m = TN_ROUTE.m, P = tnAt(m.port);
  // the hall s0 .. s1 along, o0 .. o1 across, its walls' height and its vault's top; the passage to the canyon at cs (cw either side), ch high;
  // the passage is a round-topped tube: upright sides tw high, then an arch to ch. face: where its line meets the canyon wall at its floor's
  // height (from the land as it stands); mouth: the furthest out any part of the tube still has rock round it, and E: the balcony's inner
  // edge, where it runs into the cliff (both set once the mountain sheet is built). The balcony reaches bal beyond the face, balW either side.
  return { x: P.x, z: P.z, h: P.h, s0: m.c0, s1: m.end, o0: -17, o1: 9, oc: -4, vw: 13, wall: 3.5, top: 9, cs: m.p1 + 7, cw: 2, ch: 3.2, tw: 1.5, face: -45, mouth: -45, crown: -45, E: -45, bal: 10, balW: 3 }; })();
const tnTubeTop = u => { const C = TN_CAVE, t = Math.abs(u) / C.cw; return t >= 1 ? C.tw : C.tw + (C.ch - C.tw) * Math.sqrt(1 - t * t); };   // the tube's roof at u across from its middle
const tnLoc = (x, z) => { const C = TN_CAVE, dx = x - C.x, dz = z - C.z; return { s: TN_ROUTE.m.port + dx * Math.sin(C.h) + dz * Math.cos(C.h), o: -(dx * Math.cos(C.h) - dz * Math.sin(C.h)) }; };
const tnW = (s, o) => { const C = TN_CAVE, d = s - TN_ROUTE.m.port; return { x: C.x + Math.sin(C.h) * d - Math.cos(C.h) * o, z: C.z + Math.cos(C.h) * d + Math.sin(C.h) * o }; };
const tnVaultY = o => { const C = TN_CAVE, c = THREE.MathUtils.clamp((o - C.oc) / C.vw, -1, 1); return C.wall + (C.top - C.wall) * Math.sqrt(1 - c * c); };
function tnInCave(x, z, pad = 0) {   // 1 in the hall, 2 in the passage, 3 on the balcony, 0 elsewhere
  const C = TN_CAVE, q = tnLoc(x, z);
  if (q.s > C.s0 - pad && q.s < C.s1 + pad && q.o > C.o0 - pad && q.o < C.o1 + pad) return 1;
  if (Math.abs(q.s - C.cs) < C.cw + pad && q.o <= C.o0 + 0.5 && q.o > C.E - pad) return 2;
  if (Math.abs(q.s - C.cs) < C.balW + pad && q.o <= C.E + 0.5 && q.o > C.face - C.bal - pad) return 3;
  return 0;
}
// the falls east of the tunnel's way in: a gap between two mountains where the lake spills over a lip into a river far below
const TN_FALL = (() => { const P = tnAt(TN_ROUTE.m.port); return { x: P.x + 81, z: P.z + 2, hw: 33, y0: -46, y1: -55 }; })();   // lip line z, gap half width, river height at the falls and far down
const TN_APP = { z0: TN_FALL.z - 32, y1: WATER_Y - 0.5 };   // the approach to the falls: where the lake starts to pick up speed, and the height it pours over the lip at
const TN_RIV = (() => {   // the river's middle line: straight south down the canyon past the cave's balcony, then bending away south-west
  const P = [[0, 0], [0, 42], [-5, 100], [8, 155], [4, 185], [-23, 223], [-32, 254], [-12, 302], [-23, 340], [-70, 376], [-97, 418], [-151, 453]].map(([dx, dz]) => ({ x: TN_FALL.x + dx, z: TN_FALL.z + dz, s: 0 }));
  for (let i = 1; i < P.length; i++) P[i].s = P[i - 1].s + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
  return { P, len: P[P.length - 1].s };
})();
const tnRivHW = t => TN_FALL.hw + 1 - 17 * tnSmooth(28, 145, t * TN_RIV.len) + 2 * Math.sin(25 * t), tnRivY = t => TN_FALL.y0 + (TN_FALL.y1 - TN_FALL.y0) * t;
function tnRiverNear(x, z) {   // distance from the river's middle line, and how far down it (0 to 1)
  const P = TN_RIV.P; let best = 1e9, bt = 0;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], bx = b.x - a.x, bz = b.z - a.z, L2 = bx * bx + bz * bz;
    const u = THREE.MathUtils.clamp(((x - a.x) * bx + (z - a.z) * bz) / L2, 0, 1), d = Math.hypot(x - a.x - bx * u, z - a.z - bz * u);
    if (d < best) { best = d; bt = (a.s + (b.s - a.s) * u) / TN_RIV.len; } }
  return { d: best, t: bt };
}
const tnRiverX = z => { const P = TN_RIV.P; if (z <= P[0].z) return P[0].x; for (let i = 0; i < P.length - 1; i++) if (z <= P[i + 1].z) return P[i].x + (P[i + 1].x - P[i].x) * (z - P[i].z) / (P[i + 1].z - P[i].z); return P[P.length - 1].x; };
// the mountains either side of the river: height at (x, z), and what it is there: 0 lake, 1 land, 2 the canyon floor under the river.
// The 7 m grid is lined up so the tunnel's middle runs down one of its columns and the portal sits on one of its rows.
const TN_MT = (() => { const P = tnAt(TN_ROUTE.m.port), x0 = P.x - 7 * 39, z0 = P.z - 7 * 5; return { x0, x1: x0 + 7 * 75, z0, z1: z0 + 7 * 82 }; })();
const TN_GUARD = { offset: 49, z: 2, h: 3.4, radius: 10 };
const tnGarden = (x,z) => Math.hypot(Math.abs(x - TN_FALL.x) - TN_GUARD.offset, z - TN_FALL.z - TN_GUARD.z);
const tnSmooth = (a, b, v) => { const t = THREE.MathUtils.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// keep the rock thick enough over the tunnel, the hall and the passage: raise the mountain there, fading out to the sides
function tnLift(hl, q) {
  const m = TN_ROUTE.m, C = TN_CAVE, up = (t, w) => { if (w > 0 && t > hl) hl += (t - hl) * w; };
  if (q.s > m.port - 0.5 && q.s < C.s0 + 3) up(tnAt(Math.max(q.s, m.port)).y + TN.cy + TN.R + 3, 1 - tnSmooth(9, 22, Math.abs(q.o)));
  const ds = Math.max(C.s0 - q.s, q.s - C.s1, 0), dov = Math.max(C.o0 - q.o, q.o - C.o1, 0);
  up(14, 1 - tnSmooth(10, 22, Math.max(ds, dov)));
  if (q.o < C.o0 && q.o > C.o0 - 45) up(7.5, 1 - tnSmooth(6, 16, Math.abs(q.s - C.cs)));
  return hl;
}
function tnLandRaw(x, z) {   // the mountains as they stand, before the trail's ledge is cut into them
  const B = TN_MT, F = TN_FALL, m = TN_ROUTE.m;
  if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return { h: -8, k: 0 };
  const q = tnLoc(x, z), inTr = Math.abs(q.o) < 14.5;
  if (inTr && q.s < m.port - 0.5) return { h: -8, k: 0 };   // open water in front of the portal
  const dx=x-F.x, dz=z-F.z, side=Math.abs(dx), garden=tnGarden(x,z);
  const coast = -21 + 3*Math.sin(x*.17) + 1.5*Math.cos(x*.32);
  const bank = Math.min(dz-coast,x-B.x0,B.x1-x,B.z1-z);
  if(bank<=0) return inTr && q.s>=m.port ? {h:tnLift(-7,q),k:1} : {h:-8,k:0};
  if(dz<=-.4 && side<F.hw) return {h:-4,k:0};
  const r=tnRiverNear(x,z), s=r.t*TN_RIV.len, w=tnRivHW(r.t), base=tnRivY(r.t)-4;
  const dist=r.d-w, lip=1-tnSmooth(6,35,dz);
  // The gorge narrows in three steps. Each bank has independent shelves.
  const phase=x>tnRiverX(z)?0:2.4;
  const edge=dist+(1-lip)*(1.7*Math.sin(s*.093+phase)+1.25*Math.cos(s*.17+phase));
  const crown=10+tnSmooth(25,115,dz)*(14+7*Math.sin(x*.044+z*.035)+5*Math.cos(x*.082-z*.03));
  const tier=3.4+5.7*tnSmooth(17,42,dz)+tnSmooth(20,60,dist)*(crown-10+4*Math.sin(z*.08));
  const ledges = x>tnRiverX(z) ? tnSmooth(11,34,dz)*10 : tnSmooth(120,185,dz)*7;
  let h=base+(tier-base)*(.36*tnSmooth(-3,2,edge)+.34*tnSmooth(5+ledges*.45,9+ledges*.45,edge)+.30*tnSmooth(13+ledges,17+ledges,edge));
  if(dz>-.4) {
    h+=lip*(base+(3.4-base)*tnSmooth(-1,4,side-F.hw)-h);
    if(dist < -4.5) return {h:base,k:2};
  } else h=-4+(tier+4)*tnSmooth(0,5,side-F.hw);
  h=tnLift(h,q);
  h+=(TN_GUARD.h-h)*(1-tnSmooth(14,21,garden));
  // Meadow from the lookout's back rail to the west guardian.
  if(dx<0 && dz>-10 && dz<56) {
    const meadow=3.4+5.7*tnSmooth(15,34,dz);
    h+=(meadow-h)*(1-tnSmooth(6,10,tnSpurDist(x,z)));
  }
  h=-8+(h+8)*tnSmooth(0,10,bank);
  return {h,k:1};
}
function tnSpurPoint(t) {
  return {x:TN_FALL.x-TN_GUARD.offset-12*Math.sin(t*1.95),z:TN_FALL.z+39-37*t};
}
function tnSpurDist(x,z) {
  const q=tnSpurPoint(THREE.MathUtils.clamp((TN_FALL.z+39-z)/37,0,1));
  return Math.hypot(x-q.x,z-q.z);
}
// the trail is cut into the mountain: the mountain is shaped flat across it, wide on the uphill side so the slope never
// covers the path, and falling away more quickly on the downhill side. TN_LEDGE holds the trail's line once it's laid out (just below).
let TN_LEDGE = null;
function tnLedgeAt(x, z) {   // {y, w, d}: the trail's height nearby, how much it reshapes the mountain here (0 to 1), and how far off the line; or null
  const E = TN_LEDGE; if (!E || x < E.x0 || x > E.x1 || z < E.z0 || z > E.z1) return null;
  const P = E.pts; let best = null;
  { const a = P[0], b = P[1], bx = b.x - a.x, bz = b.z - a.z; if (Math.hypot(x - a.x, z - a.z) < 16 && (x - a.x) * bx + (z - a.z) * bz < 0) return null; }   // nothing cut behind its start: the balcony and the cleft are there
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], bx = b.x - a.x, bz = b.z - a.z, L2 = bx * bx + bz * bz || 1;
    const u = ((x - a.x) * bx + (z - a.z) * bz) / L2; if ((i === 0 && u < 0) || (i === P.length - 2 && u > 1)) continue;   // nothing beyond its two ends
    const uc = THREE.MathUtils.clamp(u, 0, 1), ex = x - a.x - bx * uc, ez = z - a.z - bz * uc, d = Math.hypot(ex, ez);
    if (!best || d < best.d) best = { d, y: a.y + (b.y - a.y) * uc, up: (Math.sign(-ex * bz + ez * bx) || 1) !== (uc < 0.5 ? a.dn : b.dn) }; }
  if (!best || best.d > 14) return null;
  const k0 = tnSmooth(6, 18, Math.hypot(x - P[0].x, z - P[0].z));   // near its start, by the cave, the cut into the rock is kept narrow
  return { y: best.y, d: best.d, w: best.up ? 1 - tnSmooth(1.8 + 4.7 * k0, 4.2 + 7.8 * k0, best.d) : 1 - tnSmooth(2.2, 6, best.d) };
}
function tnLand(x, z) { const L = tnLandRaw(x, z); if (L.k === 0) return L;   // the mountains, with the trail's ledge cut into them
  const c = tnLedgeAt(x, z); return c && c.w > 0 ? { h: L.h + (c.y - 0.06 - L.h) * c.w, k: 1 } : L; }
let tnMeshH = () => null;   // the drawn mountain sheet's height at (x, z), set once it's built, so you walk on what you see
// the trail from the cave's balcony up the canyon wall to the lookout, and the lookout itself; both are laid out once the mountains are built
const TN_TRAIL = { P: [], hw: 1.1 }, TN_LOOK = { x: 0, z: 0, y: -99, h: 0, w: 8, d: 5, ex: 0, ez: 0 };
const TN_LOOK_SPOT = () => ({ x: TN_FALL.x - 45, z: TN_FALL.z + 35 });   // where the lookout stands: on the canyon's west rim, south-west of the falls
function tnTrailNear(x, z) {   // the nearest point of the trail: its distance, height, and whether (x, z) is on the side where the ledge drops away
  const P = TN_TRAIL.P; if (!P.length) return null; let best = null;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], bx = b.x - a.x, bz = b.z - a.z, L2 = bx * bx + bz * bz || 1;
    const u = THREE.MathUtils.clamp(((x - a.x) * bx + (z - a.z) * bz) / L2, 0, 1), ex = x - a.x - bx * u, ez = z - a.z - bz * u, d = Math.hypot(ex, ez);
    if (!best || d < best.d) best = { d, y: a.y + (b.y - a.y) * u, edge: (a.edge || b.edge) && (Math.sign(-ex * bz + ez * bx) || 1) === a.dn }; }
  return best;
}
function tnTrailAt(x, z) { const n = tnTrailNear(x, z); return n && n.d < TN_TRAIL.hw ? n.y : null; }   // the trail's height under (x, z), or null
function tnLookLocal(x, z) { const L = TN_LOOK, dx = x - L.x, dz = z - L.z; return { u: dx * Math.sin(L.h) + dz * Math.cos(L.h), v: dx * Math.cos(L.h) - dz * Math.sin(L.h) }; }   // u toward the falls
const tnOnLook = (x, z, pad) => { const q = tnLookLocal(x, z); return Math.abs(q.u) < TN_LOOK.d / 2 + pad && Math.abs(q.v) < TN_LOOK.w / 2 + pad; };
// lay out the passage's mouth, the lookout and the trail from the mountains as they stand, so the ledge can be cut before they're built
{ const C = TN_CAVE, F = TN_FALL, Lk = TN_LOOK, raw = (x, z) => Math.max(tnLandRaw(x, z).h, WATER_Y);
  { let o = C.o0; while (o > C.o0 - 60) { const w = tnW(C.cs, o); if (raw(w.x, w.z) < 0) break; o -= 0.25; } C.face = C.mouth = C.E = o; }   // east along the passage until the wall drops below its floor (mouth and E are set from the drawn sheet later)
  Object.assign(Lk, TN_LOOK_SPOT());
  Lk.h = Math.atan2(F.x + 2 - Lk.x, F.z + 4 - Lk.z);   // facing the middle of the falls
  const toW = (u, v) => ({ x: Lk.x + Math.sin(Lk.h) * u + Math.cos(Lk.h) * v, z: Lk.z + Math.cos(Lk.h) * u - Math.sin(Lk.h) * v });
  let top = -99; for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) { const q = toW(u * Lk.d / 2, v * Lk.w / 2); top = Math.max(top, raw(q.x, q.z)); }
  Lk.y = top + 0.6;
  const e = toW(-Lk.d / 2 - 0.2, 0); Lk.ex = e.x; Lk.ez = e.z;   // the trail comes in at the back, uphill side
  // from the balcony's north end, a short way north along the canyon wall, then west into the mountain, a hairpin, back east and round to
  // the lookout's back: a winding path cut down into the rock, climbing steadily the whole way
  const st0 = tnW(C.cs - C.balW - 0.2, C.face - 2), bk = toW(-Lk.d / 2 - 4, 0), pts = [{ x: st0.x, z: st0.z }];
  let x = st0.x, z = st0.z, h = Math.PI;   // heading north; (sin h, cos h) as everywhere else
  const go = () => { x += Math.sin(h); z += Math.cos(h); pts.push({ x, z }); };
  const line = L => { for (let i = 0; i < Math.round(L); i++) go(); };
  const arc = (R, turn) => { const n = Math.ceil(Math.abs(turn) * R), dh = turn / n; for (let i = 0; i < n; i++) { h += dh / 2; go(); h += dh / 2; } };
  const toward = (tx, tz, R) => { for (let k = 0; k < 200; k++) { const want = Math.atan2(tx - x, tz - z); let d = want - h; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) < 1 / R) break; h += Math.sign(d) / R; go(); }
    const L = Math.hypot(tx - x, tz - z), n = Math.max(1, Math.round(L)), x0 = x, z0 = z; for (let i = 1; i <= n; i++) { x = x0 + (tx - x0) * i / n; z = z0 + (tz - z0) * i / n; pts.push({ x, z }); } h = Math.atan2(tx - x0, tz - z0); };
  line(10); arc(8, Math.PI / 2); line(Math.max(5, x - C.x - 21)); arc(8, -Math.PI); line(4); toward(bk.x, bk.z, 10); toward(e.x, e.z, 0.5);
  // Keep the hairpin east of the rail tunnel to preserve its rock cover.
  // A steady climb from the balcony to the lookout
  const n = pts.length, cum = [0]; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L;
    p.y = Lk.y * cum[i] / cum[n - 1];
    const r1 = raw(p.x + nx * 5, p.z + nz * 5), r0 = raw(p.x - nx * 5, p.z - nz * 5);
    p.dn = Math.min(r0, r1) > p.y + 1 ? 0 : r1 < r0 ? 1 : -1;   // which side the ground falls away on (0: rock rises both sides, in a cutting)
    p.edge = p.dn !== 0 && p.y - Math.min(r0, r1) > 1.5; });
  TN_TRAIL.P = pts;
  const xs = pts.map(p => p.x), zs = pts.map(p => p.z);
  TN_LEDGE = { pts, x0: Math.min(...xs) - 14, x1: Math.max(...xs) + 14, z0: Math.min(...zs) - 14, z1: Math.max(...zs) + 14 }; }
// walking: the deck along the route, chosen by the height you're at so the deep part is only underfoot once you're in the tunnel
const tnGrid = (() => { const G = new Map(), key = (i, j) => i * 4096 + j;
  TN_ROUTE.pts.forEach(p => { const i0 = Math.floor(p.x / 8), j0 = Math.floor(p.z / 8);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = key(i0 + a, j0 + b); let L = G.get(k); if (!L) G.set(k, L = []); L.push(p); } });
  return (x, z) => G.get(key(Math.floor(x / 8), Math.floor(z / 8))) || null; })();
function tnDeck(x, z) {   // {y, o, s} of the deck under (x, z), or null
  const L = tnGrid(x, z); if (!L) return null; let best = null;
  for (const p of L) { const dx = x - p.x, dz = z - p.z, along = dx * Math.sin(p.h) + dz * Math.cos(p.h); if (Math.abs(along) > 0.6) continue;
    const o = -(dx * Math.cos(p.h) - dz * Math.sin(p.h)); if (Math.abs(o) > TN.hw - 0.3) continue;
    const y = p.y + along * p.g; if (!best || Math.abs(y - walk.y) < Math.abs(best.y - walk.y)) best = { y, o, s: p.s + along }; }
  return best;
}
// the road lane for the Model 3: the causeway out from the ring, the lane past Mimico, down the ramp, through the glass and the rock to the cave.
// The deck's height under (x, z), or null off the lane; y0 picks the nearer deck where two could be in reach
function tnRoad(x, z, y0 = 0) {
  if (y0 > -3 && tnInCave(x, z) === 1) { const q = tnLoc(x, z), C = TN_CAVE;   // the cave station's hall: room to turn round, clear of the rail and the platform
    if (q.o > C.o0 + 2 && q.o < TN_O.lane1 + 0.05 && q.s > C.s0 + 1.5 && q.s < C.s1 - 1.5) return 0; }
  const L = tnGrid(x, z); if (!L) return null; const m = TN_ROUTE.m; let best = null;
  for (const p of L) { const dx = x - p.x, dz = z - p.z, along = dx * Math.sin(p.h) + dz * Math.cos(p.h); if (Math.abs(along) > 0.6) continue;
    const s = p.s + along, o = -(dx * Math.cos(p.h) - dz * Math.sin(p.h));
    if (s > m.end - 2.2) continue;
    if (s < m.st ? o < TN_RD.c - 2.4 || o > TN_RD.c + 2.4 : o < TN_O.lane0 + 0.05 || o > TN_O.lane1 + 0.05) continue;
    const y = p.y + along * p.g; if (!best || Math.abs(y - y0) < Math.abs(best - y0)) best = y; }
  return best;
}
function tnGround(x, z) {   // null where this part of the map has nothing to stand on
  { const cf = tnCarFloor(x, z); if (cf !== null) return cf; }   // aboard the GO train
  const tr = tnTrailAt(x, z); if (tr !== null && walk.y > tr - 4) return tr;   // the trail, unless you are deep under it in the rock
  const onPlat = (s, o, s0, s1) => s > s0 && s < s1 && Math.abs(o - TN_O.plat) < 1.25;   // the shuttle's platforms stand 0.6 up
  { const C = TN_CAVE, cz = tnInCave(x, z); if (cz === 3 && Math.abs(tnLoc(x, z).s - C.cs) > C.cw - 0.3) { const h = tnMeshH(x, z); if (h !== null && h > 0.35) return h; } }   // on the rock where the balcony runs into the cliff
  if (walk.y < (tnInCave(x, z) === 2 ? TN_CAVE.ch + 0.1 : 6) && tnInCave(x, z)) { const q = tnLoc(x, z), m = TN_ROUTE.m; return onPlat(q.s, q.o, m.p1 + 8, m.p1 + 20) ? 0.6 : 0; }   // the cave's floor, its passage and the balcony
  const Ld = tnOnLand(x, z, 0);
  if (Ld && onPlat(Ld.s, Ld.o, TN_ROUTE.m.pl0, TN_ROUTE.m.pl1)) return 0.6;
  if (Ld) return Ld.L.cut && Math.abs(Ld.o) < TN.tw && Ld.s > Ld.L.c0 && Ld.s < Ld.L.c1 ? tnAt(Ld.s).y : 0;   // on the land, or down in its cut
  if (tnOnLook(x, z, 0)) return TN_LOOK.y;
  const d = tnDeck(x, z);
  if (d && (d.s > TN_ROUTE.m.port ? walk.y < d.y + 4 : d.y > WATER_Y - 1 || walk.y < WATER_Y - 0.5)) return d.y;   // in the rock, only once you're down in it
  if (x < TN_MT.x1 && z > TN_MT.z0) { const L = tnLand(x, z); if (L.k === 1) { const h = tnMeshH(x, z) ?? L.h; if (h > WATER_Y + 0.25) return h; } }
  return null;
}
const tnTrain = { s: 0, x: 0, z: 0, y: 0, h: 0, p: 0, len: 9, hw: 1.45, door: 0, leaves: [], aboard: false };
// the GO car's own frame: lx across (+x away from the platforms), lz along (+z the way it heads out to the falls), y up from the rail tops.
// fl: its floor; win: the lower windows' middles; doors: the doorways' middles (dhw either side); rows: seat rows and the way each faces;
// scr: the glass screens; pole: the poles by the vestibules
const TN_CAR = { fl: 0.35, win: [-1.85, -0.62, 0.62, 1.85], doors: [-3.35, 3.35], dhw: 0.5, rows: [[-1.7, 1], [-0.3, -1], [0.3, 1], [1.7, -1]], scr: 2.72, poleX: 0.33, poleZ: 2.86 };
const tnCarLocal = (x, z) => { const T = tnTrain, dx = x - T.x, dz = z - T.z, c = Math.cos(T.h), sn = Math.sin(T.h); return { lx: dx * c - dz * sn, lz: dx * sn + dz * c }; };
const tnCarWorld = (lx, lz) => { const T = tnTrain, c = Math.cos(T.h), sn = Math.sin(T.h); return [T.x + lx * c + lz * sn, T.z - lx * sn + lz * c]; };
const tnCarFloorY = lz => tnTrain.y + TN_CAR.fl * Math.cos(tnTrain.p) + lz * Math.sin(tnTrain.p);
const tnCarDoorGap = L => tnTrain.door > 0.9 && L.lx < 0 && TN_CAR.doors.some(c => Math.abs(L.lz - c) < TN_CAR.dhw - 0.08);
function tnCarFloor(x, z) {   // the car's floor under (x, z), or null: inside it, or on the step across to the platform while its doors are open
  const T = tnTrain; if (walk.y < T.y - 1.2 || walk.y > T.y + 2.6) return null;
  const L = tnCarLocal(x, z); if (Math.abs(L.lz) > T.len / 2 - 0.2) return null;
  if (Math.abs(L.lx) < T.hw - 0.17 || (tnCarDoorGap(L) && L.lx > -T.hw - 0.4)) return tnCarFloorY(L.lz);
  return null;
}
function tnCarInside(x, z, pad = 0) { const T = tnTrain, L = tnCarLocal(x, z); return Math.abs(L.lx) < T.hw - 0.17 + pad && Math.abs(L.lz) < T.len / 2 - 0.22 + pad && walk.y > T.y - 0.5 && walk.y < T.y + 2; }
function tnCarHit(L) {   // the seats, the glass screens and the poles, inside the car
  const a = Math.abs(L.lx), z = Math.abs(L.lz);
  if (a > 0.36 && (z < 2.0 || Math.abs(z - TN_CAR.scr) < 0.1)) return true;
  return Math.hypot(a - TN_CAR.poleX, z - TN_CAR.poleZ) < 0.1;
}
function tnCarBlocked(x, z) {   // null when the car has nothing to do with this step; otherwise whether it's blocked
  const T = tnTrain; if (Math.abs(walk.y - T.y) > 3) return null;
  const A = tnCarLocal(x, z), C = tnCarLocal(walker.position.x, walker.position.z);
  const foot = L => Math.abs(L.lx) < T.hw + 0.05 && Math.abs(L.lz) < T.len / 2 + 0.3, inner = L => Math.abs(L.lx) < T.hw - 0.17 && Math.abs(L.lz) < T.len / 2 - 0.22;
  if (!foot(A) && !foot(C)) return null;
  if (foot(A) && !inner(A) && !tnCarDoorGap(A)) return true;                        // its sides and ends, but for an open doorway
  if (inner(A) !== inner(C) && !tnCarDoorGap(A) && !tnCarDoorGap(C)) return true;   // no stepping through a wall
  return inner(A) && tnCarHit(A);
}
// the GO car's seats: places that move with the train; E or Interact by an open door or anywhere aboard takes the nearest free one
const TN_SEATS = [];
for (const sg of [-1, 1]) for (const [rz, f] of TN_CAR.rows) for (const dx of [-0.22, 0.22]) TN_SEATS.push({ lx: sg * 0.815 + dx, lz: rz + f * 0.06, sg, f, x: 0, y: 0, z: 0, face: 0, out: 0, who: null, go: true });
function tnSeatsPlace() {   // where each seat is now, in the world
  const T = tnTrain, c = Math.cos(T.h), sn = Math.sin(T.h);
  for (const st of TN_SEATS) { const [x, z] = tnCarWorld(st.lx, st.lz); st.x = x; st.z = z; st.y = tnCarFloorY(st.lz); st.face = T.h + (st.f < 0 ? Math.PI : 0); st.out = Math.atan2(-st.sg * c, st.sg * sn); }
}
function tnSeatNear() {   // the seat to take: aboard, or standing by an open door on the platform
  const T = tnTrain, p = walker.position; if (!walk.on || walk.sit || Math.abs(walk.y - T.y) > 1.2) return null;
  const L = tnCarLocal(p.x, p.z), aboard = tnCarInside(p.x, p.z), atDoor = T.door > 0.5 && L.lx < 0 && L.lx > -T.hw - 1.8 && TN_CAR.doors.some(c => Math.abs(L.lz - c) < 1.1);
  if (!aboard && !atDoor) return null;
  let best = null, bd = Infinity;
  for (const st of TN_SEATS) { if (st.who) continue; const d = Math.hypot(L.lx - st.lx, L.lz - st.lz); if (d < bd) { bd = d; best = st; } }
  return best;
}
function tnCarCam(camW, camT) {   // aboard: keep the camera inside the car, drawing it in toward you along its own line
  const inC = v => { const L = tnCarLocal(v.x, v.z), f = tnCarFloorY(L.lz); return Math.abs(L.lx) < tnTrain.hw - 0.25 && Math.abs(L.lz) < tnTrain.len / 2 - 0.3 && v.y > f + 0.25 && v.y < f + 1.8; };
  const d = camW.distanceTo(camT); if (d > 1.7) camW.lerp(camT, 1 - 1.7 / d);
  for (let i = 0; i < 14 && !inC(camW); i++) camW.lerp(camT, 0.25);
  if (!inC(camW)) camW.copy(camT);
}
function tnOnBar(x, z) {   // over the low barrier down the middle of the deck (with a little room round it), on the deck's own level
  const d = tnDeck(x, z), m = TN_ROUTE.m; if (!d || Math.abs(walk.y - d.y) > 0.6) return false;
  return d.s > m.pl0 - 1 && d.s < m.p1 + 21 && d.o > TN_O.lane1 - 0.2 && d.o < TN_O.bar + 0.25 + 0.2;
}
function tnBlocked(x, z) {   // the shuttle car, the rails round the cut, the edges of the cave, the balcony's and the trail's rails, and the lookout's rail
  if (z > TN_MT.z0 && tnGarden(x,z) < TN_GUARD.radius + 0.15 && walk.y > -1) return true;
  { const cb = tnCarBlocked(x, z); if (cb !== null) return cb; }   // the GO car: its walls, its open doorways, its seats
  { const sp = TN_SC.spot; if (sp && Math.abs(walk.y - sp.y) < 1.5 && Math.hypot(x - sp.px, z - sp.pz) < 0.3) return true; }   // the cave's Supercharger post
  if (walk.jy < 0.85 && tnOnBar(x, z) && !tnOnBar(walker.position.x, walker.position.z)) return true;   // the barrier between the road and the rail: jump to get over it
  if (Math.abs(walk.y - TN_LOOK.y) < 1.5 && tnOnLook(x, z, 0.45) && !tnOnLook(x, z, -0.05) && Math.hypot(x - TN_LOOK.ex, z - TN_LOOK.ez) > 1.4) return true;   // the lookout's rail, open where the trail comes in
  { const t1 = tnTrailNear(x, z), t0 = tnTrailNear(walker.position.x, walker.position.z);   // off the trail into the rock where it's cut into the mountain
    if (t0 && t1 && t0.d < TN_TRAIL.hw && t1.d >= TN_TRAIL.hw && Math.abs(walk.y - t0.y) < 1) { const h = tnMeshH(x, z); if (h !== null && h > walk.y + 0.6) return true; } }
  { const C = TN_CAVE, q = tnLoc(x, z); if (walk.y > C.ch - 0.5 && walk.y < 30 && Math.abs(q.s - C.cs) < C.cw + 0.2 && q.o > C.mouth - 0.5 && q.o < C.crown + 0.3) return true; }   // no stepping off the rock above into the tube's mouth
  if (walk.y < 4 && walk.y > -1.5) {
    const C = TN_CAVE, q = tnLoc(x, z), tn = tnTrailNear(x, z), onTr = tn && tn.d < TN_TRAIL.hw;
    if (!onTr && !tnInCave(x, z) && tnInCave(x, z, 0.45) && !(q.s < C.s0 + 0.5 && Math.abs(q.o) < TN.hw)) return true;   // the cave's walls, the passage's sides and the balcony's rail
    if (!onTr && tnInCave(x, z) === 3 && Math.abs(q.s - C.cs) > C.cw - 0.3) { const h = tnMeshH(x, z); if (h !== null && h > walk.y + 0.35) return true; }   // where the balcony runs into the cliff, the rock (the tube's mouth aside)
    if (tn && !onTr && tn.edge && tn.d < TN_TRAIL.hw + 0.6 && Math.abs(walk.y - tn.y) < 1.2 && !tnInCave(x, z) && !tnOnLook(x, z, 0)) return true;   // the boardwalk's rail
  } else { const tn = tnTrailNear(x, z);
    if (tn && tn.edge && tn.d > TN_TRAIL.hw - 0.05 && tn.d < TN_TRAIL.hw + 0.6 && Math.abs(walk.y - tn.y) < 1.2 && !tnOnLook(x, z, 0)) return true; }
  return tnCliff(x, z);
}
// an invisible wall at the mountains' cliff edges: walking on the open slope, a step toward a drop of more than a couple of metres
// (down the canyon wall, or off into the water) is stopped. The trail, the lookout and the cave are left to their own rails.
const tnMtH = (x, z) => { if (x >= TN_MT.x1 || z <= TN_MT.z0 || tnLand(x, z).k !== 1) return null; const h = tnMeshH(x, z); if (h === null) return null;
  const t = tnTrailNear(x, z); if (t && t.d < TN_TRAIL.hw + 0.02 && h > t.y) return t.y;   // down in the trail's cutting, the path is the ground
  return Math.max(h, WATER_Y); };
function tnCliff(x, z) {
  if (god.on || walk.ride || walk.sit) return false;
  const wx = walker.position.x, wz = walker.position.z, h0 = tnMtH(wx, wz), g0 = tnGround(wx, wz); if (h0 === null || g0 === null || Math.abs(g0 - h0) > 0.05) return false;   // only off the slope itself
  const t = tnTrailNear(x, z); if (t && t.d < TN_TRAIL.hw && Math.abs(walk.y - t.y) < 1.5) return false;
  const cz = tnInCave(x, z, 0.3), rk = cz === 3 && Math.abs(tnLoc(x, z).s - TN_CAVE.cs) > TN_CAVE.cw - 0.3 && (tnMeshH(x, z) ?? -9) > 0.35;   // rk: on the rock beside the balcony, where the slope's own rule holds
  if (tnOnLook(x, z, 0) || (cz && !rk && (cz !== 2 || walk.y < TN_CAVE.ch + 0.5))) { const gt = tnGround(x, z); if (gt === null || gt > walk.y - 2.2) return false; return true; }   // (up on the rock over the passage, the slope's own rule holds)   // stepping onto the balcony or the mouth apron is fine, dropping onto it from the rock above is not
  let dx = x - wx, dz = z - wz; const L = Math.hypot(dx, dz); if (L < 1e-6) return false; dx /= L; dz /= L;
  for (const k of [0, 0.7, 1.4]) { const px = x + dx * k, pz = z + dz * k, tp = tnTrailNear(px, pz);
    if (tp && tp.d < TN_TRAIL.hw + 0.3 && Math.abs(walk.y - tp.y) < 2.2) return false;   // stepping down onto the trail is fine
    const h = tnMtH(px, pz); if (h !== null && (h < h0 - 2.2 || (h < WATER_Y + 0.3 && h0 > WATER_Y + 0.8))) return true; }   // no dropping off a ledge, and no stepping down the bank into the river   // measured from the ground underfoot, so it holds while you're stepping down too
  return false;
}
// the camera in the glass tube, the rock tunnel and the cave: the glass, the rock, the vault and the passage's ceiling stop it
function tnCamZone(x, z) { if (walk.y > 6 || walk.y < -16) return false; if (tnInCave(x, z, 0.3)) return true;
  const d = tnDeck(x, z); if (d && d.s > TN_LAND[1].c0 && d.s <= TN_ROUTE.m.a - 0.5 && walk.y < -0.6 && Math.abs(walk.y - d.y) < 3) return true;   // down in the open cut: its walls stop it
  return !!d && d.s > TN_ROUTE.m.a - 0.5 && d.s < TN_CAVE.s0 + 0.5 && Math.abs(walk.y - d.y) < 3; }
function tnRouteNear(x, z) {   // the nearest point of the route here: {s, o, y}, or null
  const L = tnGrid(x, z); if (!L) return null; let best = null, bd = Infinity;
  for (const p of L) { const dx = x - p.x, dz = z - p.z, along = dx * Math.sin(p.h) + dz * Math.cos(p.h), o = -(dx * Math.cos(p.h) - dz * Math.sin(p.h));
    if (Math.abs(along) > 0.6) continue; const y = p.y + along * p.g, k = Math.abs(o) + Math.abs(y - walk.y) * 0.5; if (k < bd) { bd = k; best = { s: p.s + along, o, y }; } }
  return best;
}
function tnCamOK(x, y, z) {
  const C = TN_CAVE, m = TN_ROUTE.m, q = tnLoc(x, z), c = tnInCave(x, z, -0.3);
  if (c === 1) return y > 0.15 && y < tnVaultY(q.o) - 0.35;
  if (c === 2 || c === 3) { if (y <= 0.15) return false; const u = Math.abs(q.s - C.cs);
    if (u < C.cw - 0.45 && y < tnTubeTop(u + 0.45) - 0.45) return true;   // inside the tube, far enough off its walls that the near plane never cuts through them
    const h = tnMeshH(x, z); return h === null || y > h + 0.2; }   // or out in the open air over the balcony, not into the rock round the mouth
  const r = tnRouteNear(x, z);
  if (r && r.s > m.a - 0.5 && r.s < C.s0 + 0.35 && Math.abs(r.o) < TN.hw - 0.3)   // inside the glass or the rock tunnel, under its round roof
    return y > r.y + 0.15 && y < r.y + TN.cy + Math.sqrt(Math.max(0, TN.R * TN.R - r.o * r.o)) - 0.35;
  if (r && r.s <= m.a - 0.5 && r.s > TN_LAND[1].c0) return Math.abs(r.o) < TN.tw - 0.25 ? y > r.y + 0.15 : y > 0.6;   // in the open cut: between its walls, or up over the ground beside it
  { const k = tnInCave(x, z, 0.3); if (k === 1 || k === 2) return false; }   // in the rock round the hall and the passage
  if (r && r.s > m.a - 0.5 && r.s < C.s0 + 1 && Math.abs(r.o) < TN.hw + 1.5) return false;   // through the glass or into the rock
  const h = tnMeshH(x, z); return h === null || y > h + 0.2;   // outside: only in the open air over the mountain
}
function tnCamClip(camW, camT) {
  { const C = TN_CAVE, q = tnLoc(camT.x, camT.z), c = tnInCave(camT.x, camT.z), u = q.s - C.cs;   // in the tube, measure from a point in its safe core, so walking along its wall still keeps the camera in
    if ((c === 2 || c === 3) && Math.abs(u) < C.cw && camT.y < tnTubeTop(u) && q.o > C.mouth - 0.2) {
      const uc = THREE.MathUtils.clamp(u, -(C.cw - 0.5), C.cw - 0.5), w = tnW(C.cs + uc, q.o);
      camT = { x: w.x, y: THREE.MathUtils.clamp(camT.y, 0.4, tnTubeTop(Math.abs(uc) + 0.45) - 0.5), z: w.z };
      const qw = tnLoc(camW.x, camW.z);   // and the camera itself, where it's still along the tube, slides back off the walls and down from the roof
      if (qw.o > C.mouth && qw.o < C.o0 - 0.5) { const uw = THREE.MathUtils.clamp(qw.s - C.cs, -(C.cw - 0.5), C.cw - 0.5), ww = tnW(C.cs + uw, qw.o);
        camW.set(ww.x, THREE.MathUtils.clamp(camW.y, 0.4, tnTubeTop(Math.abs(uw) + 0.45) - 0.5), ww.z); } } }
  if (!tnCamOK(camT.x, camT.y, camT.z)) return;
  const vx = camW.x - camT.x, vy = camW.y - camT.y, vz = camW.z - camT.z, len = Math.hypot(vx, vy, vz) || 1, n = Math.min(160, Math.ceil(len / 0.1));
  let fw = 1; for (let i = 1; i <= n; i++) { const f = i / n; if (!tnCamOK(camT.x + vx * f, camT.y + vy * f, camT.z + vz * f)) { fw = Math.max(0, f - 0.15 / len); break; } }
  if (fw < 1) { fw = Math.max(fw, Math.min(1, 0.2 / len)); camW.set(camT.x + vx * fw, camT.y + vy * fw, camT.z + vz * fw); }
}
function tnCeil(x, z) {   // under the glass and the rock: keep the camera inside the tube, the hall and the passage
  if (tnCarInside(x, z)) return tnCarFloorY(tnCarLocal(x, z).lz) + 1.87;   // under the car's ceiling
  if (walk.y < 6) { const c = tnInCave(x, z); if (c === 1) return tnVaultY(tnLoc(x, z).o) - 0.6; if (c === 2 || c === 3) { const C = TN_CAVE, u = Math.abs(tnLoc(x, z).s - C.cs), h = c === 3 ? tnMeshH(x, z) : 99;
      return u < C.cw && h !== null && h > 0.5 ? Math.max(1.9, tnTubeTop(u) - 0.6) : 0; } }
  const d = tnDeck(x, z); if (!d || d.s < TN_ROUTE.m.a - 0.3 || d.s > TN_ROUTE.m.c0 + 0.3) return 0;
  if (Math.abs(walk.y - d.y) > 3) return 0;
  return d.y + TN.cy + Math.sqrt(Math.max(1, TN.R * TN.R - d.o * d.o)) - 0.6;
}
// the lake is cut away over the open cut, and over the canyon below the falls
// the lake's swell dies away toward the approach to the falls, so the approach meets a still lake
function TN_WAVE_DAMP_GLSL() { const f = v => v.toFixed(3), F = TN_FALL;
  return `{ vec2 bd = max(abs(wp - vec2(${f(F.x)}, ${f((TN_APP.z0 + F.z + 2) / 2)})) - vec2(${f(F.hw + 2)}, ${f((F.z + 2 - TN_APP.z0) / 2)}), 0.0);
    h *= smoothstep(2.0, 45.0, length(bd)); }`; }
function TN_WATER_GLSL() {
  const f = v => v.toFixed(3);
  const cut = L => { const A = tnAt(L.c0), B = tnAt(L.c1);
    return `{ vec2 a = vec2(${f(A.x)}, ${f(A.z)}), ba = vec2(${f(B.x - A.x)}, ${f(B.z - A.z)}); float u = dot(vWP.xz - a, ba) / dot(ba, ba);
      if (u > 0.0 && u < 1.0 && length(vWP.xz - a - ba * u) < ${f(TN.tw + 0.05)}) discard; }`; };
  const R = TN_RIV.P, F = TN_FALL, RA = tnAt(TN_ROUTE.m.port + 0.6), RB = tnAt(TN_ROUTE.m.c0 + 0.5);
  let riv = ''; for (let i = 0; i < R.length - 1; i++) riv += `\n      { vec2 a = vec2(${f(R[i].x)}, ${f(R[i].z)}), ba = vec2(${f(R[i + 1].x - R[i].x)}, ${f(R[i + 1].z - R[i].z)}); float u = clamp(dot(vWP.xz - a, ba) / dot(ba, ba), 0.0, 1.0); rd = min(rd, length(vWP.xz - a - ba * u)); }`;
  return `
  // Keep the unbroken lake beyond the model cutoff.
  if (cutouts > .5 && !beyondRange(distance(vWP, cameraPosition))) {
  if (vWP.x < -54.0 && vWP.z > ${f(TN.z - 30)} && vWP.z < ${f(TN.z + 30)}) {
    ${cut(TN_LAND[1])}
  }
  { vec2 a = vec2(${f(RA.x)}, ${f(RA.z)}), ba = vec2(${f(RB.x - RA.x)}, ${f(RB.z - RA.z)}); float u = dot(vWP.xz - a, ba) / dot(ba, ba);
    if (u > 0.0 && u < 1.0 && length(vWP.xz - a - ba * u) < ${f(TN.R + 0.6)}) discard; }   // inside the rock tunnel, where the climb crosses the lake's level
  { float ax = abs(vWP.x - ${f(F.x)}), edge = ${f(TN_APP.z0 + 10)} + 2.5 * sin(vWP.x * 0.37) + 1.5 * sin(vWP.x * 0.91 + 1.3);   // under the approach, from an uneven line where it's fully in
    if (vWP.z > edge && vWP.z < ${f(F.z + 2)} && ax < ${f(F.hw - 1)} + 3.0 * smoothstep(${f(F.z - 5)}, ${f(F.z - 3)}, vWP.z)) discard; }
  if (vWP.z > ${f(F.z - 0.4)} && vWP.x < ${f(TN_MT.x1)} && vWP.x > ${f(TN_MT.x0)} && vWP.z < ${f(TN_MT.z1)}) {
    float rd = 1e9;${riv}
    if (rd < ${f(TN_FALL.hw + 41)} - 17.0 * smoothstep(28.0,145.0,vWP.z - ${f(F.z)})) discard;
  }
  }`;
}
const water = new THREE.Mesh(wGeo, makeLakeMaterial());
water.frustumCulled = false; water.position.y = WATER_Y; water.userData.noCast = true; scene.add(water);
let tnFish = null, tnTrainG = null, tnScope = null, tnScopeEl = null;
const TN_SCOPES = [];
const TN_SCOPE = { y0: -0.12, y1: 0.2, p0: -0.05, p1: 0.09, fov: 7, f0: 1.5, f1: 22 };   // the coin telescopes: the lookout's, aimed at the city, and the balcony's, aimed up the canyon at the falls
const tnRnd = (() => { let q = 4421; return () => (q = q * 16807 % 2147483647) / 2147483647; })();
const tnHash = (i, j, k = 0) => { let h = Math.imul(i + 31, 374761393) ^ Math.imul(j + 17, 668265263) ^ Math.imul(k + 7, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
{
  const bins = new Map(), G = new THREE.Group(); scene.add(G);
  const DS = { side: THREE.DoubleSide };
  const conc = M(0xb3ada2, { roughness: 0.9, ...DS }), steel = M(0x3e4b55, { metalness: 0.5, roughness: 0.55 }), white = M(0xf2f2ee, DS);
  const asph = M(0x3a3d44, { roughness: 0.9, ...DS }), railM = M(0x9aa0a8, { metalness: 0.7, roughness: 0.35, ...DS }), ballast = M(0x4a4742, { roughness: 1, ...DS });
  const wood = M(0x9b6a43, { emissive:0x4a2e1d,roughness: 0.9, ...DS }), dirt = M(0xce9d66, { emissive:0x665035,roughness: 1, ...DS });
  const rock = M(0x796271, { flatShading: true, roughness: 1, ...DS, emissive: 0x382839, emissiveIntensity: 1 }), cfloor = M(0x77726a, { roughness: 0.95, ...DS, emissive: 0x15120d, emissiveIntensity: 1 });
  const strip = glow(0xbfe6ff, 2.2), cyan = glow(0x7fe6ff, 1.8), yel = glow(0xffd35a, 1.4), warm = glow(0xffd08a, 1.7);
  strip.side = cyan.side = yel.side = warm.side = THREE.DoubleSide;
  const P = TN_ROUTE.pts, m = TN_ROUTE.m, C = TN_CAVE;
  const D = P.filter((p, i) => i % 2 === 0 || i === P.length - 1);   // every other point, for the long strips (the walking uses every point)
  const inTube = p => p.s > m.a - 0.5 && p.s < m.c0 + 0.5, onDeck = p => p.s > m.p0 - 0.6 && p.s < m.p1 + 0.6, railed = p => p.s > m.pl0 - 1 && p.s < m.p1 + 21;
  const L3 = (p, o, y) => [p.x - Math.cos(p.h) * o, y, p.z + Math.sin(p.h) * o];
  const geoOf = arr => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); return g; };
  // a ribbon along the route between offsets a and b from its middle (positive is to the right), its top at the deck + dy, th thick
  const ribbon = (Q, a, b, dy, th, mTop, mSide, keep = () => true) => {
    const tp = [], sd = [];
    for (let i = 0; i < Q.length - 1; i++) {
      const p = Q[i], q = Q[i + 1]; if (!keep(p, i)) continue;
      const yp = p.y + dy, yq = q.y + dy;
      const A = L3(p, a, yp), B = L3(p, b, yp), C2 = L3(q, b, yq), D2 = L3(q, a, yq);
      tp.push(...A, ...B, ...C2, ...A, ...C2, ...D2);
      if (th > 0) { const A2 = L3(p, a, yp - th), B2 = L3(p, b, yp - th), C3 = L3(q, b, yq - th), D3 = L3(q, a, yq - th);
        sd.push(...A, ...D2, ...D3, ...A, ...D3, ...A2, ...B, ...B2, ...C3, ...B, ...C3, ...C2, ...A2, ...D3, ...C3, ...A2, ...C3, ...B2);
        // close the slab's ends where a run of it starts or stops, both ways round so they show from either side
        const cap = (P1, P2, P3, P4) => sd.push(...P1, ...P2, ...P3, ...P1, ...P3, ...P4, ...P1, ...P3, ...P2, ...P1, ...P4, ...P3);
        if (i === 0 || !keep(Q[i - 1], i - 1)) cap(A, B, B2, A2);
        if (i === Q.length - 2 || !keep(Q[i + 1], i + 1)) cap(D2, C2, C3, D3); }
    }
    for (const [arr, mm] of [[tp, mTop], [sd, mSide || mTop]]) if (arr.length) binAdd(bins, geoOf(arr), mm, _m4.identity());
  };
  // an upright wall along the route at offset o, from y0(p) up to y1(p)
  const wallRib = (Q, o, y0, y1, mat) => { const pos = [];
    for (let i = 0; i < Q.length - 1; i++) { const p = Q[i], q = Q[i + 1], A = L3(p, o, y0(p)), B = L3(p, o, y1(p)), C2 = L3(q, o, y1(q)), D2 = L3(q, o, y0(q)); pos.push(...A, ...B, ...C2, ...A, ...C2, ...D2); }
    if (pos.length) binAdd(bins, geoOf(pos), mat, _m4.identity()); };
  const sub = (s0, s1, Q = D) => { const r = Q.filter(p => p.s >= s0 && p.s <= s1); if (r.length && r[0].s > s0 + 0.01) r.unshift({ ...tnAt(s0), s: s0 }); if (r.length && r[r.length - 1].s < s1 - 0.01) r.push({ ...tnAt(s1), s: s1 }); return r; };
  const level = Q => Q.map(p => ({ ...p, y: 0 }));
  const beam = (a, b, t, mat) => { const dv = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = dv.length(); if (L < 0.01) return;
    binAdd(bins, new THREE.BoxGeometry(t, L, t), mat, _m4.compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new THREE.Quaternion().setFromUnitVectors(_Y, dv.normalize()), _s)); };
  // a flat plate standing across the route at s (or across the passage), from a shape in (o, y): returned in world space
  const plateAt = (sh, s, depth, mat) => { const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 14 }), pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) { const o = pa.getX(i), y = pa.getY(i), e = pa.getZ(i) - depth / 2, w = tnLat(tnAt(s + e), o); pa.setXYZ(i, w.x, y, w.z); }
    g.computeVertexNormals(); binAdd(bins, g, mat, _m4.identity()); };
  const archHole = (y0, R = TN.R) => { const h = new THREE.Path(); h.moveTo(-R, y0 + 0.01); h.lineTo(R, y0 + 0.01); h.lineTo(R, y0 + TN.cy); h.absarc(0, y0 + TN.cy, R, 0, Math.PI, false); h.closePath(); return h; };
  // the two pieces of land: slabs like the islands; the station's has the open cut taken out of its far end
  for (const L of TN_LAND) {
    const R = L.R, u0 = L.a, u1 = L.b, w0 = -L.o1, w1 = -L.o0, t = TN.tw, sh = new THREE.Shape();
    sh.moveTo(u0 + R, w0); sh.absarc(u1 - R, w0 + R, R, -Math.PI / 2, 0, false);
    if (L.cut) { sh.lineTo(u1, -t); sh.lineTo(L.c0, -t); sh.lineTo(L.c0, t); sh.lineTo(u1, t); }
    sh.absarc(u1 - R, w1 - R, R, 0, Math.PI / 2, false); sh.absarc(u0 + R, w1 - R, R, Math.PI / 2, Math.PI, false);
    sh.absarc(u0 + R, w0 + R, R, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 6, bevelEnabled: false, curveSegments: 6 }), pa = g.attributes.position;
    const f = [Math.sin(L.h), Math.cos(L.h)], r = [-Math.cos(L.h), Math.sin(L.h)];
    for (let i = 0; i < pa.count; i++) { const u = pa.getX(i) - L.sf, w = pa.getY(i), y = pa.getZ(i) - 6 + L.top;
      pa.setXYZ(i, L.x + f[0] * u - r[0] * w, y, L.z + f[1] * u - r[1] * w); }
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, [slabTop, slabSide]); mesh.receiveShadow = true; G.add(mesh);
  }
  // the deck: concrete under it from the cut to the cave (thick, as it hangs in the water), the road lane, a barrier, the rail lane, light strips
  const roadEnd = p => p.s >= m.st - 0.01 && p.s < m.p1 + 24;
  ribbon(D, -TN.hw, TN.hw, 0, 1.4, conc, conc, onDeck);
  ribbon(D, TN_O.lane0, TN_O.lane1, 0.035, 0, asph, asph, roadEnd);
  ribbon(D, -TN.hw, TN_O.lane0, 0.15, 0.15, conc, conc, onDeck);                                                     // the walkway along the left wall
  for (const o of [TN_O.lane0 + 0.25, TN_O.lane1 - 0.25]) ribbon(D, o - 0.06, o + 0.06, 0.045, 0, white, white, p => p.s >= m.st - 0.01 && p.s < m.p1 + 23);
  ribbon(D, (TN_O.lane0 + TN_O.lane1) / 2 - 0.06, (TN_O.lane0 + TN_O.lane1) / 2 + 0.06, 0.045, 0, yel, yel, (p, i) => i % 2 < 1 && p.s >= m.st - 0.01 && p.s < m.p1 + 22);   // a dashed middle line
  ribbon(D, TN_O.lane1, TN_O.bar + 0.25, 0.9, 0.9, conc, conc, railed); ribbon(D, TN_O.bar - 0.05, TN_O.bar + 0.05, 0.92, 0, cyan, cyan, railed);   // the barrier, lit along its top
  ribbon(D, TN_O.bar + 0.25, TN.hw - 0.4, 0.05, 0, ballast, ballast, railed);
  for (const g of [-0.6, 0.6]) ribbon(D, TN_O.rail + g - 0.04, TN_O.rail + g + 0.04, 0.16, 0.12, railM, railM, railed);
  for (const o of [-TN.hw + 0.25, TN.hw - 0.3]) ribbon(D, o - 0.07, o + 0.07, 0.2, 0, strip, strip, inTube);              // edge strips on the deck
  // piers under the glass down to the lake bed, with a footing each, and small green lamps along the walkway marking the way out
  { const green = glow(0x6dff9a, 1.6);
    for (let s = m.a + 14; s < m.port - 10; s += 24) { const p = tnAt(s), top = p.y - 1.4, h = top - TN.bed;
      for (const o of [-TN.hw + 1.4, TN.hw - 1.4]) { const q = tnLat(p, o); bakeBox(bins, 1.2, h, 1.2, conc, q.x, TN.bed + h / 2, q.z, p.h); }
      bakeBox(bins, TN.hw * 2 + 1.2, 0.7, 2.6, conc, p.x, TN.bed + 0.35, p.z, p.h); bakeBox(bins, TN.hw * 2, 0.6, 1.4, conc, p.x, top - 0.3, p.z, p.h); }
    for (let s = m.a + 20; s < m.p1 - 4; s += 40) { const p = tnAt(s), q = tnLat(p, -TN.hw + 0.12); bakeBox(bins, 0.08, 0.22, 0.5, green, q.x, p.y + 0.9, q.z, p.h); } }
  // the road from the ring to the station, built like the ring: grass along each edge, asphalt between, a light strip along each side of it,
  // and a patch of asphalt over the ring's own outer grass where the two roads meet
  { const c = TN_RD.c, Q = level(sub(0, m.st, P)), J = [{ ...tnAt(0), x: tnAt(0).x + 1.02, s: -1.02, y: 0 }, { ...tnAt(0), y: 0 }];
    const ringGrass = M(0x86c46e, { roughness: 1, emissive: 0x1c2a14, emissiveIntensity: 1, ...DS });
    ribbon(Q, c - 2.5, c - 1.5, 0.06, 0, ringGrass); ribbon(Q, c + 1.5, c + 2.5, 0.06, 0, ringGrass); ribbon(Q, c - 1.5, c + 1.5, 0.035, 0, asph);
    ribbon(Q, c - 1.56, c - 1.44, 0.08, 0, strip); ribbon(Q, c + 1.44, c + 1.56, 0.08, 0, strip);
    ribbon(J, c - 1.5, c + 1.5, 0.075, 0, asph); }
  // the open cut: walls down to the deck, a kerb and a rail along each rim, and a headwall where the glass begins
  const fr = p => ({ r: new THREE.Vector3(-Math.cos(p.h), 0, Math.sin(p.h)), f: new THREE.Vector3(Math.sin(p.h), 0, Math.cos(p.h)) });
  for (const L of TN_LAND) { if (!L.cut) continue; const Q = sub(L.c0, L.c1, P), Q0 = level(Q);
    for (const sg of [-1, 1]) { wallRib(Q, sg * (TN.tw - 0.02), p => p.y - 1.4, () => 0.3, conc);
      ribbon(Q0, sg > 0 ? TN.tw : -TN.tw - 0.5, sg > 0 ? TN.tw + 0.5 : -TN.tw, 0.3, 0.3, conc);
 }
    const p = tnAt(m.a), t = TN.tw, y0 = p.y, sh = new THREE.Shape(); sh.moveTo(-t, y0 - 1.4); sh.lineTo(t, y0 - 1.4); sh.lineTo(t, 0.3); sh.lineTo(-t, 0.3); sh.closePath(); sh.holes.push(archHole(y0));
    plateAt(sh, m.a, 0.8, conc);
    // and round it, the end of the water's box: a concrete wall across its whole width, from the lake bed up to its lid, so from inside the
    // glass the tube runs into a solid end, not a headwall standing in open water
    { const S = TN.sw, w = new THREE.Shape(); w.moveTo(-S, TN.bed); w.lineTo(S, TN.bed); w.lineTo(S, TN.lid); w.lineTo(t, TN.lid); w.lineTo(t, y0 - 1.4); w.lineTo(-t, y0 - 1.4); w.lineTo(-t, TN.lid); w.lineTo(-S, TN.lid); w.closePath();
      plateAt(w, m.a, 0.8, conc); } }
  // steel portal rings where the glass begins and where it meets the rock
  for (const s of [m.a, m.port]) { const p = tnAt(s), { r, f } = fr(p); binAdd(bins, new THREE.TorusGeometry(TN.R + 0.15, 0.45, 5, 20, Math.PI), steel, _m4.makeBasis(r, _Y, f).setPosition(p.x, p.y + TN.cy, p.z)); }
  // the glass tube, swept along the route from the headwall to the portal, steel ribs every 8 m, and low walls from the deck up to the glass and the rock
  { const T = sub(m.a, m.port), N = 18, pos = [], idx = [];
    for (const p of T) { const { r } = fr(p); for (let k = 0; k <= N; k++) { const a = Math.PI * k / N, c = Math.cos(a) * TN.R, s = Math.sin(a) * TN.R + TN.cy;
      pos.push(p.x + r.x * c, p.y + s, p.z + r.z * c); } }
    for (let i = 0; i < T.length - 1; i++) for (let k = 0; k < N; k++) { const a = i * (N + 1) + k, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const glass = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xa8e4ff, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false, emissive: 0x0d2a38, emissiveIntensity: 1 }));
    glass.userData.noCast = true; glass.userData.merged = true; glass.renderOrder = 2; G.add(glass);
    const rib = new THREE.TorusGeometry(TN.R - 0.1, 0.13, 4, 18, Math.PI);
    for (let s = m.a + 4; s < m.port - 2; s += 8) { const p = tnAt(s), { r, f } = fr(p);
      binAdd(bins, rib, steel, _m4.makeBasis(r, _Y, f).setPosition(p.x, p.y + TN.cy, p.z)); }
    for (const sg of [-1, 1]) wallRib(sub(m.a, m.c0 + 0.3), sg * (TN.hw - 0.02), p => p.y - 1.4, p => p.y + TN.cy + 0.05, conc);
    for (const [o, dy, w] of [[0, TN.cy + TN.R - 0.22, 0.28], [TN.R * 0.7, TN.cy + TN.R * 0.7 - 0.2, 0.18], [-TN.R * 0.7, TN.cy + TN.R * 0.7 - 0.2, 0.18]])
      ribbon(T, o - w / 2, o + w / 2, dy, 0, cyan); }                                                                  // light lines along the roof
  // the rock tunnel: from the portal up to the cave, a rough rock vault over the deck, with warm lamps on its walls
  { const T = sub(m.port, m.c0 + 0.3), N = 10, pos = [];
    const V = (p, i, k) => { const a = Math.PI * k / N, j = k > 0 && k < N ? (tnHash(i, k, 3) - 0.5) * 0.6 : 0, R = TN.R + 0.05 + j, { r } = fr(p);
      return [p.x + r.x * Math.cos(a) * R, p.y + TN.cy + Math.sin(a) * R, p.z + r.z * Math.cos(a) * R]; };
    for (let i = 0; i < T.length - 1; i++) for (let k = 0; k < N; k++) { const A = V(T[i], i, k), B = V(T[i], i, k + 1), C2 = V(T[i + 1], i + 1, k + 1), D2 = V(T[i + 1], i + 1, k); pos.push(...A, ...B, ...C2, ...A, ...C2, ...D2); }
    binAdd(bins, geoOf(pos), rock, _m4.identity());
    for (let s = m.port + 6; s < m.c0 - 2; s += 10) for (const sg of [-1, 1]) { const p = tnAt(s), q = tnLat(p, sg * (TN.hw - 0.15)); bakeBox(bins, 0.25, 0.5, 1.2, warm, q.x, p.y + 2.2, q.z, p.h); } }
  // the water round the tube: a long box seen from inside, pale teal under the surface to dark at the bed. It's only drawn from inside,
  // so from above the lake it isn't there.
  { const pos = [], col = [], cTop = new THREE.Color(0x2b8fb3), cBot = new THREE.Color(0x041722), c = new THREE.Color();
    const T = sub(m.a, m.port), S = TN.sw, yT = TN.lid, yB = TN.bed + 0.04;   // its bed a hair over the footings and weeds that stand on the lake bed
    const V = (p, o, y) => L3(p, o, y);
    const quad = (a, b, cc, d, n) => {   // two triangles facing out along n, so the inside shows with BackSide
      const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]], cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const tri = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0 ? [a, b, cc, a, cc, d] : [a, cc, b, a, d, cc];
      for (const v of tri) { pos.push(...v); c.copy(cBot).lerp(cTop, THREE.MathUtils.clamp((v[1] - yB) / (yT - yB), 0, 1) ** 1.6); col.push(c.r, c.g, c.b); } };
    for (let i = 0; i < T.length - 1; i++) { const p = T[i], q = T[i + 1];
      for (const sg of [-1, 1]) quad(V(p, sg * S, yB), V(q, sg * S, yB), V(q, sg * S, yT), V(p, sg * S, yT), [-Math.cos(p.h) * sg, 0, Math.sin(p.h) * sg]);   // the side walls
      quad(V(p, -S, yT), V(q, -S, yT), V(q, S, yT), V(p, S, yT), [0, 1, 0]);                                         // the lid
      quad(V(p, -S, yB), V(q, -S, yB), V(q, S, yB), V(p, S, yB), [0, -1, 0]); }                                       // the bed
    { const p0 = T[T.length - 1], f = fr(p0).f, p = { ...p0, x: p0.x - f.x * 0.08, z: p0.z - f.z * 0.08 }, n = [f.x, 0, f.z],   // set a hair in front of the portal's rock face, so the two never flicker
      yD = p.y - 1.4, hw = TN.hw, arch = o => p.y + TN.cy + Math.sqrt(Math.max(0, TN.R * TN.R - o * o));
      // the end at the portal, with the tube's own shape left open, so the rock tunnel shows through the arch and not a wall of water
      quad(V(p, -S, yB), V(p, S, yB), V(p, S, yD), V(p, -S, yD), n);
      quad(V(p, -S, yD), V(p, -hw, yD), V(p, -hw, yT), V(p, -S, yT), n); quad(V(p, hw, yD), V(p, S, yD), V(p, S, yT), V(p, hw, yT), n);
      for (let i = 0; i < 16; i++) { const o0 = -hw + 2 * hw * i / 16, o1 = -hw + 2 * hw * (i + 1) / 16;
        quad(V(p, o0, arch(o0)), V(p, o1, arch(o1)), V(p, o1, yT), V(p, o0, yT), n); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const shell = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }));
    shell.userData.noCast = true; shell.userData.merged = true; G.add(shell);
    // rocks and weed on the bed either side of the tube
    const stone = M(0x3d4a4f, { flatShading: true, roughness: 1 }), weed = M(0x2f6b4a, { flatShading: true, roughness: 1, emissive: 0x0b2216, emissiveIntensity: 1 });
    for (let s = m.a + 6; s < m.port - 6; s += 4) { const p = tnAt(s);
      for (const sg of [-1, 1]) { if (tnRnd() < 0.45) continue; const o = sg * (TN.R + 1.5 + tnRnd() * (S - TN.R - 3)), q = tnLat(p, o);
        if (tnRnd() < 0.5) { const rr = 0.8 + tnRnd() * 1.8; binAdd(bins, new THREE.IcosahedronGeometry(rr, 0), stone, _m4.compose(_v.set(q.x, yB + rr * 0.4 - 0.05, q.z), _q.setFromEuler(new THREE.Euler(tnRnd() * 3, tnRnd() * 3, 0)), new THREE.Vector3(1.3, 0.7, 1))); }
        else { const hh = 3 + tnRnd() * 7; binAdd(bins, new THREE.ConeGeometry(0.35, hh, 4), weed, _m4.compose(_v.set(q.x, yB + hh / 2 - 0.05, q.z), _q.setFromAxisAngle(_Y, tnRnd() * 3), new THREE.Vector3(1, 1, 1))); } } }
    // the portal: an underwater rock face across the end of the water with the tube going into it, and big boulders tumbled round its foot
    { const p = tnAt(m.port), y0 = p.y, sh = new THREE.Shape(); sh.moveTo(-S, yB); sh.lineTo(S, yB); sh.lineTo(S, yT); sh.lineTo(-S, yT); sh.closePath(); sh.holes.push(archHole(y0 - 1.4, TN.R + 0.03));   // a hair wider than the deck, so their sides never meet in one plane
      plateAt(sh, m.port + 0.53, 1.0, rock);
      for (let i = 0; i < 14; i++) { const o = (i % 2 ? 1 : -1) * (TN.R + 1.2 + tnRnd() * (S - TN.R - 1.5)), s = m.port - 1 - tnRnd() * 9, q = tnLat(tnAt(s), o), rr = 1.5 + tnRnd() * 2.5, y = yB + rr * 0.5 + (i < 6 ? tnRnd() * 10 : 0);
        binAdd(bins, new THREE.IcosahedronGeometry(rr, 0), rock, _m4.compose(_v.set(q.x, y, q.z), _q.setFromEuler(new THREE.Euler(tnRnd() * 3, tnRnd() * 3, 0)), new THREE.Vector3(1.2, 0.8, 1.1))); } } }
  // fish outside the glass, in loose shoals swimming up and down the tunnel
  { const n = 120, F = [];
    for (let i = 0; i < n; i++) { const sh = Math.floor(i / 8);
      F.push({ s0: m.a + 8 + tnRnd() * (m.port - m.a - 16), side: sh % 2 ? 1 : -1, o: TN.R + 1.4 + tnRnd() * (TN.sw - TN.R - 3), y: TN.bed + 3 + tnRnd() * (TN.lid - TN.bed - 5),
        v: (sh % 3 ? 1 : -1) * (1.2 + tnRnd() * 1.6), ph: tnRnd() * 6.28, sc: 4 + tnRnd() * 5, col: [0xf2a65a, 0x9fd3e6, 0xe8e8e8, 0xf0d060, 0x7fb8a8][sh % 5] }); }
    const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, flatShading: true, side: THREE.DoubleSide, emissive: 0x1a3440, emissiveIntensity: 1 });
    const im = new THREE.InstancedMesh(fishGeo(), fm, n); im.count = 0; im.frustumCulled = false; im.userData.noCast = true;
    F.forEach((f,i) => { f.color = new THREE.Color(f.col); im.setColorAt(i, f.color); }); G.add(im); tnFish = { im, F, D: new THREE.Object3D() }; tnFish.D.rotation.order = 'YXZ'; }
  // signs: on the headwall over the glass where the cut ends, and over the tunnel's mouth inside the cave
  const sign = (txt) => canvasTex(512, 64, (cx, w, h) => { cx.fillStyle = '#0d1a22'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#bff3ff'; cx.font = 'bold 40px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(txt, w / 2, h / 2 + 2); });
  { const p = tnAt(m.a), { f } = fr(p), y = (p.y + TN.cy + TN.R + 0.3) / 2 + 0.15;   // flat on the headwall, between the arch and the top of the wall
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.1), new THREE.MeshBasicMaterial({ map: sign('NIAGARA FALLS'), toneMapped: false }));
    sm.position.set(p.x - f.x * 0.43, y, p.z - f.z * 0.43); sm.rotation.y = p.h + Math.PI; sm.userData.noCast = true; G.add(sm); }
  { const p = tnAt(C.s0 + 0.5), { f } = fr(p);
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 0.92), new THREE.MeshBasicMaterial({ map: sign('TORONTO'), toneMapped: false }));
    sm.position.set(p.x + f.x * 0.17, 7.25, p.z + f.z * 0.17); sm.rotation.y = p.h; sm.userData.noCast = true; G.add(sm);
    bakeBox(bins, 7.7, 1.25, 0.3, conc, p.x, 7.25, p.z, p.h); }
  // the shuttle's platforms: a small one with a canopy at the station by the ring, and a small one in the cave; a buffer stop at each end of the rail
  for (const [s0, s1, end, roof] of [[m.pl0, m.pl1, m.pl0 - 0.6, true], [m.p1 + 8, m.p1 + 20, m.p1 + 20.6, false]]) { const Q = sub(s0, s1, P);
    ribbon(Q, TN_O.plat - 1.25, TN_O.plat + 1.25, 0.6, 0.6, conc); ribbon(Q, TN_O.plat - 1.25, TN_O.plat - 1.05, 0.62, 0, yel);
    if (roof) { ribbon(Q, TN_O.rail - 1.6, TN_O.plat + 1.6, 4.75, 0.15, M(0x4f5a63, { roughness: 0.7, ...DS }));
      for (const s of [s0 + 1, s1 - 1]) { const q = tnLat(tnAt(s), TN_O.plat + 1.0); bakeBox(bins, 0.16, 4.15, 0.16, steel, q.x, 0.6 + 2.075, q.z); }
      ribbon(Q, TN_O.rail - 0.1, TN_O.plat + 0.1, 4.57, 0, warm); }
    const e = tnAt(end), q = tnLat(e, TN_O.rail); bakeBox(bins, 2.4, 1, 0.8, steel, q.x, 0.5, q.z, e.h); }
  // on each platform: two benches, a bin, and the station's name on a board along the back, facing the rail
  { const navy = M(0x1d2a33, { roughness: 0.6 }), bin = M(0x2f4a3a, { roughness: 0.7 });
    for (const [s0, s1, name] of [[m.pl0, m.pl1, 'MIMICO'], [m.p1 + 8, m.p1 + 20, 'NIAGARA FALLS']]) { const L = s1 - s0;
      for (const f of [0.22, 0.78]) { const p = tnAt(s0 + L * f), q = tnLat(p, TN_O.plat + 0.75), qb = tnLat(p, TN_O.plat + 1.0);
        bakeBox(bins, 0.45, 0.07, 1.7, wood, q.x, 1.05, q.z, p.h); bakeBox(bins, 0.06, 0.42, 1.7, wood, qb.x, 1.38, qb.z, p.h);
        for (const e of [-0.7, 0.7]) { const r = tnLat(tnAt(s0 + L * f + e), TN_O.plat + 0.8); bakeBox(bins, 0.4, 0.42, 0.07, steel, r.x, 0.8, r.z, p.h); } }
      { const p = tnAt(s0 + L * 0.5 + 1.3), q = tnLat(p, TN_O.plat + 0.95); binAdd(bins, new THREE.CylinderGeometry(0.22, 0.2, 0.7, 7), bin, _m4.makeTranslation(q.x, 0.95, q.z)); }
      { const p = tnAt(s0 + L * 0.5), sw = Math.min(L * 0.42, name.length * 0.62 + 1), ry = Math.atan2(Math.cos(p.h), -Math.sin(p.h));
        for (const e of [-sw / 2 + 0.2, sw / 2 - 0.2]) { const r = tnLat(tnAt(s0 + L * 0.5 + e), TN_O.plat + 1.12); bakeBox(bins, 0.1, 2.3, 0.1, steel, r.x, 0.6 + 1.15, r.z, p.h); }
        const b = tnLat(p, TN_O.plat + 1.15); bakeBox(bins, 0.08, 0.75, sw + 0.2, navy, b.x, 2.6, b.z, p.h);
        const pm = new THREE.Mesh(new THREE.PlaneGeometry(sw, 0.62), new THREE.MeshBasicMaterial({ map: sign(name), toneMapped: false })), f2 = tnLat(p, TN_O.plat + 1.1);
        pm.position.set(f2.x, 2.6, f2.z); pm.rotation.y = ry; pm.userData.noCast = true; G.add(pm); } } }
  // the mountains: one flat-shaded sheet over the whole block, sloping under the lake at its edges, cut by the canyon. Over the tunnel the rock
  // starts at the portal: the strip of sheet just in front of it is left out, as the portal's face fills it.
  { const B = TN_MT, st = 3.5, nx = Math.round((B.x1 - B.x0) / st), nz = Math.round((B.z1 - B.z0) / st), V = [];
    const hash = (i, j) => { let h = Math.imul(i + 31, 374761393) ^ Math.imul(j + 17, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    for (let i = 0; i <= nx; i++) { V.push([]); for (let j = 0; j <= nz; j++) {
      let x = B.x0 + i * st, z = B.z0 + j * st; const q = tnLoc(x, z), edge = i === 0 || j === 0 || i === nx || j === nz || (Math.abs(q.o) < 22 && Math.abs(q.s - m.port) < 9);
      const calm = Math.hypot(x - TN_LOOK.x, z - TN_LOOK.z) < 10 || tnGarden(x,z) < 15 || (Math.abs(x-TN_FALL.x)<62 && z < TN_FALL.z + 48);   // only the lookout's spot stays smooth: along the trail the mountain is as rough as anywhere, the path cut exactly into it below
      if (!edge && !calm) { x += (hash(i, j) - 0.5) * st * 0.6; z += (hash(j + 5, i) - 0.5) * st * 0.6; }
      // Two closely spaced rows form a clean vertical shelf behind the falling sheet.
      if (Math.abs(x-TN_FALL.x) < TN_FALL.hw + 8 && Math.abs(z-TN_FALL.z)<2.1)
        z = TN_FALL.z + (z < TN_FALL.z ? -0.48 : 0.12);
      const L = tnLand(x, z), ld = tnLedgeAt(x, z), jy = ld ? 1 - 0.5 * ld.w : 1;   // the ledge's broad shape stays, its facets jostled like the rest (a little less up and down right by the path)
      V[i].push([x, L.h + (L.k === 1 && L.h > 4 && !calm ? (hash(i + 9, j + 2) - 0.5) * 1.35 * jy : 0), z, L.k]); } }
    const triY = (T, x, z) => { const [a, b, c] = T, d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) return null;
      const l1 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, l3 = 1 - l1 - l2;
      return l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6 ? null : l1 * a[1] + l2 * b[1] + l3 * c[1]; };
    const skip = T => { const q = tnLoc((T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][2] + T[1][2] + T[2][2]) / 3); return Math.abs(q.o) < 14 && q.s < m.port && q.s > m.port - 8; };
    tnMeshH = (x, z) => { const i0 = Math.floor((x - B.x0) / st), j0 = Math.floor((z - B.z0) / st);
      for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
        const p = V[i][j], q = V[i + 1][j], r = V[i + 1][j + 1], s = V[i][j + 1];
        for (const T of [[p, s, r], [p, r, q]]) { const y = triY(T, x, z); if (y !== null) return T.every(v => v[3] === 0) || skip(T) ? null : y; } }
      return null; };
    // the passage is a tube bored straight through the rock: where it meets the sheet is the cave's mouth. Find where each point round
    // its outline comes out (going east from the hall, the first place the sheet drops below it), the furthest out of them, and where
    // the balcony runs into the cliff: far enough in that rock stands over its whole inner edge, and the tube's floor meets it everywhere
    const TUBE = [[-C.cw, 0], [C.cw, 0], [C.cw, C.tw]]; for (let k = 1; k < 12; k++) { const th = Math.PI * k / 12; TUBE.push([C.cw * Math.cos(th), C.tw + (C.ch - C.tw) * Math.sin(th)]); } TUBE.push([-C.cw, C.tw]);
    const exitO = (u, y) => { const at = o => { const w = tnW(C.cs + u, o), h = tnMeshH(w.x, w.z); return h !== null && h > y; };
      let o = C.o0; while (o > C.o0 - 60 && at(o - 0.1)) o -= 0.1; let lo = o - 0.1, hi = o; for (let k = 0; k < 10; k++) { const md = (lo + hi) / 2; if (at(md)) hi = md; else lo = md; } return (lo + hi) / 2; };
    { let mo = Infinity; let cr = -Infinity; for (let k = 0; k < TUBE.length; k++) { const e = exitO(TUBE[k][0], TUBE[k][1]); mo = Math.min(mo, e); cr = Math.max(cr, e); } C.mouth = mo; C.crown = cr;
      let e = -Infinity; for (let u = -C.balW; u <= C.balW + 1e-6; u += 0.25) e = Math.max(e, exitO(u, Math.abs(u) < C.cw ? 0 : 0.3)); C.E = Math.min(C.o0 - 1, e + 0.1); }
    // the last stretch before the mouth flares open, a little more with each metre, so its edge is a rounded bevel and not a knife edge:
    // the outline grows about the middle of its floor (the floor stays level), from fa (half a metre in from where its roof first comes out)
    C.fa = C.crown + 0.5; C.fk = 0.1; C.sc = o => 1 + C.fk * Math.max(0, C.fa - o);
    C.exitF = (u, y) => { const at = o => { const sc = C.sc(o), w = tnW(C.cs + u * sc, o), h = tnMeshH(w.x, w.z); return h !== null && h > y * sc; };
      let o = C.fa; while (o > C.o0 - 60 && at(o - 0.1)) o -= 0.1; let lo = o - 0.1, hi = o; for (let k = 0; k < 12; k++) { const md = (lo + hi) / 2; if (at(md)) hi = md; else lo = md; } return Math.min(C.fa - 0.05, (lo + hi) / 2); };
    C.mouth = Math.min(...TUBE.map(([u, y]) => C.exitF(u, y)));
    // the sheet's own faces are cut exactly where the tube passes through them (each face is flat, so the cut keeps the facets as they are):
    // the tube's inside is the outline swept east, from the hall out to the mouth
    const lin = v => { const q = tnLoc(v[0], v[2]); return [q.s - C.cs, v[1], q.o]; };
    const HP = []; for (let k = 0; k < TUBE.length; k++) { const a = TUBE[k], b = TUBE[(k + 1) % TUBE.length], ex = b[0] - a[0], ey = b[1] - a[1]; HP.push(L => ex * (L[1] - a[1]) - ey * (L[0] - a[0])); }
    HP.push(L => L[2] - C.fa, L => C.o0 + 0.5 - L[2]);
    const HF = []; for (let k = 0; k < TUBE.length; k++) { const a = TUBE[k], b = TUBE[(k + 1) % TUBE.length], ex = b[0] - a[0], ey = b[1] - a[1]; HF.push(L => { const sc = C.sc(L[2]); return ex * (L[1] - a[1] * sc) - ey * (L[0] - a[0] * sc); }); }   // linear in o, so still flat
    HF.push(L => L[2] - (C.mouth - 0.05), L => C.fa + 0.01 - L[2]);
    const mix = (a, b, t) => { const c = a[4] && b[4] ? a[4].map((v, i) => v + (b[4][i] - v) * t) : a[4]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, t < 0.5 ? a[3] : b[3], c]; };
    const clipT = (P2, f, tr) => { const out = []; for (let i = 0; i < P2.length; i++) { const a = P2[i], b = P2[(i + 1) % P2.length], fa = f(tr(a)), fb = f(tr(b));
        if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) out.push(mix(a, b, fa / (fa - fb))); } return out; };
    // cut a face by one solid (a list of half-spaces, inside where each is >= 0, measured on the points as tr gives them): what's left outside
    const cutBy = (T, H, tr) => { const Ls = T.map(tr); if (H.some(f => Ls.every(L => f(L) <= 0))) return [T];
      const out = []; let rest = T; for (const f of H) { const o2 = clipT(rest, L => -f(L), tr); for (let i = 1; i < o2.length - 1; i++) out.push([o2[0], o2[i], o2[i + 1]]);
        rest = clipT(rest, f, tr); if (rest.length < 3) break; } return out; };
    // the trail's cutting: each stretch of it a box with level sides, its ends on the bends' bisectors, and everything over its floor taken
    // out, so the path is cut into the mountain exactly where it runs, and the rock round it keeps its own facets
    const TP = TN_TRAIL.P, TW = TN_TRAIL.hw + 0.02, TSOL = [];
    { const dir = i => { const a = TP[i], b = TP[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [(b.x - a.x) / L, (b.z - a.z) / L]; };
      const bis = (d0, d1) => { const x = d0[0] + d1[0], z = d0[1] + d1[1], L = Math.hypot(x, z) || 1; return [x / L, z / L]; };
      for (let i = 0; i < TP.length - 1; i++) { const d = dir(i), a = { ...TP[i] }, b = TP[i + 1], na = i ? bis(dir(i - 1), d) : d, nb = i < TP.length - 2 ? bis(d, dir(i + 1)) : d;
        if (i === 0) { a.x -= d[0] * 1.5; a.z -= d[1] * 1.5; }   // starting a little back toward the balcony, so no rock is left in the way of the first step
        const L = Math.hypot(b.x - a.x, b.z - a.z), g = (b.y - TP[i].y) / L, ya = TP[i].y - (i === 0 ? g * 1.5 : 0), n = [-d[1], d[0]];
        const H = [v => TW - (n[0] * (v[0] - a.x) + n[1] * (v[2] - a.z)), v => TW + (n[0] * (v[0] - a.x) + n[1] * (v[2] - a.z)),
          v => na[0] * (v[0] - a.x) + na[1] * (v[2] - a.z), v => -(nb[0] * (v[0] - b.x) + nb[1] * (v[2] - b.z)),
          v => v[1] - (ya + g * (d[0] * (v[0] - a.x) + d[1] * (v[2] - a.z))) + 0.02];
        TSOL.push({ H, a, b, na, nb, n, d, ya, g, x0: Math.min(a.x, b.x) - 3, x1: Math.max(a.x, b.x) + 3, z0: Math.min(a.z, b.z) - 3, z1: Math.max(a.z, b.z) + 3 }); } }
    const idW = v => v; TN_TRAIL.sol = TSOL;
    const cutTube = T => { let P2 = [T]; for (const H of [HP, HF]) P2 = P2.flatMap(t => cutBy(t, H, lin));
      const x0 = Math.min(T[0][0], T[1][0], T[2][0]), x1 = Math.max(T[0][0], T[1][0], T[2][0]), z0 = Math.min(T[0][2], T[1][2], T[2][2]), z1 = Math.max(T[0][2], T[1][2], T[2][2]);
      for (const S of TSOL) if (x1 > S.x0 && x0 < S.x1 && z1 > S.z0 && z0 < S.z1) P2 = P2.flatMap(t => cutBy(t, S.H, idW));
      return P2; };
    const pos = [], col = [], cc = new THREE.Color();
    // One colour per facet keeps the edges of the turf and the strata crisp.
    const normal = new THREE.Vector3(), edgeV = new THREE.Vector3();
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const p = V[i][j], q = V[i + 1][j], r = V[i + 1][j + 1], s = V[i][j + 1];
      for (const T0 of [[p, s, r], [p, r, q]]) { if (T0.every(v => v[3] === 0) || skip(T0)) continue;
        const [a,b,c] = T0, y = (a[1]+b[1]+c[1])/3, x = (a[0]+b[0]+c[0])/3, z = (a[2]+b[2]+c[2])/3;
        normal.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(edgeV.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize();
        const grass = normal.y > .78 && y > -31, rnd = hash(i*31+j,c===q?1:2);
        if(grass) cc.setHex(0x779d49).lerp(new THREE.Color(0xd4d85b),.34+.24*Math.sin(x*.19+z*.09)+.32*rnd);
        else cc.setHex(0x424369).lerp(new THREE.Color(0xbf837b),.23+.18*Math.sin(x*.14+z*.11+y*.035)+.27*rnd);
        const k = (.83+.24*rnd) * (.62+.38*tnSmooth(-46,1,y)) * (.58+.42*tnSmooth(9,12,tnGarden(x,z)));
        for (const T of cutTube(T0)) for (const v of T) { pos.push(v[0],v[1],v[2]); col.push(cc.r*k,cc.g*k,cc.b*k); }
      } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const mtn = new THREE.Mesh(g, terrainPaint);
    mtn.userData.noCast = true; mtn.receiveShadow = true; G.add(mtn); }
  const gH = (x, z) => { const h = tnMeshH(x, z); return h === null ? -8 : Math.max(h, WATER_Y); };
  // low pines over the grassy slopes, kept off the trail, the lookout, the passage's mouth and the steep rock
  { const B = TN_MT, pine = M(0x608132, { flatShading: true, roughness: 1, emissive: 0x30451a, emissiveIntensity: 1 }), pine2 = M(0x80a139, { flatShading: true, roughness: 1, emissive: 0x435c1b, emissiveIntensity: 1 });
    const KS = new THREE.Vector3(), c1 = new THREE.ConeGeometry(1.5, 3.0, 6), c2 = new THREE.ConeGeometry(1.1, 2.4, 6), tk = new THREE.CylinderGeometry(0.16, 0.22, 1.3, 5), mo = tnW(C.cs, C.mouth);
    for (let i = 0; (B.x0 + i * 6.5) < B.x1; i++) for (let j = 0; (B.z0 + j * 6.5) < B.z1; j++) { if (tnHash(i, j, 41) > 0.193) continue;
      const x = B.x0 + i * 6.5 + (tnHash(i, j, 42) - 0.5) * 5, z = B.z0 + j * 6.5 + (tnHash(i, j, 43) - 0.5) * 5;
      if (tnLand(x, z).k !== 1 || (z<TN_FALL.z+6 && tnMeshH(x,z)<1) || tnGarden(x,z) < 16 || tnSpurDist(x,z)<3) continue; const h = tnMeshH(x, z); if (h === null || h < -26 || h > 33) continue;
      if (Math.max(...[[-1.3,0],[1.3,0],[0,-1.3],[0,1.3]].map(([u,v])=>Math.abs((tnMeshH(x+u,z+v)??-99)-h))) > 1.7) continue;
      const tn = tnTrailNear(x, z); if (tn && tn.d < 3.5) continue;
      if (Math.hypot(x - TN_LOOK.x, z - TN_LOOK.z) < 9 || Math.hypot(x - mo.x, z - mo.z) < 9) continue;
      const k = 0.65 + tnHash(i, j, 44) * 0.79, ry = tnHash(i, j, 45) * 6.28, M4 = (y, g, mat) => binAdd(bins, g, mat, _m4.compose(_v.set(x, h + y * k, z), _q.setFromAxisAngle(_Y, ry), KS.set(k, k, k)));
      M4(0.55, tk, wood); M4(2.4, c1, tnHash(i, j, 46) < 0.5 ? pine : pine2); M4(4.0, c2, pine); } }
  // Small indexed primitives are expanded once into a single coloured triangle batch.
  // Local axes for each guardian are +X to the viewer's right, +Z towards the lake.
  {
    const V=(...a)=>new THREE.Vector3(...a), up=V(0,1,0), ico=new THREE.IcosahedronGeometry(1,0);
    const form=new THREE.SphereGeometry(1,12,8), fine=new THREE.SphereGeometry(1,10,6);
    const out=[], colors=[], v=V(),rot=new THREE.Quaternion();
    let origin=null;
    function emit(geo,hex,center,size,q=rot.identity()){
      const p=geo.attributes.position,ind=geo.index, c=new THREE.Color(hex);
      for(let i=0;i<(ind?ind.count:p.count);i++){
        v.fromBufferAttribute(p,ind?ind.getX(i):i).multiply(size).applyQuaternion(q).add(center);
        if(origin) v.set(origin.x-v.x,origin.y+v.y,origin.z-v.z);
        out.push(v.x,v.y,v.z); colors.push(c.r,c.g,c.b);
      }
    }
    function flush(parent, material=terrainPaint){
      const g=geoOf(out);g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      const mesh=new THREE.Mesh(g,material); mesh.userData.merged=true;mesh.userData.noCast=true;
      parent.add(mesh);out.length=colors.length=0;return mesh;
    }
    const ball=(c,x,y,z,a,b,d,angle=0,g=form)=>emit(g,c,V(x,y,z),V(a,b,d),rot.setFromAxisAngle(V(0,0,1),angle));
    const drum=(c,x,y,z,rt,rb,h,n=12,depth=1)=>emit(new THREE.CylinderGeometry(rt,rb,h,n),c,V(x,y,z),V(1,1,depth));
    function limb(c,a,b,r,r2=r){
      const A=V(...a),B=V(...b),axis=B.clone().sub(A);
      emit(new THREE.CylinderGeometry(r2,r,axis.length(),9),c,A.lerp(B,.5),V(1,1,1),rot.setFromUnitVectors(up,axis.normalize()));
      for(const [p,w] of [[a,r],[b,r2]]) ball(c,...p,w,w,w,0,fine);
    }
    function bow(y,z,k){
      for(const i of [-1,1]){
        ball(0xef7090,i*1.17*k,y,z,1.4*k,.91*k,.49*k,.18*i,fine);
        ball(0xe05883,.65*i*k,y-1.21*k,z-.04,.47*k,1.56*k,.24*k,.32*i,fine);
      }
      ball(0xff99a4,0,y,z+.12*Math.sign(z),.72*k,.73*k,.64*k);
    }
    for(const side of [-1,1]){
      const girl=side===-1, s=side, F=TN_FALL, gold=0xffc335, paw=0xffc94c, pink=0xff97ae, white=0xfff1d8;
      origin=V(F.x+side*TN_GUARD.offset,TN_GUARD.h+3.3,F.z+TN_GUARD.z);
      drum(0x946f75,0,-2,0,9.15,10.35,3.95,10);
      drum(0xd9ac92,0,-.26,0,8.82,9.15,.52,10);
      for(const j of [-1,1]){
        ball(0xad7c64,3.32*j,.05,.45,2.95,.13,3.12);
        drum(gold,j*3.32,1.92,0,2.37,2.16,3.68,10);
        ball(paw,3.32*j,.9,.54,2.43,1.17,2.77);
        if(!girl) drum(0xf25c30,j*3,3.91,.1,3.36,3.15,2.75,10,1.19);
      }
      ball(girl?pink:gold,0,9.01,0,6.84,5.95,5.02);
      if(girl){
        ball(0xfb89a1,0,5.36,.06,7.16,3.02,5.72);
        drum(pink,0,7.06,0,6.36,7.16,3.53,14,.8);
        for(const j of [-1,1])ball(white,j*1.29,12.25,4,1.69,1.76,.63,.36*j);
        for(const y of [7.65,9.05])ball(white,0,y,5.63,.35,.37,.27);
        bow(11.44,5.03,.78);bow(11.54,-4.62,1.14);
      }else{
        ball(0xef5930,0,5.43,0,7.01,2.35,5.35);
        drum(0xff6d38,0,5.69,0,7.04,7.12,2.85,14,.782);
        drum(0xff8749,0,7.22,0,7.07,7.05,.35,14,.782);
      }
      // Arms are separate from the torso, with the palm on the waterfall side.
      limb(gold,[-s*5.4,11,.1],[-s*7.8,7.24,1.03],1.55,1.29);
      limb(paw,[-s*7.8,7.24,1.03],[-s*7.94,5.81,1.72],1.32,1.16);
      ball(paw,-s*7.01,6.45,2.55,.65,.84,.64);
      limb(gold,[s*5.48,11,.34],[s*9.61,12.1,2.17],1.78,1.59);
      limb(gold,[s*9.61,12.1,2.17],[s*10.94,14.07,4.57],1.6,1.47);
      if(girl) for(const j of [-1,1]) ball(0xf48da4,j*6.43,11.27,1.03,2.31,2.05,2.31);
      ball(paw,s*11.12,15.3,5.01,2.22,2.36,1.08);
      for(let i=0;i<4;i++){
        const x=s*(9.7+i*.94), y=[19.22,19.94,19.58,18.72][i];
        limb(paw,[x,16.28,5.13],[x+s*.055*(i-1),y,5.1],.54,.469);
      }
      limb(paw,[s*9.98,14.63,5.55],[s*8.48,16.06,5.69],.88,.72);
      // Hood, ears, scalloped trim, muzzle, eyes and tiny highlights.
      if(girl)ball(white,0,19.66,-1.39,9.02,8.1,6.59);
      ball(gold,0,19.31,.47,8.51,7.24,6.73);
      for(const j of [-1,1]){
        ball(gold,j*6.91,23.57,.55,1.58,2.13,1.33,-j*.65,fine);
        ball(0xef9136,j*7.1,23.77,1.34,.89,1.24,.71,-j*.65,fine);
      }
      if(girl)for(let i=0;i<23;i++){
        const a=i*Math.PI*2/23;
        ball(i%2?0xfff3d9:0xffe9cf,8.01*Math.cos(a),19.8+7.23*Math.sin(a),2.09+1.43*Math.sin(a),1.42,1.33,1.88,a,fine);
      }
      ball(0xff9825,0,17.23,4.12,8.12,4.6,4.63);
      for(const j of [-1,1]){
        ball(0xfff9ed,j*4.04,21.97,5.54,1.36,1.4,1.02);
        ball(0x331d23,j*3.98,22.02,6.36,.88,1.01,.58);
        ball(0xffffff,j*3.98-.29,22.2,6.85,.29,.3,.16,0,fine);
        if(girl){
          ball(gold,j*4.06,23.61,6.01,1.89,1.38,.91,j*.34);
          limb(0x562c24,[j*2.75,21.96,6.84],[j*5.42,22.91,6.62],.15,.09);
          ball(0xf77b32,j*4.26,17.36,7.93,1.25,1.1,.35);
        }
      }
      if(girl) for(const j of [-1,1]) limb(0x73332a,[0,17.62,8.75],[j*.91,17.04,8.7],.13,.12);
      else limb(0x3a1c1d,[-1,17.03,8.76],[.95,16.91,8.76],.19);
      const top=girl?27.88:26.75;
      ball(0xff8117,0,top,.04,2.91,1.71,2.48);
      limb(0x815630,[0,top+1.2,0],[-.33,top+2.32,0],.27,.19);
      for(const j of (girl?[-1,1]:[1]))ball(0x7ca52e,j*1.06,top+2.44,0,1.56,.7,.64,.73*j,ico);
    }
    origin=null;
    // Leave a clear loop around the pedestal and link it to the opening behind the lookout.
    for(let i=0;i<=29;i++){
      const t=i/29,p=tnSpurPoint(t),h=tnMeshH(p.x,p.z);
      ball(i%2?0xc7996a:0xdab67f,p.x,h-.055,p.z,1.24,.17,.95,0,ico);
      if(i%7===3){
        const x=p.x-1.52,y=tnMeshH(x,p.z);
        drum(0x744833,x,y+.46,p.z,.12,.16,1.03,6);
        drum(0xffcc72,x,y+1.1,p.z,.17,.18,.29,6);
        drum(0x673e37,x,y+1.32,p.z,.01,.27,.18,6);
      }
    }
    for(let i=0;i<127;i++){
      const x=TN_FALL.x+(i%2?1:-1)*(37+tnHash(i,9)*51),z=TN_FALL.z-18+tnHash(i,7)*75;
      const h=tnMeshH(x,z);
      if(h===null||h<1||tnGarden(x,z)<13||tnSpurDist(x,z)<2.8||tnTrailNear(x,z)?.d<3||tnOnLook(x,z,3))continue;
      const k=.25+tnHash(i,13)*.83;
      if(i%4===1) ball(0xad8082,x,h,z,k*1.6,k,k*1.3,.2,ico);
      else for(let j=0;j<3;j++)ball(j===1?0xffaea2:0xffe9b4,x+.34*j,h+.22,z+.18*j,.24,.3,.22,j,ico);
    }
    flush(G);
    // A single batch of distant, faceted clouds follows the sky sphere.
    for(let i=0;i<47;i++){
      const a=i*2.4,x=Math.sin(a)*780,z=Math.cos(a)*780,y=42+tnHash(i,57)*193,k=.38+.52*tnHash(i,32);
      for(let j=-2;j<=2;j++){
        const h=k*(37-10*Math.abs(j))*(.65+.65*tnHash(i,j,15));
        ball(0xffd3c8,x+j*26*k*Math.cos(a),y+h*.63,z-j*26*k*Math.sin(a),39*k,h,36*k,0,ico);
      }
    }
    flush(skyGroup, cloudPaint);
  }
  // the cave: a hall with upright walls and a rough rock vault, the tunnel coming in through its north end; the passage east to the canyon
  { const rows = [], ss = []; for (let s = C.s0; s <= C.s1 + 0.01; s += 2) ss.push(s); for (const s of [C.cs - C.cw, C.cs + C.cw]) if (!ss.some(v => Math.abs(v - s) < 0.01)) ss.push(s); ss.sort((a, b) => a - b);
    const prof = (i) => { const pr = [[C.o0, 0], [C.o0, C.ch], [C.o0, C.wall]];
      for (let k = 1; k < 12; k++) { const th = Math.PI - Math.PI * k / 12, j = i > 0 && i < ss.length - 1 ? 1 : 0.5;
        pr.push([C.oc + C.vw * Math.cos(th) + (tnHash(i, k, 1) - 0.5) * 1.0 * j, C.wall + (C.top - C.wall) * Math.sin(th) + (tnHash(i, k, 2) - 0.5) * 1.2 * j]); }
      pr.push([C.o1, C.wall], [C.o1, 0]); return pr; };
    ss.forEach((s, i) => rows.push(prof(i)));
    const pos = [], W3 = (s, o, y) => { const w = tnW(s, o); return [w.x, y, w.z]; };
    for (let i = 0; i < ss.length - 1; i++) { const sa = ss[i], sb = ss[i + 1], hole = sa >= C.cs - C.cw - 0.01 && sb <= C.cs + C.cw + 0.01;
      for (let k = 0; k < rows[i].length - 1; k++) { if (k === 0 && hole) continue;   // the opening into the passage
        const a = rows[i][k], b = rows[i][k + 1], c2 = rows[i + 1][k + 1], d2 = rows[i + 1][k];
        pos.push(...W3(sa, ...a), ...W3(sa, ...b), ...W3(sb, ...c2), ...W3(sa, ...a), ...W3(sb, ...c2), ...W3(sb, ...d2)); } }
    binAdd(bins, geoOf(pos), rock, _m4.identity());
    // the two end walls: the north one with the tunnel's arch through it
    // rough rock too: a few rings blended from the arch out to the hall's own outline, each pushed in or out a little and jittered,
    // the arch and the outline left exact so the wall still meets the tunnel and the hall, and kept back where the sign hangs
    { const out = []; rows[0].forEach(([o, y], i) => { if (i === 0) { out.push([o, y]); return; } const [po, py] = rows[0][i - 1], n = Math.max(1, Math.ceil(Math.hypot(o - po, y - py) / 1.6));
        for (let k = 1; k <= n; k++) out.push([po + (o - po) * k / n, py + (y - py) * k / n]); });
      const cum = [0]; for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
      const arcL = 2 * TN.cy + Math.PI * TN.R, archAt = u => { let d = u * arcL;   // up the left side, over the half circle, down the right side
        if (d <= TN.cy) return [-TN.R, d]; d -= TN.cy; if (d <= Math.PI * TN.R) { const a = Math.PI - d / TN.R; return [TN.R * Math.cos(a), TN.cy + TN.R * Math.sin(a)]; }
        return [TN.R, TN.cy - (d - Math.PI * TN.R)]; };
      const tot = cum[cum.length - 1], inn = cum.map(c => archAt(c / tot)), ts = [0, 0.22, 0.45, 0.7, 1], R = [];
      ts.forEach((t, j) => R.push(out.map(([oo, yo], k) => { const [oi, yi] = inn[k]; let o = oi + (oo - oi) * t, y = yi + (yo - yi) * t, ds = 0;
        if (j > 0 && j < ts.length - 1) { const edge = k === 0 || k === out.length - 1;
          o += edge ? 0 : (tnHash(j, k, 21) - 0.5) * 0.9; y = edge ? 0 : Math.max(0.3, y + (tnHash(j, k, 22) - 0.5) * 0.9);
          ds = (tnHash(j, k, 23) - 0.62) * 1.6 * Math.sin(t * Math.PI); if (edge) ds = 0;
          if (Math.abs(o) < 4.4 && y > 5.8 && y < 8.7) ds = Math.min(ds, 0.2); }   // behind the sign
        return [C.s0 + ds, o, y]; })));
      const wp = []; for (let j = 0; j < R.length - 1; j++) for (let k = 0; k < out.length - 1; k++) {
        const a = W3(...R[j][k]), b = W3(...R[j][k + 1]), c2 = W3(...R[j + 1][k + 1]), d2 = W3(...R[j + 1][k]); wp.push(...a, ...b, ...c2, ...a, ...c2, ...d2); }
      binAdd(bins, geoOf(wp), rock, _m4.identity()); }
    // the south end: no flat wall, but the hall closing in on itself in a few rough rings of rock, narrower and lower each time, to a point
    { const last = rows[ss.length - 1], cap = [[1.7, 0.8, 0.85], [3.2, 0.6, 0.66], [4.4, 0.36, 0.45]], cs = [], cr = [last];
      cap.forEach(([ds, f, fy], j) => { cs.push(C.s1 + ds + (tnHash(j, 7, 5) - 0.5) * 0.4);
        cr.push(last.map(([o, y], k) => [C.oc + (o - C.oc) * f + (tnHash(j, k, 6) - 0.5) * 1.3 * f, y <= 0.01 ? 0 : Math.max(0.6, y * fy + (tnHash(j, k, 8) - 0.5) * 1.1)])); });
      const sAt = j => j === 0 ? C.s1 : cs[j - 1], cp = [];
      for (let j = 0; j < cr.length - 1; j++) for (let k = 0; k < last.length - 1; k++) {
        const a = W3(sAt(j), ...cr[j][k]), b = W3(sAt(j), ...cr[j][k + 1]), c2 = W3(sAt(j + 1), ...cr[j + 1][k + 1]), d2 = W3(sAt(j + 1), ...cr[j + 1][k]); cp.push(...a, ...b, ...c2, ...a, ...c2, ...d2); }
      const L = cr[cr.length - 1], tip = W3(C.s1 + 5.2, C.oc + 0.6, 1.9);   // the last ring closes to a point
      for (let k = 0; k < L.length - 1; k++) cp.push(...W3(sAt(cr.length - 1), ...L[k]), ...W3(sAt(cr.length - 1), ...L[k + 1]), ...tip);
      cp.push(...W3(sAt(cr.length - 1), ...L[L.length - 1]), ...W3(sAt(cr.length - 1), ...L[0]), ...tip);   // and the last face, from the floor up to the point, so no gap is left
      binAdd(bins, geoOf(cp), rock, _m4.identity());
      // the floor runs on under the closing rock
      const fp = []; for (let j = 0; j < cr.length - 1; j++) { const o0a = cr[j][0][0], o1a = cr[j][last.length - 1][0], o0b = cr[j + 1][0][0], o1b = cr[j + 1][last.length - 1][0];
        const A = W3(sAt(j), o0a, -0.02), B = W3(sAt(j), o1a, -0.02), C2 = W3(sAt(j + 1), o1b, -0.02), D2 = W3(sAt(j + 1), o0b, -0.02); fp.push(...A, ...B, ...C2, ...A, ...C2, ...D2); }
      { const j = cr.length - 1, A = W3(sAt(j), cr[j][0][0], -0.02), B = W3(sAt(j), cr[j][last.length - 1][0], -0.02), T = W3(C.s1 + 5.2, C.oc + 0.6, -0.02); fp.push(...A, ...B, ...T); }
      binAdd(bins, geoOf(fp), cfloor, _m4.identity()); }
    // the floor of the hall and the passage, a few warm lamps on the walls, and a round turning space for the road at the hall's far end
    const fl = (s0, s1, o0, o1) => { const A = W3(s0, o0, -0.02), B = W3(s0, o1, -0.02), C2 = W3(s1, o1, -0.02), D2 = W3(s1, o0, -0.02); binAdd(bins, geoOf([...A, ...B, ...C2, ...A, ...C2, ...D2]), cfloor, _m4.identity()); };
    fl(C.s0, C.s1, C.o0, C.o1); fl(C.cs - C.cw, C.cs + C.cw, C.E, C.o0);
    for (let s = C.s0 + 4; s < C.s1 - 1; s += 8) for (const o of [C.o0 + 0.2, C.o1 - 0.2]) { if (o < 0 && Math.abs(s - C.cs) < C.cw + 1) continue; const w = tnW(s, o); bakeBox(bins, 0.3, 0.5, 1.4, warm, w.x, 2.6, w.z, C.h); }
    { const c = tnW(m.p1 + 29, -8.5);
      const ring = new THREE.RingGeometry(2.5, 6, 28); ring.rotateX(-Math.PI / 2); binAdd(bins, ring, asph, _m4.makeTranslation(c.x, 0.03, c.z));
      // the road from the station sweeps left into the turning circle: its middle eases from the lane's onto the circle's, meeting it side on
      const rS0 = m.p1 + 22, rS1 = m.p1 + 29, rc = s => -1.8 + (-4.25 + 1.8) * tnSmooth(rS0, rS1, s), rw = s => 1.8 - 0.05 * tnSmooth(rS0, rS1, s);
      { const tri = [], ln = [], N = 14;
        for (let i = 0; i < N; i++) { const sa = rS0 + (rS1 - rS0) * i / N, sb = rS0 + (rS1 - rS0) * (i + 1) / N;
          const A = W3(sa, rc(sa) - rw(sa), 0.033), B = W3(sa, rc(sa) + rw(sa), 0.033), C2 = W3(sb, rc(sb) + rw(sb), 0.033), D2 = W3(sb, rc(sb) - rw(sb), 0.033);
          tri.push(...A, ...B, ...C2, ...A, ...C2, ...D2);
          for (const e of [-1, 1]) { const oa = rc(sa) + e * (rw(sa) - 0.25), ob = rc(sb) + e * (rw(sb) - 0.25);   // the lane's white edge lines carry on round the bend
            if (sa < m.p1 + 23 - 0.01 || Math.hypot(sb - (m.p1 + 29), ob + 8.5) < 6.05) continue;   // and stop where they reach the circle
            const a0 = W3(sa, oa - 0.06, 0.045), a1 = W3(sa, oa + 0.06, 0.045), b1 = W3(sb, ob + 0.06, 0.045), b0 = W3(sb, ob - 0.06, 0.045); ln.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0); } }
        binAdd(bins, geoOf(tri), asph, _m4.identity()); binAdd(bins, geoOf(ln), white, _m4.identity()); }
      // the circle's white outer edge, left open where the road comes in
      { const tri = [], N = 56, cs = m.p1 + 29, co = -8.5, inRoad = (s, o) => s > rS0 && s < rS1 + 0.3 && Math.abs(o - rc(Math.min(s, rS1))) < rw(Math.min(s, rS1)) - 0.05;
        for (let i = 0; i < N; i++) { const t0 = i / N * Math.PI * 2, t1 = (i + 1) / N * Math.PI * 2, tm = (t0 + t1) / 2;
          if (inRoad(cs + 5.95 * Math.sin(tm), co + 5.95 * Math.cos(tm))) continue;
          const P = (t, r) => W3(cs + r * Math.sin(t), co + r * Math.cos(t), 0.06);
          const A = P(t0, 5.85), B = P(t0, 6.05), C2 = P(t1, 6.05), D2 = P(t1, 5.85); tri.push(...A, ...B, ...C2, ...A, ...C2, ...D2); }
        binAdd(bins, geoOf(tri), strip, _m4.identity()); }
      binAdd(bins, new THREE.CylinderGeometry(2.5, 2.5, 0.35, 16), conc, _m4.makeTranslation(c.x, 0.17, c.z));
      bakeBox(bins, 0.2, 4.5, 0.2, steel, c.x, 2.4, c.z); bakeBox(bins, 0.6, 0.3, 0.6, warm, c.x, 4.7, c.z); }
    // a Supercharger by the hall's west wall, between the passage and the turning circle: a painted stall the car noses into, and the post at its head
    { const ss = m.p1 + 16, so = -13.5, po = so - 1.85, st = tnW(ss, so), pw = tnW(ss, po);
      const spot = { x: st.x, z: st.z, y: 0, px: pw.x, pz: pw.z, ry: C.h - Math.PI / 2, cave: true }; SC_SPOTS.push(spot); TN_SC.spot = spot;
      scPostBuild(bins, G, spot, M(0xeef0ee, { roughness: 0.55, emissive: 0x2a2c30, emissiveIntensity: 1 }), conc, M(0x17191d, { roughness: 0.7 }));
      const ln = []; for (const ds of [-0.95, 0.95]) { const a0 = W3(ss + ds - 0.04, po + 0.35, 0.03), a1 = W3(ss + ds + 0.04, po + 0.35, 0.03), b1 = W3(ss + ds + 0.04, so + 1.6, 0.03), b0 = W3(ss + ds - 0.04, so + 1.6, 0.03);
        ln.push(...a0, ...b0, ...b1, ...a0, ...b1, ...a1); }
      { const a0 = W3(ss - 0.95, po + 0.35, 0.03), a1 = W3(ss + 0.95, po + 0.35, 0.03), b1 = W3(ss + 0.95, po + 0.43, 0.03), b0 = W3(ss - 0.95, po + 0.43, 0.03); ln.push(...a0, ...b0, ...b1, ...a0, ...b1, ...a1); }
      binAdd(bins, geoOf(ln), white, _m4.identity()); }
    // the passage: a round-topped tube through the rock, its lining running from the hall out to exactly where each part of it meets the
    // mountain's surface, so the cave's mouth is just the tube coming out of the cliff; lamps low on its walls
    { const pos2 = [], L = C.o0 + 0.02, OUT = [];
      const ring = [[-C.cw, 0], [-C.cw, C.tw]]; for (let k = 11; k >= 1; k--) { const th = Math.PI * k / 12; ring.push([C.cw * Math.cos(th), C.tw + (C.ch - C.tw) * Math.sin(th)]); } ring.push([C.cw, C.tw], [C.cw, 0]);   // round from the north foot to the south
      for (let k = 0; k < ring.length - 1; k++) { const a = ring[k], b = ring[k + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2));
        for (let j = k ? 1 : 0; j <= n; j++) { const u = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n; OUT.push([u, y, C.exitF(u, y) - 0.04]); } }
      // each point round the outline: straight from the hall to fa, then out along the flare in even steps to where it meets the rock
      const NF = 8, col = ([u, y, e]) => { const c = [W3(C.cs + u, L, y)]; for (let j = 0; j <= NF; j++) { const o = C.fa + (e - C.fa) * j / NF, sc = C.sc(o); c.push(W3(C.cs + u * sc, o, y * sc)); } return c; };
      for (let k = 0; k < OUT.length - 1; k++) { const A = col(OUT[k]), B = col(OUT[k + 1]);
        for (let j = 0; j < A.length - 1; j++) pos2.push(...A[j], ...A[j + 1], ...B[j + 1], ...A[j], ...B[j + 1], ...B[j]); }
      { const fp = []; for (let o = C.fa; o > C.E - 0.01; o -= 0.25) { const o2 = Math.max(C.E, o - 0.25), a = C.cw * C.sc(o), b = C.cw * C.sc(o2);   // the floor widens with the flare, out to the balcony
          fp.push(...W3(C.cs - a, o, -0.02), ...W3(C.cs - b, o2, -0.02), ...W3(C.cs + b, o2, -0.02), ...W3(C.cs - a, o, -0.02), ...W3(C.cs + b, o2, -0.02), ...W3(C.cs + a, o, -0.02)); }
        binAdd(bins, geoOf(fp), cfloor, _m4.identity()); }
      // where it opens into the hall, the wall's square hole is filled in round the arch
      for (const sg of [-1, 1]) { const cn = W3(C.cs + sg * C.cw, C.o0, C.ch); let prev = null;
        for (let k = 0; k <= 6; k++) { const th = sg < 0 ? Math.PI - Math.PI * k / 12 : Math.PI * k / 12, p = W3(C.cs + C.cw * Math.cos(th), C.o0, C.tw + (C.ch - C.tw) * Math.sin(th)); if (prev) pos2.push(...cn, ...prev, ...p); prev = p; } }
      binAdd(bins, geoOf(pos2), rock, _m4.identity());
      for (let o = C.o0 - 3, sg = -1; o > C.E + 2; o -= 5, sg = -sg) { const w = tnW(C.cs + sg * (C.cw - 0.13), o); bakeBox(bins, 1.0, 0.3, 0.2, warm, w.x, 1.2, w.z, C.h); } }
  }
  // the balcony: a timber deck out over the canyon from the passage's mouth, braced back to the wall, with a rail open at its north end for the trail
  { const E = C.E, Bo = C.face - C.bal, W3 = (s, o, y) => { const w = tnW(s, o); return [w.x, y, w.z]; }, c = tnW(C.cs, (E + Bo) / 2);
    bakeBox(bins, C.balW * 2 + 0.16, 0.3, E - Bo + 0.1, wood, c.x, -0.15, c.z, C.h + Math.PI / 2);   // balW either side along the wall, bal out from it: the rail's posts stand on its edge
    // braces: a joist across under the outer edge and one under the middle, each held up by struts down and back into the canyon wall,
    // their feet set into the rock where the wall actually is at that height
    for (const ob of [Bo + 0.35, Bo + C.bal * 0.4, Bo + C.bal * 0.72]) { const a = W3(C.cs - C.balW + 0.1, ob, -0.42), b = W3(C.cs + C.balW - 0.1, ob, -0.42); beam(a, b, 0.24, wood); }
    for (const s of [C.cs - C.balW + 0.3, C.cs, C.cs + C.balW - 0.3]) for (const ob of [Bo + 0.35, Bo + C.bal * 0.4, Bo + C.bal * 0.72]) {
      const yb = ob < Bo + 1 ? -6.2 : ob < Bo + C.bal * 0.5 ? -4.8 : -3.2; let ow = E + 0.6;
      for (let o = ob + 1; o < E + 6; o += 0.2) { const w = tnW(s, o); if ((tnMeshH(w.x, w.z) ?? -99) >= yb + 0.2) { ow = o + 0.45; break; } }   // the rock itself, not the river
      beam(W3(s, ob, -0.45), W3(s, ow, yb), 0.22, wood); }
    const rail = (a, b) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, ry = Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI / 2;
      bakeBox(bins, L, 0.08, 0.12, wood, mx, 1.05, mz, ry); bakeBox(bins, L, 0.03, 0.13, warm, mx, 1.1, mz, ry); bakeBox(bins, L, 0.06, 0.06, wood, mx, 0.55, mz, ry);
      for (let k = 0; k <= Math.ceil(L / 1.6); k++) { const t = k / Math.ceil(L / 1.6); bakeBox(bins, 0.1, 1.05, 0.1, wood, a[0] + (b[0] - a[0]) * t, 0.52, a[2] + (b[2] - a[2]) * t); } };
    const n0 = C.cs - C.balW, n1 = C.cs + C.balW, tg = C.face - 2;   // tg: where the trail leaves, near the wall
    const inRock = s => { let o = Bo; while (o < E) { const w = tnW(s, o); if ((tnMeshH(w.x, w.z) ?? -99) > 1.2) break; o += 0.1; } return Math.min(E, o + 0.15); };   // each side's rail runs back until the cliff stands over it
    const e0 = inRock(n0), e1 = inRock(n1);
    if (e0 > tg + 1.6) rail(W3(n0, e0, 0), W3(n0, tg + 1.3, 0)); rail(W3(n0, Math.min(tg - 1.3, e0), 0), W3(n0, Bo, 0)); rail(W3(n0, Bo, 0), W3(n1, Bo, 0)); rail(W3(n1, Bo, 0), W3(n1, e1, 0));
    { const w = tnW(n1 - 0.5, Bo + 0.5); bakeBox(bins, 0.2, 3, 0.2, steel, w.x, 1.5, w.z); bakeBox(bins, 0.45, 0.22, 0.45, warm, w.x, 3.05, w.z); }   // a lamp
    { // a coin telescope out at the far corner, looking up the canyon at the falls
      const w = tnW(n0 + 0.75, Bo + 0.85), Y = 1.12, aim = { x: TN_FALL.x + 2, y: (TN_FALL.y0 + 24), z: TN_FALL.z };
      bakeBox(bins, 0.4, 0.06, 0.4, steel, w.x, 0.035, w.z, C.h); bakeBox(bins, 0.12, 1.0, 0.12, steel, w.x, 0.5, w.z);
      const h0 = Math.atan2(aim.x - w.x, aim.z - w.z), g = tnScopeHead(); g.position.set(w.x, Y, w.z); g.rotation.y = h0; G.add(g);
      TN_SCOPES.push({ g, x: w.x, y: Y, z: w.z, h0, deck: 0, aim, city: false, lim: { y0: -0.35, y1: 0.35, p0: -0.45, p1: 0.52, fov: 28, f0: 7, f1: 48 },
        where: 'At the telescope on the balcony', hint: 'Looking at the falls through the coin telescope. Drag or use the arrow keys to aim, scroll or pinch to zoom. Move, press E or Exit interact to step back.' }); } }
  // the lookout: a small timber deck on the rim west of the canyon, facing the falls
  { const Lk = TN_LOOK;
    const toW = (u, v) => ({ x: Lk.x + Math.sin(Lk.h) * u + Math.cos(Lk.h) * v, z: Lk.z + Math.cos(Lk.h) * u - Math.sin(Lk.h) * v });
    bakeBox(bins, Lk.w, 0.3, Lk.d, wood, Lk.x, Lk.y - 0.15, Lk.z, Lk.h);
    for (const [u, v] of [[-1, -1], [-1, 1], [1, -1], [1, 1], [1, 0], [0, -1], [0, 1]]) { const q = toW(u * (Lk.d / 2 - 0.3), v * (Lk.w / 2 - 0.3)), gy = gH(q.x, q.z) - 0.5, hh = Lk.y - 0.3 - gy;
      if (hh > 0.05) bakeBox(bins, 0.3, hh, 0.3, wood, q.x, gy + hh / 2, q.z); }
    // the rail round three sides and the front, lit along its top; a gap at the back for the trail
    const rail = (u0, v0, u1, v1) => { const a = toW(u0, v0), b = toW(u1, v1), L = Math.hypot(b.x - a.x, b.z - a.z), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, ry = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2;
      bakeBox(bins, L, 0.08, 0.12, wood, mx, Lk.y + 1.05, mz, ry); bakeBox(bins, L, 0.03, 0.13, warm, mx, Lk.y + 1.1, mz, ry); bakeBox(bins, L, 0.06, 0.06, wood, mx, Lk.y + 0.55, mz, ry);
      for (let k = 0; k <= Math.ceil(L / 1.6); k++) { const t = k / Math.ceil(L / 1.6), x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; bakeBox(bins, 0.1, 1.05, 0.1, wood, x, Lk.y + 0.52, z); } };
    const hu = Lk.d / 2, hv = Lk.w / 2;
    rail(hu, -hv, hu, hv); rail(-hu, -hv, hu, -hv); rail(-hu, hv, hu, hv); rail(-hu, -hv, -hu, -1.3); rail(-hu, 1.3, -hu, hv);
    { const q = toW(-hu + 0.5, -hv + 0.6); bakeBox(bins, 0.2, 3, 0.2, steel, q.x, Lk.y + 1.5, q.z); bakeBox(bins, 0.45, 0.22, 0.45, warm, q.x, Lk.y + 3.05, q.z); }   // a lamp in the back corner
    { // a coin telescope at the front: its foot and post stay still, its head turns to aim at the city (see tnScopeStep)
      const q = toW(hu - 0.8, 1.6), Y = Lk.y + 1.12;
      bakeBox(bins, 0.4, 0.06, 0.4, steel, q.x, Lk.y + 0.03, q.z, Lk.h); bakeBox(bins, 0.12, 1.0, 0.12, steel, q.x, Lk.y + 0.5, q.z);
      const g = tnScopeHead(); g.position.set(q.x, Y, q.z);
      tnScope = { g, x: q.x, y: Y, z: q.z, h0: Math.atan2(0 - q.x, -20 - q.z), deck: Lk.y, aim: null, city: true, lim: TN_SCOPE,
        where: 'At the coin telescope', hint: 'Looking at Toronto through the coin telescope. Drag or use the arrow keys to aim, scroll or pinch to zoom. Move, press E or Exit interact to step back.' };
      g.rotation.y = tnScope.h0; G.add(g); TN_SCOPES.push(tnScope); }
    // the trail: a packed-earth path on its ledge, a rough rock face down each side to the mountain, and low rocks along the drop
    const pts = TN_TRAIL.P, n = pts.length, hw = TN_TRAIL.hw, top2 = [], side = [];
    const nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1; return [-dz / L, dx / L]; };
    const lo = v => Math.min(v[1] - 0.3, Math.max(gH(v[0], v[2]) - 0.3, v[1] - 8));
    for (let i = 0; i < n - 1; i++) { const p = pts[i], q = pts[i + 1], [px, pz] = nrm(i), [qx, qz] = nrm(i + 1);
      const A = [p.x - px * hw, p.y + 0.04, p.z - pz * hw], B = [p.x + px * hw, p.y + 0.04, p.z + pz * hw], C2 = [q.x + qx * hw, q.y + 0.04, q.z + qz * hw], D2 = [q.x - qx * hw, q.y + 0.04, q.z - qz * hw];
      top2.push(...A, ...B, ...C2, ...A, ...C2, ...D2);
      for (const [U, Vv] of [[A, D2], [C2, B]]) { const U2 = [U[0], lo(U), U[2]], V2 = [Vv[0], lo(Vv), Vv[2]]; side.push(...U, ...Vv, ...V2, ...U, ...V2, ...U2); } }
    binAdd(bins, geoOf(top2), dirt, _m4.identity()); binAdd(bins, geoOf(side), rock, _m4.identity());
    // the cutting's walls: where the path is cut into the mountain, a rough rock face on each side from the path up to exactly where the
    // mountain's surface was cut off, its middle pushed back into the rock a little here and there so it reads as broken rock, not a wall
    { const S = TN_TRAIL.sol, TW = hw + 0.02, wl = [];
      for (const sg of [-1, 1]) { const E2 = [];   // the cut's edge on this side: {x, z, f (floor), t (top), ox, oz (outward)}
        S.forEach((T, i) => { const { a, b, n, d, na, nb, ya, g } = T, L = Math.hypot(b.x - a.x, b.z - a.z);
          const t0 = -sg * TW * (na[0] * n[0] + na[1] * n[1]) / (na[0] * d[0] + na[1] * d[1]), t1 = L - sg * TW * (nb[0] * n[0] + nb[1] * n[1]) / (nb[0] * d[0] + nb[1] * d[1]);
          for (let k = i ? 1 : 0; k <= 4; k++) { const t = t0 + (t1 - t0) * k / 4, x = a.x + n[0] * sg * TW + d[0] * t, z = a.z + n[1] * sg * TW + d[1] * t, f = ya + g * t;
            const m = k === 4 && i < S.length - 1 ? (() => { const n2 = S[i + 1].n, ux = n[0] + n2[0], uz = n[1] + n2[1], l = Math.hypot(ux, uz) || 1; return [ux / l, uz / l]; })() : n;
            E2.push({ x, z, f, t: tnMeshH(x, z) ?? -99, ox: m[0] * sg, oz: m[1] * sg }); } });
        for (let k = 0; k < E2.length - 1; k++) { const A = E2[k], B = E2[k + 1]; if (Math.max(A.t - A.f, B.t - B.f) < 0.03) continue;
          const col = P => { const h = Math.max(0, P.t - P.f), r = (0.1 + 0.35 * tnHash(Math.round(P.x * 4), Math.round(P.z * 4), 77)) * tnSmooth(0.3, 1.5, h), fr = 0.35 + 0.3 * tnHash(Math.round(P.x * 4), Math.round(P.z * 4), 78);
            return [[P.x, P.f - 0.25, P.z], [P.x + P.ox * r, P.f + h * fr, P.z + P.oz * r], [P.x, P.f + h + 0.05, P.z]]; };
          const ca = col(A), cb = col(B); for (let j = 0; j < 2; j++) wl.push(...ca[j], ...ca[j + 1], ...cb[j + 1], ...ca[j], ...cb[j + 1], ...cb[j]); } }
      { const T = S[S.length - 1], c = [];   // and across its far end, if the rock stands over it there
        for (let k = 0; k <= 8; k++) { const v = -TW + 2 * TW * k / 8, x = T.b.x + T.n[0] * v, z = T.b.z + T.n[1] * v, f = T.b.y, t = tnMeshH(x, z) ?? -99; c.push([x, z, f, Math.max(f, t)]); }
        for (let k = 0; k < 8; k++) { const A = c[k], B = c[k + 1]; if (Math.max(A[3] - A[2], B[3] - B[2]) < 0.03) continue;
          wl.push(A[0], A[2] - 0.25, A[1], A[0], A[3] + 0.05, A[1], B[0], B[3] + 0.05, B[1], A[0], A[2] - 0.25, A[1], B[0], B[3] + 0.05, B[1], B[0], B[2] - 0.25, B[1]); } }
      if (wl.length) binAdd(bins, geoOf(wl), rock, _m4.identity()); }
    for (let i = 8; i < n - 4; i += 18) { const p = pts[i], [px, pz] = nrm(i), o = (p.dn || 1) * (hw - 0.1), x = p.x + px * o, z = p.z + pz * o;   // small lamps along the trail, on the open side
      bakeBox(bins, 0.12, 1.4, 0.12, wood, x, p.y + 0.7, z); bakeBox(bins, 0.3, 0.2, 0.3, warm, x, p.y + 1.5, z); } }
  // the river down the canyon, the falls over the lip, foam and mist at its foot
  { const R = TN_RIV, pos = [], flw = [], NA = 5;
    // the river: a low-poly sheet, 5 strips across and a row every 5.5 m, its inner points jostled; its shader rolls small waves down it
    const pts = []; for (let s = 0; s <= R.len + 0.01; s += R.len / Math.round(R.len / 5.5)) { const t = Math.min(1, s / R.len); let k = 0; while (k < R.P.length - 2 && R.P[k + 1].s < s) k++;
      const a = R.P[k], b = R.P[k + 1], u = (s - a.s) / (b.s - a.s), dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz);
      pts.push({ s, x: a.x + dx * u, z: a.z + dz * u, nx: dz / L, nz: -dx / L, w: tnRivHW(t) + 2, y: tnRivY(t) }); }
    const V = (i, j) => { const p = pts[i], inner = i > 0 && i < pts.length - 1 && j > 0 && j < NA, uu = j / NA * 2 - 1 + (inner ? (tnHash(i, j, 61) - 0.5) * 0.22 : 0), ds = inner ? (tnHash(i, j, 62) - 0.5) * 2.6 : 0;
      return [p.x + p.nx * p.w * uu - p.nz * ds, p.y, p.z + p.nz * p.w * uu + p.nx * ds, p.s + ds, uu]; };
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < NA; j++) { const A = V(i, j), B = V(i, j + 1), C2 = V(i + 1, j + 1), D2 = V(i + 1, j);
      for (const v of [A,C2,B,A,D2,C2]) { pos.push(v[0],v[1],v[2]); flw.push(v[3],v[4]); } }
    const rg=geoOf(pos);
    rg.setAttribute('aFlow',new THREE.Float32BufferAttribute(flw,2));
    const rm=new THREE.ShaderMaterial({
      uniforms:{uTime:waterU.time,lightCycle:daylight},side:THREE.DoubleSide,
      vertexShader:`uniform float uTime; attribute vec2 aFlow; flat varying float vCrest;
      void main(){
        float s = aFlow.x, u = aFlow.y, edge = 1.0 - smoothstep(0.6, 1.0, abs(u));
        float h = sin(s * 0.19 - uTime * 2.2 + u * 1.6) * 0.2 + sin(s * 0.09 + u * 3.1 - uTime * 1.3 + 1.7) * 0.15 + sin(s * 0.37 - uTime * 3.1 + u * 0.9 + 0.4) * 0.05;
        h *= (0.35 + 0.65 * edge) * (1.0 + 0.8 * (1.0 - smoothstep(4.0, 30.0, s)));
        vCrest=clamp(h/.6+.5,0.,1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,h,0.),1.);
      }`,
      fragmentShader:`uniform vec2 lightCycle; flat varying float vCrest;
      void main(){
        float d=clamp(lightCycle.x+${TW_LIT}*lightCycle.y,0.,1.);
        vec3 tint=mix(vec3(.002,.26,.31),vec3(.018,.77,.69),vCrest);
        tint+=vec3(.49,.55,.6)*smoothstep(.8,.99,vCrest);
        gl_FragColor=vec4(mix(tint*vec3(.09,.157,.32),tint,d),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
    });
    const river=new THREE.Mesh(rg,rm); river.userData.noCast=true; G.add(river);
    // Narrow, broken foam lines travelling downstream. They ride the same wave as the river.
    {
      const streaks=[],uvs=[];
      for(let i=0;i<pts.length-1;i++)for(let j=0;j<7;j++){
        const V=(row,k)=>{
          const p=pts[row],u=(j-3)*.274+.056*Math.sin(p.s*.34+j*1.4),
            off=p.w*u+(k?1:-1)*(.18+.66*tnHash(i,j,70));
          streaks.push(p.x+off*p.nx,p.y+.16,p.z+off*p.nz);
          uvs.push(p.s,u,j);
        };
        V(i,0);V(i+1,0);V(i+1,1);V(i,0);V(i+1,1);V(i,1);
      }
      const surf=geoOf(streaks);
      surf.setAttribute('ripple',new THREE.Float32BufferAttribute(uvs,3));
      const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uTime:waterU.time,sun:daylight},transparent:true,depthWrite:false,
        vertexShader:`uniform float uTime;attribute vec3 ripple; varying vec2 v;
          void main(){
            float s=ripple.x,u=ripple.y;
            float h=sin(s*.19-uTime*2.2+u*1.6)*.2+sin(s*.09+u*3.1-uTime*1.3+1.7)*.15+sin(s*.37-uTime*3.1+u*.9+.4)*.05;
            h*=(1.-.65*smoothstep(.6,1.,abs(u)))*(1.+.8*(1.-smoothstep(4.,30.,s)));
            v=ripple.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,h,0.),1.);
          }`,
        fragmentShader:`uniform float uTime;uniform vec2 sun;varying vec2 v;
          void main(){
            float k=sin(v.x*.4-uTime*1.98+v.y*17.)+.49*sin(.89*v.x-uTime*4.3+v.y*4.);
            float fade=smoothstep(.48,1.24,k)*(1.-smoothstep(180.,355.,v.x));
            gl_FragColor=vec4(vec3(.73,.99,1.)*(.2+.8*min(1.,sun.x+sun.y*${(TW_LIT * 1.15).toFixed(3)})),fade*.83);
            #include <colorspace_fragment>
          }`});
      const mesh=new THREE.Mesh(surf,m); mesh.userData.merged=true;G.add(mesh);
    }
    // Shared vertices at the crest, with a curve accelerating into elongated, irregular facets.
    const F=TN_FALL,fh=TN_APP.y1-F.y0, cg=new THREE.PlaneGeometry(F.hw*2+4,fh,24,9);
    const cp=cg.attributes.position;
    for(let i=0;i<cp.count;i++){
      const x=cp.getX(i),t=Math.floor(i/25)/9, j=i%25;
      cp.setXYZ(i,x+(j>0&&j<24?(tnHash(i,8)-.5)*2.3*Math.min(1,t*6):0),
        fh*.5-(fh+.8)*t**1.52+(tnHash(i,24)-.5)*4*Math.sin(t*Math.PI),
        .4+Math.cos(x/F.hw*1.4)*.8+6.2*(1-(1-t)**2)+t*.91*Math.sin(j*1.7+t*2));
    }
    const fm=new THREE.ShaderMaterial({uniforms:{time:waterU.time,daylight},
      side:THREE.DoubleSide,toneMapped:false,
      vertexShader:`uniform float time;varying vec2 st; varying vec3 world;
      void main(){
        st=uv;vec3 p=position;
        p.z+=(sin(position.x*.83+time*1.7+position.y*.31)*.16+sin(position.x*2.3-time*2.9+1.3)*.08)*(.3+1.-uv.y);
        world=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
      fragmentShader:`uniform float time;uniform vec2 daylight; varying vec2 st; varying vec3 world;
      void main(){
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        float x=st.x*24.,t=1.-st.y;
        float lane=sin(x*1.41+.5*t)+.52*sin(x*3.61+t)+.27*sin(x*1.97);
        float streak=sin(x*3.2+t*1.7+sin(12.*t-time*3.)*.3)*.5+.5;
        float foam=smoothstep(.77,1.04,lane+streak*.36+.16*sin(t*13.-time*3.4+x*3.));
        float spray=pow(streak,10.)*max(0.,sin(t*22.-time*6.+x*3.3))*.43;
        float edge=1.-smoothstep(.0,.14,t)+smoothstep(.67,1.,t);
        vec3 c=mix(vec3(.006,.36,.52),vec3(.008,.92,.82),.64+.32*lane-.51*t);
        c=mix(c,vec3(.86,.99,1.),clamp(foam*.88+spray+edge*.89,0.,1.));
        c*=.95+n.x*.6+n.y*.32;
        c*=mix(vec3(.14,.25,.41),vec3(1.),clamp(daylight.x+${TW_LIT}*daylight.y,0.,1.));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`});
    const curtain=new THREE.Mesh(cg,fm);
    curtain.position.set(F.x,(TN_APP.y1+F.y0)/2,F.z);curtain.userData.merged=true;G.add(curtain);
    // the approach: the last stretch of the lake, where the water picks up speed toward the brink. Lake blue with faint streaks and ripples
    // that run faster and closer together the nearer they get, the water paling at the edge, sliding down half a metre and over the lip.
    // Its columns line up with the curtain's, and its last row is the curtain's top row, swaying with it; it fades in from the lake at its
    // upstream end (the lake is cut away a few metres in, on an uneven line, and its swell dies away before it), and its sides run under
    // the rock either side of the lip
    { const A = TN_APP, NX = 24, X0 = -(F.hw + 2), X1 = F.hw + 2, rows = [];
      for (let z = A.z0; z < F.z - 3; z += 1.6) rows.push(z); for (let z = F.z - 3; z < F.z - 0.2; z += 0.55) rows.push(z); rows.push(F.z - 0.15);
      const yAt = z => WATER_Y + 0.03 - (WATER_Y + 0.03 - A.y1) * Math.pow(THREE.MathUtils.clamp((z - A.z0) / (F.z - A.z0), 0, 1), 3);   // a gentle draw-down, steepest at the brink
      const pos = [], tt = [], lp = [];
      const V = (i, r) => { const lx = X0 + (X1 - X0) * i / NX;
        if (r === rows.length) return [F.x + lx, A.y1, F.z + 0.4 + Math.cos(lx / F.hw * 1.4) * 0.8, 1, 1];   // the curtain's top row
        const z = rows[r], inner = i > 0 && i < NX && r > 0, jx = inner ? (tnHash(i, r, 91) - 0.5) * 0.5 : 0, jy = inner && r < rows.length - 3 ? (tnHash(i, r, 92) - 0.5) * 0.05 : 0;
        return [F.x + lx + jx, yAt(z) + jy, z + (inner ? (tnHash(i, r, 93) - 0.5) * 0.4 : 0), (z - A.z0) / (F.z - A.z0), 0]; };
      for (let r = 0; r < rows.length; r++) for (let i = 0; i < NX; i++) { const a = V(i, r), b = V(i + 1, r), c = V(i + 1, r + 1), d = V(i, r + 1);
        for (const v of [a, d, c, a, c, b]) { pos.push(v[0], v[1], v[2]); tt.push(v[3]); lp.push(v[4]); } }
      const ag = geoOf(pos); ag.setAttribute('aT', new THREE.Float32BufferAttribute(tt, 1)); ag.setAttribute('aLip', new THREE.Float32BufferAttribute(lp, 1));
      const f = v => v.toFixed(3), sa = 0.35, sb = 4.2, Lz = F.z - A.z0, K = Math.sqrt(sb / sa);   // speed from sa m/s at the start to sa + sb at the brink
      const am=new THREE.ShaderMaterial({
        uniforms:{uTime:waterU.time,lightCycle:daylight},side:THREE.DoubleSide,transparent:true,depthWrite:false,
        polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
        vertexShader:`uniform float uTime; attribute float aT, aLip; varying float vT, vTau, vX;
        void main(){
          vec3 transformed=position;
          float lx = position.x - ${f(F.x)};
          transformed.z += (sin(lx * 0.83 + uTime * 1.7 + ${f(fh / 2)} * 0.31) * 0.16 + sin(lx * 2.3 - uTime * 2.9 + 1.3) * 0.08) * 0.3 * aLip;   // the curtain's own sway at its top
          vT = aT; vX = lx; vTau = ${f(Lz / Math.sqrt(sa * sb))} * atan(min(aT, 1.0) * ${f(K)}) + max(aT - 1.0, 0.0) * 0.3;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
        }`,
        fragmentShader:`uniform vec2 lightCycle; uniform float uTime; varying float vT, vTau, vX;
        float ah1(float n){return fract(sin(n*12.9898)*43758.5453);}
        float ast(float x, float tau, float n, float k) { float X = x * n + sin(tau * 0.9 + k) * 0.4, c = floor(X), f = fract(X); float r1 = ah1(c + k), r2 = ah1(c + 17.3 + k);
          float y = (tau - uTime) * (0.55 + r1 * 0.5) + r2 * 10.0, sg = floor(y), fy = fract(y); float on = step(0.45, ah1(c * 3.3 + sg * 1.7 + k));
          return on * smoothstep(0.0, 0.15, fy) * (1.0 - smoothstep(0.45, 0.6, fy)) * (1.0 - smoothstep(0.12, 0.3, abs(f - 0.5))); }
        void main(){
          float t = clamp(vT, 0.0, 1.0), sp = smoothstep(0.15, 1.0, t);
          float st = ast(vX, vTau, 0.9, 0.0) * 0.6 + ast(vX + 3.1, vTau * 1.3, 2.3, 4.7) * 0.4;   // two layers of streaks, wide and fine
          float rip = 0.5 + 0.5 * sin(vX * 1.7 + vTau * 3.0 - uTime * 2.4) * sin(vX * 0.6 - vTau * 1.9 + uTime * 1.1);
          float side = 1.0 - smoothstep(${f(F.hw - 1)}, ${f(F.hw + 2)}, abs(vX)) * (1.0 - smoothstep(0.7, 0.8, t));   // its sides fade into the lake upstream, and run under the rock near the lip
          float d=clamp(lightCycle.x+${TW_LIT}*lightCycle.y,0.,1.);
          float surf=smoothstep(.83,1.,t+.067*sin(vX*1.73+uTime)*sin(vX*.73-uTime));
          float thread=pow(max(0.,sin(vX*.63+sin(vX*.4+vTau*.46)*.57)),13.)*(.59+.41*sin(7.*vTau-5.*uTime));
          vec3 tint=mix(vec3(.008,.42,.47),vec3(.007,.82,.76),rip*.46+sp*.44);
          vec3 c=mix(tint*vec3(.055,.102,.28),tint,d)+vec3(.72,.89,.93)*(thread*.54+surf*.74+st*.06)*(.18+.82*d);
          gl_FragColor=vec4(c,smoothstep(0.,${f(6/Lz)},t)*side);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
      });
      const app = new THREE.Mesh(ag, am); app.userData.noCast = true; app.userData.merged = true; app.renderOrder = 1; G.add(app); }
    // Faceted breakers under the sheet and a second, softer plume above them.
    // They churn: each one swells up out of the pool, tumbles, drifts a little downstream and sinks back, on its own clock, so the
    // foam keeps boiling while its overall size stays the same. One instanced draw; the motion is all in the vertex shader.
    const breaker=M(0xdaefff,{flatShading:true,emissive:0x849dbd}), ico=new THREE.IcosahedronGeometry(1,0), NB=110;
    breaker.onBeforeCompile=sh=>{
      sh.uniforms.uBTime=waterU.time;
      sh.vertexShader='uniform float uBTime;\nattribute vec4 bSeed;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float bf=fract(bSeed.x+uBTime*bSeed.y);                        // where this breaker is in its life: rising, full, sinking
        float ba=uBTime*bSeed.z+bSeed.w;                                // its tumble
        mat2 rY=mat2(cos(ba),-sin(ba),sin(ba),cos(ba)), rX=mat2(cos(ba*.6),-sin(ba*.6),sin(ba*.6),cos(ba*.6));
        transformed.xz=rY*transformed.xz; transformed.yz=rX*transformed.yz;
        transformed*=.3+.7*pow(sin(bf*3.14159),.6);
        transformed.y+=(bf-.45)*.7; transformed.z+=bf*.9;`);
    };
    breaker.customProgramCacheKey=()=>'nfBreaker';
    const brk=new THREE.InstancedMesh(ico,breaker,NB), bSeed=new Float32Array(NB*4), _bs=new THREE.Vector3();
    for(let i=0;i<NB;i++){
      const k=2.2+tnHash(i,13)*4.2;
      brk.setMatrixAt(i,_m4.compose(_v.set(F.x+(tnHash(i,2)-.5)*F.hw*2,F.y0+k*.5,F.z+6+tnHash(i,91)*7),_q.setFromAxisAngle(_Y,i),_bs.set(k*1.4,k,k)));
      bSeed.set([tnHash(i,71),.16+tnHash(i,72)*.22,(tnHash(i,73)-.5)*1.6,tnHash(i,74)*6.28],i*4);   // phase, cycles per second, tumble speed and start
    }
    ico.setAttribute('bSeed',new THREE.InstancedBufferAttribute(bSeed,4));
    brk.computeBoundingSphere(); brk.boundingSphere.radius+=8; brk.userData.noCast=true; brk.receiveShadow=false; G.add(brk);
    const spray=new THREE.PlaneGeometry(1,1), clouds=new THREE.InstancedBufferGeometry();
    clouds.index=spray.index;clouds.setAttribute('position',spray.attributes.position);clouds.setAttribute('uv',spray.attributes.uv);
    const data=[];
    for(let i=0;i<64;i++) data.push((tnHash(i,22)-.5)*F.hw*2,tnHash(i,41),tnHash(i,39)*12,8+tnHash(i,45)*17);
    clouds.setAttribute('seed',new THREE.InstancedBufferAttribute(new Float32Array(data),4));clouds.instanceCount=64;
    clouds.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,16,6),62);
    const mist=new THREE.Mesh(clouds,new THREE.ShaderMaterial({
      uniforms:{time:waterU.time,daylight},transparent:true,depthWrite:false,
      vertexShader:`uniform float time;attribute vec4 seed;varying vec2 coord;varying float fade;
      void main(){
        float f=fract(seed.y+time*(.09+.003*seed.w));
        vec3 center=vec3(seed.x+sin(f*6.+seed.x)*2.,3.+f*(14.+seed.w*.6),seed.z+f*7.);
        vec4 p=modelViewMatrix*vec4(center,1.);p.xy+=position.xy*seed.w*(.8+f);
        coord=uv-.5;fade=sin(f*3.14159);gl_Position=projectionMatrix*p;
      }`,
      fragmentShader:`uniform vec2 daylight; varying vec2 coord;varying float fade;
      void main(){float a=1.-smoothstep(.04,.5,length(coord));
        gl_FragColor=vec4(mix(vec3(.23,.36,.6),vec3(.89,.92,1.),min(1.,daylight.x+${(TW_LIT * 1.1).toFixed(3)}*daylight.y)),a*a*.215*fade);
        #include <colorspace_fragment>
      }`}));
    mist.position.set(F.x,F.y0,F.z+7);mist.userData.merged=true;mist.renderOrder=2;G.add(mist);
    const rainbow=new THREE.Mesh(new THREE.RingGeometry(19,23,56,1,.14,2.92),new THREE.ShaderMaterial({
      side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{daylight},
      vertexShader:`varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform vec2 daylight;varying vec2 p;void main(){
        float t=clamp((length(p)-19.)*.25,0.,1.);
        vec3 c=.57+.43*cos(6.28*(t+vec3(.07,.39,.72)));
        gl_FragColor=vec4(c,.42*sin(t*3.14159)*smoothstep(1.,12.,p.y)*min(1.,daylight.x+.27*daylight.y));
        #include <colorspace_fragment>
      }`}));
    rainbow.position.set(F.x-23,F.y0-3,F.z+22);rainbow.userData.merged=true;rainbow.renderOrder=3;G.add(rainbow);
  }
  // Boulders along the rapids.
  { const R = TN_RIV;
    const ico = new THREE.IcosahedronGeometry(1, 0), KS = new THREE.Vector3(), E = new THREE.Euler();
    const put = (mat, x, y, z, sx, sy, sz, i) => binAdd(bins, ico, mat, _m4.compose(_v.set(x, y, z), _q.setFromEuler(E.set(tnHash(i, 1, 9) * 3, tnHash(i, 2, 9) * 6, tnHash(i, 3, 9) * 3)), KS.set(sx, sy, sz)));
    let t = 0; for (let s = 14; s < R.len - 6; s += 7) { let i = 0; while (i < R.P.length - 2 && R.P[i + 1].s < s) i++;
      const a = R.P[i], b = R.P[i + 1], u = (s - a.s) / (b.s - a.s), dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), w = tnRivHW(s / R.len), y = tnRivY(s / R.len);
      for (const sg of [-1, 1]) { if (tnHash(t, sg + 2, 11) < 0.35) { t++; continue; } const o = sg * (w - 4 - tnHash(t, 1, 11) * 5), r = 1.1 + tnHash(t, 2, 11) * 2.7;
        put(rock, a.x + dx * u + (dz / L) * o, y + r * 0.3, a.z + dz * u - (dx / L) * o, r * 1.2, r * 0.8, r, 80 + t); t++; } } }
  bakeInto(bins, G);
  G.traverse(o => { if (o.isMesh) { o.userData.noCast = true; if (!o.material.transparent && !(Array.isArray(o.material))) o.receiveShadow = true; } });
  // the GO train: one bilevel cab car in GO colours (a white body, a lime skirt, a dark green upper band, a white roof), a sloping cab
  // windscreen at both ends, and a lower deck you can walk into: facing pairs of green seats either side of a dark aisle, glass screens,
  // poles by the doors, light strips along the ceiling. Its doors slide open on the platform side (-x in its own frame) at each station.
  { const b2 = new Map(), uvb = new Map(), T = new THREE.Group(), L = tnTrain.len, HW = tnTrain.hw, H2 = L / 2, FL = TN_CAR.fl, DS2 = { side: THREE.DoubleSide };
    const em = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
    const white = M(0xf1f2ee, { roughness: 0.45, emissive: em(0xf1f2ee, 0.12) }), goG = M(0x1c7a44, { roughness: 0.5, emissive: em(0x1c7a44, 0.18) });
    const lime = M(0x6db23e, { roughness: 0.5, emissive: em(0x6db23e, 0.18) }), roofM = M(0xd5d9d7, { roughness: 0.6, emissive: em(0xd5d9d7, 0.1) });
    const dark = M(0x16191c, { roughness: 0.5 }), wheelM = M(0x2b2d30, { metalness: 0.6, roughness: 0.4 });
    const glassL = new THREE.MeshStandardMaterial({ color: 0x31434a, transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
    const glassP = new THREE.MeshStandardMaterial({ color: 0x8fb3bb, transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
    const glassU = M(0x1a2830, { roughness: 0.2, metalness: 0.3, emissive: 0x3f3320 }), wind = M(0x0c1216, { roughness: 0.12, metalness: 0.5, emissive: 0x05080a });
    const cream = M(0xe7e3d9, { emissive: em(0xe7e3d9, 0.42), ...DS2 }), ceilM = M(0xf4f2ec, { emissive: em(0xf4f2ec, 0.5), ...DS2 }), floorG = M(0x55575b, { emissive: em(0x55575b, 0.35) });
    const aisle = M(0x26272b, { emissive: 0x0e0e10 }), shell = M(0xb3b7bb, { roughness: 0.6, emissive: em(0xb3b7bb, 0.4) }), steelI = M(0xc9cdd1, { metalness: 0.6, roughness: 0.3, emissive: 0x3c3e40 });
    const lampW = glow(0xfff2cc, 2.2), lampR = glow(0xff4030, 1.6), stripW = glow(0xfff5e2, 1.5), yelL = glow(0xe8c33c, 1.1), sgnG = glow(0x2faa58, 1.3);
    // the seats' green moquette, and the GO mark: both textured, so they keep their UVs (a bin of their own)
    const moq = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#3c7c52'; g.fillRect(0, 0, w, h); g.fillStyle = '#6aa979';
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(i * 16 + (j % 2) * 8 + 4, j * 16 + 8, 4.2, 0, 7); g.fill(); } });
    moq.wrapS = moq.wrapT = THREE.RepeatWrapping; moq.repeat.set(3, 3);
    const seatM = new THREE.MeshStandardMaterial({ map: moq, roughness: 0.9, emissive: 0xffffff, emissiveMap: moq, emissiveIntensity: 0.38 });
    const goTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#1c7a44'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.font = 'bold 62px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GO', 64, 68); });
    const goM = new THREE.MeshStandardMaterial({ map: goTex, transparent: true, alphaTest: 0.5, roughness: 0.5, emissive: 0xffffff, emissiveMap: goTex, emissiveIntensity: 0.3 });
    const uvAdd = (geo, m, mat4) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(mat4);
      let b = uvb.get(m); if (!b) uvb.set(m, b = { p: [], n: [], u: [] }); b.p.push(...g.attributes.position.array); b.n.push(...g.attributes.normal.array); b.u.push(...g.attributes.uv.array); };
    const E = new THREE.Euler(), K1 = new THREE.Vector3(1, 1, 1);
    const B = (w, h, d, m, x, y, z, rx = 0, rz = 0) => binAdd(b2, new THREE.BoxGeometry(w, h, d), m, _m4.compose(_v.set(x, y, z), _q.setFromEuler(E.set(rx, 0, rz)), K1));
    const BU = (w, h, d, m, x, y, z, rx = 0) => uvAdd(new THREE.BoxGeometry(w, h, d), m, _m4.compose(_v.set(x, y, z), _q.setFromEuler(E.set(rx, 0, 0)), K1));
    const logo = (x, y, z, ry, s) => uvAdd(new THREE.PlaneGeometry(s, s), goM, _m4.compose(_v.set(x, y, z), _q.setFromEuler(E.set(0, ry, 0)), K1));
    const segs = (a, b, holes) => { const out = []; let s = a; for (const [c, d] of [...holes].sort((p, q) => p[0] - q[0])) { if (c > s) out.push([s, c]); s = Math.max(s, d); } if (b > s) out.push([s, b]); return out; };
    const WIN = TN_CAR.win, DOORS = TN_CAR.doors, DH = TN_CAR.dhw;
    // the lower body's two sides, an outer skin and an inner lining with the same openings, a gap between them for the door leaves
    for (const sg of [-1, 1]) {
      const doorHoles = sg < 0 ? DOORS.map(c => [c - DH, c + DH]) : [], winHoles = WIN.map(c => [c - 0.5, c + 0.5]);
      const xo = sg * (HW - 0.03), xi = sg * (HW - 0.15);
      const run = (x, t, y0, y1, holes, m) => { for (const [a, b] of segs(-H2, H2, holes)) B(t, y1 - y0, b - a, m, x, (y0 + y1) / 2, (a + b) / 2); };
      // the skirt dips lower between the trucks
      for (const [a, b] of segs(-H2, H2, doorHoles)) { const lo = (p, q) => { if (q > p) B(0.06, 0.95 - 0.12, q - p, lime, xo, (0.12 + 0.95) / 2, (p + q) / 2); };
        const lo2 = (p, q) => { if (q > p) B(0.06, 0.95 - 0.3, q - p, lime, xo, (0.3 + 0.95) / 2, (p + q) / 2); };
        lo(Math.max(a, -2.45), Math.min(b, 2.45)); lo2(a, Math.min(b, -2.45)); lo2(Math.max(a, 2.45), b); }
      for (const c of sg < 0 ? DOORS : []) B(0.06, 0.95 - 0.12, 2 * DH, lime, xo, 0.12 + 0.115, c, 0, 0);   // under each doorway, to the floor
      run(xo, 0.06, 0.95, 1.15, doorHoles, white); run(xo, 0.06, 1.15, 2.05, [...doorHoles, ...winHoles], white);
      run(xo, 0.06, 2.05, 2.24, doorHoles, white); run(xo, 0.06, 2.24, 2.3, [], white);
      run(xi, 0.04, FL, 1.15, doorHoles, cream); run(xi, 0.04, 1.15, 2.05, [...doorHoles, ...winHoles], cream); run(xi, 0.04, 2.05, 2.24, doorHoles, cream);
      for (const c of WIN) { B(0.02, 0.9, 1.0, glassL, sg * (HW - 0.09), 1.6, c);   // the glass, and a black rubber frame round it
        for (const [h, d, y, z] of [[0.05, 1.04, 1.13, c], [0.05, 1.04, 2.07, c], [0.94, 0.05, 1.6, c - 0.51], [0.94, 0.05, 1.6, c + 0.51]]) B(0.03, h, d, dark, sg * (HW + 0.004), y, z); }
      if (sg > 0) for (const c of DOORS) {   // the closed doors on the far side: an outline and their windows
        for (const [h, d, y, z] of [[1.9, 0.04, 1.29, c - DH], [1.9, 0.04, 1.29, c], [1.9, 0.04, 1.29, c + DH], [0.04, 2 * DH, 2.24, c]]) B(0.02, h, d, dark, HW + 0.006, y, z);
        for (const z of [c - DH / 2, c + DH / 2]) B(0.02, 0.62, 0.3, glassU, HW + 0.006, 1.75, z); }
      for (const c of sg < 0 ? DOORS : []) { B(0.04, 0.05, 2 * DH + 0.08, dark, xo, 2.245, c); for (const e of [-1, 1]) B(0.08, 1.92, 0.05, dark, sg * (HW - 0.09), 1.29, c + e * (DH + 0.02)); }   // the door frames
      // upper deck: its windows, dark with a warm glow behind; logos near each end
      for (const c of [...WIN, -3.2, 3.2]) B(0.02, 0.58, 1.0, glassU, sg * (HW + 0.004), 2.92, c);
      for (const e of [-1, 1]) logo(sg * (HW + 0.01), 1.62, e * 4.12, sg * Math.PI / 2, 0.44);
    }
    // the floor, ceiling and the lower body's ends
    B(2 * HW - 0.3, 0.17, L - 0.4, floorG, 0, FL - 0.085, 0); B(0.64, 0.012, L - 0.6, aisle, 0, FL + 0.006, 0);
    for (const e of [-1, 1]) B(0.04, 0.014, 4.0, yelL, e * 0.34, FL + 0.008, 0);
    B(2 * HW - 0.3, 0.06, L - 0.4, ceilM, 0, 2.27, 0); for (const e of [-1, 1]) B(0.14, 0.02, L - 1.4, stripW, e * 0.72, 2.235, 0);
    for (const e of [-1, 1]) {
      B(2 * HW, 2.3 - 0.95, 0.06, white, 0, (2.3 + 0.95) / 2, e * (H2 - 0.03)); B(2 * HW, 0.95 - 0.3, 0.06, lime, 0, (0.95 + 0.3) / 2, e * (H2 - 0.03));
      B(2 * HW - 0.3, 2.24 - FL, 0.04, cream, 0, (FL + 2.24) / 2, e * (H2 - 0.22));
      B(0.72, 1.85, 0.02, shell, 0.35, FL + 0.95, e * (H2 - 0.245)); B(0.3, 0.4, 0.025, glassU, 0.35, FL + 1.45, e * (H2 - 0.25));   // the door to the cab
      B(0.5, 0.12, 0.02, sgnG, -0.6, 2.05, e * (H2 - 0.245));
      // the front: headlights, ditch lights, red markers up top, a buffer beam and the GO mark
      for (const x of [-0.78, 0.78]) { B(0.32, 0.18, 0.04, lampW, x, 1.75, e * (H2 + 0.01)); B(0.18, 0.12, 0.04, lampW, x * 1.2, 0.62, e * (H2 + 0.01)); B(0.12, 0.08, 0.04, lampR, x * 1.45, 2.2, e * (H2 + 0.01)); }
      B(2.2, 0.28, 0.3, dark, 0, 0.32, e * (H2 + 0.08)); B(0.5, 0.2, 0.4, dark, 0, 0.42, e * (H2 + 0.22));
      logo(0, 1.25, e * (H2 + 0.012), e > 0 ? 0 : Math.PI, 0.55);
      // the trucks: a frame and four low-poly wheels each
      B(2.1, 0.3, 2.0, dark, 0, 0.42, e * 3.2);
      for (const x of [-0.62, 0.62]) for (const dz of [-0.6, 0.6]) binAdd(b2, new THREE.CylinderGeometry(0.33, 0.33, 0.12, 8), wheelM, _m4.compose(_v.set(x, 0.33, e * 3.2 + dz), _q.setFromEuler(E.set(0, 0, Math.PI / 2)), K1));
    }
    // the upper body: the green band with a lime line along its foot, and a white roof with sloping edges
    B(2 * HW, 1.25, L - 1, goG, 0, 2.925, 0); B(2 * HW + 0.02, 0.08, L - 1, lime, 0, 2.35, 0);
    { const sh = new THREE.Shape(); sh.moveTo(-HW, 3.55); sh.lineTo(HW, 3.55); sh.lineTo(HW - 0.4, 3.95); sh.lineTo(-HW + 0.4, 3.95); sh.lineTo(-HW, 3.55);
      const rg = new THREE.ExtrudeGeometry(sh, { depth: L - 1, bevelEnabled: false }); rg.translate(0, 0, -(L - 1) / 2); binAdd(b2, rg, roofM, _m4.identity()); }
    for (const z of [-1.6, 1.6]) B(1.1, 0.22, 1.4, roofM, 0, 4.0, z);   // roof units
    // the cab noses: the upper body slopes down from the roof to the top of the lower body, a windscreen set into the slope
    for (const e of [-1, 1]) { const zb = e * (H2 - 0.5), zf = e * H2, pw = [], pg = [], ctr = new THREE.Vector3(0, 2.6, e * (H2 - 1.5));
      const P = (x, y, z) => new THREE.Vector3(x, y, z), A = P(-HW, 2.3, zb), Bv = P(HW, 2.3, zb), C = P(HW, 3.55, zb), D = P(HW - 0.4, 3.95, zb), Ev = P(-HW + 0.4, 3.95, zb), F = P(-HW, 3.55, zb), A2 = P(-HW, 2.3, zf), B2 = P(HW, 2.3, zf);
      const tri = (out, a, b, c) => { const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)), m = new THREE.Vector3().add(a).add(b).add(c).multiplyScalar(1 / 3).sub(ctr);
        if (n.dot(m) < 0) { const t = b; b = c; c = t; } for (const v of [a, b, c]) out.push(v.x, v.y, v.z); };
      tri(pw, Ev, D, B2); tri(pw, Ev, B2, A2); tri(pg, Bv, C, B2); tri(pg, A, F, A2); tri(pw, C, D, B2); tri(pw, F, Ev, A2);
      const ws = (u, v) => { const top = new THREE.Vector3().lerpVectors(Ev, D, u), bot = new THREE.Vector3().lerpVectors(A2, B2, u); return new THREE.Vector3().lerpVectors(bot, top, v); };
      const n = new THREE.Vector3().subVectors(D, Ev).cross(new THREE.Vector3().subVectors(A2, Ev)).normalize(); if (n.z * e < 0) n.negate(); n.multiplyScalar(0.012);
      const q = [ws(0.12, 0.3), ws(0.88, 0.3), ws(0.9, 0.86), ws(0.1, 0.86)].map(v => v.add(n)), pq = []; tri(pq, q[0], q[1], q[2]); tri(pq, q[0], q[2], q[3]);
      binAdd(b2, geoOf(pw), white, _m4.identity()); binAdd(b2, geoOf(pg), goG, _m4.identity()); binAdd(b2, geoOf(pq), wind, _m4.identity()); }
    // inside: facing pairs of seats either side of the aisle, a back-to-back pair in the middle; glass screens and poles by the vestibules
    for (const sg of [-1, 1]) {
      const sx = sg * 0.815;
      for (const [rz, f] of TN_CAR.rows) {
        B(0.46, 0.3, 0.28, shell, sx, FL + 0.15, rz);
        BU(0.88, 0.12, 0.46, seatM, sx, FL + 0.42, rz);
        B(0.9, 0.78, 0.08, shell, sx, FL + 0.86, rz - f * 0.25, -f * 0.1); BU(0.82, 0.6, 0.05, seatM, sx, FL + 0.83, rz - f * 0.2, -f * 0.1);
        for (const dx of [-0.22, 0.22]) B(0.36, 0.16, 0.1, shell, sx + dx, FL + 1.3, rz - f * 0.29);
        B(0.05, 0.05, 0.42, shell, sg * 0.37, FL + 0.62, rz); }
      for (const e of [-1, 1]) { B(0.9, 1.15, 0.02, glassP, sx, FL + 0.98, e * TN_CAR.scr); B(0.9, 0.04, 0.04, steelI, sx, FL + 1.57, e * TN_CAR.scr);
        binAdd(b2, new THREE.CylinderGeometry(0.025, 0.025, 2.24 - FL, 6), steelI, _m4.makeTranslation(sg * TN_CAR.poleX, (FL + 2.24) / 2, e * TN_CAR.poleZ));
        B(0.02, 0.1, 0.36, sgnG, sg * (HW - 0.18), 2.12, e * 3.35); }   // a little green sign over each vestibule
    }
    bakeInto(b2, T);
    for (const [m, b] of uvb) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); T.add(new THREE.Mesh(g, m)); }
    // the door leaves, two to a doorway on the platform side, sliding apart into the wall
    { const lb = new Map(); bakeBox(lb, 0.03, 2.24 - FL, DH, white, 0, (FL + 2.24) / 2, 0); bakeBox(lb, 0.035, 0.62, DH * 0.6, glassU, 0, 1.75, 0); bakeBox(lb, 0.035, 0.3, DH, goG, 0, FL + 0.18, 0);
      for (const c of DOORS) for (const s of [-1, 1]) { const g = new THREE.Group(); bakeInto(lb, g); g.position.set(-(HW - 0.095), 0, c + s * DH / 2); g.userData.c = c; g.userData.s = s; T.add(g); tnTrain.leaves.push(g); } }
    T.rotation.order = 'YXZ'; T.traverse(o => { if (o.isMesh) o.userData.noCast = true; }); scene.add(T); tnTrainG = T; }
}
// the shuttle runs between the two platforms: waits, speeds up, runs, slows, waits, and back
const TN_RUN = { a: TN_ROUTE.m.pl0 + 5.1, b: TN_ROUTE.m.p1 + 15.5, v: 22, acc: 1.5, wait: 18 };   // 18 s at each station, the doors open for most of it
let tnT = (() => { const D = TN_RUN.b - TN_RUN.a, ta = TN_RUN.v / TN_RUN.acc, tr = 2 * ta + (D - TN_RUN.v * ta) / TN_RUN.v; return 2 * tr + TN_RUN.wait + 0.5; })();   // it starts just in at Mimico
function tnPose(s) { const p = tnAt(s), o = TN_O.rail, q = tnAt(s - 3), r = tnAt(s + 3), c = tnLat(p, o);
  tnTrain.s = s; tnTrain.x = c.x; tnTrain.z = c.z; tnTrain.y = p.y + 0.25; tnTrain.h = p.h; tnTrain.p = Math.atan2(r.y - q.y, 6);
  if (tnTrainG) { tnTrainG.position.set(tnTrain.x, tnTrain.y, tnTrain.z); tnTrainG.rotation.set(-tnTrain.p, p.h, 0); } }
// the coin telescope on the mountain-top lookout: step up to it and look across the lake at the city. It turns only so far either side
// of Toronto and a little up and down, and the city is drawn only while you look through it (see vzStep)
function tnScopeHead() {   // a coin telescope's head: yoke, body, two barrels and eyepieces, as a group that turns
  const steel = M(0x3e4b55, { metalness: 0.5, roughness: 0.55 });
  const hb = new Map(), paint = M(0x2f7d9a, { roughness: 0.45, metalness: 0.35 }), dark = M(0x15191e, { roughness: 0.6 }), lens = M(0x0c1418, { roughness: 0.15, metalness: 0.6, emissive: 0x16303c, emissiveIntensity: 1 });
  const cyl = (r0, r1, L, m, x, y, z) => binAdd(hb, new THREE.CylinderGeometry(r0, r1, L, 8), m, _m4.compose(_v.set(x, y, z), _q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), _s));
  binAdd(hb, new THREE.BoxGeometry(0.2, 0.16, 0.12), steel, _m4.makeTranslation(0, -0.08, 0));   // the yoke on the post
  binAdd(hb, new THREE.BoxGeometry(0.3, 0.26, 0.34), paint, _m4.makeTranslation(0, 0.08, -0.04));   // the body, with the coin slot on its side
  binAdd(hb, new THREE.BoxGeometry(0.02, 0.07, 0.02), dark, _m4.makeTranslation(0.155, 0.12, -0.02));
  for (const sx of [-0.075, 0.075]) { cyl(0.075, 0.06, 0.42, paint, sx, 0.11, 0.3); cyl(0.064, 0.064, 0.01, lens, sx, 0.11, 0.515); cyl(0.032, 0.04, 0.12, dark, sx, 0.11, -0.26); }   // two barrels out front, two eyepieces behind
  binAdd(hb, new THREE.BoxGeometry(0.32, 0.03, 0.2), paint, _m4.makeTranslation(0, 0.225, -0.24));   // a hood over the eyepieces
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; bakeInto(hb, g);
  g.traverse(o => { if (o.isMesh) o.userData.noCast = true; }); return g;
}
const tnScopeSpot = S => ({ x: S.x - Math.sin(S.h0) * 0.75, z: S.z - Math.cos(S.h0) * 0.75 });   // where you stand to look through it
function tnScopeNear() {   // the coin telescope you're standing at, if any
  if (!walk.on || walk.sit || walk.ride || walk.scope || god.on) return null;
  const p = walker.position;   // behind it where you'd stand, or anywhere right beside it
  return TN_SCOPES.find(S => Math.abs(walk.y - S.deck) < 0.8 && (Math.hypot(p.x - tnScopeSpot(S).x, p.z - tnScopeSpot(S).z) < 1.3 || Math.hypot(p.x - S.x, p.z - S.z) < 1.7)) || null;
}
function tnScopeStart(S = tnScopeNear()) {
  if (!S) return; const L = S.lim;
  walk.scope = { S, fov: L.fov, where: walkWhere.textContent };
  const b = tnScopeSpot(S); walker.position.set(b.x, walk.y, b.z); walker.rotation.y = walk.face = S.h0;
  // it starts on its sight: the lookout's on the CN Tower's centre pod far off across the lake, the balcony's on the falls
  const T = S.aim || { x: TW.x, y: POD_Y + POD_H / 2, z: TW.z }, ax = T.x - S.x, az = T.z - S.z, ay = T.y - (S.y + 0.11);
  let dy = Math.atan2(ax, az) - S.h0; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  walk.yaw = S.h0 + Math.PI + clamp(dy, L.y0, L.y1); walk.pitch = clamp(-Math.atan2(ay, Math.hypot(ax, az)), L.p0, L.p1); walk.jy = walk.vy = 0;
  setTpMenu(false); tpBtn.hidden = true; walkWhere.textContent = S.where;
  if (!tnScopeEl) { tnScopeEl = document.createElement('div');   // the round view through the eyepieces
    tnScopeEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle closest-side at 50% 50%,rgba(0,0,0,0) 84%,rgba(2,4,8,0.55) 90%,rgba(2,4,8,0.94) 97%)';
    wrap.appendChild(tnScopeEl); }
  tnScopeEl.hidden = false;
}
function tnScopeEnd() {
  if (!walk.scope) return;
  walkWhere.textContent = walk.scope.where; walk.scope = null;
  camera.fov = 35; camera.updateProjectionMatrix(); tpBtn.hidden = false; if (tnScopeEl) tnScopeEl.hidden = true;
  walk.yaw = walk.face + Math.PI; walk.pitch = 0.32; fig.rotation.x = 0; armL.rotation.x = armR.rotation.x = 0;
}
function tnScopeStep(dt) {
  const k = c => keys.has(c) ? 1 : 0, pad = walk.pad, S = walk.scope.S, L = S.lim, z = walk.scope.fov / 35;
  if (k('KeyW') || k('KeyS') || k('KeyA') || k('KeyD') || k('Space') || pad.f || pad.b || walk.jumpReq) { walk.jumpReq = false; tnScopeEnd(); placeWalkCam(1); return; }   // walking off steps back from it
  walk.yaw += (k('ArrowLeft') - k('ArrowRight')) * 0.9 * z * dt;
  walk.pitch += (k('ArrowDown') - k('ArrowUp')) * 0.6 * z * dt;
  let dy = walk.yaw - S.h0 - Math.PI; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  walk.yaw = S.h0 + Math.PI + clamp(dy, L.y0, L.y1); walk.pitch = clamp(walk.pitch, L.p0, L.p1);
  const h = walk.yaw - Math.PI, e = -walk.pitch, ce = Math.cos(e), dx = Math.sin(h) * ce, dv = Math.sin(e), dz = Math.cos(h) * ce;
  S.g.rotation.set(-e, h, 0);
  camera.position.set(S.x + dx * 0.56, S.y + 0.11 + dv * 0.56, S.z + dz * 0.56);
  camera.lookAt(camera.position.x + dx, camera.position.y + dv, camera.position.z + dz);
  if (Math.abs(camera.fov - walk.scope.fov) > 0.01) { camera.fov = walk.scope.fov; camera.updateProjectionMatrix(); }
  const b = tnScopeSpot(S); walker.position.set(b.x, walk.y, b.z); walker.rotation.y = walk.face = h;
  legL.rotation.x = legR.rotation.x = 0; armL.rotation.x = armR.rotation.x = -1.1; fig.position.set(0, 0, 0); fig.rotation.x = 0.12; walk.swing = 0;
  sitBtnState(true, 'Stop looking');
  sitHintText(S.hint);
}
function tnStep(dt) {
  // the GO train: a trapezoid run each way, worked out from the clock so it never drifts; its doors open while it waits
  { const T = tnTrain, D = TN_RUN.b - TN_RUN.a, ta = TN_RUN.v / TN_RUN.acc, da = TN_RUN.v * ta / 2, tr = 2 * ta + (D - 2 * da) / TN_RUN.v, cyc = 2 * (tr + TN_RUN.wait);
    tnT = (tnT + dt) % cyc; let t = tnT, dir = 1; if (t > tr + TN_RUN.wait) { t -= tr + TN_RUN.wait; dir = -1; }
    let d = 0; if (t >= tr) d = D; else if (t < ta) d = TN_RUN.acc * t * t / 2; else if (t > tr - ta) d = D - TN_RUN.acc * (tr - t) ** 2 / 2; else d = da + (t - ta) * TN_RUN.v;
    // the doors: open a moment after it stops, shut a few seconds before it leaves (at the falls it waits at the start of the cycle too)
    const want = t >= tr && t - tr > 1.5 && t - tr < TN_RUN.wait - 3 ? 1 : 0;
    T.door += THREE.MathUtils.clamp(want - T.door, -dt * 1.4, dt * 1.4);
    for (const g of T.leaves) g.position.z = g.userData.c + g.userData.s * TN_CAR.dhw * (0.5 + T.door);
    // whoever is aboard rides along: the same spot in the car, turned with it, the camera swinging round with them
    const wp = walker.position, on = walk.on && !walk.ride && !walk.car && !walk.bike && !walk.boat && !god.on && !tpFx.on && tnCarInside(wp.x, wp.z);
    const L0 = on ? tnCarLocal(wp.x, wp.z) : null, x0 = T.x, z0 = T.z, h0 = T.h, f0 = on ? tnCarFloorY(L0.lz) : 0;
    tnPose(dir > 0 ? TN_RUN.a + d : TN_RUN.b - d); tnSeatsPlace();
    if (on && (T.x !== x0 || T.z !== z0 || T.h !== h0)) {
      const [wx, wz] = tnCarWorld(L0.lx, L0.lz), dh = T.h - h0, c = Math.cos(dh), sn = Math.sin(dh), dy = tnCarFloorY(L0.lz) - f0;
      wp.x = wx; wp.z = wz; walk.y += dy; wp.y += dy;
      const ox = camera.position.x - x0, oz = camera.position.z - z0;
      camera.position.x = T.x + ox * c + oz * sn; camera.position.z = T.z - ox * sn + oz * c; camera.position.y += dy;
      walk.yaw += dh; walk.face += dh; walker.rotation.y += dh; }
    if (walk.on && !god.on && T.door < 0.9) {   // caught in a doorway as the doors shut: step back out onto the platform
      const L = tnCarLocal(wp.x, wp.z); if (Math.abs(walk.y - T.y) < 2 && Math.abs(L.lz) < T.len / 2 && L.lx < -(T.hw - 0.17) && L.lx > -(T.hw + 0.5)) { const [x, z] = tnCarWorld(-(T.hw + 0.55), L.lz); wp.x = x; wp.z = z; } }
    const inNow = walk.on && !god.on && tnCarInside(wp.x, wp.z);
    if (walk.on && inNow !== T.aboard) { T.aboard = inNow; walkWhere.textContent = inNow ? 'On the GO train' : T.s < (TN_RUN.a + TN_RUN.b) / 2 ? 'At Mimico station' : 'At Niagara Falls station'; } }
  // the fish: only when you're down by the tunnel to see them
  if (tnFish) tnFish.im.count = 0;
  if (tnFish && camera.position.y < 2 && camera.position.y > TN.bed - 10 && camera.position.x < -150 && tnGrid(camera.position.x, camera.position.z)) {
    const { im, F, D } = tnFish, t = performance.now() / 1000;
    F.forEach((f, i) => { let s = f.s0 + f.v * t; const lo = TN_ROUTE.m.a + 8, hi = TN_ROUTE.m.port - 8, span = hi - lo; s = lo + (((s - lo) % span) + span) % span;
      const p = tnAt(s), o = f.side * (f.o + Math.sin(t * 0.4 + f.ph) * 0.8), y = f.y + Math.sin(t * 0.6 + f.ph) * 0.7, q = tnLat(p, o);
      if ((q.x-camera.position.x)**2 + (y-camera.position.y)**2 + (q.z-camera.position.z)**2 > VIEW_DISTANCE**2) return;
      D.position.set(q.x, y, q.z); D.rotation.set(0, p.h + (f.v < 0 ? Math.PI : 0) + Math.sin(t * 8 + i) * 0.14, 0);
      D.scale.setScalar(f.sc); D.updateMatrix();
      im.setColorAt(im.count, f.color); im.setMatrixAt(im.count++, D.matrix); });
    if (im.count) im.instanceColor.needsUpdate = im.instanceMatrix.needsUpdate = true; }
}
tnPose(TN_RUN.a);
/* ---------- the hiking island: low-poly hills round a small lake north of the CN Tower, speedboats to drive over from a dock on the ring, and two bikes to ride ---------- */
// The island is a height field on a jittered grid, flat shaded with a colour per triangle. Its shore falls steeply under the lake,
// so the waves never show its edge. A trail loops from the dock past the lake and over the summit, lit by little lanterns.
const hkClamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const HK = { x: 30, z: -157.25, rx: 58, rz: 48 };                                        // centre and radii of the island
const HK_LAKE = { x: 12, z: -157.25, r: 11.2, y: 0.95 };                                  // the lake: centre, radius and water level
const HK_HILLS = [[52, -169.25, 10.5, 12.4], [0, -181.25, 6.9, 11], [30, -197.25, 6, 12], [58, -137.25, 3.6, 8], [10, -131.25, 2.4, 7], [70, -167.25, 3, 8]];   // [x, z, height, spread]
const HK_TRAIL = [[30, -113.2], [30, -123.25], [32, -137.25], [33, -149.25], [38, -159.25], [46, -165.25], [52, -169.25], [49, -181.25], [36, -191.25], [22, -193.25], [6, -188.25], [-4, -174.25], [-6, -159.25], [-2, -143.25], [10, -132.25], [22, -125.25], [30, -123.25]];
const HK_BENCH = { x: 56, z: -172.25, hx: 0.8, hz: 0.3 };
const HK_FIRE = { x: 57.45, z: -171.25 };   // a little campfire in a ring of stones, just in front of the bench's east end                             // a bench by the summit, looking south at the city
const hkSS = (a, b, x) => { const k = hkClamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
// the cabin on the east shore: a low-poly A-frame looking east over the water, a glass gable at x1, a shed dormer on the south slope,
// a deck and three lit steps down to a timber dock. Floor at y; the roof's underside rises from kw at the knee walls (|dz| = hw) to H at the ridge.
const CAB = { x0: 80.4, x1: 87.0, z: -152.0, hw: 3.0, y: 1.1, kw: 1.0, H: 6.0, d0: 82.6, d1: 86.2, door: [0.4, 1.5], deck: 89.3, dock: 90.5, dockY: 0.5 };
const CAB_PAD = { x0: 78.9, x1: 89.3, z0: -156.1, z1: -147.9, y: 0.9 };   // the ground under it is levelled, blending back over 2 m (0.8 m toward the water)
const cabPadW = (x, z) => {
  const ox = Math.max(CAB_PAD.x0 - x, x - CAB_PAD.x1, 0), oz = Math.max(CAB_PAD.z0 - z, z - CAB_PAD.z1, 0), m = x > CAB_PAD.x1 ? 0.8 : 2;
  return hkSS(m, 0, Math.hypot(ox, oz));
};
const cabRoofV = dz => CAB.kw + (CAB.H - CAB.kw) * (1 - Math.abs(dz) / CAB.hw);   // the roof's underside above the floor (past hw: the eaves)
const cabDormV = dz => 3.65 + 1.1 * (CAB.hw - Math.abs(dz)) / (CAB.hw - 0.75);   // the dormer's ceiling: 3.65 at its front wall, meeting the roof at |dz| 0.75
const cabUnderDorm = (x, dz) => dz < -0.75 && x > CAB.d0 && x < CAB.d1;
const cabCeilV = (x, dz) => cabUnderDorm(x, dz) ? cabDormV(dz) : cabRoofV(dz);
const cabInside = (x, z) => x > CAB.x0 && x < CAB.x1 && Math.abs(z - CAB.z) < CAB.hw;
// furniture to walk round, [x0, x1, dz0, dz1]: shelves, stove, bed, sofa, coffee table, desk, chair, plants and the floor lamp
const CAB_ITEMS = [[80.42, 80.8, -0.4, 2.0], [80.42, 81.45, -2.25, -1.4], [81.6, 83.7, 1.35, 3], [83.3, 85.3, -3, -2.05], [83.8, 84.8, -1.5, -0.9],
  [86.1, 87, -2.3, -0.6], [85.3, 85.8, -1.7, -1.2], [86.3, 87, 2.0, 3], [86.3, 87, -3, -2.4], [82.85, 83.15, -2.75, -2.45]];
function cabGround(x, z) {   // the floor, the deck and the steps (as a ramp); null elsewhere
  const dz = Math.abs(z - CAB.z);
  if (x >= CAB.x0 - 0.12 && x <= CAB.x1 + 0.08 && dz <= CAB.hw + 0.12) return CAB.y;
  if (x > CAB.x1 && x <= CAB.deck && dz <= 2.6) return CAB.y;
  if (x > CAB.deck && x < CAB.dock && dz < 0.8) return CAB.y + (CAB.dockY - CAB.y) * (x - CAB.deck) / (CAB.dock - CAB.deck);
  return null;
}
function cabObst(x, z, pad) {   // the walls, the roof down to its eaves, the doorway through the glass, and the furniture
  const dz = z - CAB.z, adz = Math.abs(dz);
  if (x < CAB.x0 - 0.12 - pad || x > CAB.x1 + 0.08 + pad || adz > CAB.hw + 0.45 + pad) return false;
  const lim = cabUnderDorm(x, dz) || (dz < 0 && x > CAB.d0 + 0.1 && x < CAB.d1 - 0.1) ? 2.75 : 2.45;   // headroom under the slopes; more under the dormer
  const inRoom = x > CAB.x0 + 0.04 + pad && x < CAB.x1 - 0.06 - pad && adz < lim;
  const inDoor = x > CAB.x1 - 0.4 && dz > CAB.door[0] + pad * 0.6 && dz < CAB.door[1] - pad * 0.6;
  if (!inRoom && !inDoor) return true;
  return CAB_ITEMS.some(([a, b, c, d]) => x > a - pad && x < b + pad && dz > c - pad && dz < d + pad);
}
const cabArea = (x, z) => x > CAB.x0 - 0.6 && x < CAB.dock && Math.abs(z - CAB.z) < CAB.hw + 0.6;   // no bikes in, on the deck or on the steps
const cabCamIn = (x, y, z) => { const dz = z - CAB.z; return x > CAB.x0 + 0.15 && x < CAB.x1 - 0.12 && Math.abs(dz) < CAB.hw - 0.1 && y > CAB.y + 0.25 && y < CAB.y + cabCeilV(x, dz) - 0.18; };
// lying in the cabin's bed: no controls, just your own view from the pillow, out along the bed and through the open doorway to the lake
const CAB_BED = { x0: 81.6, x1: 83.7, dz0: 1.35, dz1: 2.75, eye: [82.0, 0.9, 2.05], out: [82.7, 0.95], fov: 55, turn: 0.1, tilt: -0.08 };
function bedNear() {
  if (!walk.on || walk.sit || walk.ride || walk.bed || walk.scope || god.on || Math.abs(walk.y - CAB.y) > 0.3) return false;
  const p = walker.position, dz = p.z - CAB.z, ox = Math.max(CAB_BED.x0 - p.x, p.x - CAB_BED.x1, 0), oz = Math.max(CAB_BED.dz0 - dz, dz - CAB_BED.dz1, 0);
  return cabInside(p.x, p.z) && Math.hypot(ox, oz) < 0.75;
}
function bedStart() {
  walk.bed = { where: walkWhere.textContent, t: 0 }; walker.visible = false; walk.jy = walk.vy = 0; walk.jumpReq = false;
  setTpMenu(false); tpBtn.hidden = true; walkWhere.textContent = 'In bed in the cabin';
  walker.position.set((CAB_BED.x0 + CAB_BED.x1) / 2, CAB.y, CAB.z + (CAB_BED.dz0 + CAB_BED.dz1) / 2);
}
function bedEnd() {
  if (!walk.bed) return;
  walkWhere.textContent = walk.bed.where; walk.bed = null; walker.visible = true; tpBtn.hidden = false;
  walker.position.set(CAB_BED.out[0], CAB.y, CAB.z + CAB_BED.out[1]); walk.y = CAB.y; walker.rotation.y = walk.face = Math.PI / 2;   // up beside the bed, facing the doorway
  walk.yaw = walk.face + Math.PI; walk.pitch = 0.32;
  camera.fov = 35; camera.updateProjectionMatrix();
}
function bedStep(dt) {
  walk.jumpReq = false; walk.bed.t += dt;   // every move, look and jump is ignored: you just lie there
  const e = CAB_BED.eye, b = reduce ? 0 : Math.sin(walk.bed.t * 1.2) * 0.006;   // slow breathing
  camera.position.set(e[0], CAB.y + e[1] + b, CAB.z + e[2]);
  const a = Math.atan2((CAB.door[0] + CAB.door[1]) / 2 - e[2], CAB.x1 - e[0]) - CAB_BED.turn;   // through the doorway, turned a touch to the left
  camera.lookAt(camera.position.x + Math.cos(a) * 10, camera.position.y + CAB_BED.tilt, camera.position.z + Math.sin(a) * 10);
  if (camera.fov !== CAB_BED.fov) { camera.fov = CAB_BED.fov; camera.updateProjectionMatrix(); }
  sitBtnState(true, 'Get up');
  sitHintText('Lying in bed, looking out at the lake. Press E or Exit interact to get up.');
}
const cabCamSolid = (x, y, z) => { const dz = z - CAB.z; return x > CAB.x0 - 0.75 && x < CAB.x1 + 0.75 && Math.abs(dz) < CAB.hw + 0.55 && y > CAB.y - 1 && y < CAB.y + cabCeilV(x, dz) + 0.35; };
const hkD = (x, z) => {   // 1 on the shoreline, less inland
  const dx = (x - HK.x) / HK.rx, dz = (z - HK.z) / HK.rz, a = Math.atan2(dz, dx);
  return Math.hypot(dx, dz) / (1 + 0.07 * Math.sin(3 * a + 0.8) + 0.05 * Math.sin(5 * a + 2.1) + 0.03 * Math.sin(8 * a));
};
const hkLakeQ = (x, z) => { const dx = x - HK_LAKE.x, dz = z - HK_LAKE.z, a = Math.atan2(dz, dx); return Math.hypot(dx, dz) / (HK_LAKE.r * (1 + 0.12 * Math.sin(3 * a + 1) + 0.06 * Math.sin(5 * a))); };
function hkRaw(x, z) {   // the ground's height: a beach, a low plateau, the hills, and the lake's hollow
  const d = hkD(x, z);
  if (d >= 1.14) return -6;
  if (d >= 1) return 0.35 - (d - 1) / 0.14 * 5.5;
  let h = 0.35 + hkSS(0.97, 0.72, d);
  const t = hkSS(0.98, 0.7, d);
  for (const [hx, hz, hh, sg] of HK_HILLS) { const e = ((x - hx) ** 2 + (z - hz) ** 2) / (2 * sg * sg); if (e < 9) h += hh * t * Math.exp(-e); }
  h += t * 0.18 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.75 - x * 0.3);
  { const w = cabPadW(x, z); if (w > 0) h += (CAB_PAD.y - h) * w; }   // the cabin's levelled site
  const q = hkLakeQ(x, z); if (q < 1.4) { const c = hkSS(1.4, 0.85, q); h = h * (1 - c) + (HK_LAKE.y - 0.7) * c; }
  return h;
}
const lakeWater = (x, z) => hkLakeQ(x, z) < 1.45 && hkRaw(x, z) < HK_LAKE.y + 0.06;
const hkTrailD = (x, z) => {   // distance to the trail
  let best = 1e9;
  for (let i = 0; i < HK_TRAIL.length - 1; i++) {
    const [ax, az] = HK_TRAIL[i], [bx, bz] = HK_TRAIL[i + 1], ux = bx - ax, uz = bz - az, L2 = ux * ux + uz * uz;
    const k = hkClamp(((x - ax) * ux + (z - az) * uz) / L2, 0, 1); best = Math.min(best, Math.hypot(x - ax - ux * k, z - az - uz * k));
  }
  return best;
};
// the two speedboat docks: a concrete one off the ring north of the CN Tower, a timber one on the island's south shore; each a stem and a T head
const SB_PIERS = [
  { x0: 28.8, x1: 31.2, z0: -76.6, z1: -70.6, y: 0 }, { x0: 24, x1: 36, z0: -79.4, z1: -76.6, y: 0 },
  { x0: 28.5, x1: 31.5, z0: -113.6, z1: -107.4, y: 0.3 }, { x0: 24, x1: 36, z0: -107.4, z1: -104.6, y: 0.3 },
  { x0: CAB.dock, x1: 100.5, z0: CAB.z - 0.8, z1: CAB.z + 0.8, y: CAB.dockY }];   // the cabin's dock
const sbPierAt = (x, z) => SB_PIERS.find(P => x > P.x0 && x < P.x1 && z > P.z0 && z <= P.z1) || null;
function hkGround(x, z) {   // null off the island and its docks
  const P = sbPierAt(x, z); if (P) return P.y;
  if (x < -45 || x > 105 || z < -228 || z > -104) return null;
  if (x > 79 && x < 91 && z > -156 && z < -148) { const c = cabGround(x, z); if (c !== null) return c; }
  return hkD(x, z) < 1 ? hkRaw(x, z) : null;
}
// things to walk round: [x, z, radius] for tree trunks, rocks, lantern and sign posts, bollards and lamps
const HK_SOLID = [];
{ let sd = 90210; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  // lanterns beside the trail, every other bend, a step off to one side
  for (let i = 1; i < HK_TRAIL.length - 1; i++) {
    const [ax, az] = HK_TRAIL[i], [bx, bz] = HK_TRAIL[i + 1], L = Math.hypot(bx - ax, bz - az);
    HK_SOLID.push([ax - (bz - az) / L * 1.15, az + (bx - ax) / L * 1.15, 0.16, 'lantern']);
  }
  HK_SOLID.push([HK.x + 1.9, -114.6, 0.14, 'sign'], [31.0, -71.6, 0.14, 'sign']);
  for (const [x, z] of [[24.3, -79.1], [35.7, -79.1], [24.3, -104.9], [35.7, -104.9]]) HK_SOLID.push([x, z, 0.14, 'lamp']);
  for (const [x, z] of [[26.6, -79.15], [33.4, -79.15], [26.6, -104.85], [33.4, -104.85]]) HK_SOLID.push([x, z, 0.16, 'bollard']);
  HK_SOLID.push([55, -166.25, 0.6, 'cairn']);
  // at the cabin: lanterns at the deck's corners, the foot of the steps and the dock's end; big rocks round its base; the puppy's house on the beach
  for (const [x, dz] of [[89.05, -2.35], [89.05, 2.35], [90.75, -1.15], [90.75, 1.15], [100.2, -0.62], [100.2, 0.62]]) HK_SOLID.push([x, CAB.z + dz, 0.16, 'lantern']);
  for (const [x, dz, r] of [[79.3, -3.9, 0.95], [78.9, 3.7, 0.8], [88.4, -3.5, 0.7], [89.9, 3.0, 0.55], [78.4, -0.6, 0.6], [80.6, 4.6, 0.5]]) HK_SOLID.push([x, CAB.z + dz, r, 'rock']);
  HK_SOLID.push([90.6, CAB.z - 3.9, 0.68, 'doghouse'], [91.45, CAB.z - 3.9, 0.2, 'bowl']);   // the puppy's house on the sand in front of the big rock by the deck, its plate at the door
  // rocks, then trees: anywhere on the grass clear of the trail, the lake, the dock and each other
  const clear = (x, z, gap) => { const d = hkD(x, z); return d < 0.9 && hkRaw(x, z) > 0.7 && hkTrailD(x, z) > gap && hkLakeQ(x, z) > 1.6
    && Math.hypot(x - HK.x, z + 113) > 6 && Math.hypot(x - HK_BENCH.x, z - HK_BENCH.z) > 2.5 && !(x > 78.2 && x < 93 && z > -159 && z < -147) && !HK_SOLID.some(([sx, sz, sr]) => Math.hypot(x - sx, z - sz) < sr + 1.6); };
  for (let n = 0, k = 0; n < 36 && k < 1200; k++) { const x = HK.x + (r() * 2 - 1) * HK.rx, z = HK.z + (r() * 2 - 1) * HK.rz; if (clear(x, z, 1.5)) { HK_SOLID.push([x, z, 0.35 + r() * 0.5, 'rock']); n++; } }
  for (let n = 0, k = 0; n < 230 && k < 6000; k++) { const x = HK.x + (r() * 2 - 1) * HK.rx, z = HK.z + (r() * 2 - 1) * HK.rz; if (clear(x, z, 1.8)) { HK_SOLID.push([x, z, 0.3, r() < 0.62 ? 'pine' : 'round', r()]); n++; } }
}
HK_SOLID.push([HK_FIRE.x, HK_FIRE.z, 0.42, 'fire']);   // after the trees and rocks are placed, so it doesn't move them
const hkObst = (x, z, pad) => {
  if (x > 79 && x < 88.5 && cabObst(x, z, pad)) return true;
  if (Math.abs(x - HK_BENCH.x) < HK_BENCH.hx + pad && Math.abs(z - HK_BENCH.z) < HK_BENCH.hz + pad) return true;
  for (const s of HK_SOLID) { const dx = x - s[0], dz = z - s[1], r = s[2] + pad; if (dx * dx + dz * dz < r * r) return true; }
  return false;
};
const hkPlace = (x, z) => { if (cabInside(x, z)) return 'In the cabin'; if (cabArea(x, z) && cabGround(x, z) !== null) return 'On the cabin deck';
  const P = sbPierAt(x, z); return P ? (P === SB_PIERS[4] ? 'On the cabin dock' : P.y > 0.1 ? 'On the hiking island dock' : 'At the speedboat dock') : 'On the hiking island'; };

// the bikes: two city bikes parked side by side at the foot of the island dock, facing the trail
const BIKE = { WB: 0.8, R: 0.21 };
const bikes = [[29.4, 0xd23a2c], [30.6, 0x1f9e8f]].map(([x, color]) => ({ x, z: -110.6, h: Math.PI, color, v: 0, steer: 0, spin: 0, crank: 0, y: 0.3, pitch: 0, roll: 0.1,
  g: new THREE.Group(), fork: new THREE.Group(), wheels: [], crankG: new THREE.Group() }));
const bikeGround = (x, z) => { const g = hkGround(x, z); return g === null ? groundAt(x, z) : g; };
function bikePlace(b) {
  const [fx, fz] = carFwd(b.h), hw = BIKE.WB / 2, hf = bikeGround(b.x + fx * hw, b.z + fz * hw), hr = bikeGround(b.x - fx * hw, b.z - fz * hw);
  b.y = (hf + hr) / 2; b.pitch = -Math.atan2(hf - hr, BIKE.WB);
  b.g.position.set(b.x, b.y, b.z); b.g.rotation.set(b.pitch, b.h, b.roll, 'YXZ');
  b.fork.rotation.y = b.steer; for (const w of b.wheels) w.rotation.x = b.spin; b.crankG.rotation.x = b.crank;
}
const bikeHit = (o, x, z, pad) => { const dx = x - o.x, dz = z - o.z, [fx, fz] = carFwd(o.h), [rx, rz] = carRight(o.h);
  return Math.abs(dx * rx + dz * rz) < 0.22 + pad && Math.abs(dx * fx + dz * fz) < 0.6 + pad; };
function bikeFree(x, z, self) {   // the island's grass, beach and trail, and its timber dock; not the lake, the shore or anything standing
  const P = sbPierAt(x, z);
  if (P) { if (P.y < 0.1) return false; }
  else if (!(hkD(x, z) < 0.985) || lakeWater(x, z) || cabArea(x, z)) return false;
  if (hkObst(x, z, 0.1)) return false;
  return !bikes.some(o => o !== self && bikeHit(o, x, z, 0.08));
}
function bikeFits(b, x, z, h) {
  const [fx, fz] = carFwd(h), [rx, rz] = carRight(h), e = BIKE.WB / 2 + 0.16;
  for (const [a, c] of [[0, e], [0, -e], [0.2, 0], [-0.2, 0], [0.16, 0.32], [-0.16, 0.32], [0.16, -0.32], [-0.16, -0.32]])
    if (!bikeFree(x + rx * a + fx * c, z + rz * a + fz * c, b)) return false;
  return true;
}
// the island, its lake, trail, trees, rocks and lanterns, the two docks, and the bikes
const hkTerrain = (() => {
  const C = 1.8, X0 = -46, X1 = 106, Z0 = -230, Z1 = -103, nx = Math.ceil((X1 - X0) / C), nz = Math.ceil((Z1 - Z0) / C);
  let sd = 4242; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const V = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const edge = i === 0 || j === 0 || i === nx || j === nz, x = X0 + i * C + (edge ? 0 : (r() - 0.5) * 0.7 * C), z = Z0 + j * C + (edge ? 0 : (r() - 0.5) * 0.7 * C);
    V.push([x, hkRaw(x, z), z]);
  }
  const pos = [], col = [], c = new THREE.Color();
  const SAND = new THREE.Color(0xd8c48e), WET = new THREE.Color(0x9c8a60), TRAIL = new THREE.Color(0xa27f55), ROCK = new THREE.Color(0x8b8e86), MUD = new THREE.Color(0x6f7a48);
  const G1 = new THREE.Color(0x6fa64e), G2 = new THREE.Color(0x5d9444), G3 = new THREE.Color(0x8cb85c);
  const tri = (a, b, d) => {
    const cx = (a[0] + b[0] + d[0]) / 3, cy = (a[1] + b[1] + d[1]) / 3, cz = (a[2] + b[2] + d[2]) / 3, dd = hkD(cx, cz);
    if (dd > 1.13) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    const ny = uz * vx - ux * vz, nl = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx), up = Math.abs(ny) / nl;
    if (cy < -0.2) c.copy(WET);
    else if (dd > 0.86 && cy < 0.62) c.copy(SAND);
    else if (hkLakeQ(cx, cz) < 1.5 && cy < HK_LAKE.y + 0.3) c.copy(MUD);
    else if (hkTrailD(cx, cz) < 0.85) c.copy(TRAIL);
    else if (up < 0.74 || cy > 9.6) c.copy(ROCK);
    else { const n = Math.sin(cx * 1.7 + cz * 0.9) * Math.sin(cz * 1.3 - cx * 0.6); c.copy(n > 0.25 ? G3 : n < -0.25 ? G2 : G1).lerp(G3, hkClamp((cy - 1.5) / 14, 0, 0.4)); }
    // wind each triangle to face up
    const [p, q] = ny > 0 ? [b, d] : [d, b];
    pos.push(...a, ...p, ...q); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = V[j * (nx + 1) + i], b = V[j * (nx + 1) + i + 1], d = V[(j + 1) * (nx + 1) + i], e = V[(j + 1) * (nx + 1) + i + 1];
    if ((i + j) % 2) { tri(a, d, b); tri(b, d, e); } else { tri(a, d, e); tri(a, e, b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0, emissive: 0x161c12, emissiveIntensity: 1 }));
  scene.add(m); return m;
})();
const hkLake = (() => {   // the lake's surface: a faceted disc, hidden under the banks past its shore
  const R = HK_LAKE.r * 1.45, pos = [], P = (rr, a) => [HK_LAKE.x + Math.cos(a) * rr, HK_LAKE.y + (rr > 0 && rr < R ? Math.sin(a * 5 + rr) * 0.025 : 0), HK_LAKE.z + Math.sin(a) * rr];
  const N = 16, rings = [0, R * 0.4, R * 0.75, R];
  for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) {
    const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2, o = k % 2 ? 0.5 / N * Math.PI * 2 : 0;
    const A = P(rings[k], a0 + o), B = P(rings[k], a1 + o), Cc = P(rings[k + 1], a0), D = P(rings[k + 1], a1);
    pos.push(...A, ...D, ...Cc); if (k) pos.push(...A, ...B, ...D);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, M(0x2f78b4, { roughness: 0.2, metalness: 0.15, flatShading: true, emissive: 0x0c2440, emissiveIntensity: 1 }));
  m.userData.noCast = true; scene.add(m); return m;
})();
{
  const bins = new Map();
  const B = (w, h, d, m, x, y, z, ry = 0) => bakeBox(bins, w, h, d, m, x, y, z, ry);
  const concrete = M(0xc4bba8, { roughness: 0.9, emissive: 0x24201a, emissiveIntensity: 1, flatShading: true }), timber = M(0x8a6a4a, { roughness: 0.9, emissive: 0x22180e, emissiveIntensity: 1 });
  const pileM = M(0x3a2c20, { roughness: 1 }), poleM = M(0x17191d, { roughness: 0.7 }), lampM = glow(0xffe2b0, 1.8), stripM = glow(0xbfe6ff, 2.2), lanternM = glow(0xffc874, 2.2);
  const stoneM = M(0x8d9089, { roughness: 1, flatShading: true, emissive: 0x18191a, emissiveIntensity: 1 }), trunkM = M(0x6b4e36, { roughness: 1, flatShading: true, emissive: 0x1a120a, emissiveIntensity: 1 });
  const pineM = [M(0x2e6b3c, { roughness: 1, flatShading: true, emissive: 0x0e2414, emissiveIntensity: 1 }), M(0x3d7d45, { roughness: 1, flatShading: true, emissive: 0x12281a, emissiveIntensity: 1 })];
  const leafM = [M(0x6aa84f, { roughness: 1, flatShading: true, emissive: 0x1a2c14, emissiveIntensity: 1 }), M(0x8fbd57, { roughness: 1, flatShading: true, emissive: 0x22301a, emissiveIntensity: 1 })];
  // the docks: concrete on a dark base off the ring, timber on piles at the island; light strips along the edges, lamps at the head's corners
  SB_PIERS.forEach((P, i) => {
    const w = P.x1 - P.x0, d = P.z1 - P.z0, cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2;
    if (P.y < 0.1) { B(w, 0.3, d, concrete, cx, -0.15, cz); B(w - 0.2, 5.7, d - 0.2, slabSide, cx, -3.15, cz); }
    else {
      B(w, 0.22, d, timber, cx, P.y - 0.11, cz);
      for (let k = 0; k < Math.floor(Math.max(w, d) / 0.6); k++) { const along = w > d; B(along ? 0.04 : w, 0.012, along ? d : 0.04, pileM, along ? P.x0 + 0.3 + k * 0.6 : cx, P.y + 0.002, along ? cz : P.z0 + 0.3 + k * 0.6); }
      for (let x = P.x0 + 0.2; x < P.x1; x += 2) for (const z of [P.z0 + 0.2, P.z1 - 0.2]) binAdd(bins, new THREE.CylinderGeometry(0.13, 0.13, 5.6, 6), pileM, _m4.makeTranslation(x, P.y - 2.9, z));
    }
    if (i % 2) {   // a light strip along the head's edge over the water, and a ladder down to the boat
      const ez = i === 1 ? P.z0 : P.z1, o = i === 1 ? -1 : 1;
      B(w, 0.02, 0.06, stripM, cx, P.y + 0.02, ez - o * 0.05);
      for (const sx of [-0.25, 0.25]) B(0.05, P.y + 2.9, 0.05, poleM, 30 + sx, (P.y - 2.6) / 2 + 0.15, ez + o * 0.06);
      for (let y = P.y - 0.25; y > -2.6; y -= 0.3) B(0.5, 0.03, 0.03, poleM, 30, y, ez + o * 0.06);
    }
  });
  for (const [x, z, , kind] of HK_SOLID) {
    const y = hkGround(x, z) ?? 0;
    if (kind === 'lamp') { B(0.07, 2.6, 0.07, poleM, x, y + 1.3, z); B(0.22, 0.14, 0.22, lampM, x, y + 2.65, z); }
    else if (kind === 'bollard') binAdd(bins, new THREE.CylinderGeometry(0.13, 0.16, 0.45, 8), poleM, _m4.makeTranslation(x, y + 0.22, z));
    else if (kind === 'lantern') { B(0.08, 1.0, 0.08, trunkM, x, y + 0.45, z); B(0.2, 0.22, 0.2, lanternM, x, y + 1.05, z); B(0.26, 0.05, 0.26, poleM, x, y + 1.19, z); }
    else if (kind === 'sign') B(0.07, 2.15, 0.07, poleM, x, y + 1.075, z);
    else if (kind === 'cairn') for (let k = 0; k < 4; k++) binAdd(bins, new THREE.DodecahedronGeometry(0.55 - k * 0.12, 0), stoneM, _m4.compose(_v.set(x + (k % 2) * 0.05, y + 0.25 + k * 0.32, z), _q.setFromAxisAngle(_Y, k), _s));
  }
  // rocks and trees: low-poly pines in two tiers and round-crowned trees, sized a little at random
  HK_SOLID.forEach(([x, z, rr, kind, k], i) => {
    const y = hkRaw(x, z) - 0.1;
    if (kind === 'rock') binAdd(bins, new THREE.DodecahedronGeometry(rr * 1.1, 0), stoneM, _m4.compose(_v.set(x, y + rr * 0.45, z), _q.setFromAxisAngle(_v2.set(0.3, 1, 0.2).normalize(), i), _s.set(1, 0.7, 1)));
    _s.set(1, 1, 1);
    if (kind === 'pine') {
      const s = 0.85 + k * 0.5;
      binAdd(bins, new THREE.CylinderGeometry(0.1 * s, 0.15 * s, 0.9 * s, 5), trunkM, _m4.makeTranslation(x, y + 0.45 * s, z));
      binAdd(bins, new THREE.ConeGeometry(1.15 * s, 1.9 * s, 6), pineM[i % 2], _m4.compose(_v.set(x, y + 1.6 * s, z), _q.setFromAxisAngle(_Y, i), _s));
      binAdd(bins, new THREE.ConeGeometry(0.8 * s, 1.5 * s, 6), pineM[i % 2], _m4.compose(_v.set(x, y + 2.55 * s, z), _q.setFromAxisAngle(_Y, i + 0.5), _s));
    } else if (kind === 'round') {
      const s = 0.8 + k * 0.45;
      binAdd(bins, new THREE.CylinderGeometry(0.1 * s, 0.14 * s, 1.4 * s, 5), trunkM, _m4.makeTranslation(x, y + 0.7 * s, z));
      binAdd(bins, new THREE.IcosahedronGeometry(0.95 * s, 0), leafM[i % 2], _m4.compose(_v.set(x, y + 1.85 * s, z), _q.setFromAxisAngle(_Y, i), _s));
    }
  });
  // the summit bench, looking south over the water at the city
  { const { x, z } = HK_BENCH, y = hkRaw(x, z) - 0.05;
    B(1.5, 0.08, 0.45, timber, x, y + 0.42, z); B(1.5, 0.35, 0.07, timber, x, y + 0.7, z - 0.22);
    for (const sx of [-0.65, 0.65]) B(0.08, 0.42, 0.4, poleM, x + sx, y + 0.21, z);
    for (const lx of [-0.4, 0.4]) SEATS.push({ x: x + lx, z: z + 0.03, face: 0, y: y - 0.04, who: null }); }
  // the campfire: a ring of stones, three logs leaning in, and a bed of embers; the flames are their own moving mesh, and the fire's light is baked
  { const { x, z } = HK_FIRE, y = hkRaw(x, z) - 0.02, emberM = glow(0xff5a1e, 1.9), charM = M(0x2a2420, { roughness: 1, flatShading: true }), logM = M(0x5b3f2a, { roughness: 0.95, flatShading: true });
    binAdd(bins, new THREE.CylinderGeometry(0.3, 0.32, 0.04, 8), charM, _m4.makeTranslation(x, y + 0.01, z));   // ash
    binAdd(bins, new THREE.CylinderGeometry(0.2, 0.24, 0.05, 7), emberM, _m4.makeTranslation(x, y + 0.035, z));   // glowing embers
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.2, rr = 0.38 + (i % 3) * 0.02;
      binAdd(bins, new THREE.DodecahedronGeometry(0.085 + (i % 2) * 0.02, 0), stoneM, _m4.compose(_v.set(x + Math.cos(a) * rr, y + 0.05, z + Math.sin(a) * rr), _q.setFromAxisAngle(_v2.set(0.4, 1, 0.3).normalize(), i * 1.7), _s.set(1, 0.75, 1))); }
    _s.set(1, 1, 1);
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5, dx = Math.cos(a), dz = Math.sin(a);   // three logs leaning in to a point over the middle
      const foot = _v.set(x + dx * 0.3, y + 0.05, z + dz * 0.3), tip = new THREE.Vector3(x + dx * 0.03, y + 0.3, z + dz * 0.03), dir = tip.clone().sub(foot), L = dir.length();
      binAdd(bins, new THREE.CylinderGeometry(0.045, 0.05, L, 5), logM, _m4.compose(foot.clone().add(tip).multiplyScalar(0.5), _q.setFromUnitVectors(_Y, dir.normalize()), _s)); }
    binAdd(bins, new THREE.CylinderGeometry(0.05, 0.05, 0.42, 5), charM, _m4.compose(_v.set(x - 0.05, y + 0.08, z + 0.12), _q.setFromAxisAngle(_v2.set(0, 0, 1), Math.PI / 2), _s));   // a burnt log lying in the ring
  }   // two places to sit, looking south over the water at the city
  bakeInto(bins, scene);
  // signs: one at the foot of the CN dock, one at the start of the trail; two faces back to back so the words read from both sides
  const sign = (title, sub, bg, x, y, z) => {
    const tex = canvasTex(256, 96, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText(title, w / 2, 42); g.font = '22px Arial'; g.fillText(sub, w / 2, 76); });
    const sm = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.45 });
    for (const back of [0, 1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), sm); s.position.set(x, y, z + (back ? -0.045 : 0.045)); s.rotation.y = back ? Math.PI : 0; s.userData.noCast = true; scene.add(s); }
  };
  sign('SPEEDBOATS', 'Hiking Island', '#b3261e', 31.0, 1.9, -71.6);
  sign('HIKING TRAIL', 'Lake · Summit', '#2e6b3c', HK.x + 1.9, hkRaw(HK.x + 1.9, -114.6) + 1.9, -114.6);
}
// the cabin: every still piece is baked into the island's own colour families, so it adds no draw calls but one for its glass
{
  const bins = new Map(), Z = CAB.z, F = CAB.y, X0 = CAB.x0, X1 = CAB.x1, HW = CAB.hw, D0 = CAB.d0, D1 = CAB.d1;
  const mat = (c, e) => M(c, { roughness: 1, flatShading: true, emissive: e, emissiveIntensity: 1 });
  const roofM = mat(0x2a2c31, 0x09090a), darkM = mat(0x17171a, 0x060607), woodM = mat(0xdcb27c, 0x51411d), floorM = mat(0xa86e3e, 0x3a200c);
  const deckM = mat(0x8a6a4a, 0x22180e), lineM = mat(0x3a2c20, 0x000000), stoneM = mat(0x8d9089, 0x18191a), ironM = mat(0x1e1e22, 0x060608);
  const whiteM = mat(0xe9e4da, 0x3a3630), blueM = mat(0x3f6f8f, 0x0e1c26), sofaM = mat(0x4f6a5a, 0x141c18), rugM = mat(0xb5533c, 0x301410);
  const potM = mat(0xb8643a, 0x2a140a), plantM = mat(0x4f8f3f, 0x12240e);
  const bookM = [0x9c3b2f, 0x2f5d7c, 0xd0a448, 0x4f7a4a, 0xe8dcc4, 0x6a4a7a].map(c => mat(c, new THREE.Color(c).multiplyScalar(0.22)));
  const warm = glow(0xffc874, 2.2);
  const glass = new THREE.MeshStandardMaterial({ color: 0xffe2b8, transparent: true, opacity: 0.16, roughness: 0.08, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide, emissive: 0xffa850, emissiveIntensity: 0.16 });
  const B = (w, h, d, m, x, y, z, ry = 0) => bakeBox(bins, w, h, d, m, x, y, z, ry);
  const BX = (x0, x1, y0, y1, z0, z1, m) => B(x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const ry = v => F + v;   // a height above the floor, in the world
  // a slab on a slope: its face on the line from (za, ya) to (zb, yb), t thick on its upper side (t < 0: under it), from xa to xb
  const bx = new THREE.Vector3(), by = new THREE.Vector3(), bz = new THREE.Vector3(), mb = new THREE.Matrix4();
  const slope = (xa, xb, za, ya, zb, yb, t, m) => {
    bz.set(0, yb - ya, zb - za); const L = bz.length(); bz.divideScalar(L);
    by.set(0, bz.z, -bz.y); if (by.y < 0) by.negate();
    bx.crossVectors(by, bz);
    mb.makeBasis(bx, by, bz).setPosition((xa + xb) / 2, (ya + yb) / 2 + by.y * t / 2, (za + zb) / 2 + by.z * t / 2);
    binAdd(bins, new THREE.BoxGeometry(Math.abs(xb - xa), Math.abs(t), L), m, mb);
  };
  // a wall in a plane x = const, from its outline in (dz, height over the floor); it runs from xs back toward -x by depth
  const xWall = (pts, xs, depth, m) => {
    const sh = new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)));
    binAdd(bins, new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }), m, _m4.compose(_v.set(xs, F, Z), _q.setFromAxisAngle(_Y, -Math.PI / 2), _s));
  };
  const RV = (dz) => ry(cabRoofV(dz));
  // the base: a stone plinth under a timber floor
  BX(X0 - 0.2, X1 + 0.1, F - 0.9, F - 0.12, Z - HW - 0.2, Z + HW + 0.2, stoneM);
  BX(X0 - 0.1, X1 + 0.06, F - 0.12, F, Z - HW - 0.1, Z + HW + 0.1, floorM);
  const RUG = { x0: 82.9, x1: 85.6, z0: Z - 1.95, z1: Z + 0.7 };
  for (let x = X0 + 0.5; x < X1; x += 0.55) {   // board joints, stopped short of the rug so nothing lies buried under it
    if (x > RUG.x0 && x < RUG.x1) { BX(x - 0.008, x + 0.008, F, F + 0.008, Z - HW + 0.05, RUG.z0 - 0.02, lineM); BX(x - 0.008, x + 0.008, F, F + 0.008, RUG.z1 + 0.02, Z + HW - 0.05, lineM); }
    else BX(x - 0.008, x + 0.008, F, F + 0.008, Z - HW + 0.05, Z + HW - 0.05, lineM); }
  // the roof: two steep slopes in red, a dark ridge cap; the south slope opens for the dormer. Lined inside with warm timber
  const OV = 0.4, xa = X0 - 0.55, xb = X1 + 0.65, eave = RV(HW + OV);
  slope(xa, xb, Z, RV(0), Z + HW + OV, eave, 0.16, roofM);
  slope(xa, D0, Z, RV(0), Z - HW - OV, eave, 0.16, roofM); slope(D1, xb, Z, RV(0), Z - HW - OV, eave, 0.16, roofM);
  slope(D0, D1, Z, RV(0), Z - 0.75, RV(0.75), 0.16, roofM);
  BX(xa - 0.02, xb + 0.02, RV(0) + 0.12, RV(0) + 0.28, Z - 0.16, Z + 0.16, darkM);
  // a flat satellite-internet dish on a ridge mount: a saddle over the ridge cap, a short mast, the white rectangular dish tipped up toward the
  // northern sky, and its cable running down the north slope to the eave
  { const dx = 84.7, top = RV(0) + 0.28, dishM = mat(0xeef0f2, 0x2e3034), tilt = 0.45;
    BX(dx - 0.09, dx + 0.09, top, top + 0.05, Z - 0.22, Z + 0.22, ironM); BX(dx - 0.09, dx + 0.09, top - 0.14, top + 0.02, Z - 0.22, Z - 0.17, ironM); BX(dx - 0.09, dx + 0.09, top - 0.14, top + 0.02, Z + 0.17, Z + 0.22, ironM);
    binAdd(bins, new THREE.CylinderGeometry(0.024, 0.028, 0.5, 6), ironM, _m4.makeTranslation(dx, top + 0.3, Z));   // the mast
    binAdd(bins, new THREE.CylinderGeometry(0.05, 0.04, 0.08, 6), ironM, _m4.makeTranslation(dx, top + 0.58, Z));   // the dish's own stem socket
    _q.setFromAxisAngle(_v2.set(1, 0, 0), tilt);
    binAdd(bins, new THREE.BoxGeometry(0.58, 0.035, 0.36), dishM, _m4.compose(_v.set(dx, top + 0.66, Z), _q, _s));   // the dish's white face
    binAdd(bins, new THREE.BoxGeometry(0.54, 0.02, 0.32), ironM, _m4.compose(_v.set(dx, top + 0.66 - Math.cos(tilt) * 0.025, Z - Math.sin(tilt) * 0.025), _q, _s));   // its dark back
    slope(dx - 0.012, dx + 0.012, Z, RV(0), Z + HW + OV - 0.02, eave, 0.18, ironM); }   // the cable down the slope
  slope(X0, X1, Z, RV(0), Z + HW, RV(HW), -0.03, woodM);
  slope(X0, D0, Z, RV(0), Z - HW, RV(HW), -0.03, woodM); slope(D1, X1, Z, RV(0), Z - HW, RV(HW), -0.03, woodM);
  slope(D0, D1, Z, RV(0), Z - 0.75, RV(0.75), -0.03, woodM);
  // knee walls: dark timber outside, warm timber inside; on the south side either side of the dormer
  const knee = (x0, x1, sd) => { const z0 = Z + sd * HW; BX(x0, x1, F, ry(CAB.kw), Math.min(z0, z0 + sd * 0.08), Math.max(z0, z0 + sd * 0.08), darkM); BX(x0, x1, F, ry(CAB.kw), Math.min(z0, z0 - sd * 0.04), Math.max(z0, z0 - sd * 0.04), woodM); };
  knee(X0 - 0.08, X1, 1); knee(X0 - 0.08, D0, -1); knee(D1, X1, -1);
  // the back gable: solid, with a small lit window up high
  const gable = [[-HW, 0], [HW, 0], [HW, CAB.kw], [0, CAB.H], [-HW, CAB.kw]];
  xWall(gable, X0, 0.08, darkM); xWall(gable, X0 + 0.04, 0.04, woodM);
  BX(X0 - 0.1, X0 + 0.06, ry(3.55), ry(4.15), Z - 0.3, Z + 0.3, warm);
  BX(X0 - 0.12, X0 - 0.09, ry(3.5), ry(4.2), Z - 0.04, Z + 0.04, darkM); BX(X0 - 0.12, X0 - 0.09, ry(3.81), ry(3.89), Z - 0.35, Z + 0.35, darkM);
  // the glass gable, with an open doorway on its north half: a plain dark frame round it, the doorway's jambs and one line across at the door's head
  const [g0, g1] = CAB.door, half = v => HW * (1 - (v - CAB.kw) / (CAB.H - CAB.kw));
  { const sh = new THREE.Shape([[-HW, 0], [g0, 0], [g0, 2.15], [g1, 2.15], [g1, 0], [HW, 0], [HW, CAB.kw], [0, CAB.H], [-HW, CAB.kw]].map(([u, v]) => new THREE.Vector2(u, v)));
    const gm = new THREE.Mesh(new THREE.ShapeGeometry(sh), glass); gm.position.set(X1, F, Z); gm.rotation.y = -Math.PI / 2; gm.userData.noCast = true; scene.add(gm); }
  const fx0 = X1 - 0.05, fx1 = X1 + 0.05;
  BX(fx0, fx1, F, F + 0.1, Z - HW, Z + g0, darkM); BX(fx0, fx1, F, F + 0.1, Z + g1, Z + HW, darkM);
  for (const sd of [-1, 1]) { BX(fx0, fx1, F, ry(CAB.kw), Z + sd * HW - 0.06, Z + sd * HW + 0.06, darkM); slope(fx0, fx1, Z, RV(0), Z + sd * HW, RV(HW), -0.1, darkM); }
  for (const u of [g0, g1]) BX(fx0, fx1, F, ry(2.15), Z + u - 0.04, Z + u + 0.04, darkM);
  BX(fx0, fx1, ry(2.15), ry(2.23), Z - half(2.23), Z + half(2.23), darkM);
  // the dormer: a glass front over the knee wall line, timber cheeks above the roof, a shallow red roof
  { const z0 = Z - HW, mid = (D0 + D1) / 2;
    const both = (x0, x1, v0, v1) => { BX(x0, x1, ry(v0), ry(v1), z0 - 0.08, z0, darkM); BX(x0, x1, ry(v0), ry(v1), z0, z0 + 0.04, woodM); };
    both(D0, D1, 0, 0.85); both(D0, D1, 3.35, 3.65);
    for (const [a, b] of [[D0, D0 + 0.12], [mid - 0.06, mid + 0.06], [D1 - 0.12, D1]]) both(a, b, 0.85, 3.35);
    BX(D0, D1, ry(2.35), ry(2.42), z0 - 0.06, z0 + 0.02, darkM);
    const gb = new THREE.Mesh(new THREE.BoxGeometry(D1 - D0, 2.5, 0.02), glass); gb.position.set(mid, ry(2.1), z0 - 0.03); gb.userData.noCast = true; scene.add(gb);
    const cheek = [[-HW, CAB.kw], [-HW, 3.65], [-0.75, 4.75]];
    xWall(cheek, D0, 0.08, darkM); xWall(cheek, D0 + 0.04, 0.04, woodM); xWall(cheek, D1, 0.04, woodM); xWall(cheek, D1 + 0.08, 0.08, darkM);
    slope(D0 - 0.15, D1 + 0.15, Z - 0.75, ry(4.75), Z - HW - 0.35, ry(3.65 - 1.1 / 2.25 * 0.35), 0.14, roofM);
    slope(D0, D1, Z - 0.75, ry(4.75), z0, ry(3.65), -0.03, woodM); }
  // the stove in the back corner, its pipe up through the south slope into a square chimney
  { const sx = 81.07, sz = Z - 1.82, out = RV(1.82);
    BX(80.45, 81.5, F, F + 0.04, Z - 2.25, Z - 1.4, stoneM); BX(80.8, 81.34, F + 0.04, F + 0.7, Z - 2.09, Z - 1.55, ironM);
    BX(81.34, 81.356, F + 0.2, F + 0.5, Z - 1.95, Z - 1.69, warm);
    binAdd(bins, new THREE.CylinderGeometry(0.075, 0.075, out + 0.1 - (F + 0.7), 6), ironM, _m4.makeTranslation(sx, (out + 0.1 + F + 0.7) / 2, sz));
    BX(sx - 0.17, sx + 0.17, out - 0.1, ry(CAB.H + 0.75), sz - 0.17, sz + 0.17, ironM); BX(sx - 0.24, sx + 0.24, ry(CAB.H + 0.75), ry(CAB.H + 0.81), sz - 0.24, sz + 0.24, ironM); }
  // the bookshelf on the back wall
  { const s0 = Z - 0.4, s1 = Z + 2.0;
    BX(80.42, 80.8, F, ry(2.4), s0, s0 + 0.04, darkM); BX(80.42, 80.8, F, ry(2.4), s1 - 0.04, s1, darkM);
    for (const v of [0, 0.5, 1.0, 1.5, 2.0, 2.36]) BX(80.42, 80.8, ry(v), ry(v + 0.04), s0 + 0.04, s1 - 0.04, darkM);
    let sd = 77; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (const v of [0.04, 0.54, 1.04, 1.54]) for (let u = s0 + 0.06; u < s1 - 0.16;) {
      const w = 0.16 + r() * 0.28, h = 0.26 + r() * 0.14; if (u + w > s1 - 0.06) break;
      if (r() > 0.12) BX(80.46, 80.74 - r() * 0.05, ry(v), ry(v + h), u, u + w, bookM[Math.floor(r() * bookM.length)]);
      u += w + 0.01; } }
  // the bed under the north slope
  BX(81.6, 83.7, F, F + 0.25, Z + 1.35, Z + 2.75, darkM); BX(81.65, 83.65, F + 0.25, F + 0.42, Z + 1.4, Z + 2.7, whiteM);
  BX(82.3, 83.68, F + 0.42, F + 0.46, Z + 1.38, Z + 2.72, blueM); BX(81.72, 82.15, F + 0.42, F + 0.53, Z + 1.55, Z + 2.55, whiteM);
  // the sofa under the dormer, a rug and a low table
  BX(83.3, 85.3, F, F + 0.42, Z - 2.9, Z - 2.05, sofaM); BX(83.3, 85.3, F + 0.42, F + 0.85, Z - 2.95, Z - 2.7, sofaM);
  for (const x of [83.3, 85.15]) BX(x, x + 0.15, F + 0.42, F + 0.62, Z - 2.9, Z - 2.05, sofaM);
  BX(RUG.x0, RUG.x1, F, F + 0.03, RUG.z0, RUG.z1, rugM);   // 3 cm proud of the floor, well clear of it at any distance
  BX(83.8, 84.8, F + 0.36, F + 0.42, Z - 1.5, Z - 0.9, darkM);
  for (const [x, z] of [[83.85, -1.45], [84.75, -1.45], [83.85, -0.95], [84.75, -0.95]]) BX(x - 0.03, x + 0.03, F + 0.03, F + 0.36, Z + z - 0.03, Z + z + 0.03, darkM);
  // the desk by the glass, looking out over the water: a screen, a keyboard, a lamp and a chair
  BX(86.1, 86.85, F + 0.72, F + 0.77, Z - 2.3, Z - 0.6, darkM);
  for (const z of [-2.28, -0.66]) BX(86.12, 86.83, F, F + 0.72, Z + z, Z + z + 0.04, darkM);
  BX(86.55, 86.6, F + 0.77, F + 0.95, Z - 1.47, Z - 1.43, ironM); BX(86.52, 86.58, F + 0.92, F + 1.27, Z - 1.8, Z - 1.1, ironM);
  { const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.31), new THREE.MeshBasicMaterial({ map: deskScreenTex(), color: new THREE.Color(1.35, 1.35, 1.35), toneMapped: true }));
    scr.rotation.y = -Math.PI / 2; scr.position.set(86.512, F + 1.095, Z - 1.45); scr.name = 'desk screen'; scr.userData.noCast = true; scene.add(scr); }   // faces the chair
  BX(86.25, 86.4, F + 0.77, F + 0.79, Z - 1.7, Z - 1.2, ironM);
  BX(86.7, 86.74, F + 0.77, F + 1.15, Z - 2.12, Z - 2.08, ironM); BX(86.62, 86.78, F + 1.1, F + 1.18, Z - 2.18, Z - 2.0, warm);
  BX(85.3, 85.8, F + 0.45, F + 0.52, Z - 1.7, Z - 1.2, ironM); BX(85.25, 85.32, F + 0.52, F + 1.05, Z - 1.68, Z - 1.22, ironM);
  BX(85.52, 85.58, F + 0.08, F + 0.45, Z - 1.48, Z - 1.42, ironM); BX(85.3, 85.8, F, F + 0.06, Z - 1.48, Z - 1.42, ironM); BX(85.52, 85.58, F, F + 0.06, Z - 1.7, Z - 1.2, ironM);
  // plants by the glass and a floor lamp by the sofa
  for (const [x, z, k] of [[86.62, 2.4, 1], [86.62, -2.68, 0.85]]) {
    binAdd(bins, new THREE.CylinderGeometry(0.2 * k, 0.15 * k, 0.35 * k, 6), potM, _m4.makeTranslation(x, F + 0.175 * k, Z + z));
    binAdd(bins, new THREE.IcosahedronGeometry(0.38 * k, 0), plantM, _m4.compose(_v.set(x, F + 0.7 * k, Z + z), _q.setFromAxisAngle(_Y, x), _s.set(1, 1.3, 1))); _s.set(1, 1, 1); }
  BX(82.97, 83.03, F, F + 1.45, Z - 2.63, Z - 2.57, ironM); binAdd(bins, new THREE.CylinderGeometry(0.12, 0.2, 0.25, 6), warm, _m4.makeTranslation(83.0, F + 1.5, Z - 2.6));
  // two pendants hanging from the ridge over the room
  for (const x of [82.3, 84.9]) {
    BX(x - 0.01, x + 0.01, ry(2.62), RV(0), Z - 0.01, Z + 0.01, ironM);
    binAdd(bins, new THREE.ConeGeometry(0.2, 0.2, 6), darkM, _m4.makeTranslation(x, ry(2.55), Z)); BX(x - 0.06, x + 0.06, ry(2.38), ry(2.46), Z - 0.06, Z + 0.06, warm); }
  // the deck: timber on a deep fascia, light strips along its front edge and under each step's nose; three steps down to the dock
  BX(X1 + 0.06, CAB.deck, F - 0.5, F - 0.002, Z - 2.6, Z + 2.6, deckM);
  for (let z = Z - 2.3; z < Z + 2.6; z += 0.6) BX(X1 + 0.08, CAB.deck - 0.02, F - 0.002, F + 0.006, z - 0.012, z + 0.012, lineM);
  BX(CAB.deck - 0.01, CAB.deck + 0.012, F - 0.07, F - 0.03, Z - 2.55, Z + 2.55, warm);
  for (let k = 1; k <= 3; k++) {
    const top = F + (CAB.dockY - F) * k / 4, x0 = CAB.deck + (k - 1) * 0.4;
    BX(x0, x0 + 0.4, 0.2, top, Z - 0.8, Z + 0.8, deckM); BX(x0 + 0.4, x0 + 0.412, top - 0.07, top - 0.03, Z - 0.75, Z + 0.75, warm); }
  // the puppy's house on the beach south of the dock: cherry walls, a charcoal roof like the cabin's, its round-topped door to the water;
  // a bowl beside it and a bone left out on the sand
  { const hx = 90.6, hz = Z - 3.9, gy = hkRaw(hx, hz) - 0.02, wW = 0.9, dD = 1.0, wh = 0.62, rh = 0.42, red = mat(0x7fc4a8, 0x183028);
    BX(hx - dD / 2 - 0.04, hx + dD / 2 + 0.04, gy - 0.1, gy + 0.08, hz - wW / 2 - 0.04, hz + wW / 2 + 0.04, deckM);   // its little floor, deep enough to meet the ground where it slopes
    BX(hx - dD / 2, hx + dD / 2, gy + 0.08, gy + 0.08 + wh, hz - wW / 2, hz + wW / 2, red);
    { const sh = new THREE.Shape([[-wW / 2, 0], [wW / 2, 0], [0, rh]].map(([u, v]) => new THREE.Vector2(u, v)));   // the gable over the walls
      binAdd(bins, new THREE.ExtrudeGeometry(sh, { depth: dD, bevelEnabled: false }), red, _m4.compose(_v.set(hx + dD / 2, gy + 0.08 + wh, hz), _q.setFromAxisAngle(_Y, -Math.PI / 2), _s)); }
    const top = gy + 0.08 + wh, ov = 0.12;
    for (const sd of [-1, 1]) slope(hx - dD / 2 - ov, hx + dD / 2 + ov, hz, top + rh + 0.02, hz + sd * (wW / 2 + ov), top - ov * rh / (wW / 2) + 0.02, 0.06, roofM);
    BX(hx - dD / 2 - ov - 0.01, hx + dD / 2 + ov + 0.01, top + rh + 0.03, top + rh + 0.09, hz - 0.05, hz + 0.05, whiteM);   // a cream ridge
    const dx = hx + dD / 2 + 0.012, dw = 0.2;   // the doorway: dark, with a round top, standing just proud of the wall
    BX(dx - 0.012, dx, gy + 0.08, gy + 0.08 + 0.3, hz - dw, hz + dw, darkM);
    binAdd(bins, new THREE.CylinderGeometry(dw, dw, 0.012, 8, 1, false, Math.PI, Math.PI), darkM, _m4.compose(_v.set(dx - 0.006, gy + 0.38, hz), _q.setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)), _s));
    BX(dx - 0.004, dx + 0.016, gy + 0.08, gy + 0.08 + 0.32, hz - dw - 0.05, hz - dw, whiteM); BX(dx - 0.004, dx + 0.016, gy + 0.08, gy + 0.08 + 0.32, hz + dw, hz + dw + 0.05, whiteM);
    BX(dx, dx + 0.02, top + 0.06, top + 0.16, hz - 0.16, hz + 0.16, whiteM);   // a name board over the door
    const bx = hx + dD / 2 + 0.35, bz = hz, by = hkRaw(bx, bz) - 0.01;   // the food plate in front of the door: a shallow blue dish heaped with kibble
    binAdd(bins, new THREE.CylinderGeometry(0.19, 0.15, 0.045, 10), blueM, _m4.makeTranslation(bx, by + 0.0225, bz));
    binAdd(bins, new THREE.CylinderGeometry(0.15, 0.15, 0.012, 10), floorM, _m4.makeTranslation(bx, by + 0.05, bz));
    for (const [kx, kz] of [[0, 0], [0.06, 0.04], [-0.05, 0.05], [0.03, -0.06], [-0.06, -0.03]]) binAdd(bins, new THREE.TetrahedronGeometry(0.035, 0), floorM, _m4.makeTranslation(bx + kx, by + 0.065, bz + kz));
    const ox = 87.3, oz = Z - 5.4, oy = hkRaw(ox, oz) + 0.035, ang = 0.7;   // the bone, out in the yard
    binAdd(bins, new THREE.CylinderGeometry(0.025, 0.025, 0.2, 5), whiteM, _m4.compose(_v.set(ox, oy, oz), _q.setFromUnitVectors(_Y, _v2.set(Math.sin(ang), 0, Math.cos(ang))), _s));
    for (const e of [-1, 1]) for (const f of [-1, 1]) binAdd(bins, new THREE.IcosahedronGeometry(0.035, 0), whiteM,
      _m4.makeTranslation(ox + Math.sin(ang) * 0.1 * e + Math.cos(ang) * 0.03 * f, oy, oz + Math.cos(ang) * 0.1 * e - Math.sin(ang) * 0.03 * f)); }
  // the lamps' light, baked once into the vertices: no lights at run time and no extra draws. The faces near a lamp are split into pieces
  // no longer than 0.45 m so the pools of light fall off smoothly; each corner then takes warm light from the lamps that face it.
  // The light rides in a 'bake' attribute that the merge adds to each vertex's glow; downward faces lying on the floor or the deck,
  // which nobody can ever see, are dropped on the way.
  { const lamp = (x, y, z, c, I, R, out = false) => ({ p: new THREE.Vector3(x, y, z), c: new THREE.Color(c), I, R, out });
    const LAMPS = [lamp(82.3, ry(2.4), Z, 0xffc070, 1.25, 4.6), lamp(84.9, ry(2.4), Z, 0xffc070, 1.25, 4.6), lamp(83.0, F + 1.45, Z - 2.6, 0xffc070, 1.0, 3.2),
      lamp(86.7, F + 1.1, Z - 2.09, 0xffd8a0, 0.6, 1.9), lamp(81.5, F + 0.35, Z - 1.82, 0xff7a30, 1.0, 2.4),
      lamp(X1 + 0.6, F + 1.6, Z, 0xffc070, 0.55, 4.2, true)];   // the last: the glow through the glass gable onto the deck and steps
    const inRoom = (x, y, z) => x > X0 - 0.02 && x < X1 + 0.02 && Math.abs(z - Z) < HW + 0.02 && y > F - 0.01;   // the inside faces of the room (and its glass line)
    const lit = (L, x, y, z) => L.out ? !(x > X0 && x < X1 - 0.02 && Math.abs(z - Z) < HW - 0.02) : inRoom(x, y, z);
    const A = new THREE.Vector3(), Bv = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), cen = new THREE.Vector3(), d = new THREE.Vector3();
    const near = () => LAMPS.some(L => L.I > 0 && lit(L, cen.x, cen.y, cen.z) && cen.distanceTo(L.p) < L.R + 0.6 && d.subVectors(L.p, cen).dot(N) > 0);
    for (const [m, b] of bins) {
      const P = [], Nn = [], K = [], alb = m.color, glowy = m.emissiveIntensity >= 1.5;
      const light = (v, out) => {   // the baked glow at one point of this face
        let r = 0, g = 0, bl = 0;
        for (const L of LAMPS) {
          if (!lit(L, v.x, v.y, v.z)) continue;
          d.subVectors(L.p, v); const dist = d.length(); if (dist >= L.R) continue;
          const ndl = d.dot(N) / dist; if (ndl <= 0) continue;
          const f = L.I * ndl * (1 - dist / L.R) ** 2; r += L.c.r * f; g += L.c.g * f; bl += L.c.b * f;
        }
        return out.set(alb.r * r * 0.55, alb.g * g * 0.55, alb.b * bl * 0.55);
      };
      const la = new THREE.Vector3(), lb = new THREE.Vector3(), lc = new THREE.Vector3(), lm = new THREE.Vector3(), mid = new THREE.Vector3();
      const emit = (a, b2, c) => { for (const v of [a, b2, c]) { P.push(v.x, v.y, v.z); Nn.push(N.x, N.y, N.z); light(v, la); K.push(la.x, la.y, la.z); } };
      // split a face only where its light bends: across its longest edge, while the light half way along it is more than a little off a straight line
      const split = (a, b2, c, depth) => {
        const ab = a.distanceToSquared(b2), bc = b2.distanceToSquared(c), ca = c.distanceToSquared(a), mx = Math.max(ab, bc, ca);
        if (mx <= 0.3 * 0.3 || depth > 9) return emit(a, b2, c);
        const [p, q, r] = mx === ab ? [a, b2, c] : mx === bc ? [b2, c, a] : [c, a, b2];   // p-q is the longest edge, r the corner across
        mid.copy(p).lerp(q, 0.5); light(p, la); light(q, lb); light(mid, lm);
        const cn = lc.copy(p).add(q).add(r).divideScalar(3); const lr = light(r, new THREE.Vector3()), lcen = light(cn, new THREE.Vector3());
        const off = Math.max(Math.abs(lm.x - (la.x + lb.x) / 2), Math.abs(lm.y - (la.y + lb.y) / 2), Math.abs(lm.z - (la.z + lb.z) / 2),
          Math.abs(lcen.x - (la.x + lb.x + lr.x) / 3), Math.abs(lcen.y - (la.y + lb.y + lr.y) / 3), Math.abs(lcen.z - (la.z + lb.z + lr.z) / 3));
        if (off < 0.012) return emit(a, b2, c);
        const m2 = p.clone().lerp(q, 0.5); split(p, m2, r, depth + 1); split(m2, q, r, depth + 1);
      };
      for (let i = 0; i < b.p.length; i += 9) {
        A.fromArray(b.p, i); Bv.fromArray(b.p, i + 3); C.fromArray(b.p, i + 6); N.fromArray(b.n, i);
        cen.copy(A).add(Bv).add(C).divideScalar(3);
        if (N.y < -0.99 && (Math.abs(cen.y - F) < 0.012 || Math.abs(cen.y - (F - 0.002)) < 0.002) && cen.x > X0 - 0.3 && cen.x < CAB.deck + 0.1 && Math.abs(cen.z - Z) < HW + 0.3) continue;   // a bottom on the floor or the deck
        if (glowy) { P.push(...A.toArray(), ...Bv.toArray(), ...C.toArray()); Nn.push(N.x, N.y, N.z, N.x, N.y, N.z, N.x, N.y, N.z); K.push(0, 0, 0, 0, 0, 0, 0, 0, 0); }   // a lamp's own glow needs no more
        else if (near()) split(A.clone(), Bv.clone(), C.clone(), 0); else emit(A, Bv, C);
      }
      b.p = P; b.n = Nn; if (K.some(v => v > 0)) b.k = K;
    } }
  bakeInto(bins, scene);
}
// the bikes: a frame, a fork that steers with its wheel and handlebar, a rear wheel and the cranks, each its own group
{
  const chrome = M(0xc8ccd2, { metalness: 0.8, roughness: 0.3 }), tyre = M(0x15161a, { roughness: 0.8 }), seatM = M(0x2a1e16, { roughness: 0.7 });
  const rod = (bins, m, a, b, t = 0.035) => { const d = _v2.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); d.normalize();
    binAdd(bins, new THREE.BoxGeometry(t, t, L), m, _m4.compose(_v.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d), _s)); };
  const wheel = parent => {
    const g = new THREE.Group(), bins = new Map();
    const t = new THREE.TorusGeometry(BIKE.R - 0.015, 0.03, 5, 12); t.rotateY(Math.PI / 2); binAdd(bins, t, tyre, _m4.identity());
    for (let k = 0; k < 3; k++) binAdd(bins, new THREE.BoxGeometry(0.012, 2 * BIKE.R - 0.05, 0.012), chrome, _m4.compose(_v.set(0, 0, 0), _q.setFromAxisAngle(_v2.set(1, 0, 0), k * Math.PI / 3), _s));
    bakeInto(bins, g); parent.add(g); return g;
  };
  for (const b of bikes) {
    const frameM = M(b.color, { roughness: 0.45, metalness: 0.3, emissive: new THREE.Color(b.color).multiplyScalar(0.18), emissiveIntensity: 1 });
    const fb = new Map(), RA = [0, BIKE.R, -0.4], BB = [0, 0.2, 0], ST = [0, 0.48, -0.11], HT = [0, 0.58, 0.28], HB = [0, 0.46, 0.31];
    for (const sx of [-0.05, 0.05]) { rod(fb, frameM, [sx, RA[1], RA[2]], [sx * 0.4, 0.2, -0.02], 0.025); rod(fb, frameM, [sx, RA[1], RA[2]], [sx * 0.4, ST[1], ST[2]], 0.022); }
    rod(fb, frameM, BB, ST); rod(fb, frameM, ST, HT); rod(fb, frameM, BB, HB, 0.04);
    rod(fb, chrome, ST, [0, 0.53, -0.125], 0.025); B_(fb, 0.11, 0.05, 0.21, seatM, 0, 0.555, -0.13);
    bakeInto(fb, b.g);
    b.wheels.push(wheel(b.g)); b.wheels[0].position.set(0, BIKE.R, -0.4);
    // the fork turns about the head tube; the front wheel, the stem and the swept-back handlebar go with it
    b.fork.position.set(0, 0.46, 0.32); b.g.add(b.fork);
    const kb = new Map(), axle = [0, BIKE.R - 0.46, 0.08];
    rod(kb, frameM, [0, -0.02, 0], [0, 0.17, -0.04], 0.05);
    for (const sx of [-0.05, 0.05]) rod(kb, chrome, [sx * 0.6, 0, 0], [sx, axle[1], axle[2]], 0.022);
    rod(kb, chrome, [0, 0.15, -0.03], [0, 0.3, -0.03], 0.03);
    for (const sx of [-1, 1]) { rod(kb, chrome, [0, 0.3, -0.03], [sx * 0.2, 0.27, -0.17], 0.025); B_(kb, 0.03, 0.03, 0.09, tyre, sx * 0.2, 0.27, -0.17); }
    bakeInto(kb, b.fork);
    b.wheels.push(wheel(b.fork)); b.wheels[1].position.set(0, axle[1], axle[2]);
    // the cranks: a chainring and two arms with pedals, turned as you pedal
    b.crankG.position.set(0, 0.2, 0); b.g.add(b.crankG);
    const cb = new Map(); { const t = new THREE.TorusGeometry(0.07, 0.012, 4, 10); t.rotateY(Math.PI / 2); binAdd(cb, t, chrome, _m4.makeTranslation(0.06, 0, 0)); }
    for (const s of [-1, 1]) { B_(cb, 0.02, 0.14, 0.025, chrome, s * 0.08, s * 0.06, 0); B_(cb, 0.08, 0.02, 0.05, tyre, s * 0.12, s * 0.12, 0); }
    bakeInto(cb, b.crankG);
    b.g.traverse(o => { if (o.isMesh) o.userData.noCast = true; });
    scene.add(b.g); bikePlace(b);
  }
  function B_(bins, w, h, d, m, x, y, z) { bakeBox(bins, w, h, d, m, x, y, z); }
}
// riding a bike: get on next to one, pedal with W, steer with A and D, brake with S or Space; it climbs slowly and coasts downhill
const bikeCam = new THREE.Vector3(), bikeLook = new THREE.Vector3();
function canBike() {
  if (!walk.on || walk.sit || walk.ride || walk.car || walk.bike || walk.jy > 0 || walker.position.z > -100) return null;
  const p = walker.position; let best = null, bd = 1.4;
  for (const b of bikes) { const d = Math.hypot(p.x - b.x, p.z - b.z); if (d < bd && Math.abs(p.y - b.y) < 1.2) { bd = d; best = b; } }
  return best;
}
function mountBike(b) {
  walk.bike = b; walk.jy = walk.vy = 0; b.v = 0; b.roll = 0; walker.rotation.order = 'YXZ';
  const [fx, fz] = carFwd(b.h); bikeCam.set(b.x - fx * 3.2, b.y + 1.7, b.z - fz * 3.2);
  walkWhere.textContent = 'Riding a bike on the hiking island';
}
function exitBike(force = false) {
  const b = walk.bike; if (!b) return;
  if (!force && Math.abs(b.v) > 0.8) { walk.sitMsg = 1.6; return; }
  b.v = 0; b.steer = 0; b.roll = 0.1; walk.bike = null; bikePlace(b);
  fig.rotation.set(0, 0, 0); fig.position.set(0, 0, 0); legL.rotation.x = legR.rotation.x = armL.rotation.x = armR.rotation.x = 0; blob.position.y = 0.02;
  walker.rotation.set(0, b.h, 0);
  const [fx, fz] = carFwd(b.h), [rx, rz] = carRight(b.h);
  const spots = [[-rx, -rz, 0.75], [rx, rz, 0.75], [-fx, -fz, 1.05], [fx, fz, 1.05], [-rx, -rz, 1.2], [rx, rz, 1.2]].map(([dx, dz, k]) => [b.x + dx * k, b.z + dz * k]);
  const [x, z] = spots.find(([x, z]) => walkHeight(x, z) !== WATER_Y && !walkBlocked(x, z, 0)) || spots[0];
  walker.position.set(x, 0, z); walk.y = walkHeight(x, z); walker.position.y = walk.y;
  walk.face = b.h; walk.yaw = b.h + Math.PI; walk.pitch = 0.32;
  walkWhere.textContent = hkPlace(x, z);
  placeWalkCam(1);
}
function bikeDrive(dt) {
  const b = walk.bike, k = c => keys.has(c) ? 1 : 0, pad = walk.pad;
  const thr = hkClamp(k('KeyW') + k('ArrowUp') + pad.f - k('KeyS') - k('ArrowDown') - pad.b, -1, 1);
  const steerIn = hkClamp(k('KeyA') + k('ArrowLeft') + pad.l - k('KeyD') - k('ArrowRight') - pad.r, -1, 1);
  const hand = k('Space') || walk.jumpReq ? 1 : 0; walk.jumpReq = false;
  const [fx, fz] = carFwd(b.h), e = BIKE.WB / 2;
  const sl = (bikeGround(b.x + fx * e, b.z + fz * e) - bikeGround(b.x - fx * e, b.z - fz * e)) / BIKE.WB;
  if (hand) b.v -= Math.sign(b.v) * Math.min(Math.abs(b.v), 9 * dt);
  else {
    let a;
    if (thr > 0) a = b.v < -0.1 ? 6 : 3.4 * thr * (1 - Math.max(0, b.v) / 7.5);
    else if (thr < 0) a = b.v > 0.1 ? 6 * thr : 1.2 * thr;
    else a = -Math.sign(b.v) * Math.min(Math.abs(b.v) / dt, 0.35 + 0.02 * b.v * b.v);
    a -= 9.8 * 0.42 * sl / Math.sqrt(1 + sl * sl);   // uphill slows you, downhill speeds you up
    b.v = hkClamp(b.v + a * dt, -1.2, 10);
    if (Math.abs(b.v) < 0.03 && !thr && Math.abs(sl) < 0.12) b.v = 0;
  }
  const want = steerIn * 0.62 * (1 - Math.min(0.6, Math.abs(b.v) / 12));
  b.steer += hkClamp(want - b.steer, -3 * dt, 3 * dt);
  // move in small steps; a step into something turns the bike along it, or stops it
  const n = Math.max(1, Math.ceil(Math.abs(b.v) * dt / 0.12));
  for (let i = 0; i < n; i++) {
    const ds = b.v * dt / n, turn = ds / BIKE.WB * Math.tan(b.steer);
    const p = vehStep((x, z, h) => bikeFits(b, x, z, h), b.x, b.z, b.h, ds, turn, BIKE.WB, Math.sign(b.steer) * Math.sign(ds) || 1);
    if (p) { b.x = p.x; b.z = p.z; b.h = p.h; b.v *= p.k; continue; }
    b.v = -b.v * 0.1; break;
  }
  b.spin += b.v * dt / BIKE.R;
  if (thr > 0 && b.v > 0) b.crank += b.v * dt / BIKE.R * 0.5;
  const lean = hkClamp(-Math.atan(b.v * b.v * Math.tan(b.steer) / (BIKE.WB * 9.8)), -0.5, 0.5);
  b.roll += (lean - b.roll) * (1 - Math.exp(-dt * 6));
  bikePlace(b);
  // the rider: on the saddle, hands on the grips, legs going round with the pedals
  b.g.updateMatrixWorld(); walker.position.copy(b.g.localToWorld(_v.set(0, 0.19, -0.16)));
  walker.rotation.set(b.pitch, b.h, b.roll); walk.y = walker.position.y; walk.face = b.h;
  legL.rotation.x = -0.42 + 0.3 * Math.sin(b.crank); legR.rotation.x = -0.42 - 0.3 * Math.sin(b.crank); armL.rotation.x = armR.rotation.x = -1.0;
  fig.position.set(0, 0, 0); fig.rotation.x = 0.12; blob.position.y = -0.17;
  // chase camera, kept above the hills
  const [cx, cz] = carFwd(b.h), dist = hkClamp(walk.dist, 2.5, 8) * 0.75 + 0.8;
  bikeCam.lerp(_v2.set(b.x - cx * dist, b.y + 0.9 + dist * 0.25, b.z - cz * dist), 1 - Math.exp(-dt * 4));
  bikeCam.y = Math.max(bikeCam.y, bikeGround(bikeCam.x, bikeCam.z) + 0.5);
  camera.position.copy(bikeCam); bikeLook.set(b.x + cx * 1.2, b.y + 0.7, b.z + cz * 1.2); camera.lookAt(bikeLook);
  walk.sitMsg = Math.max(0, (walk.sitMsg || 0) - dt);
  sitBtnState(Math.abs(b.v) < 0.8, 'Get off');
  sitHintText(walk.sitMsg > 0 ? 'Slow down first to get off.' : `Riding a bike at ${Math.round(Math.abs(b.v) * 3.6)} km/h. W and S or the move button to pedal and brake, A and D to steer, Space to brake, E to get off.`);
}
// speedboats: one tied up beside each dock's head. Step aboard from the dock, drive anywhere on the open lake (round the ring too, clear of the ferry),
// and step off at either dock, onto the ring or onto the island's beach
const BOAT = { hl: 3.3, hw: 1.15, deck: 0.12, vmax: 14 };
const boats = [[30, -81.0, 0xd2302a], [30, -103.0, 0x1f6fd0]].map(([x, z, color]) => ({ x, z, hx: x, hz: z, h: Math.PI / 2, color, v: 0, w: 0, steer: 0, y: WATER_Y, pitch: 0, roll: 0, lean: 0, lift: 0,
  g: new THREE.Group(), wheel: new THREE.Group(), foam: new THREE.Group() }));
const boatLocal = (b, x, z) => { const dx = x - b.x, dz = z - b.z, [fx, fz] = carFwd(b.h), [rx, rz] = carRight(b.h); return [dx * rx + dz * rz, dx * fx + dz * fz]; };   // [to its right, to its bow]
const tnAtBrink = (x,z) => x>TN_MT.x0 && x<TN_MT.x1 && z>TN_FALL.z-5 && z<TN_MT.z1 && tnRiverNear(x,z).d<TN_FALL.hw+18;
const boatWater = (x, z) => !tnAtBrink(x,z) && Math.abs(x) < 1000 && Math.abs(z) < 1000 && !sbPierAt(x, z) && hkD(x, z) > 1.06 && (groundAt(x, z) === WATER_Y || inRingTunnel(x, z)) && !ferryNear(x, z);   // under the ring's humps too
const ferryNear = (x, z) => { const dx = x - ferry.x, dz = z - ferry.z, c = Math.cos(ferry.h), sn = Math.sin(ferry.h);   // the ferry's hull, with a little room round it
  return Math.abs(dx * c - dz * sn) < FERRY.hw + 0.4 && Math.abs(dx * sn + dz * c) < FERRY.hl + 0.6; };
const BOAT_PTS = [[0, 3.25], [0.78, 2.45], [-0.78, 2.45], [1.15, 1.2], [-1.15, 1.2], [1.15, -1.0], [-1.15, -1.0], [1.15, -3.3], [-1.15, -3.3], [0, -3.3]];
function boatFits(b, x, z, h) {
  const [fx, fz] = carFwd(h), [rx, rz] = carRight(h);
  for (const [a, c] of BOAT_PTS) {
    const px = x + rx * a + fx * c, pz = z + rz * a + fz * c;
    if (!boatWater(px, pz)) return false;
    for (const o of boats) if (o !== b) { const [lx, lz] = boatLocal(o, px, pz); if (Math.abs(lx) < BOAT.hw + 0.15 && Math.abs(lz) < BOAT.hl + 0.15) return false; }
  }
  return true;
}
function boatPose(b, dt) {   // float on the drawn swell, the bow lifting with speed and the hull banking into turns
  const t = waterU.time.value, [fx, fz] = carFwd(b.h), [rx, rz] = carRight(b.h), at = (a, c) => waveH(b.x + rx * a + fx * c, b.z + rz * a + fz * c, t);
  const mid = at(0, 0), bow = at(0, 2.6), stern = at(0, -2.6), lft = at(-1, 0), rgt = at(1, 0), sp = Math.max(0, b.v) / BOAT.vmax;
  b.lift += (sp * 0.18 - b.lift) * (1 - Math.exp(-dt * 2));
  b.y = WATER_Y + mid * 0.6 + (bow + stern) * 0.2 + b.lift;
  b.pitch = -Math.atan2(bow - stern, 5.2) * 0.8 - 0.09 * sp;
  b.lean += (hkClamp(-b.w * b.v * 0.025, -0.16, 0.16) - b.lean) * (1 - Math.exp(-dt * 3));
  b.roll = Math.atan2(lft - rgt, 2) * 0.6 + b.lean;
  b.g.position.set(b.x, b.y, b.z); b.g.rotation.set(b.pitch, b.h, b.roll, 'YXZ');
  b.wheel.rotation.z = -b.steer * 3;
  const f = hkClamp(Math.abs(b.v) / 6, 0, 1); b.foam.visible = f > 0.05; b.foam.scale.set(0.6 + f * 0.6, 0.4 + f * 0.8, 0.3 + f * 1.4);
}
function boatTick(dt) { for (const b of boats) if (b !== walk.boat) boatPose(b, dt); }
// an open runabout: navy, a colour stripe and white topsides, a chrome rail, a raked windscreen, a console with a wheel and a lit dash,
// two helm seats, a stern bench, an outboard motor, a sun pad in the bow, nav lights and a stern light
{
  const { hw, deck } = BOAT, OUT = [[-hw, -3.3], [hw, -3.3], [hw, 1.2], [0.78, 2.45], [0, 3.3], [-0.78, 2.45], [-hw, 1.2]];
  const plan = (k = 1) => { const sh = new THREE.Shape(); OUT.forEach(([x, z], i) => i ? sh.lineTo(x * k, -z * k) : sh.moveTo(x * k, -z * k)); return sh; };
  const hullW = M(0xf2f2ee, { roughness: 0.5, emissive: 0x2a2a2c, emissiveIntensity: 1 }), hullB = M(0x14233f, { roughness: 0.6 });
  const teak = M(0xa77a4f, { roughness: 0.85, emissive: 0x24180c, emissiveIntensity: 1 }), cushion = M(0xe9e4d8, { roughness: 0.9, emissive: 0x262420, emissiveIntensity: 1 }), dark = M(0x1a1c20, { roughness: 0.6 });
  const chrome = M(0xc8ccd2, { metalness: 0.8, roughness: 0.3 }), screen = M(0x0e1a26, { metalness: 0.6, roughness: 0.15, emissive: 0x0a1622, emissiveIntensity: 1 });
  const dash = glow(0x6ad0ff, 1.6), navR = glow(0xff3030, 2), navG = glow(0x40ff70, 2), white = glow(0xffffff, 2.2);
  const foamM = new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.75, depthWrite: false });
  for (const b of boats) {
    const bins = new Map(), B = (w, h, d, m, x, y, z, ry = 0) => bakeBox(bins, w, h, d, m, x, y, z, ry);
    const stripe = M(b.color, { roughness: 0.5, emissive: new THREE.Color(b.color).multiplyScalar(0.2), emissiveIntensity: 1 });
    for (const [m, y0, y1] of [[hullB, -0.6, -0.28], [stripe, -0.28, -0.1], [hullW, -0.1, deck]]) {
      const g = new THREE.ExtrudeGeometry(plan(), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); binAdd(bins, g, m, _m4.identity());
    }
    { const g = new THREE.ShapeGeometry(plan(0.88)); g.rotateX(-Math.PI / 2); g.translate(0, deck + 0.01, 0); binAdd(bins, g, teak, _m4.identity()); }
    const seg = (m, x0, z0, x1, z1, y, h, t) => { const L = Math.hypot(x1 - x0, z1 - z0); B(t, h, L, m, (x0 + x1) / 2, y, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0)); };
    for (let i = 0; i < OUT.length; i++) { const [x0, z0] = OUT[i], [x1, z1] = OUT[(i + 1) % OUT.length]; seg(hullW, x0, z0, x1, z1, deck + 0.24, 0.48, 0.12); seg(chrome, x0, z0, x1, z1, deck + 0.5, 0.05, 0.16); }
    B(2.0, 0.3, 0.5, cushion, 0, deck + 0.15, -2.7); B(2.0, 0.45, 0.12, cushion, 0, deck + 0.5, -2.98);
    B(0.5, 0.75, 0.55, dark, 0, 0.45, -3.62); B(0.52, 0.2, 0.57, hullW, 0, 0.9, -3.62); B(0.12, 0.7, 0.15, dark, 0, -0.2, -3.58);
    B(0.65, 0.8, 0.6, hullW, 0.56, deck + 0.4, 0.62); B(0.65, 0.8, 0.6, hullW, -0.56, deck + 0.4, 0.62);
    binAdd(bins, new THREE.BoxGeometry(0.5, 0.02, 0.25), dash, _m4.compose(_v.set(0.56, deck + 0.82, 0.45), _q.setFromAxisAngle(_v2.set(1, 0, 0), -0.5), _s));
    binAdd(bins, new THREE.BoxGeometry(2.0, 0.45, 0.04), screen, _m4.compose(_v.set(0, deck + 0.85, 1.08), _q.setFromAxisAngle(_v2.set(1, 0, 0), -0.55), _s));
    for (const sx of [0.56, -0.56]) { B(0.12, 0.3, 0.12, dark, sx, deck + 0.15, -0.3); B(0.55, 0.12, 0.5, cushion, sx, deck + 0.36, -0.3); B(0.55, 0.4, 0.1, cushion, sx, deck + 0.6, -0.56); }
    B(1.1, 0.15, 1.0, cushion, 0, deck + 0.08, 2.05);
    B(0.06, 0.08, 0.12, navR, 0.8, deck + 0.56, 2.35); B(0.06, 0.08, 0.12, navG, -0.8, deck + 0.56, 2.35);
    B(0.04, 1.2, 0.04, dark, 0.3, deck + 0.6, -3.25); B(0.09, 0.09, 0.09, white, 0.3, deck + 1.24, -3.25);
    bakeInto(bins, b.g);
    // the wheel turns with the steering; white water churns off the stern at speed
    { const wb = new Map(); binAdd(wb, new THREE.TorusGeometry(0.15, 0.025, 5, 12), chrome, _m4.identity()); bakeBox(wb, 0.3, 0.025, 0.025, chrome, 0, 0, 0); bakeInto(wb, b.wheel); }
    b.wheel.position.set(0.56, deck + 0.95, 0.3); b.wheel.rotation.order = 'YXZ'; b.wheel.rotation.x = -0.45; b.g.add(b.wheel);
    for (const [x, y, z, r] of [[0, 0, 0, 0.45], [0.45, -0.05, -0.4, 0.35], [-0.45, -0.05, -0.4, 0.35], [0, -0.05, -0.9, 0.4]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), foamM); m.position.set(x, y, z); b.foam.add(m); }
    b.foam.position.set(0, 0.05, -3.9); b.g.add(b.foam);
    b.g.traverse(o => { if (o.isMesh) o.userData.noCast = true; });
    scene.add(b.g); boatPose(b, 1);
  }
}
const boatCam = new THREE.Vector3(), boatLook = new THREE.Vector3();
function canBoat() {   // standing on a dock or the shore right beside a speedboat
  if (!walk.on || walk.sit || walk.ride || walk.car || walk.bike || walk.boat || walk.jy > 0 || walker.position.z > -70) return null;
  const p = walker.position; let best = null, bd = 9;
  for (const b of boats) { const [lx, lz] = boatLocal(b, p.x, p.z), d = Math.abs(lx); if (d < 3 && Math.abs(lz) < BOAT.hl + 0.3 && d < bd) { bd = d; best = b; } }
  return best;
}
function boatExitSpot(b) {   // a free place to stand beside the boat: a dock, the ring or the beach, no higher than a short climb
  const [fx, fz] = carFwd(b.h), [rx, rz] = carRight(b.h);
  for (const off of [1.6, 2.0, 2.5, 3.0]) for (const along of [0, -1.2, 1.2, -2.4, 2.4]) for (const s of [1, -1]) {
    const x = b.x + rx * s * off + fx * along, z = b.z + rz * s * off + fz * along, h = walkHeight(x, z);
    if (h !== WATER_Y && h < 1.2 && !walkBlocked(x, z, 0)) return [x, z];
  }
  return null;
}
function mountBoat(b) {
  walk.boat = b; walk.jy = walk.vy = 0; b.v = 0; b.w = 0; walker.rotation.order = 'YXZ'; blob.visible = false;
  const [fx, fz] = carFwd(b.h); boatCam.set(b.x - fx * 9, b.y + 3.5, b.z - fz * 9);
  walkWhere.textContent = 'Driving a speedboat';
}
function exitBoat(force = false) {
  const b = walk.boat; if (!b) return;
  if (!force && Math.abs(b.v) > 0.8) { walk.sitMsg = 1.6; return; }
  let spot = boatExitSpot(b);
  if (!spot && !force) { walk.sitMsg = 1.6; return; }
  if (!spot) {   // leaving it out on the water: it goes back to its own dock, and you step off there
    b.h = Math.PI / 2; b.z = b.hz; b.x = b.hx;
    for (const dx of [0, -7.2, 7.2, -14.4, 14.4]) if (boatFits(b, b.hx + dx, b.hz, b.h)) { b.x = b.hx + dx; break; }   // beside the other boat if it's tied up here
    boatPose(b, 1);
    spot = [hkClamp(b.x, 25, 35), b.hz + (b.hz < -90 ? -2.2 : 2.2)];
  }
  b.v = b.w = b.steer = 0; walk.boat = null; blob.visible = true;
  fig.rotation.set(0, 0, 0); fig.position.set(0, 0, 0); legL.rotation.x = legR.rotation.x = armL.rotation.x = armR.rotation.x = 0;
  const [x, z] = spot; walker.rotation.set(0, b.h, 0);
  walker.position.set(x, 0, z); walk.y = walkHeight(x, z); walker.position.y = walk.y;
  walk.face = Math.atan2(x - b.x, z - b.z); walk.yaw = walk.face + Math.PI; walk.pitch = 0.32;
  walkWhere.textContent = hkGround(x, z) !== null ? hkPlace(x, z) : 'Walking on the ring';
  placeWalkCam(1);
}
function boatDrive(dt) {
  const b = walk.boat, k = code => keys.has(code) ? 1 : 0, pad = walk.pad;
  const thr = hkClamp(k('KeyW') + k('ArrowUp') + pad.f - k('KeyS') - k('ArrowDown') - pad.b, -1, 1);
  const turn = hkClamp(k('KeyA') + k('ArrowLeft') + pad.l - k('KeyD') - k('ArrowRight') - pad.r, -1, 1);
  const hold = k('Space') || walk.jumpReq ? 1 : 0; walk.jumpReq = false;
  let a = -0.04 * b.v - 0.004 * b.v * Math.abs(b.v);   // the water's drag
  if (hold) a -= Math.sign(b.v) * 5;
  else if (thr > 0) a += b.v < -0.2 ? 6 : 7 * thr * (1 - Math.max(0, b.v) / (BOAT.vmax * 1.15));
  else if (thr < 0) a += b.v > 0.2 ? 6 * thr : 2 * thr;
  b.v = hkClamp(b.v + a * dt, -3, BOAT.vmax); if (hold && Math.abs(b.v) < 0.1) b.v = 0;
  b.steer += (turn * 0.3 - b.steer) * (1 - Math.exp(-dt * 5));
  // a boat turns by moving through the water: barely at rest, best at a good clip, backwards in reverse
  const bite = Math.sign(b.v) * Math.min(1, Math.abs(b.v) / 4) * (1 - 0.35 * Math.max(0, b.v) / BOAT.vmax);
  b.w = b.steer * 2.6 * bite + turn * 0.12;
  const n = Math.max(1, Math.ceil(Math.abs(b.v) * dt / 0.15));
  for (let i = 0; i < n; i++) {
    const nh = b.h + b.w * dt / n, ds = b.v * dt / n, [gx, gz] = carFwd(nh), nx = b.x + gx * ds, nz = b.z + gz * ds;
    if (boatFits(b, nx, nz, nh)) { b.x = nx; b.z = nz; b.h = nh; continue; }
    if (boatFits(b, nx, nz, b.h)) { b.x = nx; b.z = nz; continue; }
    let ok = false;
    for (const d of [0.04, 0.09, 0.16, 0.25]) { for (const sg of [1, -1]) { const h2 = b.h + sg * d, [hx, hz] = carFwd(h2);
      if (boatFits(b, b.x + hx * ds, b.z + hz * ds, h2)) { b.x += hx * ds; b.z += hz * ds; b.h = h2; ok = true; break; } } if (ok) break; }
    if (ok) { b.v *= 0.95; continue; }
    b.v = -b.v * 0.2; break;
  }
  boatPose(b, dt);
  // the driver, seated at the helm with both hands on the wheel
  b.g.updateMatrixWorld(); walker.position.copy(b.g.localToWorld(_v.set(0.56, BOAT.deck + 0.42 - 0.47, -0.32)));
  walker.rotation.set(b.pitch, b.h, b.roll); walk.y = walker.position.y; walk.face = b.h;
  legL.rotation.x = legR.rotation.x = -1.3; fig.position.set(0, 0.1, -0.1); fig.rotation.x = 0;
  armL.rotation.x = -1.05 - b.steer; armR.rotation.x = -1.05 + b.steer;
  // chase camera, kept above the water and anything it passes over
  const [cx, cz] = carFwd(b.h), dist = hkClamp(walk.dist, 2.5, 8) * 0.9 + 4.5;
  boatCam.lerp(_v2.set(b.x - cx * dist, b.y + 1.8 + dist * 0.22, b.z - cz * dist), 1 - Math.exp(-dt * 3.5));
  { const lined = Math.abs(boatCam.z - RING_TUN.z) < RING_TUN.hw, gy = lined && inRingTunnel(boatCam.x, boatCam.z) ? WATER_Y : groundAt(boatCam.x, boatCam.z), hk = hkGround(boatCam.x, boatCam.z);
    boatCam.y = Math.max(boatCam.y, (hk ?? gy) + 0.8, WATER_Y + 3);
    // through a channel under the ring: keep under the road's deck while the camera, or the boat, is lined up with it
    if (lined && Math.abs(Math.abs(boatCam.x) - RING.x) < 14 && Math.abs(b.z - RING_TUN.z) < RING_TUN.hw + 2) boatCam.y = Math.min(boatCam.y, RING_TUN.H - RING_TUN.deck - 0.25); }
  camera.position.copy(boatCam); boatLook.set(b.x + cx * 3, b.y + 0.9, b.z + cz * 3); camera.lookAt(boatLook);
  walk.sitMsg = Math.max(0, (walk.sitMsg || 0) - dt);
  const slow = Math.abs(b.v) < 0.8, out = slow && !!boatExitSpot(b);
  sitBtnState(out, 'Get out');
  sitHintText(walk.sitMsg > 0 ? (slow ? 'Pull up right beside a dock, the ring or the beach to get out.' : 'Slow down first to get out.')
    : `Driving a speedboat at ${Math.round(Math.abs(b.v) * 3.6)} km/h. W for throttle, S to slow and reverse, A and D to steer, Space to stop.${out ? ' Press E to step off.' : ' Pull up beside a dock or the beach to get out.'}`);
}
/* ---------- CN Tower (low-poly, pink-lit) with a walk-in lobby, glass elevator, observation pod and round gardens ---------- */
const TW = new THREE.Vector3(23, 0, -42);
const PLAZA = 0.3, PLAZA_R = 13.2;
const CN_TOP = 17;                                                                         // fins and core end here (above the plaza)
const cnR = y => 1.9 + 2.9 * Math.pow(1 - Math.min(1, Math.max(0, y) / CN_TOP), 2);       // reach of the three fins at height y
const rCore = y => 2.1 - 0.85 * y / CN_TOP;                                                // glass core radius at height y
const CN_A0 = 43.4 * deg;                                                                  // fins point here; paths sit between them
const CN_PATHS = [1, 3, 5].map(k => CN_A0 + k * 60 * deg);                                 // 103.4, 223.4 (entrance, faces the bridge), 343.4
const CN_ENT = CN_PATHS[1];
const CN_ROUND = CN_PATHS.flatMap(a => [a - 30 * deg, a + 30 * deg]).map(a => [TW.x + 11.2 * Math.cos(a), TW.z - 11.2 * Math.sin(a)]);
const LOB_R = 3.7, LOB_H = 2.9;                                                            // hexagonal lobby
const POD_Y = PLAZA + CN_TOP + 1.0, POD_H = 2.6, DECK_R = 3.3;                              // observation deck floor, ceiling height and floor radius
const TUBE_R = 0.95, CAB_R = 0.72, CAB_H = 1.35;
const SKY_B = PLAZA + CN_TOP + 14.0, SKY_Y = SKY_B + 0.4, SKY_H = 1.65, SKY_R = 1.45;             // upper shaft top, SkyPod floor, height, glass radius
const PATIO_Y = POD_Y + 3.75;                                                               // the open patio on top of the main pod's drum
const shaftR = y => 1.2 - 0.42 * Math.min(1, Math.max(0, (y - PATIO_Y) / (SKY_B - PATIO_Y)));   // upper shaft (hex) corner radius at height y
const LEVEL_Y = [PLAZA, POD_Y];                                                             // the elevator stops: lobby and observation deck
// two ladders: observation deck up through a hatch to the patio, and patio up the shaft to the SkyPod. Each runs along direction a;
// rail and climber radii are given at the bottom and top, off0/off1 are where you stand before and after, band is the slab it passes through
const LADDERS = [
  { a: CN_A0 + 90 * deg, lo: 1, hi: 3, y0: POD_Y, y1: PATIO_Y, rail: [1.35, 1.35], body: [1.66, 1.66], off0: 1.98, off1: 2.12, topIn: false,
    band: [POD_Y + POD_H - 0.25, PATIO_Y + 0.25], hatch: [1.2, 1.88, 0.34], name: 'patio' },
  { a: CN_A0, lo: 3, hi: 2, y0: PATIO_Y, y1: SKY_Y, rail: [1.04 + 0.17, shaftR(SKY_B) * 0.866 + 0.17], body: [1.5, shaftR(SKY_B) * 0.866 + 0.46], off0: 1.82, off1: 0.42, topIn: true,
    band: [SKY_B - 0.42, SKY_Y + 0.25], hatch: [0.74, 1.3, 0.3], name: 'SkyPod' },
];
const ladPos = (L, ab, tb, y) => new THREE.Vector3(TW.x + ab * Math.cos(L.a) + tb * Math.sin(L.a), y, TW.z - ab * Math.sin(L.a) + tb * Math.cos(L.a));
const angAt = (x, z) => Math.atan2(-(z - TW.z), x - TW.x);
const angGap = (a, b) => { let d = Math.abs(a - b) % (Math.PI * 2); return d > Math.PI ? Math.PI * 2 - d : d; };
const axis = (dx, dz, a) => [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)];   // [along a, across a]
const hexD = (dx, dz) => { let m = 0; for (let i = 0; i < 6; i++) m = Math.max(m, axis(dx, dz, CN_A0 + i * 60 * deg)[0]); return m; };
const elev = { y: PLAZA, level: 0, moving: false, from: 0, to: 0, k: 0, dur: 6, rider: false, armed: true };
const cab = new THREE.Group();
const dark = M(0x2a2c33, { roughness: 0.5, metalness: 0.3 });
const rimGlow = glow(0xffe2cc, 2.6);
const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), glow(0xff2020, 4));
{
  const DS = THREE.DoubleSide;
  // two shared looks, so the tower's still parts merge into a few draws (each part keeps its own colour and glow per vertex)
  const solid = (c, o = {}) => M(c, { roughness: 0.55, flatShading: true, side: DS, ...o });
  const steel = c => M(c, { metalness: 0.75, roughness: 0.35 });
  // pink light washing up the concrete and fading toward the pod
  const fade = (m, lo, hi) => {
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWY;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWY;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance *= mix(${lo}, ${hi}, smoothstep(1.0, 19.0, vWY));`);
    };
    return m;
  };
  const fins = fade(M(0xb8b4b2, { emissive: 0x6a2a3a, emissiveIntensity: 1, roughness: 0.75, flatShading: true }), '1.0', '0.15');
  const grey = solid(0xd9d7d5);
  const greyDk = solid(0xa9a7a6);
  const glassClear = o => new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.22, roughness: 0.06, metalness: 0.3, side: DS, depthWrite: false, ...o });
  const coreGlass = glassClear({ color: 0xffd8e2, emissive: 0xff4f78, emissiveIntensity: 0.28, opacity: 0.3 });
  const podGlassIn = glassClear({ color: 0x9fb6cc, opacity: 0.16, side: THREE.BackSide });
  const tubeGlass = glassClear({ opacity: 0.18 });
  const pinkLine = glow(0xff4f78, 1.9); pinkLine.side = DS;
  const a0 = CN_A0;
  const LP = 12;   // low poly: every round part of the tower has 12 flat sides, lined up with the hex shaft (a vertex on each hex corner)
  const lpRing = t => { t.rotation.set(Math.PI / 2, 0, -a0); return t; };   // a flat torus, its 12 corners on the same angles
  const lpAng = k => a0 + k * Math.PI * 2 / LP - Math.PI / 2;   // dirPos angle of the k-th corner
  const noCast = o => { o.userData.noCast = true; return o; };
  const hexRot = m => { m.rotation.y = a0; return m; };
  // flat hexagon or hex ring lying in the ground plane, lined up with the lobby
  const hexRing = (r0, r1, mat, y, up = true) => {
    const m = new THREE.Mesh(r0 > 0 ? new THREE.RingGeometry(r0, r1, 6) : new THREE.CircleGeometry(r1, 6), mat);
    m.rotation.set(up ? -Math.PI / 2 : Math.PI / 2, 0, up ? a0 + 30 * deg : -(a0 + 30 * deg));
    return put(m, TW.x, y, TW.z);
  };
  const flatRing = (r0, r1, mat, y, up = true, seg = LP) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, seg, 1, up ? a0 : -a0), mat); m.rotation.x = up ? -Math.PI / 2 : Math.PI / 2;
    return put(m, TW.x, y, TW.z);
  };
  const dirPos = (a, r, y) => new THREE.Vector3(TW.x + Math.cos(a) * r, y, TW.z - Math.sin(a) * r);
  // a flat round slab (ring when r0 > 0) with a square hatch cut out for a ladder
  const holedDisc = (r0, r1, y, L, mat, seg = LP / 2) => {   // arcs take 2 x seg points: 12 sides
    const sh = new THREE.Shape(); sh.absarc(0, 0, r1, a0, a0 + Math.PI * 2, false);
    if (r0 > 0) { const h = new THREE.Path(); h.absarc(0, 0, r0, a0 + Math.PI * 2, a0, true); sh.holes.push(h); }
    if (L) {
      const [h0, h1, ht] = L.hatch, c = Math.cos(L.a), s = Math.sin(L.a);
      const v = (ab, tb) => new THREE.Vector2(ab * c + tb * s, ab * s - tb * c);   // shape x,y -> world dx, -dz once laid flat
      sh.holes.push(new THREE.Path([v(h0, -ht), v(h0, ht), v(h1, ht), v(h1, -ht)]));
    }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, seg), mat); m.rotation.x = -Math.PI / 2;
    return put(m, TW.x, y, TW.z);
  };
  // many small meshes sharing one material, merged into a single draw
  const mergeMeshes = (parts, mat) => {
    const pos = [], nor = [];
    for (const o of parts) {
      o.updateMatrix(); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrix);
      pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return put(new THREE.Mesh(g, mat));
  };
  const at = (o, v, ry = 0) => { o.position.copy(v); o.rotation.y = ry; return o; };
  // a steel ladder along L: two rails (leaning with the shaft if it tapers) with rungs every 30 cm, handrails up past the top, and brackets back to the wall
  const ladderMat = M(0xb9bcc4, { roughness: 0.4, metalness: 0.3, emissive: 0x3a3c42 });   // a light grey that reads without the live lights; full metal looked black
  const buildLadder = (L, wallAt, brackets) => {
    const parts = [], H = L.y1 - L.y0, lean = Math.atan2(L.rail[0] - L.rail[1], H), railR = y => L.rail[0] + (L.rail[1] - L.rail[0]) * (y - L.y0) / H;
    const top = L.y1 + 0.95, len = (top - L.y0) / Math.cos(lean), mid = (L.y0 + top) / 2;
    for (const t of [-0.22, 0.22]) { const r = box(0.05, len, 0.05); at(r, ladPos(L, railR(mid), t, mid), L.a).rotation.z = lean; parts.push(r); }
    for (let y = L.y0 + 0.28; y < L.y1 - 0.05; y += 0.3) { const g = cyl(0.018, 0.018, 0.44, null, 4, true); at(g, ladPos(L, railR(y), 0, y), L.a); g.rotation.x = Math.PI / 2; g.rotation.order = 'YXZ'; parts.push(g); }
    { const g = cyl(0.022, 0.022, 0.44, null, 4, true); at(g, ladPos(L, railR(top), 0, top), L.a); g.rotation.x = Math.PI / 2; g.rotation.order = 'YXZ'; parts.push(g); }   // the grab bar across the top
    for (const y of brackets) { const r0 = wallAt(y), r1 = railR(y); for (const t of [-0.22, 0.22]) { const b = box(r1 - r0, 0.05, 0.04); at(b, ladPos(L, (r0 + r1) / 2, t, y), L.a); parts.push(b); } }
    for (const o of parts) o.material = ladderMat;
    return mergeMeshes(parts, ladderMat);
  };
  // a hatch: a square shaft lined in dark grey through a slab from y0 to y1, with a lit frame round the top opening
  const hatchShaft = (L, y0, y1, frameY, wallM = solid(0x3b3d44)) => {
    const [h0, h1, ht] = L.hatch, h = y1 - y0, yc = (y0 + y1) / 2, parts = [];
    for (const t of [-ht, ht]) parts.push(at(box(h1 - h0, h, 0.03), ladPos(L, (h0 + h1) / 2, t, yc), L.a));
    for (const r of [h0, h1]) parts.push(at(box(0.03, h, 2 * ht), ladPos(L, r, 0, yc), L.a));
    mergeMeshes(parts, wallM);
    const fr = []; frameY += 0.008;   // the frame's underside just clear of the floor
    for (const t of [-ht - 0.03, ht + 0.03]) fr.push(at(box(h1 - h0 + 0.12, 0.04, 0.06), ladPos(L, (h0 + h1) / 2, t, frameY), L.a));
    for (const r of [h0 - 0.03, h1 + 0.03]) fr.push(at(box(0.06, 0.04, 2 * ht + 0.12), ladPos(L, r, 0, frameY), L.a));
    mergeMeshes(fr, solid(0xf0c040, { emissive: 0x6a4a10 }));   // safety-yellow edge
  };
  // a glass tube round the elevator with a door gap facing the entrance
  const tube = (y0, h) => {
    const gap = 32 * deg, ts = CN_ENT + gap + Math.PI / 2;
    noCast(put(cyl(TUBE_R, TUBE_R, h, tubeGlass, 10, true, ts, Math.PI * 2 - 2 * gap), TW.x, y0 + h / 2, TW.z));
    for (const y of [y0 + 0.04, y0 + h - 0.04]) noCast(put(cyl(TUBE_R + 0.02, TUBE_R + 0.02, 0.07, rimGlow, 10, true, ts, Math.PI * 2 - 2 * gap), TW.x, y, TW.z)).material.side = DS;
    for (const s of [-1, 1]) {
      const a = CN_ENT + s * gap, p = dirPos(a, TUBE_R, y0 + h / 2);
      put(cyl(0.05, 0.05, h, greyDk, 6), p.x, p.y, p.z);
    }
  };

  // round plaza the whole tower and its gardens sit on
  const plaza = put(cyl(PLAZA_R, PLAZA_R + 0.25, PLAZA, M(0x3a3d44, { roughness: 0.8, flatShading: true }), 48), TW.x, PLAZA / 2, TW.z);
  plaza.receiveShadow = true;
  put(cyl(PLAZA_R + 0.035, PLAZA_R + 0.077, 0.05, glow(0xffe8d6, 1.1), 64, true), TW.x, PLAZA - 0.03, TW.z);   // follows the plaza's sloping edge, just clear of it

  /* lobby: six glowing glass walls with a doorway facing the bridge */
  const paneTex = canvasTex(256, 192, (g, w, h) => {
    g.fillStyle = '#fff7f2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,110,110,.6)'; g.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); }
    g.beginPath(); g.moveTo(0, h * 0.58); g.lineTo(w, h * 0.58); g.stroke();
  });
  // one material for every pane: each pane scales its own uvs instead of the texture's repeat, so they all merge into one draw
  paneTex.wrapS = paneTex.wrapT = THREE.RepeatWrapping;
  const paneM = new THREE.MeshStandardMaterial({ map: paneTex, emissiveMap: paneTex, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: 0.3, side: DS });
  const AP = LOB_R * Math.cos(30 * deg), DOOR_W = 1.5, DOOR_H = 2.1;
  for (let i = 0; i < 6; i++) {
    const a = a0 + i * 60 * deg, n = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), tng = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
    const wall = (w, h, off, y, rx, ry) => {
      const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * rx, uv.getY(k) * ry);
      const m = new THREE.Mesh(g, paneM);
      m.position.set(TW.x + n.x * AP + tng.x * off, y, TW.z + n.z * AP + tng.z * off); m.rotation.y = a + Math.PI / 2; scene.add(m);
    };
    if (angGap(a, CN_ENT) > 0.1) { wall(LOB_R, LOB_H, 0, PLAZA + LOB_H / 2, 1, 1); continue; }
    const sw = (LOB_R - DOOR_W) / 2;
    for (const s of [-1, 1]) wall(sw, LOB_H, s * (DOOR_W / 2 + sw / 2), PLAZA + LOB_H / 2, sw / LOB_R, 1);
    wall(DOOR_W, LOB_H - DOOR_H, 0, PLAZA + DOOR_H + (LOB_H - DOOR_H) / 2, DOOR_W / LOB_R, (LOB_H - DOOR_H) / LOB_H);
    // door frame
    for (const s of [-1, 1]) put(box(0.1, DOOR_H, 0.16, dark), TW.x + n.x * AP + tng.x * s * DOOR_W / 2, PLAZA + DOOR_H / 2, TW.z + n.z * AP + tng.z * s * DOOR_W / 2).rotation.y = a + Math.PI / 2;
    put(box(DOOR_W + 0.2, 0.1, 0.16, dark), TW.x + n.x * AP, PLAZA + DOOR_H, TW.z + n.z * AP).rotation.y = a + Math.PI / 2;
    // canopy and posts outside the door
    const at = (r, y, o) => { o.position.set(TW.x + n.x * r, y, TW.z + n.z * r); o.rotation.y = a; scene.add(o); return o; };
    at(4.2, PLAZA + 2.55, box(1.9, 0.16, 2.6, grey));   // its back face stands just clear of the glass
    for (const s of [-1, 1]) put(cyl(0.06, 0.06, 2.4, greyDk, 6), TW.x + n.x * 4.95 + tng.x * s * 1.15, PLAZA + 1.2, TW.z + n.z * 4.95 + tng.z * s * 1.15);
  }
  // lobby floor, roof (with a hole for the elevator) and ceiling
  hexRing(TUBE_R, LOB_R, solid(0xe9e2d8, { emissive: 0x3a3028 }), PLAZA + 0.025).receiveShadow = true;   // open under the elevator, so the cab's floor never sits on it
  hexRot(put(cyl(LOB_R + 0.25, LOB_R + 0.25, 0.26, grey, 6, true), TW.x, PLAZA + LOB_H + 0.13, TW.z));
  hexRing(TUBE_R + 0.05, LOB_R + 0.25, grey, PLAZA + LOB_H + 0.26);
  hexRing(TUBE_R + 0.05, LOB_R + 0.25, solid(0x2a2a30), PLAZA + LOB_H - 0.01, false);
  hexRot(put(cyl(LOB_R + 0.1, LOB_R + 0.1, 0.16, greyDk, 6, true), TW.x, PLAZA + 0.08, TW.z));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, p = dirPos(a, 2.4, PLAZA + LOB_H - 0.04); put(new THREE.Mesh(new THREE.OctahedronGeometry(0.07), rimGlow), p.x, p.y, p.z); }
  // ticket desk at the back of the lobby, facing the door
  {
    const back = CN_A0, p = dirPos(back, 2.35, PLAZA + 0.48);
    put(box(0.5, 0.95, 1.6, solid(0x30323a)), p.x, p.y, p.z).rotation.y = back;
    const q = dirPos(back, 2.12, PLAZA + 0.99); put(box(0.08, 0.04, 1.6, glow(0xff6d8c, 1.6)), q.x, q.y, q.z).rotation.y = back;
  }
  tube(PLAZA, LOB_H);

  /* shaft: three broad concrete fins standing outside the lobby, round a glass core */
  const finPts = [new THREE.Vector2(LOB_R * Math.cos(30 * deg) - 0.02, 0)];
  for (let i = 0; i <= 14; i++) { const y = CN_TOP * i / 14; finPts.push(new THREE.Vector2(cnR(y), y)); }
  for (let i = 10; i >= 0; i--) { const y = LOB_H + 0.26 + (CN_TOP - LOB_H - 0.26) * i / 10; finPts.push(new THREE.Vector2(rCore(y) * Math.cos(30 * deg) + 0.05, y)); }
  finPts.push(new THREE.Vector2(LOB_R * Math.cos(30 * deg) - 0.02, LOB_H + 0.26));
  const fin = new THREE.ExtrudeGeometry(new THREE.Shape(finPts), { depth: 1.0, bevelEnabled: false });
  fin.translate(0, 0, -0.5);
  for (let k = 0; k < 3; k++) put(new THREE.Mesh(fin, fins), TW.x, PLAZA, TW.z).rotation.y = a0 + k * 2 * Math.PI / 3;
  const Y0 = LOB_H + 0.26;
  noCast(hexRot(put(cyl(rCore(CN_TOP), rCore(Y0), CN_TOP - Y0, coreGlass, 6, true), TW.x, PLAZA + (Y0 + CN_TOP) / 2, TW.z)));
  // pink lines on the six corners of the glass core, and rings every few floors
  const edge = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(rCore(Y0) - 0.1, Y0), new THREE.Vector2(rCore(Y0) + 0.06, Y0), new THREE.Vector2(rCore(CN_TOP) + 0.06, CN_TOP), new THREE.Vector2(rCore(CN_TOP) - 0.1, CN_TOP)]), { depth: 0.16, bevelEnabled: false });
  edge.translate(0, 0, -0.08);
  for (let i = 0; i < 6; i++) put(new THREE.Mesh(edge, pinkLine), TW.x, PLAZA, TW.z).rotation.y = a0 + 30 * deg + i * 60 * deg;
  for (let y = Y0 + 1.6; y < CN_TOP - 0.5; y += 2.4) hexRot(put(cyl(rCore(y) + 0.03, rCore(y) + 0.03, 0.09, pinkLine, 6, true), TW.x, PLAZA + y, TW.z));

  /* the main pod, shaped after the real one but shorter: a plain cone under the deck, a sloped lower window band and one upper band
     between white rings, the ledge, a ribbed metal roof, a red stripe and a white drum on top. GR is the glass radius */
  const P = POD_Y, GR = 3.58;
  const lathe = (pts, m, seg = LP) => put(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, a0), m), TW.x, P, TW.z);
  const podWhite = solid(0xefece9, { emissive: 0x2c2628 });
  const concrete = solid(0xb8b4b2);
  // underneath: one straight-sided concrete cone, its foot a little wider than the tower top it sits on
  lathe([[1.0, -1.0], [2.12, -1.0], [2.7, -0.06]], concrete);
  // white walls round the window bands: a narrow flat underside past the flare's lip, then the wall; and the ledge
  lathe([[2.68, -0.06], [3.38, -0.06], [3.38, 0.06], [3.42, 0.35]], podWhite);
  lathe([[GR, 1.1], [GR + 0.04, 1.12], [GR + 0.04, 1.38], [GR, 1.4]], podWhite);
  lathe([[GR, 2.2], [GR + 0.08, 2.23], [GR + 0.1, 2.6], [GR + 0.08, 2.65], [3.5, 2.65]], podWhite);
  // tinted glass: soft mullions and a warm glow from the deck behind, outside; clear from inside
  const mullion = (glassC, lineC) => canvasTex(512, 64, (g, w, h) => {
    g.fillStyle = glassC; g.fillRect(0, 0, w, h); g.fillStyle = lineC;
    for (let i = 0; i < 8; i++) g.fillRect(i * 64, 0, 3, h);
  });
  const glassTex = mullion('#2a3948', '#59636e'), glowTex = mullion('#7a5a40', '#000000');
  for (const t of [glassTex, glowTex]) { t.wrapS = THREE.RepeatWrapping; t.repeat.set(LP / 8, 1); }   // a mullion on every corner
  const podGlassLit = new THREE.MeshStandardMaterial({ color: 0xffffff, map: glassTex, emissive: 0xffd2a0, emissiveMap: glowTex, emissiveIntensity: 0.55,
    transparent: true, opacity: 0.8, roughness: 0.12, metalness: 0.4, flatShading: true, side: THREE.FrontSide, depthWrite: false });
  for (const [y0, y1, rb, rt] of [[0.35, 1.1, 3.42, GR], [1.4, 2.2, GR, GR]]) {
    noCast(put(cyl(rt, rb, y1 - y0, podGlassLit, LP, true, a0), TW.x, P + (y0 + y1) / 2, TW.z));
    noCast(put(cyl(rt - 0.01, rb - 0.01, y1 - y0, podGlassIn, LP, true, a0), TW.x, P + (y0 + y1) / 2, TW.z));
  }
  holedDisc(TUBE_R, GR - 0.01, P + POD_H, LADDERS[0], M(0x6a6560, { roughness: 0.7, flatShading: true, side: THREE.BackSide, emissive: 0x1c1814, userData: { bakeBack: true } }));   // ceiling, out to the glass, with the hatch up to the patio: seen from below, so the deck light is baked into its underside
  // slim struts down the sloped lower windows
  const strutM = steel(0x4a4e56);
  for (let i = 0; i < LP; i++) {   // one on each corner
    const a = lpAng(i), p = dirPos(a, 3.52, P + 0.725);
    const st = put(box(0.06, 0.78, 0.07, strutM), p.x, p.y, p.z);
    st.rotation.set(0, a, 0); st.rotateZ(-0.21);
  }
  // warm strip lights under the ledge and along the window ring
  for (const [r, y] of [[GR + 0.11, 2.215], [GR + 0.05, 1.115]]) noCast(lpRing(put(new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 4, LP), glow(0xffe6cc, 1.6)), TW.x, P + y, TW.z)));
  // the roof: a low concrete dome rounding up from the ledge to the drum, in the same grey as the flare underneath
  lathe([[3.5, 2.65], [3.45, 2.78], [3.33, 2.92], [3.14, 3.05], [2.9, 3.15], [2.65, 3.22]], concrete);
  // red stripe, white drum, and the open patio on top
  const DT = PATIO_Y - P;
  put(cyl(2.65, 2.65, 0.16, solid(0xc92a2a, { emissive: 0x8a1018, emissiveIntensity: 0.6 }), LP, true, a0), TW.x, P + 3.3, TW.z);
  put(cyl(2.62, 2.62, DT - 3.38, podWhite, LP, true, a0), TW.x, P + (3.38 + DT) / 2, TW.z);
  holedDisc(TUBE_R + 0.03, 2.62, PATIO_Y, LADDERS[0], solid(0xb9b1a8, { emissive: 0x2e2620 })).receiveShadow = true;
  put(cyl(2.64, 2.64, 0.08, podWhite, LP, true, a0), TW.x, PATIO_Y + 0.04, TW.z);   // a low lip round the edge
  hatchShaft(LADDERS[0], P + POD_H, PATIO_Y, PATIO_Y + 0.02);
  {   // the patio railing: posts, a mid rail and a handrail with a warm light strip under it
    const railM = steel(0xc9ccd2), RR = 2.5;
    for (const [y, r] of [[0.98, 0.035], [0.5, 0.02]]) lpRing(put(new THREE.Mesh(new THREE.TorusGeometry(RR, r, 4, LP), railM), TW.x, PATIO_Y + y, TW.z));
    noCast(lpRing(put(new THREE.Mesh(new THREE.TorusGeometry(RR - 0.03, 0.018, 4, LP), glow(0xffe6cc, 1.8)), TW.x, PATIO_Y + 0.94, TW.z)));
    const posts = []; for (let i = 0; i < 2 * LP; i++) posts.push(at(cyl(0.022, 0.022, 0.98, null, 4, true), dirPos(lpAng(i / 2), i % 2 ? RR * Math.cos(Math.PI / LP) : RR, PATIO_Y + 0.49)));   // on the corners and mid-sides
    mergeMeshes(posts, greyDk);
    // guard rails either side of the hatch, open on the outer side where you step on and off the ladder
    const L = LADDERS[0], [h0, h1, ht] = L.hatch, g = [];
    for (const t of [-ht - 0.05, ht + 0.05]) {
      for (const y of [0.5, 0.95]) g.push(at(box(h1 - h0 + 0.05, 0.04, 0.04), ladPos(L, (h0 + h1) / 2, t, PATIO_Y + y), L.a));
      for (const r of [h0, h1]) g.push(at(box(0.04, 0.95, 0.04), ladPos(L, r, t, PATIO_Y + 0.475), L.a));
    }
    mergeMeshes(g, solid(0xf0c040, { emissive: 0x6a4a10 }));
  }
  buildLadder(LADDERS[0], () => TUBE_R, [P + 0.7, P + 2.0]);
  // deck floor, ceiling with a ring of lights, and a railing in front of the windows
  flatRing(TUBE_R, DECK_R, solid(0x6e5848), POD_Y + 0.01).receiveShadow = true;
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, p = dirPos(a, 2.7, POD_Y + POD_H - 0.04); put(new THREE.Mesh(new THREE.OctahedronGeometry(0.07), rimGlow), p.x, p.y, p.z); }
  { lpRing(put(new THREE.Mesh(new THREE.TorusGeometry(DECK_R - 0.1, 0.035, 4, LP), steel(0xc9ccd2)), TW.x, POD_Y + 0.95, TW.z)); }
  for (let i = 0; i < 2 * LP; i++) { const p = dirPos(lpAng(i / 2), (DECK_R - 0.1) * (i % 2 ? Math.cos(Math.PI / LP) : 1), POD_Y + 0.475); put(cyl(0.02, 0.02, 0.95, greyDk, 4, true), p.x, p.y, p.z); }
  // benches facing the windows, and coin viewers at the glass
  const bench = solid(0x9a7656, { emissive: 0x2e2216 }), benchLeg = M(0x5a5c64, { roughness: 0.5, metalness: 0.2, emissive: 0x1e2024 });   // a soft light of their own, as they face the glass, away from the deck light
  for (let k = 0; k < 3; k++) {
    const a = a0 + k * 120 * deg, p = dirPos(a, 2.4, POD_Y);
    put(box(1.4, 0.1, 0.45, bench), p.x, p.y + 0.42, p.z).rotation.y = a - Math.PI / 2;
    for (const s of [-0.55, 0.55]) put(box(0.08, 0.38, 0.38, benchLeg), p.x + Math.sin(a) * s, p.y + 0.19, p.z + Math.cos(a) * s).rotation.y = a - Math.PI / 2;
  }
  // the coin viewers face out to the glass, away from the deck light, so they carry a little light of their own and aren't mirror-dark metal
  const coinPost = M(0x6a6d76, { roughness: 0.45, metalness: 0.25, emissive: 0x24262c }), coinHead = M(0x2f78e6, { roughness: 0.35, metalness: 0.25, emissive: 0x16407a });
  for (const a of [CN_PATHS[0], CN_PATHS[2], CN_ENT + 180 * deg]) {
    const p = dirPos(a, DECK_R - 0.38, POD_Y);
    put(cyl(0.05, 0.08, 0.9, coinPost, 6), p.x, p.y + 0.45, p.z);
    const head = put(box(0.34, 0.18, 0.2, coinHead), p.x, p.y + 0.98, p.z); head.rotation.y = a;
    const q = dirPos(a, DECK_R - 0.18, POD_Y + 0.98); put(new THREE.Mesh(new THREE.OctahedronGeometry(0.05), glow(0x9fd4ff, 1.5)), q.x, q.y, q.z);
  }
  tube(POD_Y, POD_H);

  /* the elevator cab: lit floor, glass sides and a door gap, riding up the middle */
  {
    const gap = 30 * deg, ts = CN_ENT + gap + Math.PI / 2;
    const fl = new THREE.Mesh(new THREE.CircleGeometry(CAB_R, 10), M(0x6a6670, { emissive: 0xffd8b0, emissiveIntensity: 0.42, roughness: 0.5 }));
    fl.rotation.x = -Math.PI / 2; fl.position.y = 0.03; cab.add(fl);
    const cabSteel = M(0xa8abb3, { metalness: 0.3, roughness: 0.4, emissive: 0x4a4c52 });   // the cab moves, so the baked lights miss it: its metal carries a soft light of its own
    const under = new THREE.Mesh(new THREE.CylinderGeometry(CAB_R, CAB_R, 0.12, 10), cabSteel); under.position.y = -0.04; cab.add(under);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(CAB_R, CAB_R, 0.1, 10), cabSteel); roof.position.y = CAB_H; cab.add(roof);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(CAB_R * 0.6, CAB_R * 0.6, 0.03, 10), glow(0xfff1e0, 2.6)); ring.position.y = CAB_H - 0.085; cab.add(ring);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(CAB_R, CAB_R, CAB_H, 8, 1, true, ts, Math.PI * 2 - 2 * gap), glassClear({ opacity: 0.16, emissive: 0x6a7684 })); wall.position.y = CAB_H / 2; cab.add(wall);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(CAB_R - 0.06, 0.025, 4, 12, Math.PI * 2 - 2 * gap), M(0xc9ccd2, { metalness: 0.5, roughness: 0.3, emissive: 0x5a5c62 }));
    rail.rotation.set(Math.PI / 2, 0, -(CN_ENT - gap)); rail.position.y = 0.72; cab.add(rail);
    for (let i = 0; i < 6; i++) {
      const a = CN_ENT + gap + i * (Math.PI * 2 - 2 * gap) / 5;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, CAB_H, 6), M(0xb0b3ba, { metalness: 0.5, roughness: 0.3, emissive: 0x55575e }));
      p.position.set(Math.cos(a) * CAB_R, CAB_H / 2, -Math.sin(a) * CAB_R); cab.add(p);
    }
    cab.traverse(o => { o.userData.noCast = true; });
    cab.position.set(TW.x, elev.y, TW.z); scene.add(cab);
  }

  // upper shaft: a hollow hex column up to the SkyPod, with collars and pink rings, and a ladder up one face from the patio
  const PT = PATIO_Y;   // top of the pod's drum, where the upper shaft starts
  const upR = shaftR;   // wide at the pod, narrowing to the SkyPod
  hexRot(put(cyl(upR(SKY_B), upR(PT), SKY_B - PT, grey, 6, true), TW.x, (PT + SKY_B) / 2, TW.z));
  for (const f of [0.36, 0.7]) {
    const yc = PT + (SKY_B - PT) * f, r0 = upR(yc), r1 = r0 + 0.15;
    hexRot(put(cyl(r1, r1, 0.3, greyDk, 6, true), TW.x, yc, TW.z));
    hexRing(r0 - 0.02, r1, greyDk, yc + 0.15); hexRing(r0 - 0.02, r1, greyDk, yc - 0.15, false);
  }
  for (let y = PT + 1.4; y < SKY_B - 0.6; y += 1.75) if (Math.abs((y - PT) / (SKY_B - PT) - 0.36) > 0.06 && Math.abs((y - PT) / (SKY_B - PT) - 0.7) > 0.06)
    hexRot(put(cyl(upR(y) + 0.03, upR(y) + 0.03, 0.09, pinkLine, 6, true), TW.x, y, TW.z));
  { const ys = []; for (let y = PT + 0.8; y < SKY_B - 0.3; y += 2.1) ys.push(y); buildLadder(LADDERS[1], y => upR(y) * 0.866, ys); }

  /* the SkyPod, small and styled like the main pod, and symmetric: a straight concrete cone and a white lip below one band of
     soft-mullioned glass, mirrored above it by a white lip and a concrete cone narrowing to the antenna, with warm strip lights at both lips.
     You reach it by the ladder up the shaft, which enters through a hatch housing in the cone */
  {
    const L = LADDERS[1], Y = SKY_Y, CB = SKY_B - 0.35;   // CB: the cone's foot
    const lat = (pts, m) => put(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y - Y)), LP, a0), m), TW.x, Y, TW.z);
    lat([[shaftR(SKY_B) + 0.06, CB], [1.32, Y - 0.05]], solid(0xb8b4b2, { side: THREE.FrontSide }));   // one-sided, so from inside the hatch you see through it
    lat([[1.3, Y - 0.05], [1.45, Y - 0.05], [1.45, Y + 0.05], [1.48, Y + 0.18]], podWhite);
    const gTex = mullion('#2a3948', '#59636e'), gGlow = mullion('#7a5a40', '#000000');
    for (const t of [gTex, gGlow]) { t.wrapS = THREE.RepeatWrapping; t.repeat.set(LP / 8, 1); }
    const skyGlass = podGlassLit.clone(); skyGlass.map = gTex; skyGlass.emissiveMap = gGlow;
    noCast(put(cyl(1.48, 1.48, 1.12, skyGlass, LP, true, a0), TW.x, Y + 0.74, TW.z));
    noCast(put(cyl(1.47, 1.47, 1.12, podGlassIn, LP, true, a0), TW.x, Y + 0.74, TW.z));
    // the top mirrors the bottom: a white lip, then a straight concrete cone narrowing to the antenna
    lat([[1.48, Y + 1.3], [1.45, Y + 1.43], [1.45, Y + 1.53], [1.3, Y + 1.53]], podWhite);
    lat([[1.32, Y + 1.53], [shaftR(SKY_B) + 0.06, Y + 2.23]], concrete);
    flatRing(0.01, shaftR(SKY_B) + 0.07, greyDk, Y + 2.23);
    for (const y of [0.18, 1.3]) noCast(lpRing(put(new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.022, 4, LP), glow(0xffe6cc, 1.6)), TW.x, Y + y, TW.z)));
    // the floor, the hatch housing down through the cone, a dark ceiling with a ring of lights, a railing that opens at the hatch, and yellow guards
    holedDisc(0, 1.45, Y + 0.01, L, solid(0x6e5848, { emissive: 0x3a3028 })).receiveShadow = true;
    hatchShaft(L, CB, Y, Y + 0.03, grey);   // painted like the tower
    flatRing(0.01, 1.44, solid(0x8a847c, { emissive: 0x3a332b }), Y + 1.5, false);   // a pale ceiling that glows a little, as the SkyPod has no light of its own
    for (let i = 0; i < 10; i++) { const p = dirPos(i / 10 * Math.PI * 2 + 0.3, 0.85, Y + 1.46); put(new THREE.Mesh(new THREE.OctahedronGeometry(0.06), rimGlow), p.x, p.y, p.z); }
    const gap = 0.75, railM = M(0xc9ccd2, { roughness: 0.35, metalness: 0.3, emissive: 0x4a4c52 }), RR = 1.3;   // light grey with a little glow; full metal read black with no light here
    const rail = put(new THREE.Mesh(new THREE.TorusGeometry(RR, 0.03, 4, 10, Math.PI * 2 - gap), railM), TW.x, Y + 0.95, TW.z); rail.rotation.set(-Math.PI / 2, 0, L.a + gap / 2);
    const posts = []; for (let i = 0; i < 12; i++) { const a = L.a + gap / 2 + 0.02 + i / 11 * (Math.PI * 2 - gap - 0.04); posts.push(at(cyl(0.02, 0.02, 0.95, null, 4, true), dirPos(a, RR, Y + 0.475))); }
    mergeMeshes(posts, railM);
    const [h0, h1, ht] = L.hatch, gd = [];
    for (const t of [-ht - 0.05, ht + 0.05]) {
      for (const y of [0.5, 0.95]) gd.push(at(box(h1 - h0 + 0.05, 0.04, 0.04), ladPos(L, (h0 + h1) / 2, t, Y + y), L.a));
      for (const r of [h0, h1]) gd.push(at(box(0.04, 0.95, 0.04), ladPos(L, r, t, Y + 0.475), L.a));
    }
    mergeMeshes(gd, solid(0xf0c040, { emissive: 0x6a4a10 }));
  }
  // a thicker, taller stepped spire and antenna
  let y = SKY_Y + 2.24;   // a centimetre up, so the spire's foot doesn't fight the cap on the cone
  for (const [r0, r1, h] of [[0.52, 0.46, 2.9], [0.42, 0.35, 2.7], [0.27, 0.21, 2.4], [0.1, 0.035, 3.8]]) {
    put(cyl(r1, r0, h, grey, 6), TW.x, y + h / 2, TW.z);
    if (r1 > 0.1) put(cyl(r1 + 0.08, r1 + 0.08, 0.2, greyDk, 6), TW.x, y + h, TW.z);
    y += h;
  }
  put(beacon, TW.x, y + 0.1, TW.z);

  /* round gardens */
  const wall = M(0xd2cdc7, { roughness: 0.8, flatShading: true });
  const grass = facet('turf', M(0x3c6a3a, { roughness: 0.95, flatShading: true }));
  const pave = facet('stone', M(0x6b6d73, { roughness: 0.9 }));
  const edgeG = glow(0xfff1e2, 1.5); edgeG.side = THREE.DoubleSide;
  const greens = [NG.leaf[0], NG.leaf[1], NG.shrub, NG.leaf[2]].map(c => ngM(c));
  const bloom = [0xffaea2, 0xffe9b4, 0xff97ae, 0xffc335].map(c => M(c, { emissive: c, emissiveIntensity: 0.2, roughness: 1, metalness: 0, flatShading: true }));
  const trunk = ngM(NG.trunk);
  const tree = (x, z, s = 1) => {
    put(cyl(0.07 * s, 0.1 * s, 0.7 * s, trunk, 6), x, PLAZA + 0.4 + 0.35 * s, z);
    const c = put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.62 * s, 0), greens[(rnd() * 4) | 0]), x, PLAZA + 0.4 + 1.05 * s, z);
    c.rotation.set(rnd() * 3, rnd() * 3, 0); c.scale.y = 1.25;
  };
  const bush = (x, z) => {
    const s = 0.22 + rnd() * 0.18;
    const b = put(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), greens[(rnd() * 4) | 0]), x, PLAZA + 0.42 + s * 0.6, z);
    b.rotation.set(rnd() * 3, rnd() * 3, 0);
  };
  const flowerG = new THREE.IcosahedronGeometry(0.09, 0), flowers = (x, z) => put(new THREE.Mesh(flowerG, bloom[(rnd() * 4) | 0]), x, PLAZA + 0.47, z);
  const PH = 0.42;   // planter height
  // walkway ring round the lobby, and three paths out to the plaza edge
  const ring = new THREE.Mesh(new THREE.RingGeometry(4.3, 6.3, 48), pave); ring.rotation.x = -Math.PI / 2;
  put(ring, TW.x, PLAZA + 0.02, TW.z).receiveShadow = true;
  for (const a of CN_PATHS) {
    const p = put(box(7.0, 0.06, 1.7, pave), TW.x + Math.cos(a) * 9.6, PLAZA + 0.015, TW.z - Math.sin(a) * 9.6);
    p.rotation.y = a; p.receiveShadow = true;
  }
  // inner ring garden in three arcs, split by the paths
  const R0 = 6.4, R1 = 9.0, GAP = 8 * deg;
  const wallIn = new THREE.MeshStandardMaterial({ color: 0xd2cdc7, roughness: 0.8, flatShading: true, side: THREE.BackSide, userData: { bakeBack: true } });   // its inside faces the tower: the bake lights the back face
  for (const a of CN_PATHS) {
    const s = a + GAP, len = 120 * deg - 2 * GAP, ts = s + Math.PI / 2;
    put(cyl(R1, R1, PH, wall, 40, true, ts, len), TW.x, PLAZA + PH / 2, TW.z);
    put(cyl(R0, R0, PH, wall, 30, true, ts, len), TW.x, PLAZA + PH / 2, TW.z).material = wallIn;
    const top = new THREE.Mesh(new THREE.RingGeometry(R0, R1, 40, 1, s, len), grass); top.rotation.x = -Math.PI / 2;
    put(top, TW.x, PLAZA + PH - 0.02, TW.z).receiveShadow = true;
    put(cyl(R1 + 0.03, R1 + 0.03, 0.06, edgeG, 40, true, ts, len), TW.x, PLAZA + PH - 0.05, TW.z);
    put(cyl(R0 - 0.03, R0 - 0.03, 0.06, edgeG, 30, true, ts, len), TW.x, PLAZA + PH - 0.05, TW.z);
    // close both ends of the arc where it meets the paths, so you can't see into the planter
    for (const [t, sg] of [[s, 1], [s + len, -1]]) {
      const rm = (R0 + R1) / 2, d = 0.02 * sg / rm;   // set in by half the cap's thickness
      put(box(R1 - R0, PH, 0.04, wall), TW.x + Math.cos(t + d) * rm, PLAZA + PH / 2, TW.z - Math.sin(t + d) * rm).rotation.y = t + d;
    }
    for (let i = 0; i < 3; i++) {
      const t = s + len * (i + 0.5) / 3, r = 7.7;
      tree(TW.x + Math.cos(t) * r, TW.z - Math.sin(t) * r, 0.9 + rnd() * 0.3);
    }
    for (let i = 0; i < 14; i++) {
      const t = s + 0.08 + rnd() * (len - 0.16), r = R0 + 0.35 + rnd() * (R1 - R0 - 0.7);
      (i % 2 ? bush : flowers)(TW.x + Math.cos(t) * r, TW.z - Math.sin(t) * r);
    }
    for (let i = 0; i < 18; i++) {
      const t = s + 0.05 + rnd() * (len - 0.1), r = R0 + 0.25 + rnd() * (R1 - R0 - 0.5);
      flowers(TW.x + Math.cos(t) * r, TW.z - Math.sin(t) * r);
    }
  }
  // six small round gardens round the outside, each with a tree
  for (const [cx, cz] of CN_ROUND) {
    put(cyl(1.5, 1.55, PH, wall, 20), cx, PLAZA + PH / 2, cz);
    put(cyl(1.38, 1.38, 0.04, grass, 20), cx, PLAZA + PH + 0.0, cz);
    put(cyl(1.53, 1.53, 0.06, edgeG, 24, true), cx, PLAZA + PH - 0.05, cz);
    tree(cx, cz, 1.15);
    for (let i = 0; i < 5; i++) { const t = rnd() * Math.PI * 2, r = 0.7 + rnd() * 0.5; bush(cx + Math.cos(t) * r, cz + Math.sin(t) * r); }
    for (let i = 0; i < 8; i++) { const t = rnd() * Math.PI * 2, r = 0.4 + rnd() * 0.85; flowers(cx + Math.cos(t) * r, cz + Math.sin(t) * r); }
  }
  // lamp posts along each path
  const lampM = glow(0xffe4bf, 2.2);
  for (const a of CN_PATHS) for (const r of [7.2, 11.6]) for (const sd of [-1, 1]) {
    const x = TW.x + Math.cos(a) * r + Math.sin(a) * sd * 1.15, z = TW.z - Math.sin(a) * r + Math.cos(a) * sd * 1.15;
    put(cyl(0.035, 0.05, 1.3, dark, 6), x, PLAZA + 0.65, z);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), lampM), x, PLAZA + 1.36, z);
  }
}
// the tower's lights, all baked into the still surfaces (see the bake): the pink wash at the base, the pink on the top, the plaza and the
// observation deck.
// The lobby and the glass lift have no light now.
plB(0xff5a78, 240, 30, TW.x + 1, 1.8, TW.z + 6);
plB(0xff8a9a, 70, 16, TW.x, PLAZA + CN_TOP + 1, TW.z + 5);
plB(0xffe2bf, 40, 20, TW.x - 6, 3.2, TW.z - 4);
plB(0xffe2bf, 40, 20, TW.x + 4.4, 3.2, TW.z - 5.7);   // its mirror across the pink light, so the base is lit evenly from three sides
plB(0xffe2c4, 30, 8, TW.x, POD_Y + POD_H - 0.4, TW.z);                                                    // observation deck

/* ---------- Rogers Centre ---------- */
// rebuilt from photos: a slightly long bowl (two half circles joined by a short straight), white outer wall with blue glass along
// the bottom, two tiers of blue seats with a red ribbon board between, suites, the hotel windows and video board in centre field,
// and the four-panel retractable roof: panel 1 fixed, panels 2 and 3 slide on rails, panel 4 swings round the rim (turned so it opens toward the CN Tower)
const RC = new THREE.Vector3(31, 0, 0);
const RC_S = 0.9;   // the whole stadium is built at 1 and scaled by this round its centre: small enough to leave the island's west half to the aquarium and gardens
const rcFirst = scene.children.length;   // everything added from here to the end of the stadium goes into one scaled group
const RC_A = 1.8, RC_FIELD = 5.75, RC_WALL = 10.4, RC_HR = 5.4, RC_HD = 3.6, RC_RW = 10.2;   // half-length of the straight, field edge, outer wall, roof rim height, roof rise, roof radius
const RC_SIGNS = [];   // the red ROGERS CENTRE signs on the top band: [angle round the end, end centre z, width], in the stadium's own units
const RC_TUN = 7.5 * deg, RC_NORTH = 48.75 * deg;   // the tunnel's half angle at the home plate end, the hotel sector's half angle at centre field
// distance out from the bowl's spine: every ring of the stadium is a fixed distance from it
const rcD = (dx, dz) => Math.hypot(dx / RC_S, Math.max(0, Math.abs(dz / RC_S) - RC_A));   // takes world offsets from the centre, answers in the stadium's own units
const rcInTunnel = (dx, dz) => dz / RC_S > RC_A && Math.abs(Math.atan2(dx, dz / RC_S * RC_S - RC_A * RC_S)) < 6 * deg && rcD(dx, dz) > 5.0;
// stations round the bowl: a centre on the spine and an outward direction; the south (home plate, +z) and north half circles, and the two straights
const RC_ST = (() => {
  const st = [], NC = 48, NS = 2;   // 3.75 degrees a step round each end
  for (let i = 0; i <= NC; i++) { const t = -Math.PI / 2 + Math.PI * i / NC; st.push({ cz: RC_A, nx: Math.sin(t), nz: Math.cos(t), cap: 'S', t }); }
  for (let i = 1; i < NS; i++) st.push({ cz: RC_A - 2 * RC_A * i / NS, nx: 1, nz: 0, cap: 'E', t: 0 });
  for (let i = 0; i <= NC; i++) { const t = Math.PI / 2 + Math.PI * i / NC; st.push({ cz: -RC_A, nx: Math.sin(t), nz: Math.cos(t), cap: 'N', t: t - Math.PI }); }
  for (let i = 1; i < NS; i++) st.push({ cz: -RC_A + 2 * RC_A * i / NS, nx: -1, nz: 0, cap: 'W', t: 0 });
  return st;
})();
const rcTunnelSt = s => s.cap === 'S' && Math.abs(s.t) < RC_TUN - 1e-6;
const rcNorthSt = s => s.cap === 'N' && Math.abs(s.t) < RC_NORTH - 1e-6;
const rcAt = (s, d, y) => new THREE.Vector3(RC.x + s.nx * d, y, RC.z + s.cz + s.nz * d);
// sweep a profile of [distance out, height] points round the bowl; keep says which stations to build on (a gap opens where it is false)
function rcSweep(profile, mat, keep = () => true, uLen = 1, flipU = false) {   // flipU: for lettering read from inside the bowl
  const n = RC_ST.length, pos = [], uv = [], idx = [], np = profile.length;
  let u = 0, prev = null;
  const dRef = profile[np - 1][0];
  for (let j = 0; j <= n; j++) {
    const s = RC_ST[j % n], p = rcAt(s, dRef, 0);
    if (prev) u += p.distanceTo(prev) / uLen; prev = p;
    let vl = 0;
    for (let k = 0; k < np; k++) {
      const [d, y] = profile[k];
      if (k) vl += Math.hypot(d - profile[k - 1][0], y - profile[k - 1][1]);
      const q = rcAt(s, d, y); pos.push(q.x, q.y, q.z); uv.push(flipU ? -u : u, vl);
    }
  }
  const vTot = uv[uv.length - 1] || 1;
  for (let i = 1; i < uv.length; i += 2) uv[i] /= vTot;
  for (let j = 0; j < n; j++) {
    if (!keep(RC_ST[j]) || !keep(RC_ST[(j + 1) % n])) continue;
    for (let k = 0; k < np - 1; k++) { const a = j * np + k, b = (j + 1) * np + k; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); scene.add(m); return m;
}
const DS = THREE.DoubleSide;

// the field: an oval of turf with mowing stripes, the red warning track, the infield dirt and the bases; home plate at the south end
const RC_HOME = RC_A + RC_FIELD - 2.3;   // home plate's offset south of the centre
{
  const W = RC_FIELD, L = RC_A + W, PX = 512 / (2 * W), CH = Math.round(2 * L * PX);
  const fieldTex = canvasTex(512, CH, (g, w, h) => {
    g.fillStyle = '#2e7a38'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)'; g.fillRect(0, i * h / 22, w, h / 22); }
    const ob = inset => { g.beginPath(); g.arc(w / 2, W * PX, W * PX - inset, Math.PI, 0); g.lineTo(w - inset, h - W * PX); g.arc(w / 2, h - W * PX, W * PX - inset, 0, Math.PI); g.closePath(); };
    g.lineWidth = 0.5 * PX; g.strokeStyle = '#a3452e'; ob(0.25 * PX); g.stroke();                               // warning track
    const H = [w / 2, (L + RC_HOME) * PX], s = 1.95 * PX;
    g.fillStyle = '#a65a3a'; g.beginPath(); g.moveTo(...H); g.arc(H[0], H[1], 3.7 * PX, -Math.PI * 0.75, -Math.PI * 0.25); g.closePath(); g.fill();
    g.fillStyle = '#2e7a38'; g.beginPath(); g.moveTo(H[0], H[1] - 14); g.lineTo(H[0] + s - 18, H[1] - s); g.lineTo(H[0], H[1] - 2 * s + 18); g.lineTo(H[0] - s + 18, H[1] - s); g.closePath(); g.fill();
    g.fillStyle = '#a65a3a'; g.beginPath(); g.arc(H[0], H[1] - s, 0.4 * PX, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(H[0], H[1], 0.62 * PX, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f4f4ee'; g.lineWidth = 2.5; g.beginPath();
    g.moveTo(H[0] - 5.3 * PX, H[1] - 5.3 * PX); g.lineTo(...H); g.lineTo(H[0] + 5.3 * PX, H[1] - 5.3 * PX); g.stroke();
    g.fillStyle = '#f4f4ee';
    for (const [x, y] of [[H[0] + s, H[1] - s], [H[0], H[1] - 2 * s], [H[0] - s, H[1] - s], H]) g.fillRect(x - 4, y - 4, 8, 8);
  });
  const sh = new THREE.Shape();
  sh.moveTo(W, -RC_A); sh.lineTo(W, RC_A); sh.absarc(0, RC_A, W, 0, Math.PI, false); sh.lineTo(-W, -RC_A); sh.absarc(0, -RC_A, W, Math.PI, Math.PI * 2, false);
  const fg = new THREE.ShapeGeometry(sh, 32), p = fg.attributes.position, uvs = [];
  for (let i = 0; i < p.count; i++) uvs.push((p.getX(i) + W) / (2 * W), (p.getY(i) + L) / (2 * L));
  fg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  const f = put(new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: fieldTex, roughness: 0.95 })), RC.x, 0.06, RC.z); f.rotation.x = -Math.PI / 2; f.receiveShadow = true;
}

// the bowl
{
  const seatTex = canvasTex(256, 64, (g, w, h) => {   // blue seats in a dozen rows, aisles, and a scattered crowd: small, it repeats round the bowl
    g.fillStyle = '#14306a'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 12; r++) { g.fillStyle = r % 2 ? '#2a5cc0' : '#1e47a0'; g.fillRect(0, r * h / 12 + 1, w, h / 12 - 2); }
    g.fillStyle = '#2b2d33'; for (let a = 0; a < 4; a++) g.fillRect(a * (w / 4), 0, 3, h);
    for (let i = 0; i < 160; i++) { g.fillStyle = ['#e8d7c0', '#ffffff', '#d2352c', '#2f6fe0', '#f2c230'][i % 5]; g.fillRect(rnd() * w, Math.floor(rnd() * 12) * h / 12 + 1, 2, 2); }
  });
  seatTex.wrapS = THREE.RepeatWrapping;
  const seats = new THREE.MeshStandardMaterial({ map: seatTex, roughness: 0.8, side: DS, emissive: 0x0a1430, emissiveIntensity: 1 });
  const ribbonTex = canvasTex(1024, 48, (g, w, h) => {   // the lit ad ribbon between the two tiers
    const items = ['TORONTO', 'GO JAYS GO', 'LAKE SHORE', 'TORONTO', 'NIGHT GAME', 'HOME RUN'];
    items.forEach((t, i) => {
      const x0 = i * w / items.length, bw = w / items.length;
      g.fillStyle = i % 2 ? '#c8202a' : '#1b4fb8'; g.fillRect(x0, 0, bw, h);
      g.fillStyle = '#ffffff'; g.font = '800 26px Archivo, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x0 + bw / 2, h / 2 + 1);
    });
  });
  ribbonTex.wrapS = THREE.RepeatWrapping;
  const suiteTex = canvasTex(256, 64, (g, w, h) => {   // the suites: dark glass, some lit
    g.fillStyle = '#1a1d24'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { g.fillStyle = rnd() < 0.7 ? '#ffd9a0' : '#3a4250'; g.fillRect(i * 32 + 3, 10, 26, 40); }
  });
  suiteTex.wrapS = THREE.RepeatWrapping;
  const concrete = M(0xbdb8ae, { roughness: 0.9, side: DS, emissive: 0x16140f, emissiveIntensity: 1 });
  const notTun = s => !rcTunnelSt(s), notNorth = s => !rcNorthSt(s);
  rcSweep([[RC_FIELD, 0.05], [RC_FIELD, 0.5]], M(0x1d2a4a, { roughness: 0.8, side: DS }), notTun);                       // padded field wall
  rcSweep([[RC_FIELD, 0.5], [7.35, 1.85]], seats, notTun, 3.2);                                                          // lower tier
  rcSweep([[7.35, 1.85], [7.35, 2.25]], new THREE.MeshBasicMaterial({ map: ribbonTex, color: new THREE.Color(1.5, 1.5, 1.5), side: DS }), () => true, 7, true);   // ribbon board
  rcSweep([[7.35, 2.25], [7.6, 2.25]], concrete);                                                                         // ledge over the ribbon
  rcSweep([[7.6, 2.25], [7.6, 2.6]], new THREE.MeshStandardMaterial({ map: suiteTex, emissive: 0xffffff, emissiveMap: suiteTex, emissiveIntensity: 0.8, side: DS }), notNorth, 2);   // suites
  rcSweep([[7.6, 2.6], [9.5, 4.95]], seats, notNorth, 3.2);                                                               // upper tier
  rcSweep([[9.5, 4.95], [9.5, 5.2], [9.4, 5.2]], concrete, notNorth);
  // the tunnel cut through the lower tier: side walls, a ceiling, lights
  { const tm = M(0x3a3d44, { side: DS }), lm = glow(0xfff1d6, 2.2);
    for (const sd of [-1, 1]) { const a = sd * RC_TUN, w = put(box(0.2, 1.85, 4.7, tm), RC.x + Math.sin(a) * 8.05, 0.925, RC.z + RC_A + Math.cos(a) * 8.05); w.rotation.y = a; }
    put(box(2.9, 0.06, 4.6, tm), RC.x, 1.83, RC.z + RC_A + 8.1);
    put(box(1.5, 0.03, 4.2, lm), RC.x, 1.79, RC.z + RC_A + 8.1);
    plB(0xffe2b0, 25, 8, RC.x, 1.3, RC.z + RC_A + 9.4); }
}

// centre field: low bleachers, then a curved wall of hotel windows with the video board in the middle, and flags over it
{
  const hotelTex = canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#eef0f2'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 32; c++) {
      const x = c * 32 + 5, y = r * 36 + 6, v = rnd();
      g.fillStyle = v < 0.55 ? '#ffd9a0' : v < 0.8 ? '#9fb6d6' : '#2a2f38'; g.fillRect(x, y, 22, 26);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 10, y, 2, 26);
    }
  });
  hotelTex.wrapS = THREE.RepeatWrapping;
  const northOnly = s => s.cap === 'N' && Math.abs(s.t) < RC_NORTH + 1e-6;
  rcSweep([[7.6, 2.25], [7.6, 5.2]], new THREE.MeshStandardMaterial({ map: hotelTex, emissive: 0xffffff, emissiveMap: hotelTex, emissiveIntensity: 0.55, roughness: 0.4, side: DS }), northOnly, 8);
  rcSweep([[7.6, 5.2], [9.5, 5.2]], M(0x8d8f94, { side: DS, roughness: 0.9 }), northOnly);   // the hotel's roof
  // close the ends of the upper tier against the hotel
  for (const sd of [-1, 1]) {
    const s = { cz: -RC_A, nx: Math.sin(Math.PI + sd * RC_NORTH), nz: Math.cos(Math.PI + sd * RC_NORTH) };
    const P = [[7.6, 2.6], [9.5, 4.95], [9.5, 5.2], [7.6, 5.2]].map(([d, y]) => rcAt(s, d, y));
    const g = new THREE.BufferGeometry().setFromPoints(P); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, M(0xd9d6cf, { side: DS })));
  }
  // the video board
  const boardTex = canvasTex(1024, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#1b0b3a'); gr.addColorStop(1, '#0a1f4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(120,160,255,.35)';   // a skyline
    for (let x = 0; x < w; x += 22) { const bh = 40 + rnd() * 110; g.fillRect(x, 230 - bh, 18, bh); }
    g.fillRect(w * 0.62, 30, 6, 200); g.beginPath(); g.ellipse(w * 0.62 + 3, 120, 16, 9, 0, 0, Math.PI * 2); g.fill();
    g.font = '900 120px Archivo, "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#ff5fd2'; g.shadowBlur = 24; g.fillStyle = '#ffd6f4'; g.fillText('TORONTO', w / 2, 135); g.shadowBlur = 0;
    g.fillStyle = '#05070c'; g.fillRect(0, 250, w, 70);
    g.font = '700 40px Arial, sans-serif'; g.textBaseline = 'middle';
    g.fillStyle = '#ffd23f'; g.textAlign = 'left'; g.fillText('HOME 3', 40, 285); g.fillText('AWAY 2', 300, 285);
    g.fillStyle = '#7fb2ff'; g.textAlign = 'right'; g.fillText('INNING 7', w - 40, 285);
  });
  const bz = RC.z - RC_A - 7.6 + 0.75;   // out from the hotel wall, clear of its curve at the board's ends
  put(box(5.5, 1.85, 0.25, M(0x15171c)), RC.x, 3.3, bz - 0.12);
  put(new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.62), new THREE.MeshBasicMaterial({ map: boardTex, color: new THREE.Color(1.5, 1.5, 1.5) })), RC.x, 3.3, bz + 0.02).userData.noCast = true;
  for (const sd of [-1, 1]) {   // two small boards with coloured bars either side, as in the photos
    const t = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#05070c'; g.fillRect(0, 0, w, h); const c = ['#e33', '#f93', '#fd3', '#9d3', '#3c6']; for (let i = 0; i < 10; i++) { g.fillStyle = c[Math.min(4, i >> 1)]; g.fillRect(8 + i * 24, 14, 20, 36); } });
    const x = sd * 3.6, z = -RC_A - Math.sqrt(7.6 * 7.6 - x * x) + 0.08;   // on the curve of the hotel wall, facing the field
    put(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.4, 1.4, 1.4) })), RC.x + x, 2.62, RC.z + z).rotation.y = Math.atan2(-x, -RC_A - z);
  }
  const flagTex = canvasTex(128, 64, (g, w, h) => {
    g.fillStyle = '#d52b1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(32, 0, 64, h);
    g.fillStyle = '#d52b1e'; g.beginPath(); const L = [[64, 10], [70, 22], [78, 18], [75, 34], [84, 28], [82, 38], [72, 44], [66, 44], [66, 56], [62, 56], [62, 44], [56, 44], [46, 38], [44, 28], [53, 34], [50, 18], [58, 22]];
    L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  });
  put(new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: flagTex, side: DS })), RC.x - 2.2, 4.65, bz - 0.15);
  for (let i = 0; i < 6; i++) put(new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.5), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xdfe6f2 : 0x2b5fc0, side: DS })), RC.x - 1.2 + i * 0.3, 4.6, bz - 0.15);
}

// the outside, after the photos: beige precast concrete with a plain top band carrying red letters, a band of ribbed panels,
// a row of strip windows, tall glass bays between concrete piers, and square stair towers with boxes on top
{
  const WH = 5.2, U = 10;                                  // wall height; one texture repeat covers 10 units round the wall
  const cw = 1024, ch = 512, X = u => u / U * cw, Y = y => (WH - y) / WH * ch;
  // a calm wall: plain concrete, the top band over a shadow line, one band of ribbed panels, one row of strip windows, piers between bays
  const lit = [true, true, true, true];   // every window lit the same
  const paint = (g, glow) => {
    g.fillStyle = glow ? '#141210' : '#cdc4b3'; g.fillRect(0, 0, cw, ch);
    if (!glow) {
      g.fillStyle = '#d9d2c4'; g.fillRect(0, Y(WH), cw, Y(4.28) - Y(WH));                         // top band, a shade lighter
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, Y(4.28), cw, Y(4.22) - Y(4.28));            // shadow line under it
      g.fillStyle = '#ddd6c9'; g.fillRect(0, Y(4.1), cw, Y(3.4) - Y(4.1));                        // ribbed band
      g.fillStyle = 'rgba(70,60,45,.12)'; for (let y = Y(4.1) + 6; y < Y(3.4); y += 9) g.fillRect(0, y, cw, 1.5);
      g.fillStyle = '#c3baa8'; for (let b = 0; b <= 4; b++) g.fillRect(X(b * 2.5) - X(0.15), Y(4.22), X(0.3), Y(0) - Y(4.22));   // piers
    }
    for (let b = 0; b < 4; b++) {                                                                   // one strip window per bay
      g.fillStyle = glow ? (lit[b] ? '#d9b07a' : '#0c0d10') : (lit[b] ? '#f0dcbc' : '#3a4049');
      g.fillRect(X(b * 2.5 + 0.6), Y(2.75), X(1.3), Y(2.55) - Y(2.75));
    }
  };
  const facadeTex = canvasTex(cw, ch, g => paint(g, false)), facadeGlow = canvasTex(cw, ch, g => paint(g, true));
  const lower = [facadeTex.clone(), facadeGlow.clone()], upper = [facadeTex, facadeGlow];
  // fit a whole number of bays round the wall, seven to each quarter, with a window centred on both ends and both sides, so the pattern mirrors
  const cum = [0]; for (let j = 1; j <= RC_ST.length; j++) cum.push(cum[j - 1] + rcAt(RC_ST[j - 1], RC_WALL, 0).distanceTo(rcAt(RC_ST[j % RC_ST.length], RC_WALL, 0)));
  const iS = RC_ST.findIndex(s => s.cap === 'S' && Math.abs(s.t) < 1e-6), iE = RC_ST.findIndex(s => s.cap === 'E');
  const bay = (cum[iE] - cum[iS]) / 7, UL = 4 * bay, u0 = cum[iS] - (Math.round(cum[iS] / bay - 0.5) + 0.5) * bay;
  for (const t of [...lower, ...upper]) { t.wrapS = THREE.RepeatWrapping; t.offset.x = -u0 / UL; t.needsUpdate = true; }
  for (const t of lower) t.repeat.y = 1.85 / WH;
  for (const t of upper) { t.repeat.y = (WH - 1.85) / WH; t.offset.y = 1.85 / WH; }
  const fm = ([map, em]) => new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: 1, roughness: 0.9, side: DS });
  rcSweep([[RC_WALL, 0], [RC_WALL, 1.85]], fm(lower), s => !rcTunnelSt(s), UL);
  rcSweep([[RC_WALL, 1.85], [RC_WALL, WH]], fm(upper), () => true, UL);
  const conc = M(0xd6cebf, { roughness: 0.9, side: DS, emissive: 0x24201a, emissiveIntensity: 1 });
  rcSweep([[9.4, 5.2], [9.4, 5.36], [10.55, 5.36], [10.55, 5.16], [RC_WALL, 5.16]], conc);                                         // parapet coping

  // tall glass bays: three panes of plain dark glass between concrete mullions
  const bayPaint = glow => (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);   // plain dark glass, a touch lighter at the top where it catches the sky
    gr.addColorStop(0, glow ? '#18212e' : '#3a5878'); gr.addColorStop(1, glow ? '#0e141d' : '#243a52'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = glow ? 'rgba(10,12,16,.9)' : 'rgba(25,30,38,.9)';
    for (let x = 0; x <= w; x += w / 24) g.fillRect(x - 1, 0, 2.5, h);
    for (let y = 0; y <= h; y += h / 9) g.fillRect(0, y - 1, w, 2.5);
    g.fillStyle = glow ? '#16140f' : '#c6bdac';                                                    // two concrete mullions and the frame
    for (const f of [0, 1 / 3, 2 / 3, 1]) g.fillRect(f * w - 9, 0, 18, h);
  };
  const bayM = new THREE.MeshStandardMaterial({ map: canvasTex(512, 256, bayPaint(false)), emissive: 0xffffff, emissiveMap: canvasTex(512, 256, bayPaint(true)), emissiveIntensity: 1, roughness: 0.2, side: DS });
  const BY0 = 1.05, BY1 = 3.26, BR = RC_WALL + 0.05;
  const capC = cap => cap === 'S' ? RC_A : -RC_A, capA = (cap, t) => cap === 'S' ? t : Math.PI + t;
  for (const [cap, t, wd] of [['S', 27 * deg, 3.4], ['S', -27 * deg, 3.4], ['N', 0, 4.4], ['N', 27 * deg, 3.4], ['N', -27 * deg, 3.4]]) {
    const tl = wd / BR, a = capA(cap, t);
    put(cyl(BR, BR, BY1 - BY0, bayM, 12, true, a - tl / 2, tl), RC.x, (BY0 + BY1) / 2, RC.z + capC(cap));
  }
  for (const sd of [-1, 1]) {                                                                       // and one on each straight side
    const p = put(new THREE.Mesh(new THREE.PlaneGeometry(3.0, BY1 - BY0), bayM), RC.x + sd * BR, (BY0 + BY1) / 2, RC.z);
    p.rotation.y = sd * Math.PI / 2;
  }

  // square stair towers standing out from the wall, each topped by a boxy overhang
  const towerPaint = glow => (g, w, h) => {
    g.fillStyle = glow ? '#141210' : '#cbc2b1'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 3; r++) {                                   // one narrow window on each of three landings
      const on = true;
      g.fillStyle = glow ? (on ? '#d9b07a' : '#0b0c0f') : (on ? '#f0dcbc' : '#3a4049');
      g.fillRect(78, 90 + r * 140, 100, 26);
    }
  };
  const towerM = new THREE.MeshStandardMaterial({ map: canvasTex(256, 512, towerPaint(false)), emissive: 0xffffff, emissiveMap: canvasTex(256, 512, towerPaint(true)), emissiveIntensity: 1, roughness: 0.9 });
  const towers = [['S', 47], ['S', -47], ['N', 47], ['N', -47], ['N', 75], ['N', -75]].map(([cap, t]) => RC_ST.reduce((b, s) => s.cap === cap && Math.abs(s.t - t * deg) < Math.abs(b.t - t * deg) ? s : b, RC_ST.find(s => s.cap === cap)));
  const tw = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 4.9, 0.85), towerM, towers.length);
  const tc = new THREE.InstancedMesh(new THREE.BoxGeometry(1.75, 0.55, 1.1), conc, towers.length), o = new THREE.Object3D();
  towers.forEach((s, i) => {
    o.rotation.set(0, Math.atan2(s.nx, s.nz), 0);
    o.position.copy(rcAt(s, RC_WALL + 0.3, 2.45)); o.updateMatrix(); tw.setMatrixAt(i, o.matrix);
    o.position.copy(rcAt(s, RC_WALL + 0.4, 4.85)); o.updateMatrix(); tc.setMatrixAt(i, o.matrix);
  });
  scene.add(tw, tc);

  // the roof rails along both sides, on the coping
  for (const sd of [-1, 1]) put(box(0.18, 0.14, 2 * RC_A + 5.2), RC.x + sd * 9.93, 5.43, RC.z - 1.6).material = M(0x4a4f57, { metalness: 0.5, roughness: 0.4 });
  // red letters on the top band, lit at night: over the tunnel mouth, on both shoulders and at the north end.
  // Each letter is a bold block shape (5 wide, 7 tall, chamfered corners) extruded out from the wall: a bright red face and darker red sides
  const RC_GLYPH = {
    R: [[0, 0, 1.5, 0, 1.5, 2.6, 2.6, 2.6, 3.5, 0, 5, 0, 3.9, 2.8, 5, 3.8, 5, 6, 4, 7, 0, 7], [1.5, 4, 3.2, 4, 3.5, 4.3, 3.5, 5.2, 3.2, 5.5, 1.5, 5.5]],
    O: [[1, 0, 4, 0, 5, 1, 5, 6, 4, 7, 1, 7, 0, 6, 0, 1], [1.9, 1.5, 3.1, 1.5, 3.5, 1.9, 3.5, 5.1, 3.1, 5.5, 1.9, 5.5, 1.5, 5.1, 1.5, 1.9]],
    G: [[1, 0, 5, 0, 5, 3.8, 2.8, 3.8, 2.8, 2.6, 3.5, 2.6, 3.5, 1.5, 1.9, 1.5, 1.5, 1.9, 1.5, 5.1, 1.9, 5.5, 5, 5.5, 5, 7, 1, 7, 0, 6, 0, 1]],
    E: [[0, 0, 5, 0, 5, 1.5, 1.5, 1.5, 1.5, 2.8, 4, 2.8, 4, 4.2, 1.5, 4.2, 1.5, 5.5, 5, 5.5, 5, 7, 0, 7]],
    S: [[0, 0, 4, 0, 5, 1, 5, 3.4, 4.2, 4.2, 1.5, 4.2, 1.5, 5.5, 5, 5.5, 5, 7, 1, 7, 0, 6, 0, 3.6, 0.8, 2.8, 3.5, 2.8, 3.5, 1.5, 0, 1.5]],
    C: [[1, 0, 5, 0, 5, 1.5, 1.9, 1.5, 1.5, 1.9, 1.5, 5.1, 1.9, 5.5, 5, 5.5, 5, 7, 1, 7, 0, 6, 0, 1]],
    N: [[0, 0, 1.5, 0, 1.5, 4.2, 3.5, 0, 5, 0, 5, 7, 3.5, 7, 3.5, 2.8, 1.5, 7, 0, 7]],
    T: [[0, 7, 5, 7, 5, 5.5, 3.25, 5.5, 3.25, 0, 1.75, 0, 1.75, 5.5, 0, 5.5]],
  };
  const glyphGeo = {}, toPath = (P, pa) => { pa.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) pa.lineTo(P[i], P[i + 1]); return pa; };
  for (const ch in RC_GLYPH) {
    const [outer, ...holes] = RC_GLYPH[ch], sh = toPath(outer, new THREE.Shape());
    for (const h of holes) sh.holes.push(toPath(h, new THREE.Path()));
    glyphGeo[ch] = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false });   // depth set per sign by scaling z
  }
  const face = { p: [], n: [] }, side = { p: [], n: [] }, mt = new THREE.Matrix4(), ms = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
  const TXT = 'ROGERS CENTRE', GAP = 1.15, SPACE = 3.2, units = TXT.length * 5 - 5 * (TXT.split(' ').length - 1) + (TXT.length - 1) * GAP + SPACE - GAP;
  RC_SIGNS.length = 0;
  for (const [cap, t, wd] of [['S', 0, 6.4], ['S', 72 * deg, 5.2], ['S', -72 * deg, 5.2], ['N', 0, 6.4]]) {
    const R = RC_WALL + 0.02, k = wd * 0.9 / units, th0 = capA(cap, t), cz = capC(cap), y0 = 4.67 - 3.5 * k;
    let u = -units / 2;
    for (const ch of TXT) {
      if (ch === ' ') { u += SPACE - GAP; continue; }
      const g = glyphGeo[ch], th = th0 + (u + 2.5) * k / R, P = g.attributes.position, N = g.attributes.normal;
      ms.makeScale(k, k, 0.14); ms.setPosition(-2.5 * k, y0, 0);   // 14 cm deep, centred on its own spot along the wall
      mt.makeRotationY(th).setPosition(RC.x + Math.sin(th) * R, 0, RC.z + cz + Math.cos(th) * R); mt.multiply(ms); nm.getNormalMatrix(mt);
      for (const gr of g.groups) for (let i = gr.start; i < gr.start + gr.count; i++) {
        const nz = N.getZ(i), dst = gr.materialIndex === 0 ? face : side;
        if (gr.materialIndex === 0 && nz < 0) continue;   // the back cap sits on the wall
        v.fromBufferAttribute(P, i).applyMatrix4(mt); dst.p.push(v.x, v.y, v.z);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); dst.n.push(v.x, v.y, v.z);
      }
      u += 5 + GAP;
    }
    RC_SIGNS.push([th0, cz, wd]);
  }
  for (const g of Object.values(glyphGeo)) g.dispose();
  const mk = ({ p, n }, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    const m = put(new THREE.Mesh(g, mat), 0, 0, 0); m.userData.noCast = true; return m; };
  mk(face, glow(0xff3428, 1.7));
  mk(side, M(0x8a1a12, { roughness: 0.55, emissive: 0xb0170d, emissiveIntensity: 1 }));
  // a lit canopy over the tunnel mouth
  put(box(3.2, 0.1, 0.9, M(0xcfcac2)), RC.x, 1.95, RC.z + RC_A + RC_WALL + 0.45);
  put(box(3.0, 0.04, 0.7, glow(0xfff1d6, 2.0)), RC.x, 1.89, RC.z + RC_A + RC_WALL + 0.45);
}

// the roof: four shells, white on top and dark steel trusses underneath
const rcRoof = { t0: 0, tNow: 0, k: 1, p2: null, p3: null, p4: null, off2: 0, off3: 0, ang4: 0 };
const RC_PANELS = { p1: { s: 1, r: RC_RW }, p4: { s: 0.955, r: RC_RW - 0.12 }, p2: { s: 0.92, r: 9.85 }, p3: { s: 0.885, r: 9.75 } };
const rcArch = (r, s, x) => RC_HD * s * Math.sqrt(Math.max(0, 1 - (x / r) * (x / r)));
{
  // plain finishes, no textures: white membrane on top, flat grey steel underneath
  const roofOut = new THREE.MeshStandardMaterial({ color: 0xe9ebee, roughness: 0.6, metalness: 0.05, emissive: 0x1d2026, emissiveIntensity: 1 });
  // the underside glows a light grey: the field's lights are baked, and a baked light can't reach a face drawn from its back
  const roofIn = new THREE.MeshStandardMaterial({ color: 0x9aa1ab, roughness: 0.8, metalness: 0.2, emissive: 0x666c75, emissiveIntensity: 1, side: THREE.BackSide,
    polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });   // pushed back: where the shell turns away at its silhouette, the white top must win over its own underside
  const outM = () => roofOut, inM = () => roofIn;
  const skirtM = M(0x8a929c, { metalness: 0.4, roughness: 0.5, side: DS, emissive: 0x4a5058, emissiveIntensity: 1 });
  // a surface from a function of (u, v) in 0..1, facing up; built twice: the white top and the steel underside
  const surf = (nu, nv, fn) => {
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    { const n = g.attributes.normal, c = ((nv >> 1) * (nu + 1) + (nu >> 1));   // keep the white side on top: flip the winding if the middle faces down
      if (n.getY(c) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); } }
    return g;
  };
  const shell = (parent, g, ru, rv) => { parent.add(new THREE.Mesh(g, outM(ru, rv))); const m = new THREE.Mesh(g, inM(ru * 1.5, rv * 1.5)); m.userData.noCast = true; parent.add(m); };
  // a half dome over the end at z = c (dir +1 south, -1 north), and a skirt hanging from its straight edge to cover the step down to the next panel
  const cap = (parent, { s, r }, c, dir) => {
    shell(parent, surf(32, 8, (u, v) => { const ph = (u - 0.5) * Math.PI, rho = r * Math.sin(v * Math.PI / 2); return [rho * Math.sin(ph), rcArch(r, s, rho), c + dir * rho * Math.cos(ph)]; }), 6, 2);
    parent.add(new THREE.Mesh(surf(24, 1, (u, v) => { const x = -r * Math.cos(u * Math.PI); return [x, rcArch(r, s, x) - v * 0.35, c]; }), skirtM));
  };
  const barrel = (parent, { s, r }, z0, z1) => {
    shell(parent, surf(24, 2, (u, v) => { const x = -r * Math.cos(u * Math.PI); return [x, rcArch(r, s, x), z1 + (z0 - z1) * v]; }), 6, 1);
    parent.add(new THREE.Mesh(surf(24, 1, (u, v) => { const x = -r * Math.cos(u * Math.PI); return [x, rcArch(r, s, x) - v * 0.35, z1]; }), skirtM));   // south edge
    for (const sd of [-1, 1]) put(box(0.22, 0.2, z1 - z0), sd * (r - 0.05), 0.08, (z0 + z1) / 2, parent).material = skirtM;   // bogies on the rails
  };
  // the roof is turned half round so the fixed panel sits over home plate and the open sky is over centre field, toward the CN Tower
  const pivot = new THREE.Group(); pivot.position.copy(RC); pivot.rotation.y = Math.PI; scene.add(pivot);
  const mk = () => { const g = new THREE.Group(); g.position.set(0, RC_HR, 0); pivot.add(g); return g; };
  const p1 = mk(); cap(p1, RC_PANELS.p1, -RC_A, -1);
  rcRoof.p2 = mk(); barrel(rcRoof.p2, RC_PANELS.p2, -RC_A - 0.25, 0.15);
  rcRoof.p3 = mk(); barrel(rcRoof.p3, RC_PANELS.p3, -0.15, RC_A + 0.25);
  rcRoof.p4 = mk(); cap(rcRoof.p4, RC_PANELS.p4, 0, 1);   // built round its own centre; rcRoofStep swings it and slides it to either end
  // a row of lights under the fixed panel's edge, and light racks on the top of the stands
  const lamp = glow(0xffffff, 3.2);
  { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 6, 4), lamp, 10), o = new THREE.Object3D();
    for (let i = 0; i < 10; i++) { const x = -7.2 + i * 1.6; o.position.set(x, rcArch(RC_RW, 1, x) - 0.45, -RC_A + 0.05); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    p1.add(im); }
  const rack = M(0x8a9099, { metalness: 0.5, roughness: 0.5 }), racks = [];
  for (const [cap0, t] of [['S', 50], ['S', -50], ['E', 0], ['W', 0]]) {
    const s = cap0 === 'S' ? { cz: RC_A, nx: Math.sin(t * deg), nz: Math.cos(t * deg) } : { cz: 0, nx: cap0 === 'E' ? 1 : -1, nz: 0 };
    const g = new THREE.Object3D(); g.position.copy(rcAt(s, 9.2, 5.35)); g.rotation.y = Math.atan2(s.nx, s.nz); g.updateMatrix(); racks.push(g.matrix.clone());
  }
  { // the racks' bars and lamps, each kind one instanced mesh
    const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(2.8, 0.05, 0.05), rack, racks.length * 2), lamps = new THREE.InstancedMesh(new THREE.CircleGeometry(0.11, 8), lamp, racks.length * 6);
    const o = new THREE.Object3D(), m = new THREE.Matrix4();
    racks.forEach((R, k) => {
      [0.3, -0.1].forEach((y, i) => { o.position.set(0, y, 0); o.rotation.set(0, 0, 0); o.updateMatrix(); bars.setMatrixAt(k * 2 + i, m.multiplyMatrices(R, o.matrix)); });
      for (let i = 0; i < 6; i++) { o.position.set(-1.2 + i * 0.48, 0.1, -0.06); o.rotation.set(0, Math.PI, 0); o.updateMatrix(); lamps.setMatrixAt(k * 6 + i, m.multiplyMatrices(R, o.matrix)); }
    });
    scene.add(bars, lamps);
  }
}
// open, wait a minute, close, wait a minute: k is how open it is; the sliding panels move first when opening, the swinging one first when closing
const RC_MOVE = 15, RC_HOLD = 60, RC_CYCLE = 2 * (RC_MOVE + RC_HOLD);
const rcCyc = t => (((t - rcRoof.t0 + RC_MOVE) % RC_CYCLE) + RC_CYCLE) % RC_CYCLE;   // where in its cycle the roof is; t0 moves when someone takes a seat
// taking a seat in the stands: a shut or closing roof starts opening from where it is, an open one waits a full minute again
function rcRoofOpen() {
  const c = rcCyc(rcRoof.tNow); if (c < RC_MOVE) return;
  const cn = c < RC_MOVE + RC_HOLD ? RC_MOVE : rcRoof.k * RC_MOVE;
  rcRoof.t0 = rcRoof.tNow + RC_MOVE - cn;
}
function rcRoofStep(t) {
  rcRoof.tNow = t; const c = rcCyc(t);   // the scene starts with the roof open
  const k = c < RC_MOVE ? c / RC_MOVE : c < RC_MOVE + RC_HOLD ? 1 : c < 2 * RC_MOVE + RC_HOLD ? 1 - (c - RC_MOVE - RC_HOLD) / RC_MOVE : 0;
  const ss = (a, b, x) => { const q = clamp((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
  const kb = ss(0, 0.45, k), ka = ss(0.4, 1, k);
  rcRoof.k = k; rcRoof.off2 = -RC_A * kb; rcRoof.off3 = -2 * RC_A * kb; rcRoof.ang4 = Math.PI * ka;
  rcRoof.p2.position.z = rcRoof.off2; rcRoof.p3.position.z = rcRoof.off3; rcRoof.p4.rotation.y = rcRoof.ang4;   // inside the scaled group: measured from the centre
  // the swinging panel's centre sits over the home plate end when shut and over centre field when open, and passes over the middle on the way, so it stays inside the rim
  const a = rcRoof.ang4, e = RC_A * Math.abs(Math.cos(a)); rcRoof.p4.position.set(Math.sin(a) * e, RC_HR, Math.cos(a) * e);
}
// camera flashes popping in the stands
const flashU = { uTime: { value: 0 }, uScale: { value: 400 } };
{
  const N = 300, pos = new Float32Array(N * 3), phase = new Float32Array(N), rate = new Float32Array(N);
  const lower = RC_ST.filter(s => !rcTunnelSt(s)), upper = RC_ST.filter(s => !rcNorthSt(s));
  for (let i = 0; i < N; i++) {
    const up = rnd() < 0.55, list = up ? upper : lower, s = list[Math.floor(rnd() * list.length)], u = rnd();
    const [d0, y0, d1, y1] = up ? [7.6, 2.6, 9.5, 4.95] : [RC_FIELD, 0.5, 7.35, 1.85];
    const p = rcAt(s, d0 + (d1 - d0) * u, y0 + (y1 - y0) * u + 0.06);
    pos.set([p.x, p.y, p.z], i * 3);
    phase[i] = rnd(); rate[i] = 0.12 + rnd() * 0.45;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('phase', new THREE.BufferAttribute(phase, 1));
  g.setAttribute('rate', new THREE.BufferAttribute(rate, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: flashU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float phase; attribute float rate; uniform float uTime; uniform float uScale; varying float vA;
      void main() {
        float c = fract(uTime * rate + phase);
        vA = c < 0.03 ? 1.0 - c / 0.03 : 0.0;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = vA > 0.0 ? max(2.0, (0.08 + 0.5 * vA) * uScale / -mv.z) : 0.0;
      }`,
    fragmentShader: `varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = vA * (smoothstep(0.5, 0.0, d) * 0.7 + smoothstep(0.18, 0.0, d));
        if (a < 0.01) discard;
        gl_FragColor = vec4(vec3(1.0, 0.97, 0.9) * a * 1.6, a);
      }`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
}
{ // gather the stadium into one group scaled round its centre; its lights stay in the scene, moved out and brightened to match
  const G = new THREE.Group(); G.position.copy(RC); G.scale.setScalar(RC_S);
  for (const o of scene.children.slice(rcFirst)) {
    if (o.isLight) { o.position.sub(RC).multiplyScalar(RC_S).add(RC); o.distance *= RC_S; o.intensity *= RC_S * RC_S; continue; }
    o.position.sub(RC); G.add(o);
  }
  scene.add(G);
  // cheaper shading for the whole stadium: plain diffuse in place of the full physical model, no shadows cast or taken
  const swap = new Map();
  G.traverse(o => {
    if (!o.isMesh) return;
    o.userData.noCast = true;
    const m = o.material; if (!m.isMeshStandardMaterial) return;
    let l = swap.get(m);
    for (const t of [m.map, m.emissiveMap]) if (t) t.anisotropy = 2;   // less texture filtering work at grazing angles
    if (!l) { l = new THREE.MeshLambertMaterial({ color: m.color, map: m.map, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, side: m.side, transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite }); swap.set(m, l); m.dispose(); }
    o.material = l;
  });
}

// fireworks over the stadium: a short show each time the roof starts to open (every two and a half minutes), never while it is shut
const fwU = { uShow: { value: -1 }, uScale: { value: 400 } };
{
  const SHELLS = 7, SPARKS = 110, RISE = 1.3, N = SHELLS * (SPARKS + 1);
  const pos = new Float32Array(N * 3), dir = new Float32Array(N * 3), col = new Float32Array(N * 3), info = new Float32Array(N * 4);
  const pal = [[1, 0.25, 0.2], [1, 0.8, 0.3], [0.35, 0.7, 1], [0.9, 0.4, 1], [0.4, 1, 0.55], [1, 1, 1], [1, 0.5, 0.15]];
  let i = 0;
  for (let s = 0; s < SHELLS; s++) {
    const t0 = 1 + s * 1.35 + rnd() * 0.6;                                     // launch time, seconds into the opening
    const bx = RC.x + (rnd() - 0.5) * 7, bz = RC.z + (rnd() - 0.5) * 9, by = 12 + rnd() * 4;   // where it bursts
    const c = pal[s % pal.length], c2 = pal[(s + 3) % pal.length], two = rnd() < 0.4, spd = 2.6 + rnd() * 1.2;
    // the rocket: rises from the field to the burst point, leaving a small spark
    pos.set([bx, by, bz], i * 3); dir.set([0, 0, 0], i * 3); col.set([1, 0.85, 0.6], i * 3); info.set([t0, 1, spd, RISE], i * 4); i++;
    for (let k = 0; k < SPARKS; k++, i++) {
      const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u), j = 0.85 + rnd() * 0.15;   // even round shell
      pos.set([bx, by, bz], i * 3); dir.set([r * Math.cos(a) * j, u * j, r * Math.sin(a) * j], i * 3);
      col.set(two && k % 2 ? c2 : c, i * 3); info.set([t0, 0, spd, RISE + rnd() * 0.05], i * 4);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('dir', new THREE.BufferAttribute(dir, 3));
  g.setAttribute('col', new THREE.BufferAttribute(col, 3));
  g.setAttribute('info', new THREE.BufferAttribute(info, 4));
  const m = new THREE.ShaderMaterial({
    uniforms: fwU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 dir; attribute vec3 col; attribute vec4 info; uniform float uShow; uniform float uScale;
      varying float vA; varying vec3 vC;
      void main() {
        float age = uShow - info.x, rise = info.w; vec3 p = position; vA = 0.0; vC = col;
        if (info.y > 0.5) {                       // rocket going up
          if (age > 0.0 && age < rise) { float q = age / rise; q = 1.0 - (1.0 - q) * (1.0 - q); p.y = mix(0.5, position.y, q); vA = 0.9; }
        } else {
          float a = age - rise;
          if (a > 0.0 && a < 2.8) {               // sparks fly out, slow down, fall and fade
            p += dir * info.z * (1.0 - exp(-a * 1.6)) / 1.6 * 2.2;
            p.y -= 0.9 * a * a;
            vA = (1.0 - a / 2.8); vA *= vA;
            vA *= 0.75 + 0.25 * sin(a * 40.0 + dir.x * 30.0);   // a little twinkle
            vC = mix(vec3(1.0, 0.95, 0.85), col, clamp(a * 3.0, 0.0, 1.0));   // white hot at the burst
          }
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = vA > 0.0 ? max(1.5, 0.16 * uScale / -mv.z) : 0.0;
      }`,
    fragmentShader: `varying float vA; varying vec3 vC;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = vA * (smoothstep(0.5, 0.0, d) * 0.6 + smoothstep(0.2, 0.0, d));
        if (a < 0.01) discard;
        gl_FragColor = vec4(vC * a * 1.8, a);
      }`,
  });
  const fw = new THREE.Points(g, m); fw.frustumCulled = false; scene.add(fw);
}

// a ball game on the field: pitch, swing, sometimes a hit to the outfield
const game = { t: 0, phase: 'pitch', hit: false, land: new THREE.Vector3(), chaser: null };
const PLAYER_K = 2.0;   // players and the ball, scaled up toward the walker's height
const ballM = new THREE.Mesh(new THREE.SphereGeometry(0.045 * RC_S * 1.4, 10, 8), glow(0xffffff, 1.8));
scene.add(ballM);
const players = {};
{
  const F = (dx, dz) => new THREE.Vector3(RC.x + dx * RC_S, 0.075, RC.z + (dz + RC_HOME - 3.2) * RC_S);   // laid out from home plate, which sits near the south end of the longer field
  // the field's lights are baked into the still stadium, so the players carry their own share of that light as a glow
  const PM = (c, o = {}) => M(c, { emissive: new THREE.Color(c).multiplyScalar(0.55), emissiveIntensity: 1, ...o });
  const home = PM(0xf4f4f0, { roughness: 0.7 }), away = PM(0x9a9ca2, { roughness: 0.7 }), blue = PM(0x1d4fa8), navy = PM(0x13213f), skinM = PM(0xd9a982), umpM = PM(0x1b1c22);
  const mk = (shirt, cap) => {
    const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
    put(new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.12, 4, 8), shirt), 0, 0.17, 0, b);
    for (const s of [-0.035, 0.035]) put(cyl(0.025, 0.022, 0.12, cap === blue ? navy : umpM, 6), s, 0.06, 0, b);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), skinM), 0, 0.3, 0, b);
    put(cyl(0.042, 0.042, 0.03, cap, 10), 0, 0.33, 0, b);
    put(box(0.06, 0.01, 0.05, cap), 0, 0.32, 0.045, b);
    g.userData.body = b; g.scale.setScalar(1.35 * RC_S * PLAYER_K); scene.add(g); return g;
  };
  const spots = { p: [0, 1.3], c: [0, 3.55], b1: [1.75, 0.95], b2: [0.75, -0.35], ss: [-0.75, -0.35], b3: [-1.75, 0.95], lf: [-3.7, -3.4], cf: [0, -5.4], rf: [3.7, -3.4] };
  for (const [k, [dx, dz]] of Object.entries(spots)) { const p = mk(home, blue); p.userData.home = F(dx, dz); p.position.copy(p.userData.home); players[k] = p; }
  players.bat = mk(away, PM(0xc0302a)); players.bat.userData.home = F(-0.4, 3.15); players.bat.position.copy(players.bat.userData.home);
  const bat = put(cyl(0.012, 0.02, 0.28, PM(0xb88a55), 6), 0.04, 0.3, 0.05, players.bat.userData.body); bat.rotation.z = -1.0; players.bat.userData.bat = bat;
  players.ump = mk(umpM, umpM); players.ump.userData.home = F(0, 3.85); players.ump.position.copy(players.ump.userData.home);
  game.F = F; game.H = F(0, 3.2); game.first = F(1.95, 1.25);
}
[ballM, ...Object.values(players)].forEach(o => o.traverse(m => { m.userData.noCast = true; }));
const faceTo = (o, p) => { o.rotation.y = Math.atan2(p.x - o.position.x, p.z - o.position.z); };
function gameStep(dt) {
  const g = game, P = players; g.t += dt;
  for (const k in P) if (k !== 'bat' || g.phase !== 'run') faceTo(P[k], g.phase === 'hit' && k === g.chaser ? g.land : g.H);
  faceTo(P.p, g.H); faceTo(P.c, P.p.position); faceTo(P.ump, P.p.position); if (g.phase !== 'run') faceTo(P.bat, P.p.position);
  if (g.phase === 'pitch') {
    const k = Math.min(1, g.t / 0.65);
    P.p.userData.body.rotation.x = Math.sin(Math.min(1, g.t / 0.4) * Math.PI) * -0.5;
    ballM.position.lerpVectors(P.p.position, P.c.position, k); ballM.position.y = (0.42 - 0.15 * k) * PLAYER_K;
    P.bat.userData.bat.rotation.y = k > 0.8 ? -(k - 0.8) * 12 : 0;
    if (k >= 1) { g.hit = rnd() < 0.55; g.t = 0; g.phase = g.hit ? 'hit' : 'catch';
      if (g.hit) {
        const a = (-35 + rnd() * 70) * deg, d = 2.4 + rnd() * 4.2;
        g.land.set(g.H.x + Math.sin(a) * d * 1.1 * RC_S, 0.075, g.H.z - (Math.cos(a) * d + 1.4) * RC_S);
        let best = 1e9; for (const k2 of ['b1', 'b2', 'ss', 'b3', 'lf', 'cf', 'rf']) { const dd = P[k2].position.distanceTo(g.land); if (dd < best) { best = dd; g.chaser = k2; } }
      } }
  } else if (g.phase === 'catch') {
    ballM.position.copy(P.c.position).y = 0.3 * PLAYER_K;
    P.bat.userData.bat.rotation.y = -2.4;
    if (g.t > 1.1) { ballM.position.lerpVectors(P.c.position, P.p.position, Math.min(1, (g.t - 1.1) / 0.6)); ballM.position.y = 0.35 * PLAYER_K; }
    if (g.t > 1.8) { g.t = 0; g.phase = 'pitch'; P.bat.userData.bat.rotation.y = 0; }
  } else if (g.phase === 'hit') {
    const k = Math.min(1, g.t / 1.5), ch = P[g.chaser];
    ballM.position.lerpVectors(g.H, g.land, k); ballM.position.y = 0.3 * PLAYER_K + Math.sin(k * Math.PI) * (1.6 + g.land.distanceTo(g.H) * 0.35);
    ch.position.lerp(g.land, 1 - Math.exp(-dt * 1.6));
    P.bat.position.lerp(g.first, 1 - Math.exp(-dt * 1.3)); faceTo(P.bat, g.first);
    if (k >= 1) { g.t = 0; g.phase = 'throw'; }
  } else if (g.phase === 'throw') {
    const k = Math.min(1, g.t / 0.9), ch = P[g.chaser];
    ballM.position.lerpVectors(ch.position, P.p.position, k); ballM.position.y = 0.35 * PLAYER_K + Math.sin(k * Math.PI) * 0.8;
    P.bat.position.lerp(g.first, 1 - Math.exp(-dt * 1.3));
    if (k >= 1) { g.t = 0; g.phase = 'reset'; }
  } else if (g.phase === 'reset') {
    ballM.position.copy(P.p.position).y = 0.4 * PLAYER_K;
    for (const k in P) P[k].position.lerp(P[k].userData.home, 1 - Math.exp(-dt * 2.5));
    if (g.t > 1.6) { for (const k in P) P[k].position.copy(P[k].userData.home); g.t = 0; g.phase = 'pitch'; P.bat.userData.bat.rotation.y = 0; }
  }
  for (const k in P) { const o = P[k], mv = o.userData.lastX !== undefined && Math.hypot(o.position.x - o.userData.lastX, o.position.z - o.userData.lastZ) > dt * 0.2;
    o.userData.body.position.y = mv ? Math.abs(Math.sin(game.t * 14)) * 0.03 : 0; o.userData.lastX = o.position.x; o.userData.lastZ = o.position.z; }
}
// light over the field from the racks and the roof, and a softer one over the home plate end
plB(0xf4f7ff, 140 * RC_S * RC_S, 16 * RC_S, RC.x, 6.8 * RC_S, RC.z);
plB(0xf4f7ff, 60 * RC_S * RC_S, 12 * RC_S, RC.x, 3.5 * RC_S, RC.z + 3 * RC_S);
plB(0xff2a2a, 50, 14, RC.x, 2.6, RC.z + (RC_A + RC_WALL) * RC_S + 3.2);   // in front of the sign over the tunnel, far enough out to wash the wall evenly
for (const [th, cz, wd] of RC_SIGNS) {   // a soft red glow round each sign on the wall, and none through the wall onto the stands:
  // the lights stand well out from the wall with a gentle falloff, so the glow fades evenly instead of in sharp patches
  const out = RC_WALL + 2.2, n = wd > 6 ? 4 : 3;
  for (let i = 0; i < n; i++) {
    const a = th + (i - (n - 1) / 2) * 1.5 / RC_WALL, l = plB(0xff3a2c, 2.2, 7, RC.x + Math.sin(a) * out * RC_S, 4.5 * RC_S, RC.z + (cz + Math.cos(a) * out) * RC_S);
    l.decay = 1; l.userData.cyl = [RC.x, RC.z + cz * RC_S, RC_WALL * RC_S - 0.06, -1, 20, false];
  }
}
plB(0x6f8fff, 45 * RC_S * RC_S, 18 * RC_S, RC.x - 8.8 * RC_S, 7.2 * RC_S, RC.z + 8.8 * RC_S);

/* ---------- Ripley's Aquarium on the west half of the Rogers Centre's island ---------- */
// a low box of dark glass and white panels under a saw-tooth roof with blue glowing clerestories; in through the north doors to a lobby
// with jellyfish columns and the ticket desk, a hall with two wall tanks and a round tank in the middle, then the big tank at the back,
// crossed by a glass tunnel that lets you out of the south side into the gardens. The inside only draws when you're near.
const AQ = { x0: 5.5, x1: 16.5, z0: -7, z1: 9, H: 3.6, CEIL: 3.3, T: 0.3, TX: 11 };
const AQ_BIG = { x0: AQ.x0 + AQ.T, x1: AQ.x1 - AQ.T, z0: 3.8, z1: AQ.z1 - AQ.T, top: 2.9 };   // the big tank: the whole back of the hall
const AQ_ARCH = { hw: 1.2, wall: 0.9, out: 1.4, top: 2.3 };   // the tunnel: straight sides, then a half circle; the dark frame round it
const aqInner = new THREE.Group(); aqInner.name = 'aqInner'; scene.add(aqInner);
const aqFirst = scene.children.length;   // everything from here to the gardens is the aquarium: no shadows cast from it
const AQ_IN_C = [], AQ_IN_R = [];   // inside: round and box obstacles
const aqLit = (tex, k = 0.9) => litMat(tex, k);
const aqE = (c, k = 0.45, o = {}) => M(c, { emissive: c, emissiveIntensity: k, flatShading: true, ...o });   // a little self-lit, so the tanks read in the dark
const aqGlass = (c = 0x9fe4ff, o = 0.13) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
const aqWaterTex = (top, mid, bot, rays = 7) => canvasTex(64, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.45, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  let sd = 11; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < rays; i++) {   // soft shafts of light from the surface
    const x = r() * w, wd = 3 + r() * 7, lg = g.createLinearGradient(0, 0, 0, h * 0.8); lg.addColorStop(0, 'rgba(200,245,255,.28)'); lg.addColorStop(1, 'rgba(200,245,255,0)');
    g.fillStyle = lg; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + wd, 0); g.lineTo(x + wd * 2.2 - 6, h * 0.8); g.lineTo(x - 6, h * 0.8); g.fill();
  }
});
const aqBlueTex = aqWaterTex('#3cc4e8', '#0f6a9e', '#04203d'), aqVioletTex = aqWaterTex('#8a5ad8', '#3a1f6e', '#120a2a', 4);
const aqBlue = aqLit(aqBlueTex, 0.95), aqViolet = aqLit(aqVioletTex, 0.9);
const aqDark = M(0x1a2330, { roughness: 0.8 }), aqSteel = M(0x2b3440, { roughness: 0.6, metalness: 0.3 }), aqFrameM = M(0x9cc8da, { roughness: 0.45, metalness: 0.1, emissive: 0x3f8eb0, emissiveIntensity: 1 }), aqRibM = M(0xbfeeff, { roughness: 0.4, emissive: 0x6cc8ec, emissiveIntensity: 1.2 }), aqTrim = glow(0x2ec8ff, 1.3);
{
  const { x0, x1, z0, z1, H, T } = AQ;
  // the facade: dark stone base, a band of lit blue glass between mullions, and a white panel band on top, 4 m to a repeat
  const fac = (em) => canvasTex(256, 256, (g, w, h) => {
    const Y = y => (1 - y / H) * h;
    g.fillStyle = em ? '#000' : '#262b33'; g.fillRect(0, 0, w, h);
    if (!em) { g.fillStyle = '#d9dde2'; g.fillRect(0, Y(H), w, Y(2.62) - Y(H)); g.fillStyle = '#c3c8ce'; for (const y of [3.0, 3.3]) g.fillRect(0, Y(y), w, 1); }
    const gr = g.createLinearGradient(0, Y(2.6), 0, Y(0.5));
    if (em) { gr.addColorStop(0, '#2a8fc8'); gr.addColorStop(1, '#0c3c66'); } else { gr.addColorStop(0, '#1c5e86'); gr.addColorStop(1, '#0b2a40'); }
    g.fillStyle = gr; g.fillRect(0, Y(2.6), w, Y(0.5) - Y(2.6));
    g.fillStyle = em ? '#000' : '#58626e';
    for (let i = 0; i <= 4; i++) g.fillRect(i * 64 - 2, Y(2.6), 4, Y(0.5) - Y(2.6));   // mullions every metre
    g.fillRect(0, Y(1.95), w, 3);
    g.fillStyle = em ? '#3fd0ff' : '#5fd6ff'; g.fillRect(0, Y(2.78), w, 3);   // a thin blue line along the top band
  });
  const facMap = fac(false), facEm = fac(true);
  for (const t of [facMap, facEm]) { t.wrapS = THREE.RepeatWrapping; }
  const facM = new THREE.MeshStandardMaterial({ map: facMap, emissiveMap: facEm, emissive: 0xffffff, emissiveIntensity: 1, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });   // the facade sits 1 cm off the dark wall: the offset keeps it in front at any distance
  // one flat panel of facade on the outside of a wall: from a to b along the wall, y0 to y1, facing out along n; u runs on along the wall
  const panel = (ax, az, bx, bz, nx, nz, s0, s1, y0, y1) => {
    const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, o = 0.01;
    const P = (s, y) => [ax + dx * s + nx * o, y, az + dz * s + nz * o], U = (s, y) => [s / 4, y / H];
    const q = [[s0, y0], [s1, y0], [s1, y1], [s0, y1]], tri = -dz * nx + dx * nz > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];   // wound to face n
    const pos = [], uv = []; for (const i of tri) { pos.push(...P(...q[i])); uv.push(...U(...q[i])); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, facM));
  };
  // a wall: thick dark box pieces, and the facade on their outer faces; holes: [s0, s1, y1] openings from the floor up
  const wall = (ax, az, bx, bz, nx, nz, holes = []) => {
    const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, cx = -nx * T / 2, cz = -nz * T / 2;
    const piece = (s0, s1, y0, y1) => {
      const m = box(Math.abs(dx) * (s1 - s0) + Math.abs(dz) * T, y1 - y0, Math.abs(dz) * (s1 - s0) + Math.abs(dx) * T, aqDark);
      put(m, ax + dx * (s0 + s1) / 2 + cx, (y0 + y1) / 2, az + dz * (s0 + s1) / 2 + cz);
      panel(ax, az, bx, bz, nx, nz, s0, s1, y0, y1);
    };
    let s = 0;
    for (const [h0, h1, hy] of holes) { if (h0 > s) piece(s, h0, 0, H); piece(h0, h1, hy, H); s = h1; }
    if (s < L) piece(s, L, 0, H);
    put(box(Math.abs(dx) * (L + 0.1) + Math.abs(dz) * (T + 0.1), 0.12, Math.abs(dz) * (L + 0.1) + Math.abs(dx) * (T + 0.1), M(0xe6e9ec, { roughness: 0.7 })), ax + dx * L / 2 + cx, H + 0.06, az + dz * L / 2 + cz);   // the coping
  };
  const AH = AQ_ARCH, ao = AH.out;
  wall(x0, z0, x1, z0, 0, -1, [[AQ.TX - 1 - x0, AQ.TX + 1 - x0, 2.4]]);                      // north: the front doors
  wall(x0, z1, x1, z1, 0, 1, [[AQ.TX - ao - x0, AQ.TX + ao - x0, AH.top]]);                   // south: the tunnel's way out
  wall(x0, z0, x0, z1, -1, 0); wall(x1, z0, x1, z1, 1, 0);
  // a dark frame that fills a rectangle round the tunnel's arch: at the front of the big tank and in the south wall's opening
  const archFrame = depth => {
    const s = new THREE.Shape(); s.moveTo(-ao, 0); s.lineTo(-ao, AH.top); s.lineTo(ao, AH.top); s.lineTo(ao, 0); s.lineTo(AH.hw, 0); s.lineTo(AH.hw, AH.wall);
    s.absarc(0, AH.wall, AH.hw, 0, Math.PI, false); s.lineTo(-AH.hw, 0); s.lineTo(-ao, 0);
    return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 16 }), aqFrameM);   // lit by its own glow
  };
  put(archFrame(T + 0.04), AQ.TX, 0, z1 - T - 0.02);
  // the saw-tooth roof: four bays rising to the north, each with a strip of blue glass facing the entrance plaza.
  // Two big grey sharks are painted across it as on the real building's roof, mapped straight down so they read from above
  const roofM = M(0xc9ced4, { roughness: 0.75, flatShading: true });
    const roofT = canvasTex(512, 744, (g, w, h) => {
      g.fillStyle = '#ecebe6'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(0,0,0,0.045)'; g.lineWidth = 2;   // faint seams between the roof sheets
      for (let x = 46; x < w; x += 46) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      const shark = (cx, cy, L, ang) => {   // seen from above: a long body, a pectoral fin each side and a forked tail
        const W = L * 0.15; g.save(); g.translate(cx, cy); g.rotate(ang); g.beginPath();
        g.moveTo(L * 0.5, 0);
        for (const sd of [-1, 1]) {
          if (sd > 0) g.moveTo(L * 0.5, 0);
          g.quadraticCurveTo(L * 0.38, sd * W * 0.55, L * 0.16, sd * W * 0.5);
          g.lineTo(-L * 0.07, sd * W * 1.3); g.lineTo(-L * 0.01, sd * W * 0.45);
          g.quadraticCurveTo(-L * 0.25, sd * W * 0.35, -L * 0.4, sd * W * 0.1);
          g.lineTo(-L * 0.54, sd * W * 0.95); g.lineTo(-L * 0.47, 0);
        }
        g.closePath(); g.fill(); g.restore();
      };
      g.fillStyle = 'rgba(132,128,121,0.88)';
      shark(262, 250, 380, 0.16); shark(250, 530, 360, -0.48);
      const vg = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, h * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.12)');
      g.fillStyle = vg; g.fillRect(0, 0, w, h);
    });
    const rm = litMat(roofT, 0.16); rm.roughness = 0.8; rm.flatShading = true;
  const RX0 = x0 - 0.2, RX1 = x1 + 0.2;
  for (let k = 0; k < 4; k++) {
    const zk = z0 + k * 4, s = new THREE.Shape();
    s.moveTo(zk, H); s.lineTo(zk, H + 1); s.lineTo(zk + 4, H); s.lineTo(zk, H);
    const g = new THREE.ExtrudeGeometry(s, { depth: RX1 - RX0, bevelEnabled: false });
    { // planar UVs from above: the shape's x is world z, the extrusion runs back from the east edge
      const P = g.attributes.position, U = g.attributes.uv;
      for (let i = 0; i < P.count; i++) U.setXY(i, (RX1 - P.getZ(i) - RX0) / (RX1 - RX0), 1 - (P.getX(i) - z0) / (z1 - z0));
      U.needsUpdate = true;
    }
    const m = new THREE.Mesh(g, [roofM, rm]); m.rotation.y = -Math.PI / 2; put(m, RX1, 0, 0);
    put(box(x1 - x0 + 0.1, 0.86, 0.04, glow(0x3fb6ff, 1.25)), (x0 + x1) / 2, H + 0.5, zk - 0.025);
    for (let i = 1; i < 8; i++) put(box(0.05, 0.9, 0.06, M(0x46505c)), x0 + i * (x1 - x0) / 8, H + 0.5, zk - 0.04);   // mullions on the clerestory
  }
  // the entrance: a lit canopy over the doors, and the name across the top band
  put(box(3.4, 0.12, 1.6, M(0xe6e9ec, { roughness: 0.6 })), AQ.TX, 2.62, z0 - 0.8);
  put(box(3.2, 0.02, 1.4, glow(0xbfeeff, 1.6)), AQ.TX, 2.55, z0 - 0.8);
  for (const sx of [-1.5, 1.5]) put(cyl(0.05, 0.05, 2.56, aqSteel, 8), AQ.TX + sx, 1.28, z0 - 1.5);
  const signT = canvasTex(1024, 128, (g, w, h) => {
    g.fillStyle = '#0b1a2a'; g.fillRect(0, 0, w, h);
    g.font = '800 78px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#3fd8ff'; g.shadowBlur = 18; g.fillStyle = '#bff3ff'; g.fillText("RIPLEY'S AQUARIUM", w / 2, h / 2 + 4);
  });
  { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(6.2, 0.78), new THREE.MeshBasicMaterial({ map: signT })), AQ.TX, 3.18, z0 - 0.03); m.rotation.y = Math.PI; }
  // glass doors in the doorway, held open
  for (const sx of [-1, 1]) { const d = put(box(0.04, 2.3, 0.9, aqGlass(0xbfe8ff, 0.2)), AQ.TX + sx * 1.02, 1.15, z0 + 0.5); d.rotation.y = sx * 0.12; }
  // a small canopy over the tunnel's way out at the back
  put(box(3.4, 0.1, 1.0, M(0xe6e9ec, { roughness: 0.6 })), AQ.TX, 2.6, z1 + 0.5);
  put(box(3.2, 0.02, 0.8, glow(0xbfeeff, 1.4)), AQ.TX, 2.54, z1 + 0.5);

  /* the inside */
  const ix0 = x0 + T, ix1 = x1 - T, iz0 = z0 + T, iz1 = z1 - T;
  const floorT = canvasTex(256, 256, (g, w, h) => {   // dark blue floor with the ripple of light that comes through water
    g.fillStyle = '#0a1c2c'; g.fillRect(0, 0, w, h);
    let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    g.strokeStyle = 'rgba(90,190,235,.35)'; g.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, rr = 8 + r() * 22; g.beginPath(); g.ellipse(x, y, rr, rr * (0.5 + r() * 0.5), r() * 3, 0, Math.PI * 2); g.stroke(); }
  });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3);
  { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(ix1 - ix0, AQ_BIG.z0 - iz0), litMat(floorT, 0.55)), (ix0 + ix1) / 2, 0.02, (iz0 + AQ_BIG.z0) / 2); m.rotation.x = -Math.PI / 2; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; }
  put(box(ix1 - ix0, 0.06, iz1 - iz0, M(0x0d1620, { roughness: 0.9 })), (ix0 + ix1) / 2, AQ.CEIL + 0.03, (iz0 + iz1) / 2);   // the ceiling
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {   // downlights
    const m = put(new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), glow(0xeaf6ff, 1.8)), ix0 + (i + 0.5) * (ix1 - ix0) / 3, AQ.CEIL - 0.005, iz0 + 0.8 + j * 2.5); m.rotation.x = Math.PI / 2;
  }
  for (const [ax, az, bx, bz] of [[ix0 + 0.02, iz0, ix0 + 0.02, -3.2], [ix1 - 0.02, iz0, ix1 - 0.02, -3.2], [ix0, iz0 + 0.02, ix1, iz0 + 0.02]])   // a blue glow strip along the lobby walls
    put(box(Math.max(0.03, bx - ax), 0.04, Math.max(0.03, bz - az), aqTrim), (ax + bx) / 2, 3.0, (az + bz) / 2);

  // a wall tank against a side wall: cabinet, header, side frames, a glowing back, sand, rocks, coral and the front glass
  const coralM = [aqE(0xff6f91, 0.5), aqE(0xffa24a, 0.5), aqE(0xb57bff, 0.5), aqE(0xffe07a, 0.45)], rockM = aqE(0x56606b, 0.25), sandM = aqE(0xd8c49a, 0.35), kelpM = aqE(0x2f8a4a, 0.45);
  const rock = (x, y, z, r, sy = 0.7) => { const m = put(new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockM), x, y, z); m.scale.set(1, sy, 1.15); m.rotation.y = x * 3 + z; return m; };
  const coral = (x, y, z, k, s = 1) => {
    const m = coralM[k % 4];
    if (k % 3 === 0) put(new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.4 * s, 6), m), x, y + 0.2 * s, z);
    else if (k % 3 === 1) { for (const [dx, dz, h] of [[0, 0, 0.36], [0.07, 0.04, 0.26], [-0.06, 0.05, 0.3]]) put(cyl(0.025 * s, 0.035 * s, h * s, m, 6), x + dx * s, y + h * s / 2, z + dz * s); }
    else put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.13 * s, 0), m), x, y + 0.08 * s, z).scale.y = 0.7;
  };
  const kelp = (x, z, h, y = 0.12) => { for (const [dx, dz, k] of [[0, 0, 1], [0.08, 0.05, 0.8], [-0.07, 0.06, 0.65]]) { const m = put(box(0.06, h * k, 0.02, kelpM), x + dx, y + h * k / 2, z + dz); m.rotation.y = x + dz * 9; m.rotation.z = 0.05 * Math.sin(x * 7 + dz); } };
  const wallTank = (xb, xg) => {   // xb: the back (on the wall), xg: the glass front
    const s = Math.sign(xg - xb), cx = (xb + xg) / 2, w = Math.abs(xg - xb), Z = 3.0;
    put(box(w + 0.1, 0.5, 2 * Z + 0.1, aqDark), cx + s * 0.05, 0.25, 0);
    put(box(w + 0.1, AQ.CEIL - 2.6, 2 * Z + 0.1, aqDark), cx + s * 0.05, (2.6 + AQ.CEIL) / 2, 0);
    put(box(w + 0.1, 0.03, 2 * Z - 0.2, aqTrim), cx + s * 0.05, 2.585, 0);   // the tank light along the front of the header
    for (const z of [-Z, Z]) put(box(w + 0.1, 2.1, 0.1, aqDark), cx + s * 0.05, 1.55, z);
    { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(2 * Z - 0.1, 2.1), aqBlue), xb + s * 0.01, 1.55, 0); m.rotation.y = s * Math.PI / 2; }
    put(box(w - 0.02, 0.1, 2 * Z - 0.1, sandM), cx, 0.55, 0);
    rock(cx - s * 0.15, 0.62, -1.9, 0.28); rock(cx - s * 0.2, 0.62, 1.4, 0.34); rock(cx, 0.6, 2.4, 0.18);
    for (let i = 0; i < 7; i++) coral(cx - s * 0.2 + s * ((i * 37) % 5) * 0.06, 0.6, -2.6 + i * 0.85, i + (s > 0 ? 1 : 0));
    kelp(cx - s * 0.3, -0.9, 1.5, 0.6); kelp(cx - s * 0.32, 0.6, 1.8, 0.6);
    { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(2 * Z - 0.1, 2.1), aqGlass()), xg, 1.55, 0); m.rotation.y = s * Math.PI / 2; }
    AQ_IN_R.push([Math.min(xb, xg + s * 0.1), Math.max(xb, xg + s * 0.1), -Z - 0.05, Z + 0.05]);
  };
  wallTank(ix0 + 0.01, ix0 + 1.0); wallTank(ix1 - 0.01, ix1 - 1.0);
  // a round tank in the middle of the hall, floor to ceiling
  const roundTank = (x, z, r, y0, y1, back, capY) => {
    put(cyl(r + 0.1, r + 0.15, y0, aqDark, 24), x, y0 / 2, z);
    put(cyl(r + 0.1, r + 0.1, capY - y1, aqDark, 24), x, (y1 + capY) / 2, z);
    put(new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.02, 4, 28), aqTrim), x, y1 - 0.02, z).rotation.x = Math.PI / 2;
    const bk = back.clone(); bk.side = THREE.BackSide; put(cyl(r - 0.02, r - 0.02, y1 - y0, bk, 24, true), x, (y0 + y1) / 2, z);
    put(cyl(r, r, y1 - y0, aqGlass(), 24, true), x, (y0 + y1) / 2, z);
    AQ_IN_C.push([x, z, r + 0.15]);
  };
  roundTank(AQ.TX, 0, 1.0, 0.4, 3.05, aqBlue, AQ.CEIL);
  rock(AQ.TX, 0.5, 0, 0.42, 0.6); for (let i = 0; i < 5; i++) coral(AQ.TX + Math.sin(i * 1.3) * 0.62, 0.42, Math.cos(i * 1.3) * 0.62, i, 1.1);
  // the jellyfish columns either side of the lobby, and the ticket desk and the gift shelf against the side walls
  for (const x of [8.6, 13.4]) roundTank(x, -4.6, 0.45, 0.6, 2.4, aqViolet, 2.55);
  put(box(0.6, 1.0, 2.0, M(0x223246, { roughness: 0.6 })), ix0 + 0.35, 0.5, -5.4);
  put(box(0.02, 0.7, 1.9, glow(0x2a9ad8, 1.0)), ix0 + 0.66, 0.5, -5.4);
  put(box(0.7, 0.05, 2.1, M(0xd8dde2)), ix0 + 0.35, 1.025, -5.4);
  const tixT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#0b1a2a'; g.fillRect(0, 0, w, h); g.font = '800 40px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#3fd8ff'; g.shadowBlur = 10; g.fillStyle = '#bff3ff'; g.fillText('TICKETS', w / 2, h / 2 + 2); });
  { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: tixT })), ix0 + 0.02, 2.2, -5.4); m.rotation.y = Math.PI / 2; }
  AQ_IN_R.push([ix0, ix0 + 0.7, -6.45, -4.35]);
  put(box(0.55, 1.7, 2.2, M(0x3a3f48, { roughness: 0.7 })), ix1 - 0.3, 0.85, -5.3);
  { const toys = [0xffd23f, 0xff6f91, 0x3fb6ff, 0x7ee081, 0xff9b42]; let n = 0;
    for (const y of [0.45, 0.95, 1.45]) for (let i = 0; i < 6; i++) put(box(0.12, 0.2 + (n % 3) * 0.05, 0.22, aqE(toys[n++ % 5], 0.35)), ix1 - 0.6, y + 0.12, -6.15 + i * 0.34); }
  AQ_IN_R.push([ix1 - 0.62, ix1, -6.45, -4.15]);

  // the big tank: glass across the front of the hall, a lit back and sides, a sandy floor with rocks, kelp and coral, and the water's
  // surface overhead; the tunnel runs through it to the way out
  const B = AQ_BIG, TXl = AQ.TX - ao, TXr = AQ.TX + ao;
  for (const [a, b] of [[B.x0, TXl], [TXr, B.x1]]) {
    put(box(b - a, 0.35, 0.12, aqDark), (a + b) / 2, 0.175, B.z0);                                           // the kick plate
    put(new THREE.Mesh(new THREE.PlaneGeometry(b - a, B.top - 0.35), aqGlass()), (a + b) / 2, (0.35 + B.top) / 2, B.z0);
  }
  put(new THREE.Mesh(new THREE.PlaneGeometry(TXr - TXl, B.top - AH.top), aqGlass()), AQ.TX, (AH.top + B.top) / 2, B.z0);
  put(box(B.x1 - B.x0, AQ.CEIL - B.top, 0.14, aqDark), (B.x0 + B.x1) / 2, (B.top + AQ.CEIL) / 2, B.z0);     // the bulkhead over the glass
  put(box(B.x1 - B.x0 - 0.2, 0.03, 0.02, aqTrim), (B.x0 + B.x1) / 2, B.top + 0.06, B.z0 - 0.08);
  put(archFrame(0.2), AQ.TX, 0, B.z0 - 0.1);
  for (const sx of [-1, 1]) { const l = plB(0x8fd8f2, 0.25, 2.2, AQ.TX + sx * (AH.hw + 0.25), 0.6, B.z0 - 0.45); l.userData.box = [AQ.TX - ao - 0.6, AQ.TX + ao + 0.6, -1, 0.3, B.z0 - 2.2, B.z0 + 0.2]; }   // the entrance frame's glow on the hall floor
  { const back = (a, b, y0, y1) => { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(b - a, y1 - y0), aqBlue), (a + b) / 2, (y0 + y1) / 2, B.z1 - 0.02); m.rotation.y = Math.PI; };
    back(B.x0, TXl, 0, B.top); back(TXr, B.x1, 0, B.top); back(TXl, TXr, AH.top, B.top);
    for (const [x, s] of [[B.x0 + 0.02, 1], [B.x1 - 0.02, -1]]) { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(B.z1 - B.z0, B.top), aqBlue), x, B.top / 2, (B.z0 + B.z1) / 2); m.rotation.y = s * Math.PI / 2; }
    const surfT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#1b6e9e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(190,245,255,.55)'; g.lineWidth = 2;
      let sd = 3; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 14, 4 + r() * 8, r() * 3, 0, 7); g.stroke(); } });
    surfT.wrapS = surfT.wrapT = THREE.RepeatWrapping; surfT.repeat.set(4, 2);
    const s = put(new THREE.Mesh(new THREE.PlaneGeometry(B.x1 - B.x0, B.z1 - B.z0), litMat(surfT, 0.9)), (B.x0 + B.x1) / 2, B.top, (B.z0 + B.z1) / 2); s.rotation.x = Math.PI / 2; }
  for (const [a, b] of [[B.x0 + 0.02, AQ.TX - AH.hw - 0.03], [AQ.TX + AH.hw + 0.03, B.x1 - 0.02]]) put(box(b - a, 0.14, B.z1 - B.z0 - 0.04, sandM), (a + b) / 2, 0.07, (B.z0 + B.z1) / 2);
  for (const [x, z, r] of [[6.6, 8.0, 0.5], [7.7, 7.1, 0.3], [9.1, 8.2, 0.26], [15.4, 7.9, 0.52], [14.5, 4.9, 0.3], [12.9, 4.4, 0.24], [6.4, 4.6, 0.32], [15.8, 5.8, 0.28]]) rock(x, 0.14, z, r);
  for (const [x, z, h] of [[6.3, 6.6, 2.3], [7.2, 8.3, 2.5], [15.7, 6.9, 2.4], [14.9, 8.3, 2.0], [8.6, 5.0, 1.6], [13.6, 7.4, 1.8]]) kelp(x, z, h);
  for (let i = 0; i < 12; i++) { const L = i < 6, x = L ? 6.4 + (i % 3) * 1.05 : 12.8 + (i % 3) * 1.05, z = 4.3 + Math.floor((i % 6) / 3) * 3.3 + (i % 2) * 0.4; coral(x, 0.14, z, i, 1.3); }
  // the tunnel: glass walls and a glass half circle overhead, steel ribs, and a dark floor with a light along each edge
  { const L = B.z1 - B.z0, zc = (B.z0 + B.z1) / 2;
    const vault = new THREE.Mesh(new THREE.CylinderGeometry(AH.hw, AH.hw, L, 28, 1, true, Math.PI / 2, Math.PI), aqGlass(0xbfeeff, 0.1)); vault.rotation.x = Math.PI / 2; put(vault, AQ.TX, AH.wall, zc);
    for (const sx of [-1, 1]) { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(L, AH.wall), aqGlass(0xbfeeff, 0.1)), AQ.TX + sx * AH.hw, AH.wall / 2, zc); m.rotation.y = Math.PI / 2; }
    for (let i = 0; i < 6; i++) {
      const z = B.z0 + 0.3 + i * (L - 0.6) / 5;
      put(new THREE.Mesh(new THREE.TorusGeometry(AH.hw, 0.035, 4, 18, Math.PI), aqRibM), AQ.TX, AH.wall, z);
      for (const sx of [-1, 1]) put(box(0.07, AH.wall, 0.07, aqRibM), AQ.TX + sx * AH.hw, AH.wall / 2, z);
      // their glow, baked onto the tunnel floor at the foot of each rib (no live light)
      for (const sx of [-1, 1]) { const l = plB(0x8fe2ff, 1.0, 2.0, AQ.TX + sx * (AH.hw - 0.1), 0.4, z); l.userData.box = [AQ.TX - AH.hw - 0.3, AQ.TX + AH.hw + 0.3, -1, 0.3, B.z0 - 1, B.z1 + 0.6]; }
    }
    const fl = put(new THREE.Mesh(new THREE.PlaneGeometry(2 * AH.hw, L + 0.32), M(0x26303c, { roughness: 0.95 })), AQ.TX, 0.02, zc + 0.16); fl.rotation.x = -Math.PI / 2;
    for (const sx of [-1, 1]) put(box(0.04, 0.02, L, aqTrim), AQ.TX + sx * (AH.hw - 0.08), 0.03, zc);
  }
}
// what lives in the tanks: one low-poly fish shape for all of them (sharks are big grey ones), a ray, and jellyfish in the lobby columns
function fishGeo() {
  const P = [[0, 0, 0.16], [0, 0.07, 0.01], [0.035, 0, 0.01], [0, -0.055, 0.01], [-0.035, 0, 0.01], [0, 0, -0.1], [0, 0.065, -0.18], [0, -0.06, -0.18], [0, 0.1, -0.02]];
  const F = [[0, 2, 1], [0, 3, 2], [0, 4, 3], [0, 1, 4], [5, 1, 2], [5, 2, 3], [5, 3, 4], [5, 4, 1], [5, 6, 7], [1, 8, 5]];
  const pos = []; for (const f of F) for (const i of f) pos.push(...P[i]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
const fishMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, flatShading: true, side: THREE.DoubleSide });
fishMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * 0.55;'); };
fishMat.customProgramCacheKey = () => 'aqFish';
const AQ_FISH = [];   // each fish loops round its own ellipse: centre c, radii a, speed w, phase p; sc its size
{
  const R = (a, b) => a + rnd() * (b - a), pal = [0xffa31a, 0xffd23f, 0x3fb6ff, 0xff5f7e, 0x7ee0ff, 0xb98bff, 0xf2f4f8, 0x8bff9a, 0xff7a3d];
  const add = (cx, cy, cz, ax, ay, az, sc, col) => AQ_FISH.push({ c: [cx, cy, cz], a: [ax, ay, az], w: R(0.35, 0.6) * (rnd() < 0.5 ? -1 : 1) / Math.max(1, Math.max(ax, az) * 0.6), p: R(0, 6.28), q: R(0, 6.28), sc, col });
  for (const xc of [AQ.x0 + AQ.T + 0.5, AQ.x1 - AQ.T - 0.5]) for (let i = 0; i < 10; i++) add(xc, R(0.85, 2.3), R(-0.7, 0.7), 0.22, 0.12, R(1.5, 2.0), R(0.9, 1.3), pal[i % pal.length]);
  for (let i = 0; i < 8; i++) { const r = R(0.35, 0.72); add(AQ.TX, R(1.0, 2.8), 0, r, 0.15, r, R(0.9, 1.2), pal[(i * 2) % pal.length]); }
  const zc = (AQ_BIG.z0 + AQ_BIG.z1) / 2;
  for (let i = 0; i < 24; i++) { const L = i % 2 === 0; add(L ? 7.8 : 14.2, R(0.5, 2.5), zc + R(-0.5, 0.5), R(0.6, 1.3), 0.15, R(1.0, 1.6), R(1.0, 1.6), pal[i % pal.length]); }
  for (let i = 0; i < 6; i++) add(AQ.TX, R(2.38, 2.7), zc, R(1.5, 3.2), 0.06, R(0.9, 1.6), R(1.0, 1.4), pal[(i + 3) % pal.length]);
  for (let i = 0; i < 2; i++) AQ_FISH.push({ c: [AQ.TX, 2.42, zc], a: [3.5, 0.04, 1.55], w: 0.22, p: i * Math.PI, q: i * 2, sc: 4.4, col: 0x8f9aa6, shark: true });
}
const fishIM = new THREE.InstancedMesh(fishGeo(), fishMat, AQ_FISH.length); fishIM.frustumCulled = false;
AQ_FISH.forEach((f, i) => fishIM.setColorAt(i, new THREE.Color(f.col)));
aqInner.add(fishIM);
const aqRay = (() => {   // a ray: a flat diamond with a thin tail, gliding low on the left side of the big tank
  const P = [[0, 0, 0.34], [-0.46, 0, -0.04], [0, 0.07, 0], [0.46, 0, -0.04], [0, 0, -0.28], [0, -0.03, 0]];
  const F = [[0, 1, 2], [0, 2, 3], [1, 4, 2], [2, 4, 3], [0, 5, 1], [0, 3, 5], [1, 5, 4], [5, 3, 4]];
  const pos = []; for (const f of F) for (const i of f) pos.push(...P[i]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const o = new THREE.Group(); o.add(new THREE.Mesh(g, aqE(0x8a8f7a, 0.4, { side: THREE.DoubleSide })));
  put(box(0.015, 0.015, 0.45, aqE(0x6d7260, 0.3)), 0, 0, -0.5, o); aqInner.add(o); return o;
})();
const AQ_JELLY = [];
{
  const bellM = new THREE.MeshBasicMaterial({ color: 0xffa6e8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  const tentM = new THREE.MeshBasicMaterial({ color: 0xd88cff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const bellG = new THREE.SphereGeometry(0.1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), tentG = new THREE.ConeGeometry(0.07, 0.3, 8, 1, true);
  for (const x of [8.6, 13.4]) for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(), a = i * 2.1 + x;
    g.add(new THREE.Mesh(bellG, bellM)); const t = new THREE.Mesh(tentG, tentM); t.rotation.x = Math.PI; t.position.y = -0.15; g.add(t);
    g.position.set(x + Math.sin(a) * 0.2, 1.0 + i * 0.45, -4.6 + Math.cos(a) * 0.2); aqInner.add(g);
    AQ_JELLY.push({ g, y: g.position.y, p: rnd() * 6.28 });
  }
}
// air bubbles: low-poly beads rising from the bottom of each tank. Each one has its own speed, size and wobble, and every time it rises again it
// picks a new spot (usually by a bubbler, sometimes anywhere on the tank floor) and sometimes sits a round out, so the streams never look regular.
// They use their own hash, not rnd(), so nothing placed after them moves.
const bubH = (a, b) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const AQ_BUB = { per: 10, S: [] };
{
  const zc = (AQ_BIG.z0 + AQ_BIG.z1) / 2, BL = [6.0, 9.4, AQ_BIG.z0 + 0.25, AQ_BIG.z1 - 0.3], BR = [12.6, 16.0, AQ_BIG.z0 + 0.25, AQ_BIG.z1 - 0.3];
  for (const [x, z, y0, y1, area] of [
    [6.15, -2.2, 0.62, 2.55, [5.95, 6.65, -2.8, 2.8]], [6.15, 1.9, 0.62, 2.55, [5.95, 6.65, -2.8, 2.8]],          // the two wall tanks
    [15.85, -2.2, 0.62, 2.55, [15.35, 16.05, -2.8, 2.8]], [15.85, 1.9, 0.62, 2.55, [15.35, 16.05, -2.8, 2.8]],
    [AQ.TX + 0.7, 0.2, 0.45, 3.0, { c: [AQ.TX, 0, 0.55, 0.85] }], [AQ.TX - 0.62, -0.4, 0.45, 3.0, { c: [AQ.TX, 0, 0.55, 0.85] }],   // the round tank: a ring round the rock
    [8.8, -4.75, 0.62, 2.35, { c: [8.6, -4.6, 0, 0.33] }], [13.2, -4.45, 0.62, 2.35, { c: [13.4, -4.6, 0, 0.33] }],                    // the jellyfish columns
    [6.9, zc + 0.6, 0.16, 2.85, BL], [9.0, zc + 2.6, 0.16, 2.85, BL], [13.2, zc + 1.0, 0.16, 2.85, BR], [15.2, zc - 0.8, 0.16, 2.85, BR]])   // the big tank
    AQ_BUB.S.push({ x, z, y0, y1, area });
}
const bubIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), aqE(0xd6f6ff, 0.75, { roughness: 0.15 }), AQ_BUB.S.length * AQ_BUB.per);
bubIM.frustumCulled = false; aqInner.add(bubIM);
const _aqD = new THREE.Object3D(); _aqD.rotation.order = 'YXZ';
function aqStep(t) {
  if (!aqInner.visible) return;
  AQ_FISH.forEach((f, i) => {
    const ph = f.w * t + f.p, s = Math.sin(ph), c = Math.cos(ph);
    const vx = f.a[0] * c * f.w, vz = -f.a[2] * s * f.w, vy = f.a[1] * Math.cos(t * 0.7 + f.q) * 0.7;
    _aqD.position.set(f.c[0] + f.a[0] * s, f.c[1] + f.a[1] * Math.sin(t * 0.7 + f.q), f.c[2] + f.a[2] * c);
    _aqD.rotation.set(-Math.atan2(vy, Math.hypot(vx, vz)) * 0.6, Math.atan2(vx, vz) + Math.sin(t * (f.shark ? 3 : 9) + i) * (f.shark ? 0.06 : 0.16), 0);
    _aqD.scale.setScalar(f.sc); _aqD.updateMatrix(); fishIM.setMatrixAt(i, _aqD.matrix);
  });
  fishIM.instanceMatrix.needsUpdate = true;
  { const a = t * 0.3, zc = (AQ_BIG.z0 + AQ_BIG.z1) / 2;
    aqRay.position.set(7.9 + Math.sin(a) * 1.05, 0.75 + Math.sin(t * 0.5) * 0.12, zc + Math.cos(a) * 1.4);
    aqRay.rotation.set(0, Math.atan2(Math.cos(a) * 1.05, -Math.sin(a) * 1.4), Math.sin(t * 1.6) * 0.15); }
  { let n = 0; _aqD.rotation.set(0, 0, 0);
    for (const S of AQ_BUB.S) for (let i = 0; i < AQ_BUB.per; i++, n++) {
      const H = S.y1 - S.y0, v = 0.18 + bubH(n, 1) * 0.32, U = t * v / H + bubH(n, 2) * 7.3, k = Math.floor(U), u = U - k, c = n * 131 + k;
      const r = (0.012 + 0.03 * bubH(n, 3)) * (0.7 + 0.6 * u) * Math.min(1, u * 20, (1 - u) * 25) * (bubH(c, 4) < 0.22 ? 0 : 1);   // a round out now and then
      let x, z;
      if (bubH(c, 5) < 0.6) { x = S.x + (bubH(c, 6) - 0.5) * 0.12; z = S.z + (bubH(c, 7) - 0.5) * 0.12; }   // from the bubbler
      else if (!S.area.c) { const A = S.area; x = A[0] + bubH(c, 6) * (A[1] - A[0]); z = A[2] + bubH(c, 7) * (A[3] - A[2]); }   // anywhere on a box floor
      else { const A = S.area.c, an = bubH(c, 6) * 6.283, rr = A[2] + bubH(c, 7) * (A[3] - A[2]); x = A[0] + Math.cos(an) * rr; z = A[1] + Math.sin(an) * rr; }   // anywhere on a round floor
      const f = 1.6 + bubH(n, 8) * 2.4, ph = t * f + bubH(n, 9) * 6.28, amp = (0.015 + bubH(n, 10) * 0.04) * (0.3 + u);
      _aqD.position.set(x + Math.sin(ph) * amp, S.y0 + u * H, z + Math.cos(ph * 0.83 + 1.1) * amp);
      _aqD.rotation.y = ph * 0.3; _aqD.scale.set(r, r * (0.85 + 0.1 * Math.sin(ph * 2)), r); _aqD.updateMatrix(); bubIM.setMatrixAt(n, _aqD.matrix);
    }
    bubIM.instanceMatrix.needsUpdate = true; }
  for (const j of AQ_JELLY) { const k = Math.sin(t * 1.4 + j.p); j.g.position.y = j.y + Math.sin(t * 0.35 + j.p) * 0.12; j.g.scale.set(1 + k * 0.12, 1 - k * 0.1, 1 + k * 0.12); }
}
for (const o of scene.children.slice(aqFirst)) o.traverse(m => { m.userData.noCast = true; });
aqInner.traverse(m => { m.userData.noCast = true; });
const aqIn = (x, z) => x > AQ.x0 && x < AQ.x1 && z > AQ.z0 && z < AQ.z1;
// walking: through the doors only, round the tanks and the desk, and through the big tank only along the tunnel
function aqBlocked(x, z) {
  const m = 0.22, dh = 0.85;
  if (x > AQ.x0 - m && x < AQ.x1 + m && z > AQ.z0 - m && z < AQ.z1 + m) {
    const ix = x > AQ.x0 + AQ.T + m && x < AQ.x1 - AQ.T - m, iz = z > AQ.z0 + AQ.T + m && z < AQ.z1 - AQ.T - m;
    if (!(ix && iz)) return !(Math.abs(x - AQ.TX) < dh && (z < AQ.z0 + 1 || z > AQ.z1 - 1));   // a wall, except at the doors and the tunnel's way out
    if (z > AQ_BIG.z0 - m) return Math.abs(x - AQ.TX) > dh;
    if (AQ_IN_C.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r + m)) return true;
    return AQ_IN_R.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m);
  }
  return false;
}

// is a camera point inside something solid: the walls (but not the doorway or the tunnel's way out), the roof, a tank or the big tank round the tunnel
function aqCamSolid(x, y, z) {
  if (x < AQ.x0 - 0.1 || x > AQ.x1 + 0.1 || z < AQ.z0 - 0.1 || z > AQ.z1 + 0.1 || y > AQ.H + 1.15) return false;
  if (y > AQ.CEIL - 0.15) return true;   // the ceiling and the saw-tooth roof
  const m = 0.12, inX = x > AQ.x0 + AQ.T + m && x < AQ.x1 - AQ.T - m;
  const dx = Math.abs(x - AQ.TX), inTun = dx < AQ_ARCH.hw - 0.15 && y < AQ_ARCH.wall + Math.sqrt(Math.max(0, (AQ_ARCH.hw - 0.15) ** 2 - dx * dx));
  if (z < AQ.z0 + AQ.T + m) return !(inX && dx < 0.9 && y < 2.25);   // the front wall, open at the doors
  if (z > AQ.z1 - AQ.T - m) return !(inX && inTun);   // the back wall, open where the tunnel comes out
  if (!inX) return true;   // the side walls
  if (z > AQ_BIG.z0 - m) return !inTun;   // the big tank, all but the tunnel through it
  return AQ_IN_C.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r) || AQ_IN_R.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);   // a tank
}

/* ---------- gardens round the aquarium and the stadium: lawns with trees and flowers, benches, lamps, and a koi pond ---------- */
const GD_OBST = [];   // things you walk round: [x, z, r]
const PEACE_FIRE = { im: null, sparks: 3,   // the peace garden's flame on its plinth: [x, z offset, height, width, colour] per cone, smaller than the campfire's
  f: [[0, 0, 1.05, 0.95, 0xffb347], [0.045, 0.03, 0.8, 0.7, 0xff7a24], [-0.05, 0.025, 0.75, 0.72, 0xff6a1e], [0.01, -0.05, 0.7, 0.65, 0xff8a2a], [-0.02, -0.02, 0.55, 0.6, 0xffe07a]] };
const GD_BARE = [];   // spots where a bench stood: the flowers still keep clear of them, so the seeded random numbers after come out as before
const GD_RECT = [];   // and boxes: [x, z, half width, half depth, turn]
const iceOwn = { g: null };   // the ice cream truck's owner, animated by iceStep
const KOI = { x: 7.4, z: 13.5, r: 2.2 };
{
  const grass = facet('turf', M(0x2d5a2a, { roughness: 1 })), kerb = M(0xa9a59b, { roughness: 0.9 });
  const lawns = [];
  const lawn = (x0, z0, x1, z1, r = 0.8, hole = null) => {   // a raised lawn with a stone kerb; shape x is world x, shape y is -z
    const s = new THREE.Shape(), X0 = x0, X1 = x1, Y0 = -z1, Y1 = -z0;
    s.moveTo(X0 + r, Y0); s.lineTo(X1 - r, Y0); s.absarc(X1 - r, Y0 + r, r, -Math.PI / 2, 0); s.lineTo(X1, Y1 - r); s.absarc(X1 - r, Y1 - r, r, 0, Math.PI / 2);
    s.lineTo(X0 + r, Y1); s.absarc(X0 + r, Y1 - r, r, Math.PI / 2, Math.PI); s.lineTo(X0, Y0 + r); s.absarc(X0 + r, Y0 + r, r, Math.PI, Math.PI * 1.5);
    if (hole) { const h = new THREE.Path(); h.absarc(hole[0], -hole[1], hole[2], 0, Math.PI * 2, true); s.holes.push(h); }
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 6 }), [grass, kerb]); m.rotation.x = -Math.PI / 2; scene.add(m);
    lawns.push({ x0, z0, x1, z1, hole });
  };
  const trunkM = ngM(NG.trunk), leafM = NG.leaf.map(c => ngM(c));
  const pinkM = ngM(NG.cherry), pineM = leafM[0], pine2M = leafM[1], shrubM = ngM(NG.shrub);
  const tree = (x, z, kind, s = 1, y = 0.06) => {
    put(cyl(0.07 * s, 0.1 * s, 1.3 * s, trunkM, 6), x, y + 0.65 * s, z);
    if (kind === 'pine') for (let i = 0; i < 3; i++) put(new THREE.Mesh(new THREE.ConeGeometry((0.95 - i * 0.25) * s, 1.1 * s, 6), i === 0 && Math.abs(Math.round(x * 3 + z)) % 2 ? pine2M : pineM), x, y + (1.25 + i * 0.6) * s, z).rotation.y = i + x;
    else { const m = put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.85 * s, 0), kind === 'cherry' ? pinkM : leafM[Math.abs(Math.round(x * 3 + z)) % 3]), x, y + 1.75 * s, z); m.scale.y = 0.85; m.rotation.y = x + z; }
    GD_OBST.push([x, z, 0.26 * s]);
  };
  const shrub = (x, z, s = 1) => { const m = put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.34 * s, 0), shrubM), x, 0.06 + 0.22 * s, z); m.scale.y = 0.7; m.rotation.y = x * 2 + z; GD_OBST.push([x, z, 0.3 * s]); };
  // lamp posts, each throwing a soft pool of light on the ground
  const poolT = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const poolM = new THREE.MeshBasicMaterial({ map: poolT, color: 0xffcf8a, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });   // 1 cm over the ground: kept in front at any distance
  const ironM = ngM(NG.iron, { roughness: 0.7 }), postM = ngM(NG.trunk, { roughness: 0.7 }), lampGlow = glow(0xffcc72, 2.2);
  const lamp = (x, z) => {
    put(cyl(0.035, 0.055, 2.7, postM, 8), x, 1.35, z);
    put(box(0.26, 0.08, 0.26, ironM), x, 2.74, z);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 6), lampGlow), x, 2.64, z);
    const p = put(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), poolM), x, 0.07, z); p.rotation.x = -Math.PI / 2; p.userData.noCast = true;
    GD_OBST.push([x, z, 0.15]);
  };
  const wood = ngM(NG.wood, { roughness: 0.8 });
  const bench = (x, z, face) => {   // wooden slats on iron legs, two places, facing along face
    const g = new THREE.Group();
    for (const dz of [-0.12, 0, 0.12]) put(box(1.6, 0.04, 0.1, wood), 0, 0.44, dz, g);
    for (const y of [0.62, 0.76]) put(box(1.6, 0.09, 0.03, wood), 0, y, -0.21, g).rotation.x = -0.12;
    for (const lx of [-0.68, 0.68]) { put(box(0.05, 0.42, 0.36, ironM), lx, 0.21, -0.01, g); put(box(0.05, 0.48, 0.04, ironM), lx, 0.64, -0.23, g); }
    g.rotation.y = face; put(g, x, 0, z);
    for (const lx of [-0.4, 0.4]) SEATS.push({ x: x + lx * Math.cos(face), z: z - lx * Math.sin(face), face, out: face, who: null });
  };
  // north lawn, between the bridge's landing and the stadium: cherries and shade trees, two benches looking at the aquarium
  lawn(7.6, -17.2, 19.6, -12.6);
  tree(9.0, -15.6, 'cherry'); tree(11.6, -16.2, 'leaf', 1.1); tree(14.2, -15.3, 'cherry'); tree(16.8, -16.1, 'leaf'); tree(18.6, -14.4, 'cherry', 0.85);
  for (const x of [8.4, 12.8, 15.4, 18.0]) shrub(x, -13.3, 0.9);
  bench(10.4, -12.15, 0); bench(16.0, -12.15, 0);
  lawn(3.8, -10.6, 7.2, -7.8); tree(5.4, -9.2, 'cherry', 0.9); shrub(4.4, -8.4, 0.8);
  // round planters with cherries either side of the entrance plaza
  for (const x of [7.6, 14.4]) {
    put(cyl(0.75, 0.8, 0.45, kerb, 18), x, 0.225, -9.4); put(cyl(0.68, 0.68, 0.04, M(0x3a2a20, { roughness: 1 }), 18), x, 0.45, -9.4);
    tree(x, -9.4, 'cherry', 0.8, 0.45); GD_OBST.push([x, -9.4, 0.82]);
  }
  // pines along the north side of the stadium, and in its two east corners
  lawn(22.6, -17.2, 39.4, -13.6);
  for (let i = 0; i < 6; i++) tree(24 + i * 2.6, i % 2 ? -14.9 : -15.9, 'pine', 0.9 + (i % 3) * 0.1);
  lawn(39.2, -12.6, 42.2, -8.4); tree(40.7, -10.5, 'pine');
  lawn(39.0, 8.4, 41.8, 15.6, 1.2); tree(40.5, 10.2, 'leaf'); tree(40.3, 13.4, 'pine', 0.9);
  // a strip of shrubs between the aquarium and the stadium
  lawn(18.4, -6, 19.8, 6, 0.6); for (const z of [-4.6, -2.2, 0.2, 2.6, 4.8]) shrub(19.1, z, 1.1);
  // the south bed by the bridge: cherries round a bench that looks back at the aquarium
  lawn(13.2, 11.6, 20.4, 16.8); tree(14.6, 14.6, 'cherry'); tree(17.2, 15.7, 'cherry', 0.9); tree(19.3, 13.6, 'leaf', 0.9); shrub(15.4, 12.6); shrub(18.4, 12.4, 0.9);
  bench(16.6, 11.15, Math.PI);
  // the koi pond, in a lawn with a paved ring round the water
  lawn(4.2, 10.0, 11.0, 16.8, 1.6, [KOI.x, KOI.z, 2.8]);
  tree(10.2, 16.0, 'leaf'); tree(4.9, 10.7, 'cherry', 0.85); shrub(10.4, 11.0, 0.9);
  // where its two benches stood: the flowers still keep clear of these spots, so the seeded random numbers after them come out as before
  const KOI_BARE = [[KOI.x - 0.4, KOI.z + 2.5], [KOI.x + 0.4, KOI.z + 2.5], [KOI.x - 2.5, KOI.z + 0.4], [KOI.x - 2.5, KOI.z - 0.4]];
  {
    const s = new THREE.Shape(); s.absarc(KOI.x, -KOI.z, KOI.r, 0, Math.PI * 2, false);
    const h = new THREE.Path(); h.absarc(KOI.x, -KOI.z, KOI.r - 0.25, 0, Math.PI * 2, true); s.holes.push(h);
    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false, curveSegments: 20 }), kerb); rim.rotation.x = -Math.PI / 2; scene.add(rim);
    const bot = put(new THREE.Mesh(new THREE.CircleGeometry(KOI.r - 0.25, 28), M(0x0e2c30, { roughness: 1 })), KOI.x, 0.04, KOI.z); bot.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.4 + (i % 4) * 0.35; put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.1 + (i % 3) * 0.04, 0), M(0x3b4148, { flatShading: true })), KOI.x + Math.sin(a) * r, 0.06, KOI.z + Math.cos(a) * r).scale.y = 0.5; }
    const wat = put(new THREE.Mesh(new THREE.CircleGeometry(KOI.r - 0.25, 32), new THREE.MeshStandardMaterial({ color: 0x1d5a66, emissive: 0x0c3a44, emissiveIntensity: 0.5, transparent: true, opacity: 0.5, roughness: 0.1, depthWrite: false })), KOI.x, 0.28, KOI.z);
    wat.rotation.x = -Math.PI / 2;
    const padM = M(0x3f8a3c, { roughness: 0.8, side: THREE.DoubleSide });
    for (const [a, r] of [[0.4, 1.3], [1.9, 1.1], [3.0, 1.5], [4.4, 0.9], [5.4, 1.4]]) { const p = put(new THREE.Mesh(new THREE.CircleGeometry(0.2, 10, 0.3, Math.PI * 2 - 0.6), padM), KOI.x + Math.sin(a) * r, 0.287, KOI.z + Math.cos(a) * r); p.rotation.x = -Math.PI / 2; p.rotation.z = a; }
    GD_OBST.push([KOI.x, KOI.z, KOI.r + 0.08]);
  }
  // lamps along the paths
  for (const [x, z] of [[6.0, -12.4], [20.6, -12.4], [9.0, -10.9], [13.0, -10.9], [19.1, -6.8], [19.1, 6.8], [12.8, 10.0], [21.8, 15.4], [27.4, 13.4], [34.6, 13.4], [37.8, -12.2]]) lamp(x, z);
  // the entrance canopy's posts
  for (const sx of [-1.5, 1.5]) GD_OBST.push([AQ.TX + sx, AQ.z0 - 1.5, 0.12]);
  // flowers along the lawn edges: one instanced mesh of small bright blooms
  const pts = [], pal = NG.flowers;
  for (const L of lawns) {
    const per = Math.round(((L.x1 - L.x0) + (L.z1 - L.z0)) * 3);
    for (let i = 0; i < per; i++) {
      const side = i % 4, u = rnd(), inset = 0.3 + rnd() * 0.25;
      let x = side < 2 ? L.x0 + 0.9 + u * (L.x1 - L.x0 - 1.8) : side === 2 ? L.x0 + inset : L.x1 - inset;
      let z = side >= 2 ? L.z0 + 0.9 + u * (L.z1 - L.z0 - 1.8) : side === 0 ? L.z0 + inset : L.z1 - inset;
      if (L.hole) { const dx = x - L.hole[0], dz = z - L.hole[1], d = Math.hypot(dx, dz); if (d < L.hole[2] + 0.35) continue; }
      if (GD_OBST.some(([ox, oz, r]) => Math.hypot(x - ox, z - oz) < r + 0.15) || SEATS.some(s => Math.hypot(x - s.x, z - s.z) < 0.6) || KOI_BARE.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < 0.6)) continue;
      pts.push([x, z, pal[Math.floor(rnd() * pal.length)]]);
    }
  }
  const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.085, 0), M(0xffffff, { roughness: 1, metalness: 0, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0.12 }), pts.length);
  const d = new THREE.Object3D();
  pts.forEach(([x, z, c], i) => { d.position.set(x, 0.12 + rnd() * 0.05, z); d.rotation.set(rnd(), rnd(), 0); d.updateMatrix(); fl.setMatrixAt(i, d.matrix); fl.setColorAt(i, new THREE.Color(c)); });
  fl.userData.noCast = true; scene.add(fl);
  // ---- a little seeded random for the pieces added below, so the rest of the scene keeps its layout
  let gs = 91; const hr = () => (gs = (gs * 16807) % 2147483647) / 2147483647;
  const flowersAt = pts => {   // [x, z, colour, ground y] each, one instanced mesh
    const im = new THREE.InstancedMesh(fl.geometry, fl.material, pts.length), d = new THREE.Object3D();
    pts.forEach(([x, z, c, y], i) => { d.position.set(x, y + hr() * 0.05, z); d.rotation.set(hr(), hr(), 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, new THREE.Color(c)); });
    im.userData.noCast = true; scene.add(im);
  };
  const lawns2 = [];
  const lawnB = (x0, z0, x1, z1, r = 0.8) => { lawn(x0, z0, x1, z1, r); lawns2.push(lawns.pop()); };
  /* -- City Hall's east garden: a peace garden with a reflecting pool, a split-roof pavilion and a flame, then shade trees and benches toward the square -- */
  // north: a bed of cherries just past the bridge's landing
  lawnB(-8.8, -11.0, -3.8, -8.6);
  tree(-7.6, -9.8, 'cherry', 0.95); tree(-5.0, -10.1, 'cherry'); shrub(-8.1, -9.0, 0.8); shrub(-4.4, -9.1, 0.85);
  // the reflecting pool, on the paving between the two lawns
  const PEACE = { x: -6.3, z: -5.6, hx: 1.8, hz: 1.2 };
  {
    const { x, z, hx, hz } = PEACE, rimM = kerb;
    put(box(2 * hx + 0.3, 0.3, 0.15, rimM), x, 0.15, z - hz); put(box(2 * hx + 0.3, 0.3, 0.15, rimM), x, 0.15, z + hz);
    put(box(0.15, 0.3, 2 * hz, rimM), x - hx, 0.15, z); put(box(0.15, 0.3, 2 * hz, rimM), x + hx, 0.15, z);
    const bot = put(new THREE.Mesh(new THREE.PlaneGeometry(2 * hx - 0.1, 2 * hz - 0.1), M(0x14303a, { roughness: 1 })), x, 0.04, z); bot.rotation.x = -Math.PI / 2;
    const wat = put(new THREE.Mesh(new THREE.PlaneGeometry(2 * hx - 0.1, 2 * hz - 0.1), new THREE.MeshStandardMaterial({ color: 0x2a6274, emissive: 0x0f3e4c, emissiveIntensity: 0.55, transparent: true, opacity: 0.55, roughness: 0.08, depthWrite: false })), x, 0.25, z);
    wat.rotation.x = -Math.PI / 2; wat.userData.noCast = true;
    // the pavilion standing in the pool: four slim white columns and a roof split down the middle
    const white = M(0xeceae4, { roughness: 0.7 });
    // each column runs up into the tilted panel over it: its top is worked out from where the panel's underside passes over the column
    const PA = 0.14, PC = 0.62, PY = 2.33, PT = 0.08, CX = 1.15;
    const lx = (CX - PC - PT / 2 * Math.sin(PA)) / Math.cos(PA), under = PY + lx * Math.sin(PA) - PT / 2 * Math.cos(PA), colTop = under + PT * 0.35;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(cyl(0.06, 0.06, colTop, white, 8), x + sx * CX, colTop / 2, z + sz * 0.7);
    for (const sx of [-1, 1]) { const r = put(box(1.12, PT, 1.8, white), x + sx * PC, PY, z); r.rotation.z = sx * PA; }
    // the flame on a stone plinth at the pool's south end
    put(box(0.42, 0.5, 0.42, M(0x6e6a63, { roughness: 0.9 })), x, 0.25, z + hz + 0.55);
    put(cyl(0.16, 0.12, 0.1, ironM, 10), x, 0.55, z + hz + 0.55);
    // the flame: a few low-poly cones that lick up and sway, and a spark or two, one instanced mesh moved by peaceFireStep
    Object.assign(PEACE_FIRE, { x, y: 0.6, z: z + hz + 0.55 });
    PEACE_FIRE.im = put(new THREE.InstancedMesh(new THREE.ConeGeometry(0.1, 0.4, 5), glow(0xffffff, 1), PEACE_FIRE.f.length + PEACE_FIRE.sparks));
    { const c = new THREE.Color(); PEACE_FIRE.f.forEach(([, , , , col], i) => PEACE_FIRE.im.setColorAt(i, c.set(col).multiplyScalar(2.4)));
      for (let i = 0; i < PEACE_FIRE.sparks; i++) PEACE_FIRE.im.setColorAt(PEACE_FIRE.f.length + i, c.set(0xffa040).multiplyScalar(2.8)); }
    PEACE_FIRE.im.userData.noCast = true; PEACE_FIRE.im.frustumCulled = false; PEACE_FIRE.im.name = 'peace flame';
    const fp = put(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: poolT, color: 0xff9a3c, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })), x, 0.075, z + hz + 0.55);
    fp.rotation.x = -Math.PI / 2; fp.userData.noCast = true;
    GD_RECT.push([x, z, hx + 0.1, hz + 0.1, 0]); GD_OBST.push([x, z + hz + 0.55, 0.3]);
  }
  // middle: shade trees (the two benches that stood on the path here are gone; GD_BARE keeps their places)
  lawnB(-8.8, -2.4, -3.8, 4.0);
  tree(-7.4, -1.0, 'leaf', 1.05); tree(-4.9, 0.4, 'leaf', 1.15); tree(-6.9, 2.8, 'leaf'); tree(-4.6, 3.1, 'pine', 0.85);
  shrub(-8.2, 0.8, 0.8); shrub(-5.9, -1.7, 0.8);
  for (const bz of [-0.2, 2.6]) for (const lx of [-0.4, 0.4]) GD_BARE.push([-9.25, bz + lx]);
  // south: a round flower bed with a cherry in the middle, ringed by a lawn and trees, two benches looking at it
  lawnB(-11.6, 6.2, -3.8, 15.6, 1.2);
  {
    const cx = -7.4, cz = 10.6;
    put(cyl(1.2, 1.25, 0.32, kerb, 20), cx, 0.16, cz); put(cyl(1.1, 1.1, 0.04, M(0x3a2a20, { roughness: 1 }), 20), cx, 0.33, cz);
    tree(cx, cz, 'cherry', 1.05, 0.33); GD_OBST.push([cx, cz, 1.28]);
    const pts = [], pal = NG.flowers;
    for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + hr() * 0.1, r = 0.55 + (i % 3) * 0.17; pts.push([cx + Math.sin(a) * r, cz + Math.cos(a) * r, pal[i % 5], 0.38]); }
    flowersAt(pts);
  }
  tree(-10.6, 7.2, 'leaf', 0.95); tree(-4.7, 7.4, 'cherry', 0.9); tree(-10.4, 14.6, 'pine', 0.9); tree(-4.8, 14.4, 'leaf');
  shrub(-6.0, 14.9, 0.85); shrub(-8.8, 15.0, 0.85);
  bench(-9.9, 9.5, Math.PI / 2); bench(-9.9, 11.8, Math.PI / 2);
  for (const [x, z] of [[-3.4, -3.4], [-3.4, 10.6]]) lamp(x, z);   // two on the east edge; the path by the podium stays dark

  /* -- an ice cream truck parked in the CN Tower island's far corner, its window open to the plaza -- */
  const ICE = { x: 36.8, z: -54.6, a: Math.atan2(0.74, -0.67) };   // turned so the serving side faces the tower
  {
    const T = new THREE.Group(); T.position.set(ICE.x, 0, ICE.z); T.rotation.y = ICE.a; scene.add(T);
    const cream = M(0xfff2dc, { roughness: 0.6, emissive: 0x2a2620, emissiveIntensity: 1 }), pink = M(0xf49ab9, { roughness: 0.6, emissive: 0x3a1a26, emissiveIntensity: 1 });
    const mint = M(0x8fdcc0, { roughness: 0.6, emissive: 0x13302a, emissiveIntensity: 1 }), dark = M(0x26292f, { roughness: 0.8 }), chrome = M(0xc8ccd2, { metalness: 0.7, roughness: 0.3 });
    const glass = M(0x1c2a3a, { roughness: 0.15, metalness: 0.3, emissive: 0x0d1724, emissiveIntensity: 1 });
    // wheels and chassis
    for (const wx of [-0.95, 1.05]) for (const wz of [-0.62, 0.62]) {
      const w = put(cyl(0.23, 0.23, 0.18, dark, 10), wx, 0.23, wz, T); w.rotation.x = Math.PI / 2;
      const h = put(cyl(0.1, 0.1, 0.19, chrome, 8), wx, 0.23, wz, T); h.rotation.x = Math.PI / 2;
    }
    put(box(3.1, 0.2, 1.16, dark), 0.05, 0.42, 0, T);
    // the box body and the cab, cream with pink and mint bands
    // the body is a hollow shell (x -1.45..0.55, y 0.52..1.88) with the serving window cut in the plaza side
    put(box(2.0, 0.03, 1.38, cream), -0.45, 1.865, 0, T);
    put(box(2.0, 1.36, 0.03, cream), -0.45, 1.2, 0.675, T);
    put(box(0.03, 1.36, 1.32, cream), -1.435, 1.2, 0, T); put(box(0.03, 1.36, 1.32, cream), 0.535, 1.2, 0, T);
    put(box(2.0, 0.53, 0.03, cream), -0.45, 0.785, -0.675, T); put(box(2.0, 0.25, 0.03, cream), -0.45, 1.755, -0.675, T);
    put(box(0.39, 0.58, 0.03, cream), -1.255, 1.34, -0.675, T); put(box(0.49, 0.58, 0.03, cream), 0.305, 1.34, -0.675, T);
    for (const sz of [-1, 1]) { put(box(2.02, 0.16, 0.02, pink), -0.45, 0.66, sz * 0.7, T); put(box(2.02, 0.07, 0.02, mint), -0.45, 0.78, sz * 0.7, T); }
    put(box(0.02, 0.16, 1.4, pink), -1.46, 0.66, 0, T); put(box(0.02, 0.07, 1.4, mint), -1.46, 0.78, 0, T);
    put(box(0.95, 0.92, 1.32, cream), 1.04, 0.98, 0, T);
    put(box(0.36, 0.46, 1.3, cream), 1.66, 0.74, 0, T);
    put(box(0.97, 0.14, 1.34, pink), 1.04, 0.62, 0, T); put(box(0.38, 0.14, 1.32, pink), 1.66, 0.62, 0, T);
    const ws = put(box(0.04, 0.42, 1.12, glass), 1.53, 1.18, 0, T); ws.rotation.z = 0.18;
    for (const sz of [-1, 1]) put(box(0.52, 0.34, 0.02, glass), 1.1, 1.18, sz * 0.665, T);
    put(box(0.08, 0.1, 1.34, chrome), 1.88, 0.5, 0, T); put(box(0.08, 0.1, 1.4, chrome), -1.49, 0.5, 0, T);
    for (const sz of [-1, 1]) { put(box(0.03, 0.1, 0.18, glow(0xfff4d8, 2)), 1.85, 0.76, sz * 0.44, T); put(box(0.03, 0.12, 0.12, glow(0xff3a3a, 1.6)), -1.47, 0.9, sz * 0.52, T); }
    // the serving window on the plaza side: an open hatch, a counter and a striped awning
    put(box(1.28, 0.05, 0.24, chrome), -0.5, 1.03, -0.8, T);
    for (let i = 0; i < 7; i++) { const a = put(box(0.19, 0.03, 0.5, i % 2 ? cream : pink), -1.07 + i * 0.19, 1.74, -0.92, T); a.rotation.x = -0.32; }
    // a lit menu by the window and the name along the other side
    const menu = canvasTex(128, 176, (g, w, h) => {
      g.fillStyle = '#2b1d2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd6e6'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('MENU', w / 2, 30);
      g.font = '15px sans-serif'; g.fillStyle = '#fff4e2'; ['Soft serve', 'Cones', 'Sundaes', 'Milkshakes', 'Sprinkles'].forEach((t, i) => g.fillText(t, w / 2, 62 + i * 24));
    });
    const mp = put(new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.46), litMat(menu, 1.1)), 0.3, 1.3, -0.696, T); mp.rotation.y = Math.PI;
    const name = canvasTex(512, 96, (g, w, h) => {
      g.fillStyle = '#fff2dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8578a'; g.font = 'bold 62px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ICE CREAM', w / 2, h / 2 + 2);
      g.fillStyle = '#5cc6a4'; for (let x = 12; x < w; x += 26) { g.beginPath(); g.arc(x, 8, 5, 0, 7); g.fill(); g.beginPath(); g.arc(x + 13, h - 8, 5, 0, 7); g.fill(); }
    });
    put(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.34), litMat(name, 0.9)), -0.45, 1.36, 0.695, T);
    // the big cone on the roof
    const cone = put(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 8), M(0xd9a05b, { flatShading: true, emissive: 0x3a2410, emissiveIntensity: 1 })), -0.55, 1.88 + 0.36, 0, T); cone.rotation.x = Math.PI;
    put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.31, 1), M(0xf6a2c4, { flatShading: true, emissive: 0x5a2238, emissiveIntensity: 1 })), -0.55, 2.66, 0, T);
    put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), M(0x9fe6cc, { flatShading: true, emissive: 0x1d4a3c, emissiveIntensity: 1 })), -0.55, 3.02, 0, T);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), M(0xd8203a, { emissive: 0x5a0a14, emissiveIntensity: 1 })), -0.55, 3.3, 0, T);
    // party bulbs along both roof edges
    { const n = 9, im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), n * 2), d = new THREE.Object3D(), cols = [0xff7aa8, 0xfff0a0, 0x7ff0c8];
      for (let i = 0; i < n * 2; i++) { d.position.set(-1.4 + (i % n) * 0.24, 1.9, i < n ? -0.7 : 0.7); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, new THREE.Color(cols[i % 3]).multiplyScalar(1.8)); }
      im.userData.noCast = true; T.add(im); }
    // warm light on the ground in front of the window
    const lp = put(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), new THREE.MeshBasicMaterial({ map: poolT, color: 0xffc68a, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })), -0.5, 0.075, -1.6, T);
    lp.rotation.x = -Math.PI / 2; lp.userData.noCast = true;
    { T.updateMatrixWorld(true);   // a soft warm glow round the whole truck, strongest by the window: lights that don't fade with distance, so the pool is even and only eases out at its edge
      for (const [lx, lz, I] of [[-0.45, -1.0, 1.5], [-0.45, 1.0, 0.8], [1.4, 0, 0.7], [-2.0, 0, 0.6]]) { const q = T.localToWorld(new THREE.Vector3(lx, 2.6, lz)); plB(0xffd2a0, I, 5.5, q.x, q.y, q.z).decay = 0; } }
    // inside: a warm lit workspace, a dipping freezer under the window and a soft-serve machine on the back counter
    {
      const liner = M(0xfbe6c8, { roughness: 0.9, emissive: 0x8a6c4c, emissiveIntensity: 1 }), steel = M(0xd6dade, { metalness: 0.6, roughness: 0.35, emissive: 0x3a3c40, emissiveIntensity: 1 });
      const panel = M(0x8fdcc0, { roughness: 0.7, emissive: 0x2e6a58, emissiveIntensity: 1 }), floorM = M(0x8c7f74, { roughness: 0.9, emissive: 0x2a241e, emissiveIntensity: 1 });
      put(box(1.94, 0.05, 1.32, floorM), -0.45, 0.545, 0, T);
      put(box(1.94, 0.005, 1.3, liner), -0.45, 1.847, 0, T);                                   // ceiling
      put(box(1.94, 1.26, 0.005, liner), -0.45, 1.21, 0.657, T);                               // back wall
      put(box(0.005, 1.26, 1.3, liner), -1.417, 1.21, 0, T); put(box(0.005, 1.26, 1.3, liner), 0.517, 1.21, 0, T);
      put(box(0.39, 0.58, 0.005, liner), -1.255, 1.34, -0.657, T); put(box(0.47, 0.58, 0.005, liner), 0.29, 1.34, -0.657, T);
      put(box(1.5, 0.02, 0.09, glow(0xfff1d6, 1.6)), -0.5, 1.83, 0, T);                        // the light strip overhead
      // the front counter under the window, with the freezer's tubs set into it
      put(box(1.9, 0.44, 0.32, panel), -0.45, 0.79, -0.49, T); put(box(1.92, 0.03, 0.36, steel), -0.45, 1.025, -0.49, T);
      put(box(1.1, 0.012, 0.24, M(0x2a3038, { roughness: 0.4 })), -0.5, 1.042, -0.5, T);
      const clear = M(0xe6f2ff, { transparent: true, opacity: 0.3, roughness: 0.1 }), tubs = [];   // one glass for the guard and the jug; tubs and jars share one instanced mesh
      [0xf6a2c4, 0x9fe6cc, 0x7a4a2e, 0xfff0c8, 0xf4d35e].forEach((c, i) => tubs.push([-0.92 + i * 0.21, 1.052, -0.5, 0.085, 0.02, c]));
      put(box(1.1, 0.16, 0.01, clear), -0.5, 1.13, -0.36, T);   // the sneeze guard
      // the back counter
      put(box(1.9, 0.44, 0.28, panel), -0.45, 0.79, 0.51, T); put(box(1.92, 0.03, 0.32, steel), -0.45, 1.025, 0.51, T);
      // the soft-serve machine: a steel cabinet, two hoppers on top, a pink stripe and two nozzles facing the room
      put(box(0.38, 0.5, 0.28, steel), -0.98, 1.29, 0.5, T); put(box(0.385, 0.06, 0.285, pink), -0.98, 1.44, 0.5, T);
      for (const dx of [-0.09, 0.09]) { put(cyl(0.06, 0.06, 0.06, steel, 10), -0.98 + dx, 1.57, 0.5, T); put(cyl(0.025, 0.012, 0.07, chrome, 8), -0.98 + dx, 1.1, 0.33, T); }
      put(box(0.3, 0.05, 0.08, steel), -0.98, 1.15, 0.33, T); put(box(0.24, 0.015, 0.1, chrome), -0.98, 1.06, 0.36, T);   // nozzle block, drip tray
      // cone stacks and topping jars
      const coneM = M(0xd9a05b, { flatShading: true, emissive: 0x3a2410, emissiveIntensity: 1 });
      for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const c = put(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 6), coneM), -0.45 + i * 0.09, 1.1 + k * 0.03, 0.52, T); c.rotation.x = Math.PI; }
      put(box(1.3, 0.025, 0.13, steel), -0.35, 1.5, 0.585, T);
      [0xff6f91, 0x5a3a24, 0xffd23f, 0x9fe6cc, 0xb98bff, 0xffffff].forEach((c, i) => { tubs.push([-0.9 + i * 0.2, 1.56, 0.585, 0.042, 0.09, c], [-0.9 + i * 0.2, 1.615, 0.585, 0.046, 0.02, 0xd6dade]); });
      { const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 10), M(0xffffff, { roughness: 0.8, emissive: 0x3a3a3a, emissiveIntensity: 1 }), tubs.length), d = new THREE.Object3D();
        tubs.forEach(([x, y, z, r, h, c], i) => { d.position.set(x, y, z); d.scale.set(r, h, r); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, new THREE.Color(c)); });
        im.userData.noCast = true; T.add(im); }
      put(box(0.34, 0.24, 0.12, M(0xf1f1f1, { roughness: 0.5, emissive: 0x2a2a2a, emissiveIntensity: 1 })), 0.25, 1.16, 0.51, T);   // the shake blender's base
      put(cyl(0.06, 0.05, 0.18, clear, 8), 0.25, 1.37, 0.51, T);
    }
    // the owner: kept out of the merge and posed each frame by iceStep
    {
      const O = new THREE.Group(); O.position.copy(T.position); O.rotation.y = ICE.a; scene.add(O);
      iceOwn.lever = put(box(0.02, 0.1, 0.02, M(0x2a2a2e)), -0.98, 1.22, 0.32, O);   // the machine's lever moves, so it lives here too
      const B = new THREE.Group(); B.position.set(-0.45, 0.57, -0.12); B.rotation.y = Math.PI; O.add(B);
      const shirt = M(0x5cc6a4, { roughness: 0.8, emissive: 0x153a30, emissiveIntensity: 1 }), trous = M(0x2c2f3a, { roughness: 0.9 }), skinO = M(0xc98e6a, { roughness: 0.8, emissive: 0x2a1a10, emissiveIntensity: 1 });
      const white = M(0xfbfbf6, { roughness: 0.8, emissive: 0x3a3a36, emissiveIntensity: 1 });
      for (const sx of [-0.055, 0.055]) put(box(0.09, 0.36, 0.1, trous), sx, 0.18, 0, B);
      put(box(0.26, 0.34, 0.16, shirt), 0, 0.53, 0, B);
      put(box(0.21, 0.4, 0.012, white), 0, 0.46, 0.085, B);                       // the apron
      put(new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), skinO), 0, 0.81, 0, B);
      for (const ex of [-0.04, 0.04]) put(new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), M(0x15161a)), ex, 0.83, 0.095, B);
      put(box(0.2, 0.07, 0.13, white), 0, 0.925, 0, B); put(box(0.205, 0.022, 0.135, pink), 0, 0.9, 0, B);   // the paper hat
      const arm = sx => { const g = new THREE.Group(); g.position.set(sx, 0.68, 0); put(box(0.07, 0.3, 0.08, shirt), 0, -0.15, 0, g); put(new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), skinO), 0, -0.32, 0, g); B.add(g); return g; };
      const armL = arm(-0.165), armR = arm(0.165);
      // the cone in the left hand: posed in the body's space so it stays upright
      const cn = new THREE.Group(); B.add(cn);
      const c = put(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), M(0xd9a05b, { flatShading: true, emissive: 0x3a2410, emissiveIntensity: 1 })), 0, 0.04, 0, cn); c.rotation.x = Math.PI;
      const scM = M(0xf6a2c4, { flatShading: true, emissive: 0x5a2238, emissiveIntensity: 1 });
      const sc = put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 1), scM), 0, 0.12, 0, cn);
      O.traverse(o => { o.userData.noCast = true; });
      Object.assign(iceOwn, { g: O, B, armL, armR, cn, sc, scM, cols: [[0xf6a2c4, 0x5a2238], [0x9fe6cc, 0x1d4a3c], [0x8a5a3a, 0x2a1408], [0xfff0c8, 0x4a4030]] });
    }
    GD_RECT.push([ICE.x, ICE.z, 1.95, 0.8, ICE.a]);
    // two little tables under pastel umbrellas, out toward the plaza
    const toW = (lx, lz) => [ICE.x + lx * Math.cos(ICE.a) + lz * Math.sin(ICE.a), ICE.z - lx * Math.sin(ICE.a) + lz * Math.cos(ICE.a)];
    [[-1.2, -2.7, pink], [0.9, -2.9, mint]].forEach(([lx, lz, um]) => {
      const [x, z] = toW(lx, lz);
      put(cyl(0.32, 0.32, 0.04, cream, 12), x, 0.62, z); put(cyl(0.03, 0.03, 0.6, chrome, 6), x, 0.31, z); put(cyl(0.18, 0.2, 0.03, chrome, 10), x, 0.015, z);
      put(cyl(0.02, 0.02, 1.4, chrome, 6), x, 1.15, z); put(new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.26, 8), um), x, 1.98, z);
      for (const k of [0, 2]) { const a = ICE.a + k * Math.PI / 2 + 0.6; put(cyl(0.14, 0.14, 0.04, pink, 10), x + Math.sin(a) * 0.55, 0.42, z + Math.cos(a) * 0.55); put(cyl(0.025, 0.025, 0.4, chrome, 6), x + Math.sin(a) * 0.55, 0.2, z + Math.cos(a) * 0.55); }
      GD_OBST.push([x, z, 0.75]);
    });
    { const [x, z] = toW(-2.3, -1.0); put(cyl(0.2, 0.18, 0.6, M(0x3f6f5c, { roughness: 0.8 }), 10), x, 0.3, z); put(cyl(0.21, 0.21, 0.04, dark, 10), x, 0.62, z); GD_OBST.push([x, z, 0.25]); }
  }
  // flowers along the new lawns' edges, from their own random sequence
  { const pts = [], pal = NG.flowers;
    for (const L of lawns2) {
      const per = Math.round(((L.x1 - L.x0) + (L.z1 - L.z0)) * 3);
      for (let i = 0; i < per; i++) {
        const side = i % 4, u = hr(), inset = 0.3 + hr() * 0.25;
        const x = side < 2 ? L.x0 + 0.9 + u * (L.x1 - L.x0 - 1.8) : side === 2 ? L.x0 + inset : L.x1 - inset;
        const z = side >= 2 ? L.z0 + 0.9 + u * (L.z1 - L.z0 - 1.8) : side === 0 ? L.z0 + inset : L.z1 - inset;
        if (GD_OBST.some(([ox, oz, r]) => Math.hypot(x - ox, z - oz) < r + 0.15) || SEATS.some(s => Math.hypot(x - s.x, z - s.z) < 0.6) || GD_BARE.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < 0.6)) continue;
        pts.push([x, z, pal[Math.floor(hr() * pal.length)], 0.12]);
      }
    }
    flowersAt(pts); }
}
// the ice cream truck's owner: a nine-second round of pulling a cone at the machine and handing it out the window
const _iceE = (a, b, u) => a + (b - a) * (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
function iceStep(t) {
  const O = iceOwn.g; if (!O) return;
  const near = (camera.position.x - O.position.x) ** 2 + (camera.position.z - O.position.z) ** 2 < 45 * 45;
  O.visible = near; if (!near) return;
  const n = Math.floor(t / 9), c = t - n * 9, { B, armL, armR, cn, sc, scM, cols } = iceOwn;
  const go = _iceE(0, 1, c - 1.2) - _iceE(0, 1, c - 4.2);   // 0 at the window, 1 at the machine
  B.position.x = -0.45 - 0.48 * go; B.position.z = -0.12 + 0.17 * go; B.rotation.y = Math.PI * (1 - go);
  B.position.y = 0.57 + Math.abs(Math.sin(c * Math.PI * 2)) * 0.015 * (go > 0.02 && go < 0.98 ? 1 : 0);
  // left arm: cone under the nozzle, then held out through the window, then down
  let aL = -0.15 + Math.sin(t * 1.3) * 0.05;
  if (c > 2.0 && c < 6.6) aL = _iceE(-0.15, -1.05, (c - 2.0) / 0.4);
  if (c > 5.0 && c < 6.6) aL = _iceE(-1.05, -1.5, (c - 5.0) / 0.5);
  if (c >= 6.6) aL = _iceE(-1.5, -0.15, (c - 6.6) / 0.5);
  armL.rotation.x = aL;
  // right arm: pulls the lever while the cone fills, then a little wave
  let aR = -0.12 + Math.sin(t * 1.1 + 1) * 0.05;
  if (c > 2.3 && c < 4.1) aR = -1.55 + Math.sin((c - 2.3) * 5) * 0.12;
  if (c > 6.9 && c < 7.9) { aR = -2.6; armR.rotation.z = -Math.sin((c - 6.9) * 12) * 0.3; } else armR.rotation.z = 0;
  armR.rotation.x = aR;
  iceOwn.lever.rotation.x = c > 2.3 && c < 4.1 ? -0.5 : 0;
  // the cone sits in the left hand, upright; the scoop grows as it fills
  cn.visible = c > 2.2 && c < 6.7;
  cn.position.set(-0.165, 0.68 - 0.34 * Math.cos(aL), -0.34 * Math.sin(aL));
  sc.scale.setScalar(_iceE(0.05, 1, (c - 2.5) / 1.4));
  const [col, em] = cols[n % cols.length]; scM.color.setHex(col); scM.emissive.setHex(em);
}
// koi circling in the pond
const KOI_F = Array.from({ length: 7 }, (_, i) => ({ r: 0.55 + (i % 4) * 0.3, w: (0.25 + rnd() * 0.2) * (i % 3 ? 1 : -1), p: rnd() * 6.28, q: rnd() * 6.28 }));
const koiIM = new THREE.InstancedMesh(fishGeo(), fishMat, KOI_F.length); koiIM.frustumCulled = false; koiIM.userData.noCast = true; scene.add(koiIM);
KOI_F.forEach((k, i) => koiIM.setColorAt(i, new THREE.Color([0xff7a1a, 0xf4f4f0, 0xffb020, 0xff5a2a][i % 4])));
function koiStep(t) {
  if ((camera.position.x - KOI.x) ** 2 + (camera.position.z - KOI.z) ** 2 > 60 * 60) return;
  KOI_F.forEach((k, i) => {
    const a = k.w * t + k.p, r = k.r + Math.sin(t * 0.4 + k.q) * 0.15;
    _aqD.position.set(KOI.x + Math.sin(a) * r, 0.13, KOI.z + Math.cos(a) * r);
    _aqD.rotation.set(0, a + (k.w > 0 ? Math.PI / 2 : -Math.PI / 2) + Math.sin(t * 6 + i) * 0.18, 0);
    _aqD.scale.setScalar(1.5); _aqD.updateMatrix(); koiIM.setMatrixAt(i, _aqD.matrix);
  });
  koiIM.instanceMatrix.needsUpdate = true;
}
const gdBlocked = (x, z) => aqBlocked(x, z) || (((x > 3 && x < 43 && (Math.abs(z) < 18 || (z > -60 && z < -24))) || (x > -13.5 && x < -2 && Math.abs(z) < 18))
  && (GD_OBST.some(([ox, oz, r]) => Math.hypot(x - ox, z - oz) < r + 0.18)
    || GD_RECT.some(([cx, cz, hx, hz, a]) => { const dx = x - cx, dz = z - cz, c = Math.cos(a), s = Math.sin(a); return Math.abs(dx * c - dz * s) < hx + 0.18 && Math.abs(dx * s + dz * c) < hz + 0.18; })));
// a seat in the stands: Interact anywhere inside the stadium takes you to it, Exit brings you back down to the middle of the field
const RC_SEAT = (() => {
  const t = 22 * deg, d = 6.9, x = RC.x + Math.sin(t) * d * RC_S, z = RC.z + (RC_A + Math.cos(t) * d) * RC_S;
  return { x, z, y: 1.47 * RC_S, face: Math.atan2(RC.x - x, RC.z + RC_A * 0.5 * RC_S - z), who: null, rc: true };
})();

/* ---------- York University: Vari Hall (rough shapes for now) on the back-left island ---------- */
const BACK_H = 2.12, VH = { x: -23, z: -45, R: 5.2, H: 7.6 }, VH_FT = { x: -23, z: -32 }, vhDoor = { k: 0, panels: [] }, vhBack = { k: 0, panels: [] };
const VH_DESK = [-23, -46.6];
const VH_FLAG = [-23, -27.3]; let vhFlag = null, vhFountain = null;
const vhFans = { im: null, fans: [], a: 0, w: 0, still: false, d: new THREE.Object3D() };   // the wing roofs' fan blades
// three floors inside: the rotunda gets two ring balconies, the side atriums become stairwells, the wings classrooms
// the roof stair: from the top floor's corridor, fourteen steps back toward the courtyard to a landing in a small stair house on the wing roof
const VH_UP = { y: 7.4, s0: -1.0, sd: 0.28, n: 14, s1: -4.92, l0: -6.22, hf: -1.84, door: [-6.07, -5.07] };
const VH_FLOORS = [0, 2.3, 4.6], VH_RISE = 1.15, VH_DESKS = [], VH_POSTS = [], VH_PROFS = [];
const VH_ROWS = [-8.4, -6.0, -3.6, -1.2], VH_COLS = [12.5, 14.25, 16.0], VH_TZ = -11.1;   // classroom layout: desk rows (dz), columns (u), the teacher's desk (dz)   // VH_DESKS: [u0, u1, dz0, dz1] boxes the walker can't pass, u = distance from the centre line
function flagStep(t) {   // a gentle ripple, more at the free end
  if (!vhFlag) return;
  const a = vhFlag.geometry.attributes.position, b = vhFlag.userData.base;
  for (let i = 0; i < a.count; i++) { const x = b[i * 3]; a.array[i * 3 + 2] = Math.sin(x * 3.2 - t * 4.5) * 0.12 * (x / 2); }
  a.needsUpdate = true;
}
function vhFanStep(dt) {   // the roof fans spin up while you're on a wing roof, and run down to a stop when you leave
  const F = vhFans; if (!F.im) return;
  const p = walker.position, u = Math.abs(p.x - VH.x), dz = p.z - VH.z;
  const up = walk.on && walk.y > 7.0 && u > 8.8 && u < 18 && dz > -13.6 && dz < 5.6;
  F.w += ((up ? 11 : 0) - F.w) * Math.min(1, dt * (up ? 1.2 : 0.6));
  if (!up && F.w < 0.02) { F.w = 0; if (F.still) return; F.still = true; } else F.still = false;
  F.a += F.w * dt;
  const d = F.d; d.rotation.order = 'YXZ'; let n = 0;
  for (const f of F.fans) for (let i = 0; i < 4; i++) {
    const a = f.a0 + i * Math.PI / 2 + F.a * f.dir;
    d.position.set(f.x + Math.cos(a) * 0.24, f.y, f.z - Math.sin(a) * 0.24); d.rotation.set(0.35 * f.dir, a, 0); d.updateMatrix(); F.im.setMatrixAt(n++, d.matrix);
  }
  F.im.count = n; F.im.instanceMatrix.needsUpdate = true;
}
function fountainStep(t) {   // move each water cube along its arc; ripples bob and pulse on the pool
  const F = vhFountain; if (!F) return;
  const { im, drops, d } = F;
  for (let i = 0; i < drops.length; i++) {
    const p = drops[i];
    if (p.rip) {
      const k = 0.5 + 0.5 * Math.sin(t * 2.2 + p.ph);
      d.position.set(p.x, p.y + k * 0.03, p.z); d.rotation.set(0, p.ry + t * 0.3, 0); d.scale.set(p.size * (0.6 + k * 0.6), p.size * 0.35, p.size * (0.6 + k * 0.6));
    } else {
      const u = (t * p.rate / p.T + p.ph) % 1, tau = u * p.T, r = p.r0 + p.vo * tau;
      d.position.set(Math.sin(p.a) * r, p.y0 + p.vy * tau - 4.9 * tau * tau, Math.cos(p.a) * r);
      d.rotation.set(p.rx + t * 2, p.ry + t * 1.5, 0);
      const sc = p.size * (2.0 - 1.65 * Math.pow(u, 0.7)) * (u > 0.93 ? (1 - u) / 0.07 : 1); d.scale.setScalar(Math.max(sc, 0.001));   // big as they burst out, small by the time they land
    }
    d.updateMatrix(); im.setMatrixAt(i, d.matrix);
  }
  im.instanceMatrix.needsUpdate = true;
}
// the reception desk, towards the back of the rotunda, facing the door
const VH_BENCHES = [0.8, -0.8, Math.PI - 0.8, Math.PI + 0.8].map(a => [VH.x + Math.sin(a) * 4.25, VH.z + Math.cos(a) * 4.25, a]);
{
  // the rotunda: warm sandstone in alternating bands, lit from below at night
  const bandTex = canvasTex(512, 256, (g, w, h) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#e7c992' : '#c99a5e'; g.fillRect(0, i * h / 16, w, h / 16); }
  });
  bandTex.wrapS = THREE.RepeatWrapping; bandTex.repeat.set(4, 1);
  // the inside: warm wood panels with horizontal joints and a few thin vertical slits, as in the real hall
  const woodTex = canvasTex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d9a868'); gr.addColorStop(1, '#c08a4e');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(90,55,25,.45)'; for (let j = 1; j < 10; j++) g.fillRect(0, j * h / 10 - 1, w, 2);
    g.fillStyle = 'rgba(60,35,15,.7)'; for (let i = 0; i < 5; i++) g.fillRect(40 + i * 101, 30, 5, h * 0.55);
  });
  woodTex.wrapS = THREE.RepeatWrapping;
  const band = (tex, y0, y1, rx) => { const t = tex.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(rx, (y1 - y0) / VH.H); t.offset.set(0, y0 / VH.H); return t; };
  const VH_GLOW = 0.18;   // how much the outside walls light themselves
  const stoneM = (y0, y1, rx) => litMat(band(bandTex, y0, y1, rx), VH_GLOW);
  const woodM = (y0, y1, rx) => new THREE.MeshStandardMaterial({ map: band(woodTex, y0, y1, rx), roughness: 0.6, emissive: 0x3a2412, emissiveIntensity: 0.6, side: THREE.BackSide });
  // cylinder angle a points to (sin a, cos a): the front doorway is at 0, the openings into the atriums at +-90 degrees
  const gF = Math.asin(0.95 / VH.R), gS = 0.21, RI = VH.R - 0.25, Y6 = 6.6, gB = Math.asin(0.82 / VH.R), BH = 2.12;   // gB: the back door to the garden, BH its height (under the balcony)
  const ring = (a0, a1, y0, y1) => {
    const tl = a1 - a0, n = Math.max(4, Math.round(tl * 12)), h = y1 - y0, rx = Math.max(1, Math.round(tl / (Math.PI / 2)));
    put(cyl(VH.R, VH.R, h, stoneM(y0, y1, rx), n, true, a0, tl), VH.x, (y0 + y1) / 2, VH.z);
    put(cyl(RI, RI, h, woodM(y0, y1, rx * 1.5), n, true, a0, tl), VH.x, (y0 + y1) / 2, VH.z).userData.noCast = true;
  };
  for (const [a0, a1] of [[gF, Math.PI / 2 - gS], [Math.PI / 2 + gS, Math.PI - gB], [Math.PI + gB, Math.PI * 1.5 - gS], [Math.PI * 1.5 + gS, Math.PI * 2 - gF]]) ring(a0, a1, 0, VH.H);
  ring(Math.PI - gB, Math.PI + gB, BH, VH.H);   // above the back door
  for (const a of [Math.PI / 2, Math.PI * 1.5]) ring(a - gS, a + gS, Y6, VH.H);   // above each atrium opening
  const jamb = M(0xc9a26c, { roughness: 0.8 });
  for (const a of [gF, -gF, Math.PI / 2 - gS, Math.PI / 2 + gS, Math.PI * 1.5 - gS, Math.PI * 1.5 + gS])
    put(box(0.05, a === gF || a === -gF ? VH.H : Y6, 0.25, jamb), VH.x + Math.sin(a) * (VH.R - 0.125), (a === gF || a === -gF ? VH.H : Y6) / 2, VH.z + Math.cos(a) * (VH.R - 0.125)).rotation.y = a;
  for (const a of [Math.PI - gB, Math.PI + gB]) put(box(0.05, BH, 0.25, jamb), VH.x + Math.sin(a) * (VH.R - 0.125), BH / 2, VH.z + Math.cos(a) * (VH.R - 0.125)).rotation.y = a;
  { // the back door: a pair of sliding glass leaves out to the rear garden, a small canopy and a lamp over it
    const gl = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.22, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide, depthWrite: false });
    const fr = M(0x3a3f48, { roughness: 0.5 }), bz = VH.z - VH.R - 0.04;
    for (const sd of [-1, 1]) {
      const g = new THREE.Group();
      g.add(put(box(0.8, BH - 0.06, 0.03, gl), 0, BH / 2, 0)).userData.noCast = true;
      for (const y of [0.03, BH - 0.04]) put(box(0.82, 0.06, 0.05, fr), 0, y, 0, g);
      for (const x of [-0.39, 0.39]) put(box(0.05, BH, 0.05, fr), x, BH / 2, 0, g);
      put(box(0.03, 0.5, 0.04, M(0xc9ccd2, { metalness: 0.8, roughness: 0.3 })), -sd * 0.3, 1.0, -0.04, g);
      g.userData.home = VH.x + sd * 0.41; g.userData.dir = sd;
      put(g, g.userData.home, 0, bz); vhBack.panels.push(g);
    }
    put(box(2.4, 0.12, 1.3, M(0xd9cbb4, { roughness: 0.8, emissive: 0x2a2218, emissiveIntensity: 1 })), VH.x, BH + 0.35, VH.z - VH.R - 0.55);   // canopy
    put(box(0.5, 0.06, 0.22, glow(0xffe2b8, 2.2)), VH.x, BH + 0.26, VH.z - VH.R - 0.75);                                                    // its downlight
  }
  // glass ring at the top, then a dark roof edge and a low copper-green dome
  const clerTex = canvasTex(512, 32, (g, w, h) => {
    g.fillStyle = '#9cc4ec'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b3340'; for (let i = 0; i < 48; i++) g.fillRect(i * w / 48, 0, 2, h);
  });
  clerTex.wrapS = THREE.RepeatWrapping; clerTex.repeat.set(2, 1);
  { // a cap on top of the rotunda wall: the stone and the wood lining are thin shells, and without it you could look down between them into the hall
    const cap = M(0xc99a5e, { roughness: 0.85, emissive: 0xc99a5e, emissiveIntensity: VH_GLOW, side: THREE.DoubleSide });
    put(new THREE.Mesh(new THREE.RingGeometry(RI - 0.02, VH.R + 0.02, 96), cap), VH.x, VH.H + 0.003, VH.z).rotation.x = -Math.PI / 2; }
  { const cm = litMat(clerTex, 0.9); cm.side = THREE.DoubleSide; put(cyl(VH.R - 0.15, VH.R - 0.15, 1.0, cm, 64, true), VH.x, VH.H + 0.5, VH.z).userData.noCast = true; }
  { const c = put(new THREE.Mesh(new THREE.CircleGeometry(VH.R - 0.1, 48), M(0x8e9096, { roughness: 0.9, emissive: 0x1c1d20, emissiveIntensity: 1 })), VH.x, VH.H + 0.98, VH.z); c.rotation.x = Math.PI / 2;
    const track = M(0x2a2c31, { roughness: 0.6 });
    for (const [r, n] of [[3.3, 22], [1.7, 12]]) {
      const t = put(new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 4, 64), track), VH.x, VH.H + 0.75, VH.z); t.rotation.x = Math.PI / 2;
      for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; put(new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), glow(0xfff0d8, 2.4)), VH.x + Math.sin(a) * r, VH.H + 0.68, VH.z + Math.cos(a) * r); }
    } }
  put(cyl(VH.R + 0.45, VH.R + 0.45, 0.45, M(0x2b2d33, { roughness: 0.7 }), 64), VH.x, VH.H + 1.22, VH.z);
  const domePts = [[VH.R + 0.3, 0], [VH.R * 0.8, 0.55], [VH.R * 0.5, 0.95], [VH.R * 0.2, 1.15], [0.01, 1.2]].map(([r, y]) => new THREE.Vector2(r, y));
  put(new THREE.Mesh(new THREE.LatheGeometry(domePts, 32), M(0x5f8f78, { roughness: 0.6, flatShading: true })), VH.x, VH.H + 1.44, VH.z);
  // the flat stone portal on the front: two piers and a top band framing a tall glass entrance with sliding doors
  { const pm = M(0xd9cbb4, { roughness: 0.8, emissive: 0x2a2218, emissiveIntensity: 1 }), fz = VH.z + 4.8;
    for (const sd of [-1, 1]) put(box(1.0, VH.H + 0.2, 1.2, pm), VH.x + sd * 1.45, (VH.H + 0.2) / 2, fz);
    put(box(1.9, 0.7, 1.2, pm), VH.x, VH.H - 0.15, fz);
    const gl = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.22, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide, depthWrite: false });
    const fr = M(0x3a3f48, { roughness: 0.5 }), gz = VH.z + 5.41, top = VH.H - 0.5;
    put(box(1.9, top - 2.3, 0.02, gl), VH.x, (2.3 + top) / 2, gz).userData.noCast = true;
    for (let i = 0; i <= 4; i++) put(box(0.05, top - 2.3, 0.06, fr), VH.x - 0.95 + i * 0.475, (2.3 + top) / 2, gz);
    for (let j = 0; j < 5; j++) put(box(1.9, 0.05, 0.06, fr), VH.x, 2.3 + j * (top - 2.3) / 4, gz);
    for (const sd of [-1, 1]) {   // the two sliding door leaves
      const g = new THREE.Group();
      g.add(put(box(0.93, 2.22, 0.03, gl), 0, 1.13, 0)).userData.noCast = true;
      for (const y of [0.04, 2.22]) put(box(0.95, 0.06, 0.05, fr), 0, y, 0, g);
      for (const x of [-0.45, 0.45]) put(box(0.05, 2.24, 0.05, fr), x, 1.13, 0, g);
      put(box(0.03, 0.5, 0.04, M(0xc9ccd2, { metalness: 0.8, roughness: 0.3 })), -sd * 0.36, 1.05, 0.04, g);
      g.userData.home = VH.x + sd * 0.475; g.userData.dir = sd;
      put(g, g.userData.home, 0, gz); vhDoor.panels.push(g);
    }
    // (the VARI HALL sign was replaced by the square YorkU logo, set above the portal further down)
  }
  // two wings: a glass atrium beside the rotunda, then a sandstone block that comes forward
  const vhFloorTex = canvasTex(512, 512, (g, w, h) => {   // pale stone tiles crossed by dark grey bands
    g.fillStyle = '#ece7de'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,110,95,.25)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
    g.fillStyle = '#4a4d52'; for (const x of [120, 160, 352, 392]) g.fillRect(x, 0, 18, h);
  });
  const sand = M(0xd2a56c, { roughness: 0.85, emissive: 0xd2a56c, emissiveIntensity: VH_GLOW });   // lit from within as much as the rotunda's stripes, so the whole outside reads as one
  for (let i = 0; i < 10; i++) rnd();   // preserve the seed for the surrounding buildings
  // u is the distance out from the rotunda's centre line, dz the offset from its centre; s picks the side
  const VF = VH_FLOORS, RISE = VH_RISE, T = 0.15;
  const plaster = M(0xebe5da, { roughness: 0.9, emissive: 0x3a362f, emissiveIntensity: 1 });
  const ceilM = M(0xf2efe9, { roughness: 0.9, emissive: 0x4a4740, emissiveIntensity: 1 });
  const classFloor = M(0x9a8b74, { roughness: 0.7, emissive: 0x2a241c, emissiveIntensity: 1 });
  const stepM = M(0xe6e0d6, { roughness: 0.6, emissive: 0x302c26, emissiveIntensity: 1 });
  const steel = M(0x39414c, { roughness: 0.5 });
  const winGl = new THREE.MeshStandardMaterial({ color: 0xc9962e, transparent: true, opacity: 0.74, roughness: 0.6, metalness: 0.75, side: THREE.DoubleSide, depthWrite: false, emissive: 0x6b4a12, emissiveIntensity: 0.35 });   // gold-tinted: the rooms stay dim from outside
  // Vari Hall glass is matte enough that a lamp shows as a soft sheen on it, never a bright spot (the classroom fill sat in the windows as two hot spots)
  const railGl = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.2, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide, depthWrite: false });
  const tile = new THREE.MeshStandardMaterial({ map: vhFloorTex, roughness: 0.75, emissive: 0x2a2620, emissiveIntensity: 0.8 });   // matte: a glossy floor showed the classroom fill as a long bright streak
  const WX = (sd, u) => VH.x + sd * u, WZ = dz => VH.z + dz;
  const slab = (sd, u0, u1, z0, z1, y0, y1, m) => put(box(Math.abs(u1 - u0), y1 - y0, Math.abs(z1 - z0), m), WX(sd, (u0 + u1) / 2), (y0 + y1) / 2, WZ((z0 + z1) / 2));
  const rail = (sd, u0, u1, z0, z1, y) => {   // a glass balustrade with a steel handrail
    slab(sd, u0, u1, z0, z1, y, y + 0.92, railGl).userData.noCast = true;
    slab(sd, u0, u1, z0, z1, y + 0.92, y + 0.98, steel);
  };
  const floorSlab = (sd, u0, u1, z0, z1, y, top) => slab(sd, u0, u1, z0, z1, y - T, y, [plaster, plaster, top, ceilM, plaster, plaster]);
  // an outside wall with a row of windows on each floor; inner is the side the rooms are on (+1 / -1 along u or dz)
  // the solid parts are E thicker, all of it outward, so the glass (still on the wall's centre line) sits back in deep reveals with a ledge under each window
  const roofM = M(0x5f5b55, { roughness: 0.85, emissive: 0x5f5b55, emissiveIntensity: VH_GLOW }), roofBox = M(0x8d9096, { roughness: 0.85, emissive: 0x8d9096, emissiveIntensity: VH_GLOW });
  const sandDk = M(0xb98c55, { roughness: 0.85, emissive: 0xb98c55, emissiveIntensity: VH_GLOW });
  const facade = (sd, alongU, a0, a1, fixed, n, inner, E = 0.2) => {
    const L = a1 - a0, pw = 0.5, ww = (L - (n + 1) * pw) / n, out = fixed - inner * E / 2;
    const dir = alongU ? inner : sd * inner;   // world direction, along z or x, from the wall into the room
    const mats = alongU ? [sand, sand, sand, sand, dir > 0 ? plaster : sand, dir < 0 ? plaster : sand]
                        : [dir > 0 ? plaster : sand, dir < 0 ? plaster : sand, sand, sand, sand, sand];
    const piece = (b0, b1, y0, y1, m, th = T) => alongU ? slab(sd, b0, b1, fixed - th / 2, fixed + th / 2, y0, y1, m) : slab(sd, fixed - th / 2, fixed + th / 2, b0, b1, y0, y1, m);
    for (let k = 0; k < 3; k++) {
      const y0 = VF[k], top = k === 2 ? 7.4 : VF[k + 1];
      const pc = (b0, b1, y1, y2, m) => alongU ? slab(sd, b0, b1, out - (T + E) / 2, out + (T + E) / 2, y1, y2, m) : slab(sd, out - (T + E) / 2, out + (T + E) / 2, b0, b1, y1, y2, m);
      pc(a0, a1, y0, y0 + 0.9, mats); pc(a0, a1, y0 + 2.0, top, mats);
      for (let i = 0; i <= n; i++) pc(a0 + i * (pw + ww), a0 + i * (pw + ww) + pw, y0 + 0.9, y0 + 2.0, mats);
      if (E > 0) for (let i = 0; i < n; i++) {   // a stone ledge under each window, standing 6 cm proud of the wall
        const b0 = a0 + pw + i * (pw + ww) - 0.04, b1 = b0 + ww + 0.08, f0 = fixed, f1 = fixed - inner * (T / 2 + E + 0.06);
        alongU ? slab(sd, b0, b1, Math.min(f0, f1), Math.max(f0, f1), y0 + 0.84, y0 + 0.92, sandDk) : slab(sd, Math.min(f0, f1), Math.max(f0, f1), b0, b1, y0 + 0.84, y0 + 0.92, sandDk);
      }
      piece(a0 + pw / 2, a1 - pw / 2, y0 + 0.9, y0 + 2.0, winGl, 0.03).userData.noCast = true;   // stops inside the end piers, so its ends never share a face with them
    }
  };
  // a whiteboard per classroom, each with a different lecture half written on it
  const BOARDS = [
    ['Calculus I', g => {
      g.fillText('d/dx (x² + 3x) = 2x + 3', 22, 82); g.fillText('lim h→0 [f(x+h) − f(x)] / h', 22, 118);
      g.fillStyle = '#b3261e'; g.fillText('Quiz on Friday!', 22, 160);
      g.strokeStyle = '#1d7a3a'; g.beginPath(); g.moveTo(330, 160); g.lineTo(490, 160); g.moveTo(340, 170); g.lineTo(340, 30); g.stroke();
      g.beginPath(); for (let i = 0; i <= 30; i++) { const x = 340 + i * 5, y = 150 - Math.pow(i / 30, 2) * 110; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.strokeStyle = '#b3261e'; g.beginPath(); g.moveTo(400, 150); g.lineTo(480, 50); g.stroke(); }],
    ['Financial Accounting', g => {
      g.fillText('Assets = Liabilities + Equity', 22, 82); g.fillText('Dr Cash 500   Cr Revenue 500', 22, 118);
      g.fillStyle = '#b3261e'; g.fillText('Debits on the left!', 22, 160);
      g.strokeStyle = '#1d7a3a'; g.beginPath(); g.moveTo(340, 45); g.lineTo(490, 45); g.moveTo(415, 45); g.lineTo(415, 170); g.stroke();
      g.fillStyle = '#1d7a3a'; g.font = '600 18px Georgia, serif'; g.fillText('Cash', 395, 36); g.fillText('500', 350, 75); g.fillText('120', 350, 100); g.fillText('80', 440, 75); }],
    ['Econometrics', g => {
      g.fillText('ŷ = β₀ + β₁x + ε', 22, 82); g.fillText('β̂ = (XᵀX)⁻¹ Xᵀy', 22, 118);
      g.fillStyle = '#b3261e'; g.fillText('Check for heteroskedasticity', 22, 160);
      g.strokeStyle = '#222'; g.beginPath(); g.moveTo(340, 170); g.lineTo(495, 170); g.moveTo(345, 175); g.lineTo(345, 30); g.stroke();
      g.fillStyle = '#1d4fa8'; for (let i = 0; i < 16; i++) { const x = 355 + i * 8.5, y = 158 - i * 6.5 + Math.sin(i * 2.7) * 14; g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = '#b3261e'; g.beginPath(); g.moveTo(350, 160); g.lineTo(492, 55); g.stroke(); }],
    ['Microeconomics', g => {
      g.fillText('Qd = 100 − 2P,  Qs = 20 + 2P', 22, 82); g.fillText('Equilibrium: P* = 20, Q* = 60', 22, 118);
      g.fillStyle = '#b3261e'; g.fillText('Elasticity next week', 22, 160);
      g.strokeStyle = '#222'; g.beginPath(); g.moveTo(340, 170); g.lineTo(495, 170); g.moveTo(345, 175); g.lineTo(345, 30); g.stroke();
      g.strokeStyle = '#1d4fa8'; g.beginPath(); g.moveTo(360, 40); g.lineTo(485, 160); g.stroke();
      g.strokeStyle = '#b3261e'; g.beginPath(); g.moveTo(360, 160); g.lineTo(485, 40); g.stroke();
      g.fillStyle = '#222'; g.font = '600 18px Georgia, serif'; g.fillText('D', 486, 160); g.fillText('S', 486, 44); g.fillText('P', 326, 40); g.fillText('Q', 486, 188); }],
    ['Macroeconomics', g => {
      g.fillText('GDP = C + I + G + (X − M)', 22, 82); g.fillText('Inflation = ΔCPI / CPI', 22, 118);
      g.fillStyle = '#b3261e'; g.fillText('Read ch. 8: monetary policy', 22, 160);
      g.strokeStyle = '#222'; g.beginPath(); g.moveTo(340, 170); g.lineTo(495, 170); g.moveTo(345, 175); g.lineTo(345, 30); g.stroke();
      g.strokeStyle = '#1d4fa8'; g.beginPath(); g.moveTo(360, 50); g.quadraticCurveTo(400, 140, 485, 155); g.stroke();
      g.strokeStyle = '#b3261e'; g.beginPath(); g.moveTo(360, 150); g.quadraticCurveTo(440, 140, 480, 40); g.stroke();
      g.strokeStyle = '#1d7a3a'; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(430, 35); g.lineTo(430, 170); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#222'; g.font = '600 16px Georgia, serif'; g.fillText('AD', 470, 150); g.fillText('SRAS', 452, 40); g.fillText('LRAS', 434, 30); }],
    ['Calculus II', g => {
      g.fillText('∫ 2x dx = x² + C', 22, 82); g.fillText('∫₀¹ x² dx = 1/3', 22, 118);
      g.fillStyle = '#b3261e'; g.fillText('Integration by parts on Monday', 22, 160);
      g.strokeStyle = '#222'; g.beginPath(); g.moveTo(340, 170); g.lineTo(495, 170); g.moveTo(345, 175); g.lineTo(345, 30); g.stroke();
      g.fillStyle = 'rgba(29,79,168,.25)'; g.beginPath(); g.moveTo(345, 170); for (let i = 0; i <= 30; i++) g.lineTo(345 + i * 4.5, 170 - Math.pow(i / 30, 2) * 120); g.lineTo(480, 170); g.closePath(); g.fill();
      g.strokeStyle = '#1d4fa8'; g.beginPath(); for (let i = 0; i <= 30; i++) { const x = 345 + i * 4.5, y = 170 - Math.pow(i / 30, 2) * 120; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }],
  ];
  const boardMats = BOARDS.map(([title, draw]) => {
    const tex = canvasTex(512, 192, (g, w, h) => {
      g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, w, h);
      g.lineCap = 'round'; g.lineWidth = 3;
      g.fillStyle = '#1d4fa8'; g.font = '700 26px Archivo, Arial, sans-serif'; g.fillText(title, 22, 40);
      g.font = '500 20px Georgia, serif'; g.fillStyle = '#222';
      draw(g);
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35 });
  });
  const desks = [], tDesks = [], lamps = [];
  for (const s of [-1, 1]) {
    { // the stairwell, once the glass atrium: 4.6 wide, 7 deep, 7.2 high, glass on the front
      const z0 = -4, z1 = 3, U0 = 4.6, U1 = 9.2;
      { const f = put(new THREE.Mesh(new THREE.PlaneGeometry(4.2, 7), tile), WX(s, 7.1), 0.014, WZ(-0.5)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; }   // starts where the rotunda floor ends, so they don't overlap
      const gl = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.2, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide, depthWrite: false });
      slab(s, U0, U1, z1 - 0.01, z1 + 0.01, 0, 7.2, gl).userData.noCast = true;                       // glass front
      for (let i = 0; i <= 4; i++) slab(s, U0 + i * 1.15 - 0.035, U0 + i * 1.15 + 0.035, z1 - 0.04, z1 + 0.04, 0, 7.2, steel);
      for (const y of [VF[1], VF[2]]) slab(s, U0, U1, z1 - 0.05, z1 + 0.05, y - 0.06, y + 0.02, steel);   // transoms at each floor
      slab(s, U0, U1, z0 - T, z0, 0, 7.2, sand);                                                      // back wall
      for (const [za, zb] of [[z0, -2.42], [2.42, z1]]) slab(s, U0 - T / 2, U0 + T / 2, za, zb, 0, 7.2, sand);   // short walls beside the rotunda
      slab(s, U0, U1, z0 - T, z1, 7.2, 7.35, [sand, sand, sand, ceilM, sand, sand]);                  // roof
      for (const z of [-2.6, 0, 2]) lamps.push([WX(s, 6.9), 7.17, WZ(z), 2.4]);
      // a landing across the middle on each upper floor, from the rotunda balcony to the classroom wing door
      for (const y of [VF[1], VF[2]]) { floorSlab(s, 4.5, U1, -1.2, 1.2, y, tile); rail(s, U0, U1, 1.18, 1.22, y); }
      rail(s, U0, 6.8, -1.22, -1.18, VF[2]);                                                          // top floor: no flight further up
      slab(s, 6.8, 7.0, -3.2, -1.2, 0, 7.2, sand);                                                    // the wall between the two flights
      // two flights per storey: up toward the back wall, a half landing, then back up to the next landing
      const n = 7, run = 2.0, sd = run / n, L = Math.hypot(run, RISE), tilt = Math.atan2(RISE, run);
      for (const F of [VF[0], VF[1]]) {
        for (let i = 1; i < n; i++) {
          slab(s, 4.95, 6.8, -1.2 - (i + 1) * sd, -1.2 - i * sd, F + i * RISE / n - 0.16, F + i * RISE / n, stepM);
          slab(s, 7.0, 8.95, -3.2 + i * sd, -3.2 + (i + 1) * sd, F + RISE + i * RISE / n - 0.16, F + RISE + i * RISE / n, stepM);
        }
        floorSlab(s, 4.95, 8.95, -3.95, -3.2, F + RISE, stepM);                                         // half landing
        const a = put(box(1.85, 0.12, L, plaster), WX(s, 5.875), F + RISE / 2 - 0.2, WZ(-2.2)); a.rotation.x = tilt;   // undersides
        const b = put(box(1.95, 0.12, L, plaster), WX(s, 7.975), F + RISE * 1.5 - 0.2, WZ(-2.2)); b.rotation.x = -tilt;
        const r = put(box(0.03, 0.9, L, railGl), WX(s, 4.97), F + RISE / 2 + 0.5, WZ(-2.2)); r.rotation.x = tilt; r.userData.noCast = true;   // glass rail on the open side
        const h = put(box(0.05, 0.05, L, steel), WX(s, 4.97), F + RISE / 2 + 0.96, WZ(-2.2)); h.rotation.x = tilt;
      }
    }
    { // the wing: two classrooms a floor on three floors, off a corridor along the stairwell side
      const U0 = 9.2, U1 = 17.5, D0 = -13, D1 = 5, CW = 11.0, dA = [2.4, 3.5], dB = [-10.6, -9.5];   // a front door by the board and a back door
      facade(s, true, U0, U1, D1 - T / 2, 3, -1);          // front, facing the plaza
      facade(s, true, U0, U1, D0 + T / 2, 3, 1);           // back
      facade(s, false, D0, D1, U1 - T / 2, 7, -1);         // far end
      facade(s, false, D0, -4 - T, U0 + T / 2, 3, 1, 0);   // corridor windows over the back courtyard, kept flush: the parapet runs straight along this side
      slab(s, U0, U0 + T, 3, D1 - T, 0, 7.4, sand);
      for (const [za, zb] of [[-4 - T, -0.85], [0.85, 3]]) slab(s, U0, U0 + T, za, zb, 0, 7.4, sand);   // the wall onto the stairwell, a doorway on each floor
      for (let k = 0; k < 3; k++) slab(s, U0, U0 + T, -0.85, 0.85, VF[k] + 2.1, k === 2 ? 7.4 : VF[k + 1] - T, sand);
      { const f = put(new THREE.Mesh(new THREE.PlaneGeometry(U1 - U0 - 2 * T, D1 - D0 - 2 * T), classFloor), WX(s, (U0 + U1) / 2), 0.014, WZ((D0 + D1) / 2)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; }
      for (const y of [VF[1], VF[2]]) floorSlab(s, U0 + T, U1 - T, D0 + T, D1 - T, y, classFloor);
      { // the roof, with a hole over the stair to the roof
        const { s0, sd, n, s1, l0, hf, door } = VH_UP;
        floorSlab(s, U0 + T, U1 - T, D0 + T, s1, 7.4, roofM); floorSlab(s, U0 + T, U1 - T, hf, D1 - T, 7.4, roofM); floorSlab(s, CW, U1 - T, s1, hf, 7.4, roofM);
        for (let i = 1; i < n; i++) slab(s, U0 + T, CW, s0 - (i + 1) * sd, s0 - i * sd, VF[2], VF[2] + i * 2.8 / n, stepM);   // solid steps up the corridor
        slab(s, U0 + T, CW, l0, s1, 7.2, 7.25, stepM);                                                  // the last riser, under the landing's edge
        // the stair house: walls round the hole and the landing, a doorway out onto the roof, and a lid
        const hb = l0 - T, hF = hf + T, top = 9.8;
        slab(s, U0, U0 + T, l0, hf, 7.4, top, sand);
        slab(s, CW, CW + T, l0, door[0], 7.4, top, sand); slab(s, CW, CW + T, door[1], hf, 7.4, top, sand); slab(s, CW, CW + T, door[0], door[1], 9.5, top, sand);
        slab(s, U0, CW + T, hb, l0, 7.4, top, sand); slab(s, U0, CW + T, hf, hF, 7.4, top, sand);
        slab(s, U0 - 0.05, CW + T + 0.05, hb - 0.05, hF + 0.05, top, top + 0.15, [sand, sand, roofM, ceilM, sand, sand]);
        slab(s, CW + T, CW + T + 0.04, door[0] - 0.08, door[1] + 0.08, 9.5, 9.6, sandDk);                 // a ledge over the doorway
        lamps.push([WX(s, 10.175), top - 0.02, WZ(-3.4), 0.9], [WX(s, 10.175), top - 0.02, WZ(-5.6), 0.9]);
      }
      { // the outer corners the thicker walls leave open, then a parapet with a darker cap round the roof, and two plant boxes on it
        const E = 0.2, uB = U1 + E, zA = D0 - E, zB = D1 + E, PT = T + E, PY = 7.4, PH = 0.5, C = 0.04, CH = 0.06;
        for (const [za, zb] of [[D1, zB], [zA, D0]]) slab(s, U1, uB, za, zb, 0, PY, sand);
        const ring = (o, y0, y1, m) => {   // four pieces that just meet, so no two share a face
          slab(s, U0 - (o ? C : 0), uB + o, zB - PT - o, zB + o, y0, y1, m);
          slab(s, U0 - (o ? C : 0), uB + o, zA - o, zA + PT + o, y0, y1, m);
          slab(s, uB - PT - o, uB + o, zA + PT + o, zB - PT - o, y0, y1, m);
          for (const [za, zb] of [[zA + PT + o, VH_UP.l0 - T], [VH_UP.hf + T, zB - PT - o]]) slab(s, U0 - (o ? C : 0), U0 + PT + o, za, zb, y0, y1, m);   // broken by the stair house
        };
        ring(0, PY, PY + PH, sand); ring(C, PY + PH, PY + PH + CH, sandDk);
        slab(s, 13.2, 15.4, -9.2, -7.6, PY, PY + 0.9, roofBox);   // an air handler, with two fan outlets on top
        { const shroud = M(0x8d9096, { roughness: 0.8, metalness: 0.3, emissive: 0x8d9096, emissiveIntensity: VH_GLOW, side: THREE.DoubleSide });
          const well = M(0x16181b, { roughness: 0.9 }), blade = M(0x3c4149, { roughness: 0.6, metalness: 0.4, emissive: 0x3c4149, emissiveIntensity: VH_GLOW });
          const Y = PY + 0.9;
          for (const u of [13.75, 14.85]) {
            const x = WX(s, u), z = WZ(-8.4);
            put(new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.2, 16, 1, true), shroud), x, Y + 0.1, z);   // the round collar
            put(new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.025, 4, 16), shroud), x, Y + 0.2, z).rotation.x = Math.PI / 2;   // its rolled lip
            put(cyl(0.46, 0.46, 0.03, well, 16), x, Y + 0.015, z);                                                          // the dark well
            put(cyl(0.07, 0.07, 0.07, blade, 8), x, Y + 0.08, z);                                                           // the hub
            // four pitched blades, all the fans' blades in one instanced mesh so they can turn (see vhFanStep): they spin while you're up on a wing roof
            if (!vhFans.im) { vhFans.im = put(new THREE.InstancedMesh(new THREE.BoxGeometry(0.38, 0.012, 0.13), blade, 16)); vhFans.im.userData.noCast = true; vhFans.im.frustumCulled = false; }
            vhFans.fans.push({ x, y: Y + 0.09, z, a0: s < 0 ? 0.3 : 0.9, dir: vhFans.fans.length % 2 ? 1 : -1 });
            for (const d of [-0.24, 0, 0.24]) {                                                                             // a guard of thin bars over the top
              put(box(0.016, 0.016, 2 * Math.sqrt(0.47 ** 2 - d * d), steel), x + d, Y + 0.2, z);
              put(box(2 * Math.sqrt(0.47 ** 2 - d * d), 0.016, 0.016, steel), x, Y + 0.21, z + d);
            }
          }
        }
        slab(s, 11.0, 11.8, 1.0, 1.8, PY, PY + 0.6, roofBox);                                                           // and a vent stack
      }
      // the corridor wall: a row of windows into the classroom on each floor, between the two doors
      const inGl = new THREE.MeshStandardMaterial({ color: 0xdcecff, transparent: true, opacity: 0.16, roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false });
      for (let k = 0; k < 3; k++) {
        const F = VF[k], top = (k === 2 ? 7.4 : VF[k + 1]) - T;
        for (const [za, zb] of [dA, dB]) slab(s, CW, CW + T, za, zb, F + 2.1, top, plaster);           // over each door
        for (const [za, zb] of [[D0 + T, dB[0]], [dB[1], dA[0]], [dA[1], D1 - T]]) {
          const L = zb - za, n = Math.floor((L - 0.3) / 1.9), pw = 0.3;
          if (n < 1) { slab(s, CW, CW + T, za, zb, F, top, plaster); continue; }
          const ww = (L - (n + 1) * pw) / n;
          slab(s, CW, CW + T, za, zb, F, F + 0.9, plaster); slab(s, CW, CW + T, za, zb, F + 2.0, top, plaster);   // sill and head
          for (let i = 0; i <= n; i++) slab(s, CW, CW + T, za + i * (pw + ww), za + i * (pw + ww) + pw, F + 0.9, F + 2.0, plaster);
          // the glass and the metal sill stop short of the door jambs, so no two faces share a plane there (that flickered)
          slab(s, CW + T / 2 - 0.01, CW + T / 2 + 0.01, za + pw / 2, zb - pw / 2, F + 0.9, F + 2.0, inGl).userData.noCast = true;
          slab(s, CW - 0.01, CW + T + 0.01, za + pw, zb - pw, F + 0.88, F + 0.92, steel);                // a thin metal sill
        }
      }
      for (let k = 0; k < 3; k++) {
        const F = VF[k], ceil = (k === 2 ? 7.4 : VF[k + 1]) - T;
        for (const [bz, ry] of [[D0 + T + 0.02, 0]]) {   // the whiteboard on the back wall
          put(box(3.4, 1.3, 0.02, steel), WX(s, 14.25), F + 1.45, WZ(bz + (ry ? -0.005 : 0.005)));
          const b = put(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.15), boardMats[(s < 0 ? 0 : 3) + k]), WX(s, 14.25), F + 1.45, WZ(bz + (ry ? -0.02 : 0.02))); b.rotation.y = ry;
          put(box(3.2, 0.04, 0.08, steel), WX(s, 14.25), F + 0.86, WZ(bz + (ry ? -0.05 : 0.05)));    // marker tray
        }
        for (const [tz, face, rows] of [[VH_TZ, -1, VH_ROWS]]) {   // one classroom a floor: four rows of three desks, well spaced
          tDesks.push([WX(s, 14.25), F, WZ(tz)]); VH_DESKS.push([13.5, 15.0, tz - 0.5, tz + 0.5]);
          for (const r of rows) for (const u of VH_COLS) {
            desks.push([WX(s, u), F, WZ(r), face]);   // students face the board: chair behind the desk
            const cz = r - face * 0.5; VH_DESKS.push([u - 0.55, u + 0.55, Math.min(r, cz) - 0.42, Math.max(r, cz) + 0.42]);
          }
          for (const lz of [-10.8, -7.2, -3.6, 0, 3.4]) for (const lu of [12.9, 15.6]) lamps.push([WX(s, lu), ceil - 0.02, WZ(lz), 1.2]);
        }
        for (const lz of [-11, -7, -3, 1, 4]) if (k < 2 || lz !== -3) lamps.push([WX(s, 10.2), ceil - 0.02, WZ(lz), 0.9]);   // none over the roof stair
      }
      // each floor of each wing has its own soft fill, baked: no falloff with distance, so the rooms and the corridor are evenly lit, and its
      // light stays inside that floor (the box), as the one live fill that used to follow you round did. The people and the desks, which the bake
      // can't reach, light themselves a little instead (see vhLitMat and the furniture below)
      for (let k = 0; k < 3; k++) {
        const F = VF[k], ceil = (k === 2 ? 7.4 : VF[k + 1]) - T, xa = WX(s, U0), xb = WX(s, U1);
        const l = plB(0xfff3e2, 2.2, 14, WX(s, 14.25), F + 0.9, WZ(-4)); l.decay = 0;
        l.userData.box = [Math.min(xa, xb), Math.max(xa, xb), F - 0.05, ceil + 0.02, WZ(D0), WZ(D1)];
      }
    }
  }
  { // the classroom furniture, drawn as instances: desks, chairs, the teachers' desks and the ceiling lights
    const o = new THREE.Object3D();
    const inst = (geo, mat, n, set) => { const im = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { o.rotation.set(0, 0, 0); set(i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; im.userData.noCast = true; return put(im); };
    const top = vhLitMat(M(0xd8c39c, { roughness: 0.6, emissive: 0x2a2214, emissiveIntensity: 1 })), frame = vhLitMat(M(0x3a3e45, { roughness: 0.5, metalness: 0.4 }));
    const seat = vhLitMat(M(0x2f5f9e, { roughness: 0.7, emissive: 0x0c1a30, emissiveIntensity: 1 }));
    inst(new THREE.BoxGeometry(0.9, 0.04, 0.5), top, desks.length, i => { const [x, F, z] = desks[i]; o.position.set(x, F + 0.74, z); });
    inst(new THREE.BoxGeometry(0.04, 0.72, 0.46), frame, desks.length * 2, i => { const [x, F, z] = desks[i >> 1]; o.position.set(x + (i & 1 ? 0.42 : -0.42), F + 0.36, z); });
    inst(new THREE.BoxGeometry(0.86, 0.28, 0.02), frame, desks.length, i => { const [x, F, z, f] = desks[i]; o.position.set(x, F + 0.56, z + f * 0.23); });
    inst(new THREE.BoxGeometry(0.42, 0.05, 0.4), seat, desks.length, i => { const [x, F, z, f] = desks[i]; o.position.set(x, F + 0.45, z - f * 0.52); });
    inst(new THREE.BoxGeometry(0.42, 0.34, 0.04), seat, desks.length, i => { const [x, F, z, f] = desks[i]; o.position.set(x, F + 0.72, z - f * 0.72); });
    inst(new THREE.BoxGeometry(0.03, 0.45, 0.38), frame, desks.length * 2, i => { const [x, F, z, f] = desks[i >> 1]; o.position.set(x + (i & 1 ? 0.19 : -0.19), F + 0.22, z - f * 0.52); });
    inst(new THREE.BoxGeometry(1.4, 0.76, 0.7), vhLitMat(M(0x8a6240, { roughness: 0.6, emissive: 0x24160a, emissiveIntensity: 1 })), tDesks.length, i => { const [x, F, z] = tDesks[i]; o.position.set(x, F + 0.38, z); });
    inst(new THREE.BoxGeometry(1, 0.03, 0.35), glow(0xfff6ea, 2.8), lamps.length, i => { const [x, y, z, w] = lamps[i]; o.position.set(x, y, z); o.scale.set(w, 1, 1); });
    o.scale.set(1, 1, 1);
  }
  // a small garden behind, now only the courtyard between the two classroom wings: lawns either side of a path, hedges, two trees and a flower bed each
  { const lawnB = facet('turf', M(0x3f6b3c, { roughness: 0.95, flatShading: true })), hedgeB = ngM(NG.hedge), treeB = ngM(NG.leaf[0]), trunkB = ngM(NG.trunk), moundB = ngM(NG.mound, { roughness: 0.9 }), petal = [ngM([0xffaea2, 0x3a2224], { roughness: 0.9 }), ngM([0xffe9b4, 0x3a3224], { roughness: 0.9 })], petalG = new THREE.IcosahedronGeometry(0.13, 0);
    for (const s of [-1, 1]) {
      // runs from the back of the courtyard right up to the building: a long lawn, and a strip that tucks in behind the stairwell beside the curve of the rotunda
      const x0 = VH.x + s * 1.6, x1 = VH.x + s * 8.9, cx = (x0 + x1) / 2, w = Math.abs(x1 - x0), zb = VH.z - 13.5, zf = VH.z - 5.6, cz = (zb + zf) / 2;
      put(box(w, 0.16, zf - zb, lawnB), cx, 0.08, cz);
      { const xs = VH.x + s * 3.0, sx = (xs + x1) / 2; put(box(Math.abs(x1 - xs), 0.16, 1.2, lawnB), sx, 0.08, VH.z - 5.0);
        put(box(Math.abs(x1 - xs), 0.3, 0.2, hedgeB), sx, 0.15, VH.z - 4.5); }                         // a low hedge along the stairwell's back wall
      put(box(w, 0.3, 0.2, hedgeB), cx, 0.15, zb + 0.1);                                                // and one across the far end
      put(box(0.2, 0.3, VH.z - 4.4 - zb, hedgeB), x1 - s * 0.1, 0.15, (zb + VH.z - 4.4) / 2);         // and one along the wing wall
      for (const [tz, i] of [[-11.6, -1], [-11.6, 1], [-7.0, 1]]) {
        const tx = cx + i * 2.3, z = VH.z + tz;
        put(cyl(0.06, 0.09, 0.8, trunkB, 6), tx, 0.5, z);
        put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 0), treeB), tx, 1.35, z);
        put(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), glow(0xffd28a, 2.2)), tx + 0.5, 0.25, z + 0.4);   // a little uplight under each tree
      }
      for (const bz of [-9.2, -6.4]) {   // flower beds
        const bx = cx - s * (bz < -8 ? 0 : 1.6), bed = put(cyl(0.8, 0.8, 0.2, moundB, 20), bx, 0.17, VH.z + bz); bed.userData.noCast = true;
        for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) {   // Niagara's flowers: threes, cream either side of pink
          const a = k / 6 * Math.PI * 2 + j * 0.22, r = 0.5 - j * 0.06, f = put(new THREE.Mesh(petalG, petal[j === 1 ? 0 : 1]), bx + Math.sin(a) * r, 0.31 + (j === 1) * 0.04, VH.z + bz + Math.cos(a) * r);
          f.scale.set(1, 0.8, 1); f.rotation.y = a + j; f.userData.noCast = true; }
      }
    }
    // a stone path from the back door to the island's edge, with lamp posts either side and a warm light over it
    { const pv = put(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 9.2), M(0xb7afa2, { roughness: 0.9, emissive: 0x1a1712, emissiveIntensity: 1 })), VH.x, 0.009, VH.z - 9.8); pv.rotation.x = -Math.PI / 2; pv.receiveShadow = true;
      const post = M(0x2b2e34, { roughness: 0.5, metalness: 0.4 }), globe = glow(0xfff0d0, 2.6);
      for (const sd of [-1, 1]) for (const dz of [-7.2, -10.6, -14]) {
        const x = VH.x + sd * 1.55, z = VH.z + dz;
        put(cyl(0.05, 0.07, 2.2, post, 8), x, 1.1, z);
        put(new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), globe), x, 2.32, z).userData.noCast = true;
        put(cyl(0.1, 0.1, 0.05, post, 8), x, 2.45, z);
        VH_POSTS.push([x, z]);
      }
      plB(0xffdcae, 12, 11, VH.x, 2.6, VH.z - 11.5);   // over the path (baked), back from the rotunda so it doesn't light it brighter than the wings
    }
  }
  // plaza paving in front, two lawns with trees either side of the central walk, and the fountain in the middle
  const pave = put(new THREE.Mesh(new THREE.PlaneGeometry(36, 15), M(0xb7afa2, { roughness: 0.9 })), VH.x, 0.008, -32.1); pave.rotation.x = -Math.PI / 2; pave.receiveShadow = true;
  const lawn = facet('turf', M(0x3f6b3c, { roughness: 0.95, flatShading: true })), tree = ngM(NG.leaf[1]), trunkF = ngM(NG.trunk);
  for (const s of [-1, 1]) {
    const x0 = VH.x + s * 4.2, x1 = VH.x + s * 14, cx = (x0 + x1) / 2;
    put(box(Math.abs(x1 - x0), 0.16, 11, lawn), cx, 0.08, -32.75);
    for (let i = 0; i < 3; i++) {
      const tx = cx + (i - 1) * 3.2, tz = -32.75 + (i % 2 ? 2.4 : -2.4);
      put(cyl(0.07, 0.1, 1.0, trunkF, 6), tx, 0.6, tz);
      const c = put(new THREE.Mesh(new THREE.SphereGeometry(0.95, 7, 5), tree), tx, 1.6, tz); c.scale.y = 1.25;   // a rough weeping willow
    }
  }
  // fountain, low poly: an eight-sided stone basin, two stacked bowls on a stem, and water made of small glowing cubes
  // (a centre jet into the top bowl, two curtains spilling over the bowl rims, four arcs from the basin edge, and ripples)
  { const fs = M(0xb9ab95, { roughness: 0.85, flatShading: true }), X = VH_FT.x, Z = VH_FT.z;
    // no light of its own: the water glows, the stone takes a faint blue from it, and a soft pool of light lies on the paving round it
    const pool = M(0x3f7fa6, { roughness: 0.2, metalness: 0.2, emissive: 0x2a74a0, emissiveIntensity: 1.4, flatShading: true });
    fs.emissive.set(0x1c2a36); fs.emissiveIntensity = 1;
    { const t = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
      const halo = put(new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: t, color: 0x7fbfe8, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })), X, 0.012, Z);
      halo.rotation.x = -Math.PI / 2; halo.userData.noCast = true; }
    put(cyl(2.4, 2.5, 0.45, fs, 8, true), X, 0.225, Z);
    { const r = put(new THREE.Mesh(new THREE.RingGeometry(2.15, 2.4, 8), fs), X, 0.452, Z); r.rotation.x = -Math.PI / 2; }
    { const w = put(new THREE.Mesh(new THREE.CircleGeometry(2.2, 8), pool), X, 0.34, Z); w.rotation.x = -Math.PI / 2; }
    put(cyl(0.3, 0.38, 0.5, fs, 8), X, 0.55, Z);                      // stem
    put(cyl(1.35, 0.55, 0.3, fs, 8), X, 0.85, Z);                     // lower bowl, top at 1.0
    { const w = put(new THREE.Mesh(new THREE.CircleGeometry(1.24, 8), pool), X, 0.985, Z); w.rotation.x = -Math.PI / 2; }
    put(cyl(0.16, 0.22, 0.5, fs, 8), X, 1.25, Z);                     // upper stem
    put(cyl(0.66, 0.26, 0.22, fs, 8), X, 1.6, Z);                     // top bowl, top at 1.71
    { const w = put(new THREE.Mesh(new THREE.CircleGeometry(0.58, 8), pool), X, 1.695, Z); w.rotation.x = -Math.PI / 2; }
    put(cyl(0.06, 0.09, 0.32, fs, 6), X, 1.86, Z);                    // nozzle
    const drops = [], G = 9.8;
    // each stream: start radius, start height, outward speed (minus is inward), upward speed, landing height, spread of angles
    const stream = (n, r0, y0, vo, vy, yl, ang, size, rate) => { for (let i = 0; i < n; i++) {
      const a = ang(i, n), T = (vy + Math.sqrt(vy * vy + 2 * G * (y0 - yl))) / G;
      drops.push({ a, r0, y0, vo: vo * (0.85 + Math.random() * 0.3), vy: vy * (0.92 + Math.random() * 0.16), T, ph: Math.random(), size: size * (0.75 + Math.random() * 0.5), rate, rx: Math.random() * 3, ry: Math.random() * 3 });
    } };
    const ring = (i, n) => i / n * Math.PI * 2 + Math.random() * 0.25;
    stream(70, 0.02, 2.02, 0.28, 3.1, 1.7, () => Math.random() * Math.PI * 2, 0.085, 0.9);      // centre jet
    stream(56, 0.62, 1.7, 0.42, 0.05, 1.0, ring, 0.075, 1.3);                                  // top bowl spill
    stream(84, 1.32, 1.0, 0.5, 0.05, 0.34, ring, 0.08, 1.2);                                   // lower bowl spill
    for (let k = 0; k < 4; k++) stream(18, 2.05, 0.4, -1.1, 2.3, 0.34, () => k * Math.PI / 2 + Math.PI / 4 + (Math.random() - 0.5) * 0.12, 0.08, 1.1);   // four arcs inward
    for (let i = 0; i < 40; i++) { const a = Math.random() * Math.PI * 2, r = 0.5 + Math.random() * 1.6;   // ripples sitting on the pool
      drops.push({ rip: true, x: Math.sin(a) * r, z: Math.cos(a) * r, y: 0.35, ph: Math.random() * 6.28, size: 0.07 + Math.random() * 0.05, ry: Math.random() * 3 }); }
    // the cubes catch highlights with no light: the shader works out a glint off each face toward two fixed directions (the moon high in the
    // southwest, the hall's lit doors low behind), plus a pale rim where a face turns edge-on, so the tumbling cubes flash as they spin
    const waterM = new THREE.MeshStandardMaterial({ color: 0xd6efff, emissive: 0x5fb2ea, emissiveIntensity: 0.95, roughness: 0.3, flatShading: true });
    waterM.onBeforeCompile = sh => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { vec3 V = normalize(vViewPosition), N = normalize(normal);
    vec3 L1 = normalize((viewMatrix * vec4(-0.45, 0.75, 0.35, 0.0)).xyz), L2 = normalize((viewMatrix * vec4(0.2, 0.35, -0.9, 0.0)).xyz);
    float g1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 40.0), g2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 28.0);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    totalEmissiveRadiance += vec3(1.0, 0.98, 0.92) * g1 * 3.0 + vec3(1.0, 0.9, 0.7) * g2 * 1.6 + vec3(0.55, 0.8, 1.0) * rim * 0.7; }`);
    };
    waterM.customProgramCacheKey = () => 'vhWaterGlint';
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), waterM, drops.length);
    im.userData.noCast = true; im.frustumCulled = false; put(im, X, 0, Z);
    vhFountain = { im, drops, d: new THREE.Object3D() };
  }
  // park benches on the paving at the inner edge of each front lawn, two a side, facing the fountain; you can sit on them
  { const wood = ngM(NG.wood, { roughness: 0.8 }), iron = ngM(NG.iron, { roughness: 0.7 });
    for (const sd of [-1, 1]) for (const dz of [-2.8, 2.8]) {
      const x = VH_FT.x + sd * 3.85, z = VH_FT.z + dz, face = sd > 0 ? -Math.PI / 2 : Math.PI / 2;
      const g = new THREE.Group();
      for (const sz of [-0.17, -0.06, 0.05, 0.16]) put(box(1.62, 0.04, 0.09, wood), 0, 0.45, sz, g);           // seat slats
      for (const [sy, sz] of [[0.6, -0.235], [0.72, -0.255], [0.84, -0.275]]) put(box(1.62, 0.08, 0.03, wood), 0, sy, sz, g).rotation.x = -0.18;   // back slats
      for (const ex of [-0.74, 0, 0.74]) {                                                                   // cast-iron ends and a middle support
        put(box(0.05, 0.05, 0.46, iron), ex, 0.41, -0.02, g);
        put(box(0.05, 0.94, 0.05, iron), ex, 0.47, -0.25, g).rotation.x = -0.08;
        if (ex) { put(box(0.05, 0.43, 0.05, iron), ex, 0.215, 0.18, g); put(box(0.06, 0.05, 0.44, iron), ex, 0.64, -0.03, g); put(box(0.05, 0.2, 0.05, iron), ex, 0.54, 0.17, g); }
      }
      g.rotation.y = face; put(g, x, 0, z);
      for (const lx of [-0.42, 0.42]) SEATS.push({ x: x + lx * Math.cos(face), z: z - lx * Math.sin(face), face, out: face, who: null });   // two places, stand up toward the fountain
    }
  }
  { // inside the rotunda: tiled floor, a curved white reception desk facing the door, and benches round the wall
    const f = put(new THREE.Mesh(new THREE.CircleGeometry(VH.R - 0.2, 64), new THREE.MeshStandardMaterial({ map: vhFloorTex, roughness: 0.75, emissive: 0x2a2620, emissiveIntensity: 0.8 })), VH.x, 0.015, VH.z);
    f.rotation.x = -Math.PI / 2; f.receiveShadow = true;
    const dm = M(0xf1efea, { roughness: 0.4, emissive: 0x3a3936, emissiveIntensity: 1, side: THREE.DoubleSide }), [dx, dz] = VH_DESK, a0 = -1.15, al = 2.3;
    for (const r of [1.05, 1.4]) put(cyl(r, r, 0.6, dm, 28, true, a0, al), dx, 0.3, dz);
    { const topM = M(0xfafaf7, { roughness: 0.65, emissive: 0x3a3936, emissiveIntensity: 1, side: THREE.DoubleSide });   // the counter: top, underside, both edges
      for (const [y, up] of [[0.64, true], [0.6, false]]) { const t = put(new THREE.Mesh(new THREE.RingGeometry(1.0, 1.45, 28, 1, a0 - Math.PI / 2, al), topM), dx, y, dz); t.rotation.x = up ? -Math.PI / 2 : Math.PI / 2; if (!up) t.rotation.z = Math.PI; }
      for (const r of [1.0, 1.45]) put(cyl(r, r, 0.04, topM, 28, true, a0, al), dx, 0.62, dz);
      for (const a of [a0, a0 + al]) {   // close the two ends of the curve
        put(box(0.03, 0.6, 0.38, dm), dx + Math.sin(a) * 1.225, 0.3, dz + Math.cos(a) * 1.225).rotation.y = a;
        put(box(0.03, 0.04, 0.47, topM), dx + Math.sin(a) * 1.225, 0.62, dz + Math.cos(a) * 1.225).rotation.y = a;
      } }
    // the full York University logo on the front of the desk: YORK, the red square with the white U, UNIVERSITÉ / UNIVERSITY
    const logo = canvasTex(1024, 1024, (g, w, h) => {   // drawn large so it stays crisp; off-white paper, deeper red, near-black ink
      g.fillStyle = '#ebe7df'; g.fillRect(0, 0, w, h);
      g.save(); g.scale(w / 300, h / 300);
      const red = '#c8102e', ink = '#111111';
      g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.font = '400 46px Georgia, "Times New Roman", serif'; if ('letterSpacing' in g) g.letterSpacing = '4px';
      g.fillText('YORK', 152, 76);
      g.fillStyle = red; g.fillRect(80, 94, 142, 132);
      g.strokeStyle = '#ebe7df'; g.lineWidth = 24; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(157, 92); g.lineTo(157, 178); g.arc(178, 178, 21, Math.PI, 0, true); g.lineTo(199, 92); g.stroke();
      g.fillStyle = ink; g.font = '500 15px Archivo, Arial, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '3px';
      g.fillText('UNIVERSITÉ', 152, 250);
      g.fillStyle = red; g.fillRect(80, 256, 142, 1.6);
      g.fillStyle = ink; g.fillText('UNIVERSITY', 152, 276);
      g.restore();
    });
    logo.anisotropy = renderer.capabilities.getMaxAnisotropy();
    put(new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map: logo, color: new THREE.Color(0.5, 0.5, 0.5), toneMapped: false })), dx, 0.32, dz + 1.415);
    { // a monitor on the counter, facing the person behind the desk, showing the university's welcome page
      const scrTex = canvasTex(256, 160, (g, w, h) => {
        g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#c8102e'; g.fillRect(0, 0, w, 26); g.fillRect(14, 40, 34, 34);
        g.fillStyle = '#fff'; g.font = '700 15px Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('York University', 10, 14);
        g.font = '800 26px Arial, sans-serif'; g.fillText('U', 22, 58);
        g.fillStyle = '#222'; g.font = '700 16px Arial, sans-serif'; g.fillText('Welcome to Vari Hall', 58, 50);
        g.fillStyle = '#666'; g.font = '12px Arial, sans-serif'; g.fillText('Student services desk', 58, 68);
        g.fillStyle = '#d8d4cc'; for (let i = 0; i < 4; i++) g.fillRect(14, 88 + i * 16, 150 - i * 22, 8);
        g.fillStyle = '#c8102e'; g.fillRect(180, 118, 62, 24); g.fillStyle = '#fff'; g.font = '700 12px Arial, sans-serif'; g.fillText('Check in', 186, 130);
      });
      const ma = 0.32, mon = new THREE.Group(); mon.position.set(dx + Math.sin(ma) * 1.22, 0.64, dz + Math.cos(ma) * 1.22); mon.rotation.y = ma + Math.PI; scene.add(mon);
      const body = M(0x1a1b20, { roughness: 0.5 });
      put(box(0.16, 0.012, 0.11, body), 0, 0.006, 0, mon);                     // base
      put(box(0.03, 0.09, 0.02, body), 0, 0.05, -0.02, mon);                   // neck
      put(box(0.38, 0.25, 0.025, body), 0, 0.2, 0, mon);                       // bezel
      put(new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.22), new THREE.MeshBasicMaterial({ map: scrTex, color: new THREE.Color(1.15, 1.15, 1.15) })), 0, 0.2, 0.0135, mon).userData.noCast = true;
      put(box(0.3, 0.012, 0.1, body), 0.02, 0.006, 0.16, mon);                 // keyboard
    }
    const wood = M(0xa8743f, { roughness: 0.6, emissive: 0x2a1808, emissiveIntensity: 1 });
    for (const [bx, bz, a] of VH_BENCHES) { const b = put(box(1.3, 0.12, 0.45, wood), bx, 0.42, bz); b.rotation.y = a; put(box(0.1, 0.38, 0.36, M(0x2a2c31)), bx, 0.19, bz).rotation.y = a; }
    // two ring balconies round the rotunda for the upper floors, with glass rails and a lit edge underneath
    { const edge = M(0xb98a52, { roughness: 0.6, emissive: 0x2a1808, emissiveIntensity: 1, side: THREE.DoubleSide });
      const top = M(0xd8d2c6, { roughness: 0.5, emissive: 0x2c2924, emissiveIntensity: 1, side: THREE.DoubleSide });
      const under = M(0xf2efe9, { roughness: 0.9, emissive: 0x4a4740, emissiveIntensity: 1, side: THREE.DoubleSide });
      const rg = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.2, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide, depthWrite: false });
      for (const F of [VH_FLOORS[1], VH_FLOORS[2]]) {
        put(new THREE.Mesh(new THREE.RingGeometry(3.6, 4.97, 72), top), VH.x, F + 0.006, VH.z).rotation.x = -Math.PI / 2;   // a hair above the stairwell landings it meets, so the two floors don't flicker
        put(new THREE.Mesh(new THREE.RingGeometry(3.6, 4.97, 72), under), VH.x, F - 0.156, VH.z).rotation.x = Math.PI / 2;
        put(cyl(3.6, 3.6, 0.15, edge, 72, true), VH.x, F - 0.075, VH.z);
        put(cyl(3.62, 3.62, 0.92, rg, 72, true), VH.x, F + 0.46, VH.z).userData.noCast = true;
        put(new THREE.Mesh(new THREE.TorusGeometry(3.62, 0.03, 4, 72), M(0x39414c, { roughness: 0.5 })), VH.x, F + 0.95, VH.z).rotation.x = Math.PI / 2;
        put(new THREE.Mesh(new THREE.TorusGeometry(3.72, 0.025, 4, 72), glow(0xffe2b8, 1.8)), VH.x, F - 0.17, VH.z).rotation.x = Math.PI / 2;
      }
    }
    plB(0xffe2bd, 38, 12, VH.x, 5.5, VH.z);   // the hall's own light (baked)
  }
  plB(0xffd9a8, 26, 26, VH.x, 6, VH.z + 16);   // warm light on the plaza (baked), set well back so it washes the front evenly instead of a bright spot on the rotunda
  // the York U mark over the entrance: just the red square with the white U rising out of its top edge, in a thin white border
  const yorkLogo = canvasTex(512, 512, (g, w, h) => {   // drawn large so it stays crisp; off-white border, deeper red
    const pad = 68, k = (w - 2 * pad) / 142;
    g.fillStyle = '#ebe7df'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c8102e'; g.fillRect(pad, pad, w - 2 * pad, h - 2 * pad);
    g.save(); g.beginPath(); g.rect(pad, pad, w - 2 * pad, h - 2 * pad); g.clip();
    g.translate(pad, pad); g.scale(k, k); g.translate(-80, -94);          // same U as the full logo's, on its 300 grid
    g.strokeStyle = '#ebe7df'; g.lineWidth = 24; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(157, 80); g.lineTo(157, 178); g.arc(178, 178, 21, Math.PI, 0, true); g.lineTo(199, 80); g.stroke();
    g.restore();
  });
  yorkLogo.anisotropy = renderer.capabilities.getMaxAnisotropy();
  { const ly = VH.H - 0.15, lz = VH.z + 5.4;                             // on the portal's top band, a little dimmer than the stone
    put(box(0.6, 0.6, 0.06, M(0x2b2d33, { roughness: 0.6 })), VH.x, ly, lz + 0.03);
    put(new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), new THREE.MeshBasicMaterial({ map: yorkLogo, color: new THREE.Color(0.45, 0.45, 0.45), toneMapped: false })), VH.x, ly, lz + 0.065); }
  // a Canadian flag on a tall pole between the fountain and the island's front edge
  { const pole = M(0xd9dce1, { metalness: 0.8, roughness: 0.3 });
    put(cyl(0.05, 0.07, 7.2, pole, 10), VH_FLAG[0], 3.6, VH_FLAG[1]);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), M(0xd8b24a, { metalness: 0.8, roughness: 0.3 })), VH_FLAG[0], 7.25, VH_FLAG[1]);
    put(cyl(0.35, 0.4, 0.2, M(0x8f8b85, { roughness: 0.9 }), 16), VH_FLAG[0], 0.1, VH_FLAG[1]);
    const flagTex = canvasTex(256, 128, (g, w, h) => {
      g.fillStyle = '#d52b1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(64, 0, 128, h);
      const R = [[0, -1], [0.12, -0.78], [0.27, -0.85], [0.22, -0.42], [0.42, -0.6], [0.48, -0.47], [0.7, -0.54], [0.62, -0.3], [0.75, -0.22], [0.42, 0.06], [0.48, 0.2], [0.09, 0.15], [0.05, 0.52]];
      const pts = [...R, ...R.slice().reverse().map(([x, y]) => [-x, y])];
      g.fillStyle = '#d52b1e'; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](128 + x * 50, 76 + y * 50)); g.closePath(); g.fill();
    });
    const geo = new THREE.PlaneGeometry(2.0, 1.0, 16, 4); geo.translate(1.0, 0, 0);
    const flag = put(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.8, emissive: 0xffffff, emissiveMap: flagTex, emissiveIntensity: 0.25 })), VH_FLAG[0] + 0.06, 6.55, VH_FLAG[1]);
    flag.userData.noCast = true; flag.userData.base = geo.attributes.position.array.slice(); vhFlag = flag;
  }
}
// the floor plan inside: the rotunda, its doorway, the two openings, the stairwells, the doors into the wings, corridors and classrooms
function vhInside(x, z) {
  const dx = x - VH.x, dz = z - VH.z, r = Math.hypot(dx, dz), ax = Math.abs(dx);
  if (r < VH.R - 0.45) return 'rot';
  if (ax < 0.75 && dz > 4 && dz < 5.6) return 'door';
  if (ax < 0.7 && dz < -4.4 && dz > -5.8) return 'bdoor';
  if (Math.abs(dz) < 0.85 && ax > 4.4 && ax < 5.7) return 'gap';
  if (ax > 4.75 && ax < 8.95 && dz > -3.75 && dz < 2.75 && r > VH.R + 0.2) return 'atr';
  if (ax >= 8.95 && ax < 9.5 && Math.abs(dz) < 0.75) return 'wdoor';
  if (ax >= 9.5 && ax < 10.85 && dz > -12.7 && dz < 4.7) return 'corr';
  if (ax >= 10.85 && ax < 11.3 && ((dz > 2.5 && dz < 3.4) || (dz > -10.5 && dz < -9.6))) return 'rdoor';
  if (ax >= 11.3 && ax < 17.2 && dz > -12.7 && dz < 4.7) return 'room';
  return '';
}
// the stair house on a wing roof, where the corridor's rules still hold at roof height
const vhUpCore = (ax, dz) => ax >= 9.5 && ax < 10.85 && dz > VH_UP.l0 && dz < VH_UP.hf;
function vhRoofFree(ax, dz) {   // can you stand here on a wing roof: inside the parapets, clear of the stair house (but its doorway) and the roof units
  if (!(ax > 9.8 && ax < 17.1 && dz > -12.6 && dz < 4.6)) return false;
  if (ax < 11.4 && dz > VH_UP.l0 - 0.4 && dz < VH_UP.hf + 0.4) return ax > 10.8 && dz > VH_UP.door[0] + 0.15 && dz < VH_UP.door[1] - 0.15;
  if (ax > 12.95 && ax < 15.65 && dz > -9.45 && dz < -7.35) return false;
  return !(ax > 10.75 && ax < 12.05 && dz > 0.75 && dz < 2.05);
}
const vhOnRoof = (x, z) => { const ax = Math.abs(x - VH.x), dz = z - VH.z; return walk.y > 7.1 && ax > 9 && ax < 18 && dz > -13.5 && dz < 5.5 && !vhUpCore(ax, dz); };
// every floor surface at a point inside (null outside): ground, balconies, landings, stair steps, upper floors, the wing roofs
function vhSurf(x, z) {
  const ins = vhInside(x, z), dx = x - VH.x, dz = z - VH.z, ax = Math.abs(dx), F = VH_FLOORS, R = VH_RISE, hs = [];
  const roof = vhRoofFree(ax, dz);
  if (!ins) return roof ? [VH_UP.y] : null;
  if (roof) hs.push(VH_UP.y);
  if (ins === 'atr') {
    if (!(dz < -1.2 && ax > 4.95)) hs.push(0);
    if (Math.abs(dz) < 1.2) hs.push(F[1], F[2]);
    for (const b of [F[0], F[1]]) {
      if (dz > -3.2 && dz <= -1.2) {
        if (ax >= 4.95 && ax < 6.8) hs.push(b + R * Math.floor(clamp((-1.2 - dz) / 2, 0, 0.999) * 7) / 7);        // first flight, up toward the back
        else if (ax > 7.0) hs.push(b + R + R * Math.floor(clamp((dz + 3.2) / 2, 0, 0.999) * 7) / 7);           // second flight, back up to the landing
      } else if (dz <= -3.2 && ax >= 4.95) hs.push(b + R);                                                     // half landing
    }
    return hs;
  }
  hs.push(0);
  if (ins === 'rot' ? Math.hypot(dx, dz) > 3.6 : ins !== 'door' && ins !== 'bdoor') hs.push(F[1], F[2]);
  if (ins === 'corr') { const U = VH_UP;
    if (dz > U.s1 && dz <= U.s0) hs.push(F[2] + 2.8 * Math.floor(clamp((U.s0 - dz) / (U.n * U.sd), 0, 0.999) * U.n) / U.n);   // the roof stair
    else if (dz > U.l0 && dz <= U.s1) hs.push(U.y); }                                                                        // its landing
  return hs;
}
function vhPick(hs) {   // the floor you're on: the highest one within a step of your feet
  let best = -1, lo = 1e9;
  for (const h of hs) { if (h <= walk.y + 0.75 && h > best) best = h; if (h < lo) lo = h; }
  return best >= 0 ? best : lo;
}
function vhBlocked(x, z) {   // the buildings, the lawns and the fountain on the York University island
  if (x < -43 || x > -3 || z < -60 || z > -24) return false;
  const dx = x - VH.x, dz = z - VH.z, ax = Math.abs(dx), ins = vhInside(x, z);
  if (vhOnRoof(x, z)) return !vhRoofFree(ax, dz);                                       // up on a wing roof: the parapets, the stair house and the roof units
  if (ins) {
    const hs = vhSurf(x, z); if (!hs.length) return true;
    const h = vhPick(hs);
    if (h < walk.y - 0.6) return true;                                                   // no stepping off a balcony, a landing or a stair
    if (ins === 'corr' && dz > VH_UP.s1 && dz <= VH_UP.s0 && h === VH_FLOORS[2] && walk.y < 4.9 && dz < VH_UP.s0 - VH_UP.sd * 2) return true;   // the roof stair, walked into from behind
    if (VH_PROFS.some(([px, pz, F]) => Math.abs(F - h) < 1 && Math.hypot(x - px, z - pz) < 0.38)) return true;   // a professor in your way
    if (ins === 'door') return dz > 5.15 && vhDoor.k < 0.7;                              // the sliding doors
    if (ins === 'bdoor') return dz < -5.05 && vhBack.k < 0.7;                           // the back doors
    if (h < 1) {
      { const ddx = x - VH_DESK[0], ddz = z - VH_DESK[1], dd = Math.hypot(ddx, ddz);   // reception desk: only the curved counter, so you can walk round behind it
        if (dd > 0.72 && dd < 1.72 && Math.abs(Math.atan2(ddx, ddz)) < 1.28) return true; }
      if (VH_BENCHES.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < 0.75)) return true;
    }
    return ins === 'room' && VH_DESKS.some(([u0, u1, z0, z1]) => ax > u0 && ax < u1 && dz > z0 && dz < z1);
  }
  if (Math.hypot(dx, dz) < VH.R + 0.3) return true;
  if (ax < 2.1 && dz > 0 && dz < 5.6) return true;                                      // portal
  if (ax > 4.4 && ax < 9.1 && dz > -4.3 && dz < 3.2) return true;                       // stairwells
  if (ax >= 9.1 && ax < 17.9 && dz > -13.4 && dz < 5.4) return true;                    // classroom wings, out to their thicker walls
  if (vhLawn(x, z)) {   // the lawns are walkable; only what grows on them is in the way
    const bx = ax - 5.25, sx = Math.sign(dx) || 1, tbx = dx - sx * 5.25;   // trees aren't mirrored side to side; the beds are
    if (dz < -4.0) {   // the back garden
      if (dz < -13.1 || ax > 8.6 || (ax > 2.9 && dz > -4.75)) return true;                                     // hedges
      if ([[-2.3, -11.6], [2.3, -11.6], [2.3, -7.0]].some(([tx, tz]) => Math.hypot(tbx - tx, dz - tz) < 0.7)) return true;   // trees
      if (Math.hypot(bx, dz + 9.2) < 0.95 || Math.hypot(bx + 1.6, dz + 6.4) < 0.95) return true;              // flower beds
    } else for (let i = 0; i < 3; i++) if (Math.hypot(dx - sx * 9.1 - (i - 1) * 3.2, z + 32.75 - (i % 2 ? 2.4 : -2.4)) < 0.85) return true;   // the willows
  }
  if (Math.hypot(x - VH_FLAG[0], z - VH_FLAG[1]) < 0.45) return true;                  // flagpole
  if (VH_POSTS.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.3)) return true;      // garden lamp posts
  return Math.hypot(x - VH_FT.x, z - VH_FT.z) < 2.65;                                   // fountain
}
function vhLawn(x, z) {   // on one of Vari Hall's lawns: the two in front, and the two in the back garden
  const dx = x - VH.x, dz = z - VH.z, ax = Math.abs(dx);
  if (ax > 4.2 && ax < 14 && z > -38.25 && z < -27.25) return true;
  return ax < 8.9 && ((ax > 1.6 && dz > -13.5 && dz < -5.6) || (ax > 3.0 && dz >= -5.6 && dz < -4.4));
}
function vhSolid(x, z, y) {   // is this point within Vari Hall's walls (a little margin round them), below its roofs
  const dx = x - VH.x, dz = z - VH.z, ax = Math.abs(dx), m = 0.3;
  if (Math.hypot(dx, dz) < VH.R + m) return y < VH.H + 1.6;
  if (y > (ax > 9 ? 8.2 : 7.6)) return false;   // the wings' parapets stand higher
  return (ax < 2.1 + m && dz > 0 && dz < 5.6 + m) || (ax > 4.4 - m && ax < 9.1 && dz > -4.3 - m && dz < 3.2 + m)
    || (ax >= 9.1 && ax < 17.9 + m && dz > -13.4 - m && dz < 5.4 + m) || (ax < 0.7 + m && dz < -4.4 && dz > -5.8 - m);
}
function vhCeiling(x, z) {   // 0 outside the building; otherwise the underside of the next floor up, or the roof
  if (vhOnRoof(x, z)) return 0;   // out on a wing roof: open sky
  const hs = vhSurf(x, z); if (!hs) return 0;
  const ins = vhInside(x, z), ax = Math.abs(x - VH.x), dz = z - VH.z;
  let c = ins === 'rot' ? VH.H + 0.95 : ins === 'door' ? 2.3 : ins === 'bdoor' ? BACK_H : ins === 'gap' ? 6.5 : ins === 'atr' ? 7.05
    : ins === 'corr' && vhUpCore(ax, dz) && walk.y > VH_FLOORS[2] + 0.1 ? 9.8 : 7.25;   // up the roof stair, under the stair house's lid
  for (const h of hs) if (h > walk.y + 0.4 && h - 0.15 < c) c = h - 0.15;
  return c;
}
function vhDoorStep(dt) {
  const p = walker.position, near = walk.on && Math.hypot(p.x - VH.x, (p.z - VH.z - 5.4) * 1.3) < 2.8;
  vhDoor.k += ((near ? 1 : 0) - vhDoor.k) * (1 - Math.exp(-dt * 5));
  for (const g of vhDoor.panels) g.position.x = g.userData.home + g.userData.dir * 0.92 * vhDoor.k;
  const nearB = walk.on && walk.y < 1 && Math.hypot(p.x - VH.x, (p.z - VH.z + 5.2) * 1.3) < 2.4;   // the back doors to the garden
  vhBack.k += ((nearB ? 1 : 0) - vhBack.k) * (1 - Math.exp(-dt * 5));
  for (const g of vhBack.panels) g.position.x = g.userData.home + g.userData.dir * 0.8 * vhBack.k;
}

/* ---------- Vari Hall classes: students at the desks and a professor at the board, built and added only when you're near ---------- */
const vhClass = new Map();
const PPL = (() => {
  const mk = (cs, o) => cs.map(c => M(c, o));
  return {
    skins: mk([0xf1c9a5, 0xe0ac86, 0xc68a62, 0x9c6a45, 0x6e4a33, 0xf5d6bc], { roughness: 0.8 }),
    tops: [0x2f6fd8, 0xd2352c, 0x2e8b57, 0xe8a33a, 0x6b4fa0, 0x1f2f52, 0xe7e2d8, 0x3a3e45, 0xc04d7a, 0x2aa6a0, 0xb3261e].map(c => M(c, { roughness: 0.85, emissive: c, emissiveIntensity: 0.1 })),
    hairs: mk([0x1a1410, 0x3a2416, 0x6b4423, 0xc9a35a, 0x0f0f12, 0x8a3b1e], { roughness: 0.9 }),
    pants: mk([0x23262e, 0x2c3e66, 0x4a4036, 0x1d1f24, 0x5a6b80], { roughness: 0.85 }),
    shoe: M(0x15161a), white: M(0xf4f2ec, { roughness: 0.7 }), grey: M(0xc9c6c0, { roughness: 0.9 }),
    tweed: M(0x6e5a44, { roughness: 0.9, emissive: 0x6e5a44, emissiveIntensity: 0.1 }), navy: M(0x22314f, { roughness: 0.85, emissive: 0x22314f, emissiveIntensity: 0.1 }),
    lap: M(0x8d929a, { metalness: 0.5, roughness: 0.4 }), screen: glow(0xbfe0ff, 1.25), marker: M(0x1d4fa8), page: M(0xfbfaf5, { roughness: 0.9, emissive: 0x3a3a36, emissiveIntensity: 1 })
  };
})();
const pick = a => a[Math.floor(Math.random() * a.length)];
function vhHead(skin, hair, long, r) {   // a head with hair and eyes, facing +z
  const head = new THREE.Group();
  put(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), skin), 0, 0, 0, head).scale.y = 1.1;
  if (hair) put(new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), hair), 0, r * 0.18, -r * 0.08, head);
  if (long) put(box(r * 1.9, r * 1.9, r * 0.6, hair), 0, -r * 0.6, -r * 0.75, head);
  for (const ex of [-0.38, 0.38]) put(new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 6, 4), PPL.shoe), ex * r, r * 0.2, r * 0.95, head);
  return head;
}
function vhStudent(x, F, z, ry) {   // a student sitting on the chair whose seat centre is at x, F, z, facing ry (local +z toward the desk)
  const P = PPL, st = new THREE.Group(), skin = pick(P.skins), top = pick(P.tops), pt = pick(P.pants);
  for (const sx of [-0.085, 0.085]) {
    put(box(0.13, 0.12, 0.42, pt), sx, 0.52, 0.14, st);       // thigh along the seat
    put(box(0.12, 0.46, 0.12, pt), sx, 0.27, 0.33, st);       // shin
    put(box(0.12, 0.06, 0.2, P.shoe), sx, 0.03, 0.39, st);
  }
  const body = new THREE.Group(); body.position.set(0, 0.5, -0.05); st.add(body);   // pivots at the hips, so the student can lean
  put(box(0.34, 0.42, 0.2, top), 0, 0.22, 0, body);
  put(cyl(0.045, 0.045, 0.07, skin, 8), 0, 0.46, 0, body);
  const head = vhHead(skin, pick(P.hairs), Math.random() < 0.45, 0.105); head.position.set(0, 0.58, 0.01); body.add(head);
  const arm = sd => { const a = new THREE.Group(); a.position.set(sd * 0.215, 0.4, 0); body.add(a); put(box(0.09, 0.36, 0.1, top), 0, -0.17, 0, a); put(new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), skin), 0, -0.37, 0, a); a.rotation.x = -1.25; return a; };
  const armL = arm(-1), armR = arm(1);
  const laptop = Math.random() < 0.5;
  if (laptop) {   // a laptop open on the desk, its screen glowing back at the student
    put(box(0.32, 0.018, 0.22, P.lap), 0, 0.775, 0.5, st);
    const sc = put(new THREE.Group(), 0, 0.785, 0.61, st); sc.rotation.x = 0.28;
    put(box(0.32, 0.21, 0.012, P.lap), 0, 0.105, 0, sc); put(box(0.29, 0.18, 0.002, P.screen), 0, 0.105, -0.008, sc);
  } else {        // a notebook and a pen
    put(box(0.26, 0.012, 0.2, P.page), 0.03, 0.772, 0.45, st).rotation.y = (Math.random() - 0.5) * 0.4;
    put(box(0.01, 0.01, 0.13, P.marker), 0.12, 0.783, 0.43, st).rotation.y = 0.5;
  }
  st.traverse(o => { o.userData.noCast = true; });
  st.rotation.y = ry; st.position.set(x, F, z);
  return { st, body, head, armL, armR, laptop, ph: Math.random() * 6.28, raise: 0 };
}
function vhProfessor() {   // a professor in a jacket, with glasses and a marker, facing +z
  const P = PPL, c = new THREE.Group(), skin = pick(P.skins), coat = Math.random() < 0.5 ? P.tweed : P.navy;
  const legs = [-1, 1].map(sd => { const l = new THREE.Group(); l.position.set(sd * 0.09, 0.86, 0); c.add(l); put(box(0.14, 0.84, 0.15, P.pants[0]), 0, -0.42, 0, l); put(box(0.14, 0.06, 0.24, P.shoe), 0, -0.83, 0.04, l); return l; });
  put(box(0.4, 0.54, 0.24, coat), 0, 1.13, 0, c);
  put(box(0.13, 0.36, 0.02, P.white), 0, 1.2, 0.125, c);
  put(cyl(0.05, 0.05, 0.08, skin, 8), 0, 1.43, 0, c);
  const head = vhHead(skin, Math.random() < 0.6 ? P.grey : pick(P.hairs), false, 0.12); head.position.set(0, 1.57, 0); c.add(head);
  put(box(0.17, 0.035, 0.012, P.shoe), 0, 0.025, 0.125, head);   // glasses
  const arm = sd => { const a = new THREE.Group(); a.position.set(sd * 0.25, 1.36, 0); c.add(a); put(box(0.1, 0.5, 0.11, coat), 0, -0.25, 0, a); put(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), skin), 0, -0.53, 0, a); return a; };
  const armL = arm(-1), armR = arm(1);
  put(box(0.025, 0.025, 0.13, P.marker), 0, -0.56, 0.05, armR);
  c.traverse(o => { o.userData.noCast = true; });
  return { c, head, legs, armL, armR };
}
// the classrooms' own light is baked into the still walls and floors, which can't reach the people in them, so they light themselves a
// little: a copy of each material with a quarter of its own colour added as glow, kept per material so the rooms still share them
function vhLitMat(m) {   // a function, not a const, as the desks are made further up the file
  if (!m.isMeshStandardMaterial) return m;
  const cache = vhLitMat.cache || (vhLitMat.cache = new Map());
  let c = cache.get(m); if (c) return c;
  c = m.clone(); c.emissive = m.emissive.clone().multiplyScalar(m.emissiveIntensity).add(m.color.clone().multiplyScalar(0.25)); c.emissiveIntensity = 1;
  cache.set(m, c); return c;
}
function vhBuildClass(s, F) {
  const g = new THREE.Group(), WX = u => VH.x + s * u, WZ = dz => VH.z + dz, studs = [];
  for (const r of VH_ROWS) for (const u of VH_COLS) {
    if (Math.random() < 0.25) continue;   // a few empty seats
    const S = vhStudent(WX(u), F, WZ(r + 0.52), Math.PI); g.add(S.st); studs.push(S);
  }
  const pr = vhProfessor(); g.add(pr.c);
  g.traverse(o => { if (o.isMesh) o.material = vhLitMat(o.material); });
  return { g, s, F, studs, pr, u: 14.25, tu: 14.25, face: 0, mode: 'talk', timer: 2, legs: 0, hand: -1, handT: 4 + Math.random() * 4 };
}
function vhClassStep(t, dt) {
  VH_PROFS.length = 0;
  const p = walker.position, dx = p.x - VH.x, dz = p.z - VH.z, ax = Math.abs(dx);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const key = s * 10 + k, F = VH_FLOORS[k];
    const near = walk.on && Math.sign(dx) === s && ax > 8.4 && ax < 18.5 && dz > -14 && dz < 6 && Math.abs(walk.y - F) < 1.3;   // on this floor of this wing, or at its door
    let R = vhClass.get(key);
    if (near && !R) { R = vhBuildClass(s, F); vhClass.set(key, R); }
    if (!R) continue;
    if (near !== (R.g.parent === scene)) near ? scene.add(R.g) : scene.remove(R.g);
    if (!near) continue;
    // the students: look between the board and their desks, type or write, and now and then one puts a hand up
    R.handT -= dt; if (R.handT < 0) { R.hand = R.hand < 0 && R.studs.length ? Math.floor(Math.random() * R.studs.length) : -1; R.handT = R.hand < 0 ? 5 + Math.random() * 6 : 3 + Math.random() * 2; }
    R.studs.forEach((S, i) => {
      const lookUp = Math.sin(t * 0.5 + S.ph) > 0.2;
      S.head.rotation.x += ((lookUp ? -0.05 : 0.45) - S.head.rotation.x) * Math.min(1, dt * 4);
      S.head.rotation.y = Math.sin(t * 0.3 + S.ph * 2) * 0.2;
      S.body.rotation.x = 0.08 + Math.sin(t * 0.6 + S.ph) * 0.03;
      S.raise += ((i === R.hand ? 1 : 0) - S.raise) * Math.min(1, dt * 5);
      const busy = lookUp ? 0 : S.laptop ? Math.sin(t * 14 + S.ph) * 0.05 : Math.sin(t * 8 + S.ph) * 0.07;
      S.armL.rotation.x = -1.25 - busy;
      S.armR.rotation.x = -1.25 + busy + S.raise * (-1.7 + Math.sin(t * 3) * 0.08);
    });
    // the professor: talks to the class while pacing the front, gestures, and turns to write on the board
    const P = R.pr; R.timer -= dt;
    if (R.timer <= 0) {
      if (R.mode === 'talk' && Math.random() < 0.35) { R.mode = 'write'; R.tu = 13.2 + Math.random() * 2.1; R.timer = 5 + Math.random() * 3; }
      else { R.mode = 'talk'; R.tu = 12.4 + Math.random() * 3.7; R.timer = 3 + Math.random() * 3; }
    }
    const du = R.tu - R.u, step = Math.sign(du) * Math.min(Math.abs(du), 0.55 * dt), moving = Math.abs(du) > 0.02;
    R.u += step;
    const wantFace = moving ? (s * Math.sign(du) > 0 ? Math.PI / 2 : -Math.PI / 2) : R.mode === 'write' ? Math.PI : 0;
    let dA = wantFace - R.face; dA = Math.atan2(Math.sin(dA), Math.cos(dA)); R.face += dA * Math.min(1, dt * 6);
    R.legs = moving ? R.legs + dt * 7 : R.legs * 0.85;
    const sw = moving ? Math.sin(R.legs) * 0.45 : 0;
    P.legs[0].rotation.x = sw; P.legs[1].rotation.x = -sw;
    const writing = !moving && R.mode === 'write', talking = !moving && R.mode === 'talk';
    P.armL.rotation.x = moving ? -sw * 0.6 : talking ? -0.5 - Math.max(0, Math.sin(t * 2.3)) * 0.5 : -0.1;
    P.armR.rotation.x = moving ? sw * 0.6 : writing ? -2.3 + Math.sin(t * 7) * 0.12 : talking ? -0.35 - Math.max(0, Math.sin(t * 1.7 + 1)) * 0.6 : -0.1;
    P.armR.rotation.z = writing ? Math.sin(t * 2.5) * 0.25 : 0;
    P.head.rotation.y = talking ? Math.sin(t * 0.7) * 0.4 : 0;
    const x = VH.x + s * R.u, z = VH.z - 12.15;
    P.c.position.set(x, F, z); P.c.rotation.y = R.face;
    VH_PROFS.push([x, z, F]);
  }
}

/* ---------- the little twin ---------- */
// a short, round one-seater with one straight wing and an engine on each side of it, in mint and cherry. Nose at +z; the body is scaled
// 1.5 below, and the wheels' bottoms sit 0.75 under its centre, as the tour expects.
const plane = new THREE.Group(), body = new THREE.Group();
const PLANE_PAL = { body: 0x8fe3c8, accent: 0xe8434f, trim: 0xfff3dc, dark: 0x2a2a30, jacket: 0x7a4a2a };   // mint, cherry, cream
const yel = M(PLANE_PAL.body, { roughness: 0.5 }), pr = M(PLANE_PAL.accent, { roughness: 0.5 }), cream = M(PLANE_PAL.trim, { roughness: 0.55 }), dk = M(PLANE_PAL.dark, { roughness: 0.6 });
const along = o => { o.rotation.x = Math.PI / 2; return o; };   // a cylinder turned to lie nose to tail
put(along(cyl(0.38, 0.38, 0.48, yel, 8)), 0, 0, 0.31, body);                            // the round middle, in front of the cockpit
// the cockpit: the middle's two top faces are left out there, so there is a hole to sit in. The piece is drawn on both sides, so its inside
// shows in the body's colour; its ends are closed by the round middle's back face and the tail cone's front face, which match it exactly.
// It is 6 of the middle's 8 sides (an eighth of a turn each), so its corners land on the same corners as the pieces in front and behind.
put(along(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.38, 6, 1, true, Math.PI * 1.25, Math.PI * 1.5), M(PLANE_PAL.body, { roughness: 0.5, side: THREE.DoubleSide }))), 0, 0, -0.12, body);
put(box(0.3, 0.34, 0.05, pr), 0, 0.12, -0.28, body);                                   // the seat back, in cherry
put(along(cyl(0.24, 0.38, 0.28, yel, 8)), 0, 0, 0.69, body);                            // the snub nose
put(along(cyl(0.1, 0.24, 0.08, cream, 8)), 0, 0, 0.87, body);                           // its cream tip
{ const g = new THREE.CylinderGeometry(0.38, 0.13, 0.89, 8), pa = g.attributes.position;   // the tail cone, a little up-swept: its front ring is the
  for (let i = 0; i < pa.count; i++) pa.setZ(i, pa.getZ(i) - 0.12 * (0.5 - pa.getY(i) / 0.89));   // middle's own, so they meet with no gap
  g.computeVertexNormals(); put(along(new THREE.Mesh(g, yel)), 0, 0, -0.755, body); }
{ const bub = put(new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.32, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })), 0, 0.27, -0.12, body);
  bub.scale.set(1.15, 0.95, 1.45); bub.renderOrder = 1; }                               // the bubble canopy, over the hole
{ const rim = put(cyl(0.272, 0.272, 0.1, M(PLANE_PAL.trim, { roughness: 0.55, side: THREE.DoubleSide }), 10, true), 0, 0.23, -0.12, body); rim.scale.set(1.15, 1, 1.45); }   // its cream rim, a band seen from both sides
const pilot = new THREE.Group(); put(pilot, 0, 0.36, -0.2, body);                       // one pilot, one seat: round head, leather cap, goggles
put(new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), M(0xf1c7a3)), 0, 0, 0, pilot);
put(new THREE.Mesh(new THREE.SphereGeometry(0.118, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), M(PLANE_PAL.jacket)), 0, 0.015, -0.005, pilot);
put(box(0.24, 0.2, 0.15, M(PLANE_PAL.jacket, { roughness: 0.8 })), 0, -0.2, -0.02, pilot);   // shoulders in a flying jacket
put(box(0.2, 0.045, 0.04, M(0x8fd4ff, { roughness: 0.2 })), 0, 0.03, 0.1, pilot);
// the wing: straight, thick, with round tips; cherry in the middle and cream at each end. The pieces butt end to end and never overlap,
// so no two faces share a plane (that flickered): a cherry centre, a cream end, and a half-round cream tip.
const halfRound = (r, h, m, sx, seg) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg, 1, false, sx > 0 ? 0 : Math.PI, Math.PI), m);
put(box(2.08, 0.09, 0.56, pr), 0, -0.08, 0.12, body);
for (const sx of [-1, 1]) { put(box(0.31, 0.09, 0.56, cream), sx * 1.195, -0.08, 0.12, body); put(halfRound(0.28, 0.09, cream, sx, 5), sx * 1.35, -0.08, 0.12, body); }
// two engines on the wing, each a short round pod with a cream spinner and a two-bladed prop
const props = [];
for (const sx of [-1, 1]) {
  const x = sx * 0.8;
  put(along(cyl(0.17, 0.17, 0.5, yel, 8)), x, -0.06, 0.3, body);
  put(along(cyl(0.12, 0.17, 0.12, dk, 8)), x, -0.06, 0.61, body);                       // the dark intake ring
  put(along(cyl(0.17, 0.1, 0.22, yel, 8)), x, -0.06, -0.06, body);                     // the pod's tail
  put(along(cyl(0.02, 0.07, 0.12, cream, 8)), x, -0.06, 0.73, body);                     // spinner
  const pp = put(new THREE.Group(), x, -0.06, 0.7, body); props.push(pp);
  put(box(0.86, 0.07, 0.025, dk), 0, 0, 0, pp);
}
// a round tail: a stubby fin and a little stabiliser
{ const fin = put(box(0.06, 0.46, 0.34, pr), 0, 0.34, -1.08, body); fin.rotation.x = -0.25;
  put(cyl(0.17, 0.17, 0.06, pr, 10), 0, 0.55, -1.13, body).rotation.z = Math.PI / 2;
  put(box(1.0, 0.05, 0.3, pr), 0, 0.1, -1.1, body);
  for (const sx of [-1, 1]) put(halfRound(0.15, 0.05, cream, sx, 4), sx * 0.5, 0.1, -1.1, body); }   // cream half-round ends, butted on
// landing gear: a short leg and a fat wheel under each engine, and a tail wheel
{ const tyre = M(0x1a1a1a, { roughness: 0.9 });
  for (const sx of [-1, 1]) { put(box(0.05, 0.36, 0.05, dk), sx * 0.8, -0.38, 0.32, body); put(cyl(0.14, 0.14, 0.1, tyre, 10), sx * 0.8, -0.61, 0.32, body).rotation.z = Math.PI / 2;
    put(cyl(0.06, 0.06, 0.13, cream, 6), sx * 0.8, -0.61, 0.32, body).rotation.z = Math.PI / 2; }
  put(box(0.03, 0.18, 0.03, dk), 0, -0.17, -1.0, body); put(cyl(0.07, 0.07, 0.05, tyre, 8), 0, -0.25, -1.0, body).rotation.z = Math.PI / 2; }   // a stub of a tail leg
// on the ground it rests on its main wheels and tail wheel, nose up; the body tips about the main wheels' contact, and levels once the tail lifts
const SIT = { p: new THREE.Vector3(0, -1.125, 0.48), a: Math.atan2(1.125 - 0.32 * 1.5, 1.98) };   // the tail wheel's bottom is 0.32 under the centre
body.scale.setScalar(1.5); plane.add(body); scene.add(plane);

/* ---------- the plane's tour ---------- */
// It sits at the east end of Centre Island's runway facing west, takes off over the lake, swings north up the west side past
// City Hall and Vari Hall, across the north past the CN Tower, down the east side past the Rogers Centre, back west along the lake
// and round to land heading east, rolls out, taxis round the turning pad and waits a few seconds before going again.
const GEAR_Y = RWY.y + 1.13;   // the plane's centre with its wheels on the runway
const rwP = (u, v, y, sp, tag) => { const [x, z] = rwyW(u, v); return tag ? [x, z, y, sp, tag] : [x, z, y, sp]; };   // a tour point in the runway's frame
const TOUR_PTS = [   // [x, z, height (null: wheels on the runway), speed]
  // waiting on the turning pad at the east end facing west, a short take-off roll and the climb out over the lake to the west
  rwP(8.5, 0, null, 0), rwP(13, 0, null, 4.5), rwP(18, 0, null, 7.5), rwP(23, 0, null, 9.5), rwP(28, 0, 1.6, 11), rwP(36, 0, 3.8, 13), rwP(48, 0, 8, 14), rwP(62, 0, 12, 14),
  // a climbing right turn to the north, then up the west side past City Hall and Vari Hall
  [-38, 95, 16, 14], [-54, 80, 20, 14], [-58, 55, 24, 15], [-54, 30, 27, 15], [-48, 12, 30, 15], [-46, -30, 32, 14],
  // across the north past the CN Tower and down the east side past the Rogers Centre
  [-32, -78, 33, 14], [-2, -96, 35, 14], [26, -78, 36, 14], [44, -52, 34, 14], [44, -22, 32, 14], [48, 14, 30, 14],
  [78, 36, 27, 14], [98, 58, 24, 14], [106, 82, 21, 14],
  // round the east end, back west along the lake south of the runway, and a wide turn in to land heading east
  [112.5, 105, 19, 14], [104.5, 140, 17, 14], [76.5, 165, 16, 14], [36.5, 172, 15, 14], [-13.5, 170, 14, 14], [-63.5, 160, 13, 13],
  [-108.5, 145, 12, 12], [-133.5, 128, 11, 12], [-139.5, 108, 9.8, 11], [-123.5, 96.5, 9, 11], [-90, 96, 8.1, 11, 'final'],
  // a steep final approach over the approach lights, touching down at the west end
  [-70, 96, 7, 11], [-45, 96, 5.2, 10.5], [-20, 96, 3.6, 10], rwP(44.5, 0, 2.2, 9), rwP(31, 0, null, 8),
  // a short roll-out, then taxi round the turning pad back to the start
  rwP(25, 0, null, 5.5), rwP(19, 0, null, 3.8), rwP(14.5, 0, null, 3), rwP(11.25, 0, null, 2.6),
  rwP(8.8, 1.4, null, 2.5), rwP(6, 3.2, null, 2.5), rwP(3.4, 2.2, null, 2.5), rwP(2.9, -0.7, null, 2.5), rwP(4.8, -2.4, null, 2.5), rwP(7.1, -1.4, null, 2)];
const TOUR_FINAL = TOUR_PTS.findIndex(q => q[4] === 'final');   // from here on it is coming in to land
const TOUR = (() => {
  const n = TOUR_PTS.length, cur = new THREE.CatmullRomCurve3(TOUR_PTS.map(([x, z, y]) => new THREE.Vector3(x, y === null ? GEAR_Y : y, z)), true, 'centripetal');
  const N = 8000, pts = []; let s = 0, prev = null;
  for (let i = 0; i < N; i++) {
    const t = i / N, p = cur.getPoint(t), f = t * n, a = Math.floor(f) % n, b = (a + 1) % n, k = f - Math.floor(f), A = TOUR_PTS[a], B = TOUR_PTS[b];
    const ground = A[2] === null && B[2] === null;
    if (ground || p.y < GEAR_Y) p.y = GEAR_Y;
    if (prev) s += p.distanceTo(prev);
    pts.push({ p, s, v: A[3] + (B[3] - A[3]) * k * k * (3 - 2 * k), ground, seg: a });
    prev = p;
  }
  return { pts, L: s + pts[N - 1].p.distanceTo(pts[0].p) };
})();
const tour = { s: 0, hold: 3, v: 0, roll: 0, sit: 1, ground: true, seg: 0, label: '' }, TOUR_HOLD = 8;
const _ta = new THREE.Vector3(), _tb = new THREE.Vector3(), _tc = new THREE.Vector3();
function tourAt(s, out) {   // position on the tour at distance s, wrapping round; returns the sample just before it
  const R = TOUR.pts, L = TOUR.L; s = ((s % L) + L) % L;
  let lo = 0, hi = R.length - 1;
  if (s >= R[hi].s) { const a = R[hi], t = (s - a.s) / (L - a.s); out.lerpVectors(a.p, R[0].p, t); return a; }
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R[m].s <= s) lo = m; else hi = m; }
  const a = R[lo], b = R[hi]; out.lerpVectors(a.p, b.p, b.s > a.s ? (s - a.s) / (b.s - a.s) : 0); return a;
}
function tourStep(dt) {
  if (tour.hold > 0) { tour.hold -= dt; tour.v = 0; }
  else {
    const a = tourAt(tour.s, _tc);
    tour.v = Math.max(a.v, 1.2);
    tour.s += tour.v * dt;
    if (tour.s >= TOUR.L) { tour.s = 0; tour.hold = TOUR_HOLD; }
  }
  const a = tourAt(tour.s, plane.position);
  tour.ground = a.ground; tour.seg = a.seg;
  tourAt(tour.s + 1.5, _ta); tourAt(tour.s - 1.5, _tb);
  _tc.subVectors(_ta, _tb).normalize();
  const yaw = Math.atan2(_tc.x, _tc.z), pitch = -Math.asin(clamp(_tc.y, -1, 1));
  // bank into turns the way a real plane does: steeper the faster and tighter it turns; level on the ground
  tourAt(tour.s + 4, _ta); tourAt(tour.s + 7, _tb);
  const yaw2 = Math.atan2(_tb.x - _ta.x, _tb.z - _ta.z); let dy = yaw2 - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  const rate = dy / 5.5 * Math.max(tour.v, 6);
  const want = tour.ground ? 0 : clamp(-Math.atan(rate * Math.max(tour.v, 6) / 9.8) * 1.2, -0.75, 0.75);
  tour.roll += (want - tour.roll) * (1 - Math.exp(-dt * 2.5));
  plane.quaternion.setFromEuler(euler.set(pitch, yaw, tour.roll, 'YXZ'));
  // tail down while it sits or rolls slowly, up once it has speed: the body tips nose-up about the main wheels
  const sitW = tour.ground ? clamp((6 - tour.v) / 3, 0, 1) : 0;
  tour.sit += (sitW - tour.sit) * (1 - Math.exp(-dt * 3));
  body.rotation.x = -SIT.a * tour.sit;
  body.position.copy(SIT.p).sub(_ta.copy(SIT.p).applyEuler(body.rotation));
  tour.label = tour.hold > 0 ? 'Waiting on the runway' : tour.ground ? (tour.seg < TOUR_FINAL ? 'Taking off' : tour.v > 3.5 ? 'Landing' : 'Taxiing')
    : tour.seg >= TOUR_FINAL - 1 ? 'Coming in to land' : tour.seg < 7 ? 'Climbing out' : 'Touring the city';
}

/* ---------- shadows (static scene: render the shadow map once) ---------- */
scene.traverse(o => {
  if (!o.isMesh) return;
  const std = [].concat(o.material).some(m => m.isMeshStandardMaterial);
  o.castShadow = std && !o.userData.noCast; o.receiveShadow = std;
});
plane.traverse(o => { o.castShadow = false; });
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;

/* ---------- Vari Hall and City Hall: merge the parts that never move, one mesh per material; Vari Hall's inside only draws when you're near ---------- */
const vhInner = new THREE.Group(); vhInner.name = "vhInner"; scene.add(vhInner);
// the cabin's puppy: low poly, flat-shaded, in five pieces (body, head, tail, front legs, back legs) so it can bound, sit and wag;
// each piece is one mesh with its colours in its vertices, so the whole dog is five draws and casts no shadow
const pup = new THREE.Group(); pup.name = 'puppy'; scene.add(pup);
const PUP = (() => {
  const C = { fur: 0xd9a15a, cream: 0xf3e3c6, ear: 0x8a5a30, black: 0x1b1b1e, tongue: 0xe8707a };
  const part = (geo, c, mx) => { const g = geo.index ? geo.toNonIndexed() : geo; if (mx) g.applyMatrix4(mx); const n = g.attributes.position.count, col = new Float32Array(n * 3), cc = new THREE.Color(c);
    for (let i = 0; i < n; i++) col.set([cc.r, cc.g, cc.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'color') g.deleteAttribute(k); return g; };
  const join = parts => { let n = 0; for (const g of parts) n += g.attributes.position.count; const P = new Float32Array(n * 3), Cc = new Float32Array(n * 3); let o = 0;
    for (const g of parts) { P.set(g.attributes.position.array, o * 3); Cc.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); g.computeVertexNormals(); return g; };
  const T = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, emissive: 0x2a1e12, emissiveIntensity: 1 });
  const mk = (parts, parent, x, y, z) => { const o = put(new THREE.Mesh(join(parts), m), x, y, z, parent); o.userData.noCast = true; return o; };
  // body: a chunky gem of a torso with a cream chest, pivoting about its middle; nose toward +z
  const body = put(new THREE.Group(), 0, 0.25, 0, pup);
  mk([part(new THREE.DodecahedronGeometry(0.15, 0), C.fur, T(0, 0, -0.01, 0, 0, 0, 0.85, 0.8, 1.3)),
      part(new THREE.IcosahedronGeometry(0.085, 0), C.cream, T(0, -0.035, 0.1, 0, 0, 0, 0.9, 0.9, 0.9))], body, 0, 0, 0);
  const head = put(new THREE.Group(), 0, 0.08, 0.15, body);   // the neck: the head turns, tilts and dips about here
  mk([part(new THREE.DodecahedronGeometry(0.115, 0), C.fur, T(0, 0.07, 0.05, 0, 0, 0, 1, 0.92, 0.95)),
      part(new THREE.BoxGeometry(0.1, 0.075, 0.1), C.cream, T(0, 0.035, 0.155)),   // muzzle
      part(new THREE.BoxGeometry(0.045, 0.035, 0.03), C.black, T(0, 0.06, 0.205)),   // nose
      part(new THREE.BoxGeometry(0.04, 0.012, 0.05), C.tongue, T(0, 0.0, 0.17, 0.3)),   // a tongue out
      ...[-1, 1].map(sd => part(new THREE.BoxGeometry(0.025, 0.035, 0.015), C.black, T(sd * 0.048, 0.1, 0.135))),   // eyes
      ...[-1, 1].map(sd => part(new THREE.TetrahedronGeometry(0.06, 0), C.ear, T(sd * 0.085, 0.12, 0.01, 0.3, 0, sd * 0.9, 0.7, 1.4, 0.6)))], head, 0, 0, 0);   // floppy ears
  const legs = (z) => { const g = put(new THREE.Group(), 0, -0.07, z, body);   // a pair of legs, hinged at the shoulder or hip
    mk([-1, 1].flatMap(sd => [part(new THREE.BoxGeometry(0.05, 0.15, 0.055), C.fur, T(sd * 0.065, -0.075, 0)), part(new THREE.BoxGeometry(0.058, 0.035, 0.07), C.cream, T(sd * 0.065, -0.16, 0.01))]), g, 0, 0, 0); return g; };
  const front = legs(0.11), back = legs(-0.12);
  const tail = put(new THREE.Group(), 0, 0.06, -0.18, body);
  mk([part(new THREE.ConeGeometry(0.03, 0.14, 4), C.fur, T(0, 0.06, -0.02, -0.5)), part(new THREE.ConeGeometry(0.026, 0.05, 4), C.cream, T(0, 0.14, -0.065, -0.5))], tail, 0, 0, 0);
  return { body, head, front, back, tail };
})();
// gathers the plain, still meshes on one island into one mesh per material; anything that moves, sorts or swaps is left alone
// the campfire's flames: low-poly cones that lick up and sway, and a few sparks that rise and fade, all one instanced mesh
const _e = new THREE.Euler();
const FIRE = { n: 6, sparks: 5, y: 0 }, fireFx = new THREE.InstancedMesh(new THREE.ConeGeometry(0.1, 0.4, 5), glow(0xffffff, 1), FIRE.n + FIRE.sparks); fireFx.name = 'campfire flames';
{ FIRE.y = hkRaw(HK_FIRE.x, HK_FIRE.z) + 0.03; const c = new THREE.Color();
  FIRE.f = [[0, 0, 1.25, 1.0, 0xffb347], [0.07, 0.05, 1.0, 0.85, 0xff7a24], [-0.08, 0.04, 0.95, 0.9, 0xff6a1e], [0.02, -0.08, 0.9, 0.8, 0xff8a2a], [-0.04, -0.03, 0.7, 0.75, 0xffe07a], [0.09, -0.05, 0.6, 0.7, 0xff5418]];
  FIRE.f.forEach(([, , , , col], i) => fireFx.setColorAt(i, c.set(col).multiplyScalar(2.4)));
  for (let i = 0; i < FIRE.sparks; i++) fireFx.setColorAt(FIRE.n + i, c.set(0xffa040).multiplyScalar(2.8));
  fireFx.frustumCulled = false; scene.add(fireFx); }
function fireStep(t) {
  const { x, z } = HK_FIRE;
  FIRE.f.forEach(([ox, oz, h, w], i) => {   // each flame stretches and squats, leans with a wobble and turns, out of step with the others
    const ph = t * (7 + i * 1.3) + i * 1.9, k = 1 + 0.28 * Math.sin(ph) + 0.12 * Math.sin(ph * 2.3 + 1), sx = Math.sin(t * 3.1 + i) * 0.18, sz = Math.cos(t * 2.7 + i * 2) * 0.18;
    _q.setFromEuler(_e.set(sx, t * (1.5 + i * 0.4) + i, sz)); _s.set(w * (1.1 - 0.15 * k), h * k, w * (1.1 - 0.15 * k));
    fireFx.setMatrixAt(i, _m4.compose(_v.set(x + ox, FIRE.y + 0.2 * h * k, z + oz), _q, _s)); });
  for (let i = 0; i < FIRE.sparks; i++) {   // sparks: each rises about a metre and a half over its own short life, drifting, then starts again
    const T = 1.3 + i * 0.23, u = ((t + i * 0.61) % T) / T, a = i * 2.4 + Math.floor((t + i * 0.61) / T) * 1.7, sc = 0.18 * (1 - u);
    _q.setFromEuler(_e.set(t * 6 + i, t * 4, 0)); _s.set(sc, sc * 0.5, sc);
    fireFx.setMatrixAt(FIRE.n + i, _m4.compose(_v.set(x + Math.cos(a) * (0.08 + u * 0.25), FIRE.y + 0.3 + u * 1.5, z + Math.sin(a) * (0.08 + u * 0.25)), _q, _s)); }
  fireFx.instanceMatrix.needsUpdate = true; _s.set(1, 1, 1);
}
fireStep(0);
function peaceFireStep(t) {   // the peace garden flame: a calm, steady flame that breathes gently, with an ember now and then
  const F = PEACE_FIRE; if (!F.im) return; const n = F.f.length;
  F.f.forEach(([ox, oz, h, w], i) => {
    const ph = t * (1.6 + i * 0.23) + i * 2.3, k = 1 + 0.07 * Math.sin(ph) + 0.03 * Math.sin(ph * 1.7 + 0.7), sx = Math.sin(t * 0.7 + i) * 0.035, sz = Math.cos(t * 0.6 + i * 2) * 0.035;
    _q.setFromEuler(_e.set(sx, i * 1.26 + 0.12 * Math.sin(t * 0.4 + i), sz)); _s.set(w * (1.05 - 0.05 * k), h * k, w * (1.05 - 0.05 * k));
    F.im.setMatrixAt(i, _m4.compose(_v.set(F.x + ox * 0.7, F.y + 0.2 * h * k, F.z + oz * 0.7), _q, _s)); });
  for (let i = 0; i < F.sparks; i++) {   // embers drifting slowly up and fading
    const T = 3.2 + i * 0.9, u = ((t + i * 1.4) % T) / T, a = i * 2.4 + Math.floor((t + i * 1.4) / T) * 1.7, sc = 0.06 * Math.sin(Math.PI * u);
    _q.setFromEuler(_e.set(0, t * 0.5 + i, 0)); _s.set(sc, sc * 0.6, sc);
    F.im.setMatrixAt(n + i, _m4.compose(_v.set(F.x + Math.cos(a) * (0.04 + u * 0.08), F.y + 0.35 + u * 0.7, F.z + Math.sin(a) * (0.04 + u * 0.08)), _q, _s)); }
  F.im.instanceMatrix.needsUpdate = true; _s.set(1, 1, 1);
}
peaceFireStep(0);
const MOVERS = new Set([water, vhFlag, beacon, cab, plane, pup, fireFx, tnTrainG, PEACE_FIRE.im, skyGroup, ...escSteps, ...LIFTS.flatMap(L => [L.panels, L.cab]).flat(), ...hallDoors.panels, ...vhDoor.panels, ...vhBack.panels,
  ...skaters.map(k => k.s), ...SEATS.map(S => S.who), hotdogCook && hotdogCook.c, hallClerk && hallClerk.c,
  vhInner, aqInner, koiIM, iceOwn.g, rcRoof.p2, rcRoof.p3, rcRoof.p4, ballM, ...Object.values(players), tram.g, ferry.g, car.g, hkTerrain, hkLake, ...boats.map(b => b.g), ...bikes.map(b => b.g)].filter(Boolean));
// materials that change on their own at run time keep their own merged mesh; any other two that look the same share one
const KEEP_MATS = new Set([...letterMats, chRed]);
const _matKeys = new WeakMap();
function matKey(m) {
  let k = _matKeys.get(m); if (k) return k;
  if (KEEP_MATS.has(m) || m.isShaderMaterial || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile || Object.keys(m.userData).length) k = m.uuid;
  else {
    const parts = [m.type];
    for (const n of Object.keys(m).sort()) {
      if (n === 'uuid' || n === 'name' || n === 'id' || n === 'userData' || n === 'version' || n[0] === '_') continue;
      const x = m[n];
      if (x === null || x === undefined || typeof x === 'number' || typeof x === 'boolean' || typeof x === 'string') parts.push(n + '=' + x);
      else if (x.isColor) parts.push(n + '=' + x.getHexString());
      else if (x.isTexture) parts.push(n + '=' + x.uuid);
      else if (x.isVector2 || x.isVector3 || x.isEuler) parts.push(n + '=' + x.toArray().join(','));
      else if (typeof x === 'function') continue;
      else if (Array.isArray(x) || Object.getPrototypeOf(x) === Object.prototype) parts.push(n + '=' + JSON.stringify(x));
      else { k = m.uuid; break; }   // anything else unusual: keep it to itself
    }
    if (!k) k = parts.join('|');
  }
  _matKeys.set(m, k); return k;
}
// plain lit, untextured, opaque materials that differ only in colour, glow, roughness and metalness share one material, with those per vertex;
// plain unlit glows that differ only in colour share one too
const vcOK = m => (m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial) && !m.transparent && !m.vertexColors && !KEEP_MATS.has(m) && matKey(m) !== m.uuid
  && !['map', 'emissiveMap', 'alphaMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap', 'lightMap', 'displacementMap', 'envMap', 'specularMap'].some(n => m[n]);
const vcKey = m => [m.isMeshBasicMaterial ? 'VCB' : m.isMeshLambertMaterial ? 'VCL' : 'VC', m.side, m.flatShading, m.toneMapped, m.depthWrite, m.depthTest, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.wireframe, m.alphaTest, m.opacity, m.dithering, m.blending, m.colorWrite].join('|');
const _vcMats = new Map();
function vcMat(m) {
  const k = vcKey(m); let v = _vcMats.get(k); if (v) return v;
  if (m.isMeshBasicMaterial) {   // unlit: the colour attribute is the whole look
    v = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffffff, side: m.side, toneMapped: m.toneMapped, depthWrite: m.depthWrite, depthTest: m.depthTest,
      polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits, wireframe: m.wireframe, alphaTest: m.alphaTest, blending: m.blending, colorWrite: m.colorWrite });
    _vcMats.set(k, v); return v;
  }
  if (m.isMeshLambertMaterial) {   // the stadium's cheap diffuse shading: colour and glow per vertex
    v = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1, side: m.side, flatShading: m.flatShading, toneMapped: m.toneMapped,
      depthWrite: m.depthWrite, depthTest: m.depthTest, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits, wireframe: m.wireframe, alphaTest: m.alphaTest });
    v.onBeforeCompile = sh => {
      sh.vertexShader = 'attribute vec3 emis;\nvarying vec3 vEmis;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vEmis = emis;');
      sh.fragmentShader = 'varying vec3 vEmis;\n' + sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vEmis;');
    };
    v.customProgramCacheKey = () => 'vcEmisL';
    _vcMats.set(k, v); return v;
  }
  v = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1, roughness: 1, metalness: 1,
    side: m.side, flatShading: m.flatShading, toneMapped: m.toneMapped, depthWrite: m.depthWrite, depthTest: m.depthTest, polygonOffset: m.polygonOffset,
    polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits, wireframe: m.wireframe, alphaTest: m.alphaTest, dithering: m.dithering });
  v.onBeforeCompile = sh => {   // the glow colour comes from the 'emis' attribute, roughness and metalness from 'rm'
    sh.vertexShader = 'attribute vec3 emis;\nattribute vec2 rm;\nvarying vec3 vEmis;\nvarying vec2 vRM;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vEmis = emis; vRM = rm;');
    sh.fragmentShader = 'varying vec3 vEmis;\nvarying vec2 vRM;\n' + sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vEmis;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor *= vRM.x;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor *= vRM.y;');
  };
  v.customProgramCacheKey = () => 'vcEmis';
  _vcMats.set(k, v); return v;
}
function mergeFixed(cx, cz, hx, hz, inner, innerG) {
  scene.updateMatrixWorld(true);
  const keep = MOVERS;
  const bb = new THREE.Box3(), v = new THREE.Vector3();
  const plain = o => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !keep.has(o) && !o.userData.merged && o.renderOrder === 0 && o.frustumCulled
    && o.onBeforeRender === THREE.Object3D.prototype.onBeforeRender && !o.geometry.morphAttributes.position && o.userData.home === undefined
    && [].concat(o.material).every(m => !m.isShaderMaterial && (!m.transparent || !m.depthWrite));   // see-through pieces only when they don't write depth, so their order can't matter
  const onIsland = o => { bb.setFromObject(o); bb.getCenter(v); return Math.abs(v.x - cx) < hx && Math.abs(v.z - cz) < hz; };
  const buckets = new Map(), moved = [];
  const still = o => { for (let q = o; q && q !== scene; q = q.parent) if (keep.has(q) || !q.visible) return false; return true; };   // nothing above it moves or hides
  const all = []; scene.traverse(o => { if (o.isMesh && !o.children.length && still(o)) all.push(o); });
  for (const o of all) {
    if (!onIsland(o)) continue;
    const isIn = !!(inner && inner(bb));
    if (!plain(o)) { if (isIn && !o.isInstancedMesh && !keep.has(o)) moved.push(o); continue; }   // glass and the like stay as they are, the inner ones just move into the hidden group
    bucketAdd(buckets, o, o.matrixWorld, isIn);
    o.parent.remove(o);
  }
  for (const o of moved) innerG.attach(o);
  for (const b of buckets.values()) {
    const mesh = bucketBuild(b);
    if (b.m.transparent) {   // see-through: centred on its own pieces, so it sorts among the other glass by where it really is
      const c = mesh.geometry.boundingSphere.center.clone(); mesh.geometry.translate(-c.x, -c.y, -c.z); mesh.position.copy(c); mesh.updateMatrix(); mesh.geometry.computeBoundingSphere();
    }
    (b.isIn ? innerG : scene).add(mesh);
  }
}
// one piece into its bucket: grouped by material (or by vertex-colour family), the attributes it needs, its shadow flags, and inside or out
function bucketAdd(buckets, o, mat4, isIn = false) {
  let g = o.geometry; if (g.index) g = g.toNonIndexed();
  const mats = [].concat(o.material), groups = Array.isArray(o.material) && g.groups.length ? g.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }];
  const flip = mat4.determinant() < 0, nm = new THREE.Matrix3().getNormalMatrix(mat4);
  for (const gr of groups) {
    const m = mats[gr.materialIndex] || mats[0];
    // only the attributes this material reads: uvs only with a texture, colours only with vertex colours
    const tex = ['map', 'emissiveMap', 'alphaMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap', 'lightMap', 'specularMap', 'displacementMap'].some(n => m[n]);
    const names = Object.keys(g.attributes).filter(n => n === 'position' || n === 'normal' || (n === 'uv' && tex) || (n === 'color' && m.vertexColors) || (n !== 'uv' && n !== 'color' && n.startsWith('uv') && tex)).sort();
    const sig = names.map(n => n + g.attributes[n].itemSize).join(',');
    const vc = vcOK(m), key = [vc ? vcKey(m) : matKey(m), sig, o.castShadow, o.receiveShadow, isIn].join('|');
    let b = buckets.get(key); if (!b) buckets.set(key, b = { m: vc ? vcMat(m) : m, vc, names, cast: o.castShadow, recv: o.receiveShadow, isIn, parts: [] });
    b.parts.push({ g, m, mat4: mat4.clone(), start: gr.start, count: Math.min(gr.count, g.attributes.position.count - gr.start), flip, nm });
  }
}
function bucketBuild(b) {
  const v = new THREE.Vector3(), n = b.parts.reduce((s, p) => s + p.count, 0), out = new THREE.BufferGeometry();
  for (const name of b.names) {
    const size = b.parts[0].g.attributes[name].itemSize, arr = new Float32Array(n * size); let w = 0;
    for (const p of b.parts) {
      const a = p.g.attributes[name];
      for (let i = 0; i < p.count; i++) {
        const src = p.start + (p.flip ? (i - i % 3) + [0, 2, 1][i % 3] : i);   // a mirrored piece needs its triangles wound the other way
        if (name === 'position') { v.fromBufferAttribute(a, src).applyMatrix4(p.mat4); arr.set([v.x, v.y, v.z], w); }
        else if (name === 'normal') { v.fromBufferAttribute(a, src).applyMatrix3(p.nm).normalize(); arr.set([v.x, v.y, v.z], w); }
        else for (let c = 0; c < size; c++) arr[w + c] = a.array[src * size + c];
        w += size;
      }
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  if (b.vc && b.m.isMeshBasicMaterial) {   // unlit glows: just each piece's colour
    const col = new Float32Array(n * 3); let w = 0;
    for (const p of b.parts) { const c = p.m.color; for (let i = 0; i < p.count; i++, w += 3) { col[w] = c.r; col[w + 1] = c.g; col[w + 2] = c.b; } }
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  } else if (b.vc) {   // each piece's own colour, glow, roughness and metalness, per vertex
    const col = new Float32Array(n * 3), emi = new Float32Array(n * 3), rm = new Float32Array(n * 2); let w = 0, w2 = 0;
    for (const p of b.parts) {
      const c = p.m.color, e = p.m.emissive, k = p.m.emissiveIntensity, bk = p.g.attributes.bake, r = p.m.roughness ?? 1, mt = p.m.metalness ?? 0;
      for (let i = 0; i < p.count; i++, w += 3, w2 += 2) {
        rm[w2] = r; rm[w2 + 1] = mt;
        col[w] = c.r; col[w + 1] = c.g; col[w + 2] = c.b; emi[w] = e.r * k; emi[w + 1] = e.g * k; emi[w + 2] = e.b * k;
        if (bk) { const src = p.start + (p.flip ? (i - i % 3) + [0, 2, 1][i % 3] : i); emi[w] += bk.getX(src); emi[w + 1] += bk.getY(src); emi[w + 2] += bk.getZ(src); }   // baked lamp light
      }
    }
    out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.setAttribute('emis', new THREE.BufferAttribute(emi, 3)); out.setAttribute('rm', new THREE.BufferAttribute(rm, 2));
  }
  out.computeBoundingSphere();
  const mesh = new THREE.Mesh(out, b.m); mesh.castShadow = b.cast; mesh.receiveShadow = b.recv; mesh.matrixAutoUpdate = false; mesh.userData.merged = true;
  return mesh;
}
// inside something that moves: the pieces hung straight off the same node never move against each other, so they merge in that node's own frame.
// Left alone: anything that moves by itself (in MOVERS or kept in an owner's userData), hidden or see-through pieces, and pieces with children.
function mergeLocal(root) {
  root.updateMatrixWorld(true);
  const named = new Set(); for (let q = root; q; q = q.parent) for (const x of Object.values(q.userData)) for (const y of [].concat(x)) if (y && y.isObject3D) named.add(y);
  root.traverse(o => { for (const x of Object.values(o.userData)) for (const y of [].concat(x)) if (y && y.isObject3D) named.add(y); });
  const nodes = []; root.traverse(o => { if (!o.isMesh || o === root) nodes.push(o); });
  for (const A of nodes) {
    const kids = A.children.filter(c => c.isMesh && !c.isInstancedMesh && !c.isSkinnedMesh && !c.children.length && c.visible && !MOVERS.has(c) && !named.has(c) && !c.userData.merged
      && c.renderOrder === 0 && c.frustumCulled && c.onBeforeRender === THREE.Object3D.prototype.onBeforeRender && !c.geometry.morphAttributes.position
      && [].concat(c.material).every(m => !m.isShaderMaterial && !m.transparent));
    if (kids.length < 2) continue;
    const buckets = new Map();
    for (const c of kids) { c.updateMatrix(); bucketAdd(buckets, c, c.matrix); }
    if (buckets.size >= kids.length) continue;   // nothing to gain
    for (const c of kids) A.remove(c);
    for (const b of buckets.values()) A.add(bucketBuild(b));
  }
}
// Niagara's palette on the four building islands (see ART-GUIDE.md, step 3): before merging, every plain, untextured, opaque surface whose colour
// is a near-grey (concrete, white, steel, beige, near-black) is moved onto a ramp from Niagara's dusk indigo through mauve stone and warm sand
// to cream, keeping its brightness. Saturated colours (the CN Tower's pink, TTC red, signs, clothes, coral) and anything textured (window lights,
// letters), glowing, see-through or with its own shader stay as they are. Shared materials are cloned, so the same material elsewhere is untouched.
const BUILD_RAMP = [[0, 0x262741], [0.18, 0x424369], [0.42, 0x8a7a92], [0.62, 0xc9ac9c], [0.8, 0xe8d0ad], [1, 0xfff1d8]].map(([l, h]) => [l, new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace)]);
const TEX_TINT = new THREE.Color(0xf4dfc6);
const buildPal = (() => {
  const done = new Map(), skip = new Set();
  const people = [...skaters.map(k => k.s), ...Object.values(players), hotdogCook && hotdogCook.c, hallClerk && hallClerk.c, ...SEATS.map(S => S.who), pup, iceOwn.g, ...bikes.map(b => b.g), ...boats.map(b => b.g), car.g, plane].filter(Boolean);
  for (const r of people) r.traverse(o => skip.add(o));
  const zones = [[VH.x, -42], [-23, 0], [TW.x, TW.z], [23, 0]], inZone = (x, z) => zones.some(([cx, cz]) => Math.abs(x - cx) < 21 && Math.abs(z - cz) < 19);
  const c = new THREE.Color(), hsl = {}, rgb = new THREE.Color();
  const remap = m => {
    if (done.has(m)) return done.get(m);
    let out = m;
    const plain = (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) && !m.map && !m.emissiveMap && !m.vertexColors && !m.transparent && !KEEP_MATS.has(m)
      && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile && !Object.keys(m.userData).length
      && !(m.emissive && m.emissiveIntensity * Math.max(m.emissive.r, m.emissive.g, m.emissive.b) > 0.25);   // lamps and lit panels keep their glow
    if (plain) {
      m.color.getRGB(rgb, THREE.SRGBColorSpace); rgb.getHSL(hsl, THREE.LinearSRGBColorSpace);   // hue, saturation and lightness as the eye sees the hex
      const s = hsl.s * (1 - Math.abs(2 * hsl.l - 1)), k = 0.85 * Math.max(0, 1 - s / 0.22);   // chroma: how far from grey
      if (k > 0) {
        const l = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
        let i = 1; while (i < BUILD_RAMP.length - 1 && BUILD_RAMP[i][0] < l) i++;
        const [l0, a] = BUILD_RAMP[i - 1], [l1, b] = BUILD_RAMP[i];
        c.copy(a).lerp(b, Math.min(1, Math.max(0, (l - l0) / (l1 - l0))));   // the ramp in sRGB values
        rgb.lerp(c, k);
        out = m.clone(); out.color.setRGB(rgb.r, rgb.g, rgb.b, THREE.SRGBColorSpace);
        if (out.metalness > 0.3) { out.metalness = 0.3; out.roughness = Math.max(out.roughness, 0.5); }   // steel reads as painted, not as a black mirror
      }
    }
    else if ((m.isMeshStandardMaterial || m.isMeshLambertMaterial) && m.map && !m.transparent && !KEEP_MATS.has(m) && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile
      && !Object.keys(m.userData).length && m.color.r > 0.7 && m.color.g > 0.7 && m.color.b > 0.7
      && m.map.image && m.map.image.height >= 128 && m.map.image.width <= 4 * m.map.image.height) {   // long thin textures are signs and banners: left alone
      // textured walls (window bands, facade panels) keep their texture and their lit windows (the glow comes from the emissive map);
      // only their daylight colour is warmed toward the ramp's sand, so the concrete between the windows sits with the rest
      out = m.clone(); out.color.multiply(TEX_TINT);
    }
    done.set(m, out); return out;
  };
  let n = 0;
  scene.traverse(o => {
    if (!o.isMesh || skip.has(o) || o.parent === skyGroup) return;
    o.updateWorldMatrix(true, false); const p = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
    if (!inZone(p.x, p.z)) return;
    if (Array.isArray(o.material)) o.material = o.material.map(remap); else o.material = remap(o.material);
    n++;
  });
  return { done, n };
})();
mergeFixed(VH.x, -42, 21, 19, bb => {   // bb is the piece's world box: wholly inside the rotunda, or inside a classroom wing's outer walls
    const x0 = bb.min.x - VH.x, x1 = bb.max.x - VH.x, z0 = bb.min.z - VH.z, z1 = bb.max.z - VH.z;
    if (Math.max(Math.hypot(x0, z0), Math.hypot(x1, z0), Math.hypot(x0, z1), Math.hypot(x1, z1)) < VH.R - 0.5) return true;
    const a0 = Math.min(Math.abs(x0), Math.abs(x1)), a1 = Math.max(Math.abs(x0), Math.abs(x1));
    return x0 * x1 > 0 && a0 > 9.2 && a1 < 17.15 && z0 > -12.65 && z1 < 4.65 && bb.max.y < 7.45;   // what stands on the roof stays in view
  }, vhInner);
mergeFixed(-23, 0, 21, 19);   // City Hall's island: merged only, groups that stay still included
mergeFixed(TW.x, TW.z, 21, 19);   // the CN Tower's island, its elevator cab and beacon left alone
mergeFixed(23, 0, 21, 19, bb => bb.min.x > AQ.x0 + 0.2 && bb.max.x < AQ.x1 - 0.2 && bb.min.z > AQ.z0 + 0.2 && bb.max.z < AQ.z1 - 0.2 && bb.max.y < AQ.H - 0.05, aqInner);   // the Rogers Centre's island: the moving roof panels, the players and the ball left alone; the aquarium's inside only draws when you're near
mergeFixed(0, 0, 400, 400);   // everything else that stays still: the bridges, the ring, the lot, the ferry piers and Centre Island
// the still parts of the things that move: the skaters, the ball players, the hot dog cook, the clerk, the people on benches,
// the streetcar, the ferry, the moving roof panels and the CN Tower's elevator cab
for (const r of [...skaters.map(k => k.s), ...Object.values(players), hotdogCook && hotdogCook.c, hallClerk && hallClerk.c, ...SEATS.map(S => S.who),
  plane, tnTrainG, tram.g, ferry.g, rcRoof.p2, rcRoof.p3, rcRoof.p4, cab, ...boats.map(b => b.g), ...hallDoors.panels, ...vhDoor.panels, ...vhBack.panels, ...LIFTS.map(L => L.cab), ...bikes.map(b => b.g)].filter(Boolean)) mergeLocal(r);

// the hiking island's lanterns and dock lamps, baked. They have no live light: their light is worked once into the still ground, trail, docks
// and cabin outside as per-vertex light, in three's own units (the diffuse light a live lamp would give, less its shine). The shader adds it to
// the glow, times the surface's own colour. Faces are split only where a pool of light bends. The Rogers Centre's lights are baked too; the city's other lamps stay live point lights.
{
  const LAMPS = [], v3 = () => new THREE.Vector3();
  const add = (p, c, I, R, decay, out = false, box = null, cyl = null, cone = null) => { const k = I / Math.PI; LAMPS.push({ p, out, box, cyl, cone, q0: out ? 0.12 : 0.01, x: p.x, y: p.y, z: p.z, r: c.r * k, g: c.g * k, b: c.b * k, R, R4: R ** 4, decay }); };
  const lanternC = new THREE.Color(0xffc874), lampC = new THREE.Color(0xffe2b0), fireC = new THREE.Color(0xff8a3c);
  for (const [x, z, , kind] of HK_SOLID) {
    const y = hkGround(x, z); if (y === null) continue;
    if (kind === 'lantern') add(new THREE.Vector3(x, y + 1.05, z), lanternC, 3.2, 4.6, 2, true);
    else if (kind === 'lamp') add(new THREE.Vector3(x, y + 2.6, z), lampC, 14, 9, 2, true);
    else if (kind === 'fire') add(new THREE.Vector3(x, y + 0.45, z), fireC, 5.5, 5.5, 2, true);
  }
  // the Rogers Centre's five lights (the field, the sign, the blue fill and the tunnel) are baked the same way: none casts a shadow, so the
  // still stands, field and concrete look as they did; only the moving roof panels, the players and the walker lose them
  for (const l of BAKED_PL) { const p = l.getWorldPosition(v3()); add(p, l.color, l.intensity, l.distance, l.decay, false, l.userData.box || null, l.userData.cyl || null, l.userData.cone || null); l.removeFromParent(); }   // a box keeps a light to the points inside it (x0, x1, y0, y1, z0, z1); a cyl [x, z, r, y0, y1, inside] to the points inside a round room, or outside it
  const D = v3(), N = v3(), E1 = v3(), E2 = v3(), C = v3();
  const irr = (x, y, z, nx, ny, nz, list, two, out) => {   // the light arriving at one point that faces (nx, ny, nz), over pi
    let r = 0, g = 0, b = 0;
    const inCab = x > CAB.x0 && x < CAB.x1 - 0.02 && Math.abs(z - CAB.z) < CAB.hw - 0.02 && y > CAB.y - 0.05;   // the island's lamps stand outside: none of them reaches into the cabin
    for (const L of list) {
      if (inCab && L.out) continue;
      const B = L.box; if (B && (x < B[0] || x > B[1] || y < B[2] || y > B[3] || z < B[4] || z > B[5])) continue;
      const Cy = L.cyl; if (Cy && ((Math.hypot(x - Cy[0], z - Cy[1]) < Cy[2] && y > Cy[3] && y < Cy[4]) !== Cy[5])) continue;
      const dx = L.x - x, dy = L.y - y, dz = L.z - z, q = dx * dx + dy * dy + dz * dz; if (q >= L.R * L.R || q < 1e-8) continue;
      const d = Math.sqrt(q); let ndl = (dx * nx + dy * ny + dz * nz) / d; if (two) ndl = Math.abs(ndl); if (ndl <= 0) continue;
      const Co = L.cone; if (Co) { const c = -(dx * Co[0] + dy * Co[1] + dz * Co[2]) / d; if (c <= Co[3]) continue; const t = Math.min(1, (c - Co[3]) / (Co[4] - Co[3])); ndl *= t * t * (3 - 2 * t); }   // a spot's cone, as three draws it
      const w = 1 - q * q / L.R4, f = (L.decay === 2 ? 1 / Math.max(q, L.q0) : L.decay ? 1 / Math.max(d ** L.decay, 0.01) : 1) * w * w * ndl;
      r += L.r * f; g += L.g * f; b += L.b * f;
    }
    out[0] = r; out[1] = g; out[2] = b; return out;
  };
  const bakeMats = new Map();
  const bakeMat = m => {   // a copy of the material that adds the baked light, kept per material so meshes still share
    let b = bakeMats.get(m); if (b) return b;
    b = m.clone(); const prev = m.onBeforeCompile, key = m.customProgramCacheKey(), metal = m.isMeshStandardMaterial ? ' * (1.0 - metalnessFactor)' : '';
    b.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      sh.vertexShader = 'attribute vec3 bake;\nvarying vec3 vBake;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vBake = bake;');
      sh.fragmentShader = 'varying vec3 vBake;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vBake * diffuseColor.rgb' + metal + ';');
    };
    b.customProgramCacheKey = () => key + '|bake';
    bakeMats.set(m, b); return b;
  };
  const inMover = o => { for (let q = o; q && q !== scene; q = q.parent) if (MOVERS.has(q) && q !== hkTerrain && q !== vhInner && q !== aqInner) return true; return false; };   // the ground and Vari Hall's inside never move: one changes shape, the other only hides
  const ID = new THREE.Matrix4();
  const targets = []; scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !(o.userData.merged || o === hkTerrain) || inMover(o) || !o.visible && o !== hkTerrain) return;
    const m = o.material; if (Array.isArray(m) || m.transparent || KEEP_MATS.has(m) || m.emissiveIntensity >= 1.5 || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return;
    o.updateWorldMatrix(true, false);
    const sc = new THREE.Vector3().setFromMatrixScale(o.matrixWorld); if (Math.abs(sc.x - sc.y) > 1e-4 * sc.x || Math.abs(sc.x - sc.z) > 1e-4 * sc.x) return;   // still frames of even scale only
    targets.push(o);
  });
  const a3 = [0, 0, 0], n3 = [0, 0, 0];
  for (const o of targets) {
    const g = o.geometry; if (g.index) continue;
    const names = ['position', ...Object.keys(g.attributes).filter(n => n !== 'position')], attrs = names.map(n => g.attributes[n]);
    const sizes = attrs.map(a => a.itemSize), W = sizes.reduce((s, k) => s + k, 0), cnt = g.attributes.position.count;
    g.computeBoundingSphere(); const bs = g.boundingSphere;
    // the lamps, in the mesh's own frame: a frame scaled by s sees each lamp's reach as R / s and its light, which falls off as distance squared, as 1 / s^2 of it
    const inv = o.matrixWorld.clone().invert(), s = new THREE.Vector3().setFromMatrixScale(o.matrixWorld).x, s2 = s * s;
    const list = LAMPS.map(L => { if (o.matrixWorld.equals(ID)) return L; const p = L.p.clone().applyMatrix4(inv), R = L.R / s, k = L.decay === 2 ? 1 / s2 : L.decay ? s ** -L.decay : 1;
      let box = L.box; if (box) { const q0 = new THREE.Vector3(box[0], box[2], box[4]).applyMatrix4(inv), q1 = new THREE.Vector3(box[1], box[3], box[5]).applyMatrix4(inv);
        box = [Math.min(q0.x, q1.x), Math.max(q0.x, q1.x), Math.min(q0.y, q1.y), Math.max(q0.y, q1.y), Math.min(q0.z, q1.z), Math.max(q0.z, q1.z)]; }
      let cyl = L.cyl; if (cyl) { const c0 = new THREE.Vector3(cyl[0], cyl[3], cyl[1]).applyMatrix4(inv), c1 = new THREE.Vector3(cyl[0], cyl[4], cyl[1]).applyMatrix4(inv); cyl = [c0.x, c0.z, cyl[2] / s, c0.y, c1.y, cyl[5]]; }
      let cone = L.cone; if (cone) { const a = new THREE.Vector3(cone[0], cone[1], cone[2]).transformDirection(inv); cone = [a.x, a.y, a.z, cone[3], cone[4]]; }
      return { ...L, p, box, cyl, cone, x: p.x, y: p.y, z: p.z, R, R4: R ** 4, r: L.r * k, g: L.g * k, b: L.b * k }; }).filter(L => L.p.distanceTo(bs.center) < bs.radius + L.R); if (!list.length) continue;
    const two = o.material.side === THREE.DoubleSide, back = o.material.side === THREE.BackSide && o.material.userData.bakeBack;   // a back-faced wall marked bakeBack is lit on the side you see
    const arrs = attrs.map(a => a.array), nA = attrs.length;
    const lightAt = v => { irr(v[0], v[1], v[2], N.x, N.y, N.z, near, two, a3); v[W] = a3[0]; v[W + 1] = a3[1]; v[W + 2] = a3[2]; return v; };   // each vertex carries its light after its own attributes
    const vert = i => { const v = new Float32Array(W + 3); let k = 0; for (let j = 0; j < nA; j++) { const s = sizes[j], ar = arrs[j]; for (let c = 0; c < s; c++) v[k++] = ar[i * s + c]; } return lightAt(v); };
    // faces out of every lamp's reach stay as they are and are copied over in runs; lit faces are rebuilt, split, and added at the end
    let outV = new Float32Array(4096 * W), outB = new Float32Array(4096 * 3), nv = 0, lit = false;
    const keep = new Uint8Array(cnt / 3).fill(1);
    const room = () => { if ((nv + 3) * W > outV.length) { const a = new Float32Array(outV.length * 2); a.set(outV); outV = a; const b = new Float32Array(outB.length * 2); b.set(outB); outB = b; } };
    const emit = (va, vb, vc) => { room(); for (const v of [va, vb, vc]) { const k = nv * W; for (let c = 0; c < W; c++) outV[k + c] = v[c]; outB[nv * 3] = v[W]; outB[nv * 3 + 1] = v[W + 1]; outB[nv * 3 + 2] = v[W + 2]; if (v[W] + v[W + 1] + v[W + 2] > 0) lit = true; nv++; } };
    const copy = () => {};
    const mid = (u, w) => { const v = new Float32Array(W + 3); for (let k = 0; k < W; k++) v[k] = (u[k] + w[k]) / 2; return lightAt(v); };
    const d2 = (u, w) => (u[0] - w[0]) ** 2 + (u[1] - w[1]) ** 2 + (u[2] - w[2]) ** 2;
    let near = list;
    const split = (va, vb, vc, depth) => {
      const ab = d2(va, vb), bc = d2(vb, vc), ca = d2(vc, va), mx = Math.max(ab, bc, ca);
      if (mx <= 0.35 * 0.35 || depth > 12) return emit(va, vb, vc);
      const [p, q, r] = mx === ab ? [va, vb, vc] : mx === bc ? [vb, vc, va] : [vc, va, vb];
      const pm = mid(p, q);
      irr((p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3, (p[2] + q[2] + r[2]) / 3, N.x, N.y, N.z, near, two, n3);
      let off = 0, avg = 0;
      for (let k = W; k < W + 3; k++) { const a = p[k], b = q[k], c = r[k], m = pm[k], n = n3[k - W]; off = Math.max(off, Math.abs(m - (a + b) / 2), Math.abs(n - (a + b + c) / 3)); avg = Math.max(avg, (a + b + c) / 3, m, n); }
      if (off < 0.025 + 0.12 * avg) return emit(va, vb, vc);
      split(p, pm, r, depth + 1); split(pm, q, r, depth + 1);
    };
    const pa = arrs[0], cc = [0, 0, 0], CELL = 6, grid = new Map(), cell = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
    for (const L of list) for (let gx = Math.floor((L.p.x - L.R - CELL) / CELL); gx <= Math.floor((L.p.x + L.R + CELL) / CELL); gx++)
      for (let gz = Math.floor((L.p.z - L.R - CELL) / CELL); gz <= Math.floor((L.p.z + L.R + CELL) / CELL); gz++) { const k = gx * 4096 + gz; (grid.get(k) || grid.set(k, []).get(k)).push(L); }
    for (let i = 0; i < cnt; i += 3) {
      const o = i * 3, ax = pa[o], ay = pa[o + 1], az = pa[o + 2], bx = pa[o + 3], by = pa[o + 4], bz = pa[o + 5], cx = pa[o + 6], cy = pa[o + 7], cz = pa[o + 8];
      C.set((ax + bx + cx) / 3, (ay + by + cy) / 3, (az + bz + cz) / 3); cc[0] = C.x; cc[1] = C.y; cc[2] = C.z;
      const rad = Math.sqrt(Math.max((ax - C.x) ** 2 + (ay - C.y) ** 2 + (az - C.z) ** 2, (bx - C.x) ** 2 + (by - C.y) ** 2 + (bz - C.z) ** 2, (cx - C.x) ** 2 + (cy - C.y) ** 2 + (cz - C.z) ** 2));
      const cand = rad > CELL ? list : grid.get(cell(C.x, C.z)); if (!cand) { copy(i); continue; }   // a lamp's cells reach one cell past its range
      let any = false; for (const L of cand) if (L.p.distanceTo(C) < L.R + rad) { any = true; break; }
      if (!any) { copy(i); continue; }
      E1.set(bx - ax, by - ay, bz - az); E2.set(cx - ax, cy - ay, cz - az); N.crossVectors(E1, E2);
      const len = N.length(); if (len < 1e-12) { copy(i); continue; } N.divideScalar(back ? -len : len);
      near = cand.filter(L => { if (L.p.distanceTo(C) >= L.R + rad) return false; if (two) return true; D.subVectors(L.p, C); return D.dot(N) > -rad; });
      if (near.length) { keep[i / 3] = 0; split(vert(i), vert(i + 1), vert(i + 2), 0); }
    }
    if (!lit) continue;
    let kept = 0; for (let t = 0; t < keep.length; t++) kept += keep[t];
    const ng = new THREE.BufferGeometry(), nk = kept * 3, n = nk + nv;
    let off = 0; names.forEach((name, j) => {
      const k = sizes[j], src = arrs[j], arr = new src.constructor(n * k), whole = src instanceof Float32Array;
      let w = 0; for (let t = 0; t < keep.length;) {   // runs of kept faces, copied whole
        if (!keep[t]) { t++; continue; } let e = t; while (e < keep.length && keep[e]) e++;
        arr.set(src.subarray(t * 3 * k, e * 3 * k), w); w += (e - t) * 3 * k; t = e;
      }
      for (let i = 0; i < nv; i++) for (let c = 0; c < k; c++) { const x = outV[i * W + off + c]; arr[w++] = whole ? x : Math.round(x); }
      ng.setAttribute(name, new THREE.BufferAttribute(arr, k, attrs[j].normalized)); off += k;
    });
    const bk = new Float32Array(n * 3); bk.set(outB.subarray(0, nv * 3), nk * 3);
    ng.setAttribute('bake', new THREE.BufferAttribute(bk, 3)); ng.computeBoundingSphere();
    g.dispose(); o.geometry = ng; o.material = bakeMat(o.material);
  }
}

/* ---------- camera and orbit controls ---------- */
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.07;
controls.minDistance = 2.5; controls.maxDistance = 260; controls.maxPolarAngle = Math.PI / 2 + 0.14;
controls.zoomToCursor = true;
controls.autoRotateSpeed = 0.35;

function tnView(p,t) {
  const v = a => [TN_FALL.x+a[0],a[1],TN_FALL.z+a[2]];
  return {p:v(p),t:v(t),niagara:true};
}
const views = {
  overview: { p: [-14, 80, 97], t: [0, 4, -21] },
  hall: { p: [-31, 19, 36], t: [-23, 7, -5] },
  cn: { p: [60, 27, -5], t: [23, 19, -42] },
  dome: { p: [40, 30, 33], t: [23, 1, -1] },
  york: { p: [-23, 13, -12], t: [-23, 4, -42] },
  isle: { p: [48, 19, 121], t: [24, 2, 88] },   // Centre Island from the south-east, with its runway and the plane on the pad
  hike: { p: [104, 52, -84], t: [26, 2, -160] },
  falls: tnView([0, 11, -128], [0, 11, 0]),
  great: tnView([0, 23, 173], [0, -6, 0]),
  panorama: tnView([80, 58, 120], [3, -3, 0]),
  gorge: tnView([0, 32, -10], [-7, -20, 148]),
  cabin: { p: [120, 9.5, -145], t: [86, 3, -150.5],   // the cabin from the water, looking west: its glass gable, the deck, the dock and the puppy's yard, the dusk sun up on the left
    tall: { p: [137.9, 18.1, -165.6], t: [84, 5.5, -152.1] } },   // on a portrait screen: from higher and further out, the sun straight above the cabin, the dock coming toward you
};
const fit = (v) => {
  if (v.tall && camera.aspect < 1) return { p: new THREE.Vector3(...v.tall.p), t: new THREE.Vector3(...v.tall.t) };   // framed for a portrait screen as it is
  const t = new THREE.Vector3(...v.t), p = new THREE.Vector3(...v.p);
  const k = Math.max(1, (v.niagara ? 1.68 : 1.35) / camera.aspect);
  // On narrow screens widen the field of view once the orbit reaches its limit.
  const limit = v.niagara ? 189 : controls.maxDistance;
  const scale = Math.max(1, Math.min(k, limit / p.distanceTo(t)));
  const fov = Math.min(96, Math.atan(Math.tan(17.5 * deg) * k / scale) * 2 / deg);
  return { p: t.clone().add(p.sub(t).multiplyScalar(scale)), t, fov };
};
let tween = null;
const viewBtns = root.querySelectorAll('[data-v]');
function go(name, instant) {
  const v = fit(views[name]);
  viewBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === name));
  if (instant || reduce) { tween=null; camera.fov=v.fov||35; camera.updateProjectionMatrix(); camera.position.copy(v.p); controls.target.copy(v.t); controls.update(); return; }
  tween = { f0:camera.fov,f1:v.fov||35, rise:Math.min(74,camera.position.distanceTo(v.p)*.21), p0: camera.position.clone(), t0: controls.target.clone(), p1: v.p, t1: v.t, k: 0 };
}
viewBtns.forEach(b => b.addEventListener('click', () => { go(b.dataset.v); setCamMenu(false); }));
// the camera button opens a menu with the views and the spin switch; it closes on a pick, Esc or a click elsewhere
const camMenu = byId('camMenu'), camBtnMain = byId('camBtnMain');
function setCamMenu(open) {
  camMenu.hidden = !open; camBtnMain.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) { const r = camBtnMain.getBoundingClientRect(), R = root.getBoundingClientRect(); camMenu.style.maxHeight = Math.max(100,r.top-R.top-20)+'px'; camMenu.style.overflowY='auto'; camMenu.style.left = Math.max(8, r.left - R.left) + 'px'; camMenu.style.bottom = (R.bottom - r.top + 10) + 'px'; }   // placed against the container, not the window
}
camBtnMain.addEventListener('click', e => { e.stopPropagation(); setCamMenu(camMenu.hidden); });
on(document, 'pointerdown', e => { if (!camMenu.hidden && !camMenu.contains(e.target) && !camBtnMain.contains(e.target)) setCamMenu(false); });
on(document, 'keydown', e => { if (!keysOn()) return; if (e.code === 'Escape' && !camMenu.hidden) { setCamMenu(false); camBtnMain.focus(); } });
const spinBtn = byId('spin');
const setSpin = on => { controls.autoRotate = on; spinBtn.setAttribute('aria-pressed', on); };
setSpin(false);   // still on load; the switch is in the camera menu
spinBtn.addEventListener('click', () => setSpin(!controls.autoRotate));
controls.addEventListener('start', () => { tween = null; viewBtns.forEach(b => b.setAttribute('aria-pressed', 'false')); });

let sized = false;
function resize() {
  const w = wrap.clientWidth || innerWidth, h = wrap.clientHeight || innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (!sized) { sized = true; go('cabin', true); }   // the first view: the cabin, framed for a wide or a tall screen
  else if(!tween) {   // a view nobody has moved away from yet is framed again for the new shape (a container that settles late, a phone turned round)
    const active = [...viewBtns].find(b=>b.getAttribute('aria-pressed')==='true');
    if(active && views[active.dataset.v] && !controls.autoRotate && controls.enabled) go(active.dataset.v,true);
  }
  if (paused && !disposed) renderFrame();
}
const ro = new ResizeObserver(resize); ro.observe(wrap); resize();

/* ---------- flying the plane ---------- */
const hud = root.querySelector('.hud'), viewsNav = byId('viewsNav'), flyHud = byId('fly');
const readout = byId('readout'), toastEl = byId('toast'), camBtn = byId('cam');
const fly = { on: false, cockpit: false, yaw: 0, pitch: 0 };   // yaw and pitch: where you have turned to look, by dragging
const keys = new Set();
const fwd = new THREE.Vector3(), want = new THREE.Vector3(), look = new THREE.Vector3(), euler = new THREE.Euler();
const qFlip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
const AX = new THREE.Vector3(1, 0, 0), UPV = new THREE.Vector3(0, 1, 0);
const qStep = new THREE.Quaternion(), qLevel = new THREE.Quaternion(), sideV = new THREE.Vector3(), seat = new THREE.Vector3();
const qTilt = new THREE.Quaternion().setFromAxisAngle(AX, -0.09);
const clamp = THREE.MathUtils.clamp;
let toastTimer = 0, readTimer = 0;
function toast(text) { toastEl.textContent = text; toastEl.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2400); }

function startFly() {
  if (fly.on) return;
  if (walk.on) stopWalk();
  fly.on = true; tween = null; controls.enabled = false; fly.yaw = fly.pitch = 0;
  if (fly.cockpit) { camera.fov = 62; camera.updateProjectionMatrix(); }
  readTimer = 0;
  hud.hidden = true; viewsNav.hidden = true; flyHud.hidden = false; setCamMenu(false);
  renderer.domElement.focus?.();
}
function leaveFly() {
  fly.on = false; controls.enabled = true; body.visible = true; keys.clear();
  if (camera.fov !== 35) { camera.fov = 35; camera.updateProjectionMatrix(); }
  hud.hidden = false; viewsNav.hidden = false; flyHud.hidden = true;
}
function stopFly() {
  if (!fly.on) return;
  leaveFly();
  controls.target.copy(plane.position);
  go('overview');
}
function setCockpit(on) {
  fly.cockpit = on; fly.yaw = fly.pitch = 0; camBtn.setAttribute('aria-pressed', on); const lbl = on ? 'Chase view' : 'Cockpit view'; camBtn.setAttribute('aria-label', lbl); camBtn.title = lbl + ' (C)';
  camera.fov = on && fly.on ? 62 : 35; camera.updateProjectionMatrix();
}
byId('flyBtn').addEventListener('click', startFly);
byId('exit').addEventListener('click', stopFly);
camBtn.addEventListener('click', () => setCockpit(!fly.cockpit));
// looking around on the ride: drag to turn the view (round the plane in the chase view, your head in the cockpit); double-click or double-tap to face forward again
{
  let lookId = null, lx = 0, lastTap = 0;
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => {
    if (!fly.on || lookId !== null) return;
    lookId = e.pointerId; lx = e.clientX; cv.setPointerCapture?.(lookId);
    const now = performance.now(); if (e.pointerType !== 'mouse' && now - lastTap < 300) fly.yaw = fly.pitch = 0; lastTap = now;
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerId !== lookId || !fly.on) return;
    const k = 4.2 / Math.max(cv.clientHeight, 300);
    fly.yaw += (e.clientX - lx) * k * (fly.cockpit ? 1 : -1);
    if (fly.cockpit) fly.yaw = clamp(fly.yaw, -2.6, 2.6); else fly.yaw = Math.atan2(Math.sin(fly.yaw), Math.cos(fly.yaw));
    lx = e.clientX;
  });
  const endLook = e => { if (e.pointerId === lookId) lookId = null; };
  cv.addEventListener('pointerup', endLook); cv.addEventListener('pointercancel', endLook);
  cv.addEventListener('dblclick', () => { if (fly.on) fly.yaw = fly.pitch = 0; });
}

const steerKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'Space'];
on(window, 'keydown', e => {
  if (!keysOn() || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
  if (e.code === 'KeyF' && !e.repeat) { fly.on ? stopFly() : startFly(); return; }
  if (e.code === 'KeyG' && !e.repeat) { walk.on ? stopWalk() : startWalk(); return; }
  if (walk.on) {
    if (e.code === 'Escape') { if (!tpMenu.hidden) { setTpMenu(false); tpBtn.focus(); return; } stopWalk(); return; }
    if (e.code === 'KeyT' && !e.repeat) { if (!tpFx.on && !walk.ride) setTpMenu(tpMenu.hidden); return; }
    if (e.code === 'KeyE') { if (!e.repeat) toggleSit(); e.preventDefault(); return; }
    if (steerKeys.includes(e.code) || e.code.startsWith('Shift')) { keys.add(e.code); e.preventDefault(); }
    return;
  }
  if (!fly.on) return;
  if (e.code === 'Escape') { stopFly(); return; }
  if (e.code === 'KeyC' && !e.repeat) { setCockpit(!fly.cockpit); return; }
});
on(window, 'keyup', e => keys.delete(e.code));
on(window, 'blur', () => keys.clear());
// leaving the scene (pointer out and focus gone) lets go of any held keys, so you don't keep walking
on(root, 'pointerenter', () => { hover = true; });
on(root, 'pointerleave', () => { hover = false; if (!keysOn()) keys.clear(); });
on(root, 'focusout', () => setTimeout(() => { if (!keysOn()) keys.clear(); }));
on(root, 'pointerdown', () => { if (ownTab && !root.contains(document.activeElement)) root.focus({ preventScroll: true }); }, true);

// drag anywhere on the scene to steer, like a joystick
let drag = null;
const cv = renderer.domElement;
// two fingers on a touch screen: a pinch zooms the coin telescope, as the wheel does on a desktop
const pinch = { pts: new Map(), d0: 0, f0: 0 };
const pinchD = () => { const [a, b] = [...pinch.pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
cv.addEventListener('pointerdown', e => {
  if (!walk.on) return;
  if (e.pointerType !== 'mouse') { pinch.pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pinch.pts.size === 2 && walk.scope) { pinch.d0 = Math.max(10, pinchD()); pinch.f0 = walk.scope.fov; } }
  if (drag) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), far: 0 }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (pinch.pts.has(e.pointerId)) { pinch.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.pts.size === 2 && walk.scope && pinch.d0) { const L = walk.scope.S.lim; walk.scope.fov = clamp(pinch.f0 * pinch.d0 / Math.max(10, pinchD()), L.f0, L.f1); if (drag) { drag.lx = drag.id === e.pointerId ? e.clientX : drag.lx; drag.ly = drag.id === e.pointerId ? e.clientY : drag.ly; drag.far = 99; } return; } }
  if (!drag || e.pointerId !== drag.id) return;
  drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x, e.clientY - drag.y));
  if (walk.on && !walk.eauto) {   // the camera is locked while the elevator carries you
    const zk = walk.scope ? camera.fov / 35 : 1;   // through the telescope a drag turns it as far on screen as it would the plain view
    walk.yaw -= (e.clientX - drag.lx) * 0.005 * zk; walk.pitch = clamp(walk.pitch + (e.clientY - drag.ly) * 0.004 * zk, -1.2, 1.25);
    drag.lx = e.clientX; drag.ly = e.clientY;
    if (e.pointerType === 'touch' && (walk.car || walk.bike || walk.boat)) { const st = clamp((e.clientX - drag.x) / 70, -1, 1); walk.pad.l = Math.max(0, -st); walk.pad.r = Math.max(0, st); }   // on a touch screen a sideways drag steers, like a joystick
  }
});
cv.addEventListener('wheel', e => { if (!walk.on) return; e.preventDefault(); if (walk.eauto) return;
  if (walk.scope) { walk.scope.fov = clamp(walk.scope.fov * (1 + Math.sign(e.deltaY) * 0.12), walk.scope.S.lim.f0, walk.scope.S.lim.f1); return; }   // the telescope zooms
  walk.dist = clamp(walk.dist * (1 + Math.sign(e.deltaY) * 0.1), 2, 14); }, { passive: false });
// a quick tap on a coin telescope you're near (a few steps) walks you up to it and looks through it: on a phone it's the easy way in
const scopeRay = new THREE.Raycaster(), scopeNdc = new THREE.Vector2();
function tapScope(e) {
  if (!walk.on || walk.scope || walk.sit || walk.ride || walk.car || walk.bike || walk.boat || walk.climb || walk.eauto || walk.bed || god.on || tpFx.on || typeof TN_SCOPES === 'undefined') return false;
  const p = walker.position, near = TN_SCOPES.filter(S => Math.abs(walk.y - S.deck) < 0.8 && Math.hypot(p.x - S.x, p.z - S.z) < 7); if (!near.length) return false;
  const r = cv.getBoundingClientRect(); scopeNdc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); scopeRay.setFromCamera(scopeNdc, camera);
  for (const S of near) { const hit = scopeRay.intersectObject(S.g, true).length > 0 || scopeRay.ray.distanceToPoint(new THREE.Vector3(S.x, S.y - 0.4, S.z)) < 0.55;   // the head, or close enough to it and its post
    if (hit) { tnScopeStart(S); return true; } }
  return false;
}
const endDrag = e => {
  pinch.pts.delete(e.pointerId); if (pinch.pts.size < 2) pinch.d0 = 0;
  if (drag && e.pointerId === drag.id) { const tap = e.type === 'pointerup' && drag.far < 12 && performance.now() - drag.t < 450; drag = null; walk.pad.l = walk.pad.r = 0; if (tap) tapScope(e); } };
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
// the wheel: 'modifier' zooms only with Ctrl or Cmd held, 'after-click' only once the scene is clicked; otherwise the page scrolls
if (OPT.wheel !== 'zoom') {
  let armed = false, hintT = -1e9;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (OPT.wheel === 'after-click') { cv.addEventListener('pointerdown', () => { armed = true; }); on(root, 'pointerleave', () => { armed = false; }); }
  on(root, 'wheel', e => {
    if (e.target !== cv) return;
    if (OPT.wheel === 'modifier' ? e.ctrlKey || e.metaKey : armed) { if (e.ctrlKey || e.metaKey) e.preventDefault(); return; }   // zoom the scene, not the page
    e.stopPropagation();   // the camera never sees it, so the page scrolls
    const now = performance.now();
    if (now - hintT > 4000) { hintT = now; toast(OPT.wheel === 'after-click' ? 'Click the scene, then scroll to zoom' : mac ? 'Hold \u2318 and scroll to zoom' : 'Hold Ctrl and scroll to zoom'); }
  }, { capture: true, passive: false });
}
// full screen: the Fullscreen API on the container where the browser has it; otherwise (iPhone Safari, an iframe without
// allowfullscreen) the container fills the window, and Esc or the button brings it back. The page hears of both through onFullscreenChange.
const fsBtn = byId('fsBtn'); let fill = false, fsWas = false;
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
const fsApi = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(root.requestFullscreen || root.webkitRequestFullscreen);
const isFs = () => fill || fsEl() === root;
const fsSync = () => {
  const now = isFs();
  fsBtn.setAttribute('aria-pressed', now); fsBtn.setAttribute('aria-label', now ? 'Exit full screen' : 'Full screen'); fsBtn.title = now ? 'Exit full screen (Esc)' : 'Full screen';
  if (now === fsWas) return;
  fsWas = now; resize();
  if (OPT.onFullscreenChange) try { OPT.onFullscreenChange(now); } catch (e) { setTimeout(() => { throw e; }); }   // the page's error, reported without breaking the scene
};
const setFill = v => { fill = v; root.classList.toggle('xht-fill', v); fsSync(); };
const setFs = v => {
  if (v === isFs()) return;
  if (!v) { if (fill) setFill(false); else { const x = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (x && x.catch) x.catch(() => {}); } return; }
  if (!fsApi) { setFill(true); return; }
  const x = (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' });
  if (x && x.catch) x.catch(() => setFill(true));   // refused (a permissions policy, say): fill the window instead
};
fsBtn.addEventListener('click', () => setFs(!isFs()));
on(document, 'fullscreenchange', fsSync); on(document, 'webkitfullscreenchange', fsSync);
// Esc leaves the fill-the-window mode, once it has nothing else to close (menus, walking and flying come first)
on(root, 'keydown', e => {
  if (!fill || e.code !== 'Escape' || !keysOn() || walk.on || fly.on) return;
  if (root.querySelector('.tpmenu:not([hidden])')) return;
  setFill(false);
});

function groundAt(x, z) {
  if (Math.hypot(x - TW.x, z - TW.z) < PLAZA_R) return PLAZA;
  if (x > -37 && x < -11 && z > -18 && z < 1) return 2.2;
  if (inIsland(x, z)) return 0;
  if (onStop(x, z)) return 0.25;                                       // a streetcar platform
  if (onRing(x, z)) return ringLift(x, z);                              // the outer ring, up over its two humps
  if (onRingBridge(x, z)) return 0;                                     // and its little bridges
  if (onPier(x, z) || Math.hypot(x - ISLE.x, z - ISLE.z) < ISLE.r || onLot(x, z) || onRunway(x, z)) return 0;   // the ferry piers, Centre Island and its runway
  if (z < -69 && x > -48 && x < 110) { const g = hkGround(x, z); if (g !== null) return g; }   // the hiking island and its speedboat docks
  if (x < -54 && z > -60) { const g = tnGround(x, z); if (g !== null) return g; }   // the tunnel plaza, the tunnel, the island by the falls and the mountains
  return WATER_Y;
}
// riding along: the plane flies its own tour, and the camera follows from behind or sits in the cockpit
function flyStep(dt) {
  fwd.set(0, 0, 1).applyQuaternion(plane.quaternion);
  if (fly.cockpit) {
    body.visible = true; pilot.visible = false;              // the pilot's seat: the nose, both engines and the wing in view
    body.updateMatrixWorld(true); camera.position.copy(body.localToWorld(seat.set(0, 0.44, -0.18)));   // the seat, in the body's frame, so it tips with it on the ground
    camera.quaternion.copy(plane.quaternion).multiply(body.quaternion).multiply(qFlip).multiply(qTilt)
      .multiply(qStep.setFromAxisAngle(UPV, fly.yaw)).multiply(qLevel.setFromAxisAngle(AX, fly.pitch));
  } else {
    body.visible = true; pilot.visible = true;
    sideV.copy(fwd).applyAxisAngle(UPV, fly.yaw);   // the way the camera faces, turned round the plane by the drag
    const cp = Math.cos(fly.pitch), sp = Math.sin(fly.pitch);
    want.copy(plane.position).addScaledVector(sideV, -11 * cp); want.y += 3.4 + 11 * sp;
    camera.position.lerp(want, 1 - Math.exp(-dt * 4));
    look.copy(plane.position).addScaledVector(sideV, 8 * cp);
    camera.lookAt(look);
  }
  readTimer -= dt;
  if (readTimer <= 0) {
    readTimer = 0.15;
    const alt = Math.max(0, Math.round((plane.position.y - GEAR_Y) * 11));
    readout.textContent = alt > 0 ? `${tour.label}  ·  Altitude ${alt} m` : tour.label;
  }
}

/* ---------- walking on the ground ---------- */
const walkHud = byId('walk'), sitBtn = byId('sit'), sitSep = byId('sitSep');
const walk = { on: false, car: false, bike: null, boat: null, inCh: false, roof: null, sit: null, ride: null, auto: null, yaw: 0, pitch: 0.32, dist: 5, jy: 0, vy: 0, jumpReq: false, pad: { f: 0, b: 0, l: 0, r: 0 }, phase: 0, swing: 0, y: 0, face: 0, level: 0, tight: false, fp: 0 };
// the walker: a small figure in a red toque
const walker = new THREE.Group(), fig = new THREE.Group();
const jacket = M(0x2f6fd8, { roughness: 0.7 }), pants = M(0x23262e), skin = M(0xe2b48f, { roughness: 0.8 }), toqueM = M(0xd2352c), shoeM = M(0x15161a);
const limb = (w, h, d, m, x, y) => { const g = new THREE.Group(); g.position.set(x, y, 0); const b = box(w, h, d, m); b.position.y = -h / 2; g.add(b); fig.add(g); return g; };
const legL = limb(0.15, 0.42, 0.17, pants, -0.09, 0.44), legR = limb(0.15, 0.42, 0.17, pants, 0.09, 0.44);
for (const lg of [legL, legR]) { const sh = box(0.16, 0.07, 0.24, shoeM); sh.position.set(0, -0.42, 0.03); lg.add(sh); }
put(box(0.36, 0.42, 0.22, jacket), 0, 0.66, 0, fig);
const armL = limb(0.1, 0.38, 0.12, jacket, -0.24, 0.85), armR = limb(0.1, 0.38, 0.12, jacket, 0.24, 0.85);
for (const a of [armL, armR]) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), skin); h.position.y = -0.4; a.add(h); }
put(new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), skin), 0, 1.02, 0, fig);
put(new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toqueM), 0, 1.05, 0, fig);
put(cyl(0.158, 0.158, 0.05, M(0xf2efe8), 20), 0, 1.06, 0, fig);
put(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M(0xf2efe8)), 0, 1.22, 0, fig);
for (const x of [-0.05, 0.05]) put(new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), shoeM), x, 1.04, 0.14, fig);
fig.scale.setScalar(0.85);
walker.add(fig);
const blob = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45, depthWrite: false }));
blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; walker.add(blob);
walker.visible = false; scene.add(walker);
const camT = new THREE.Vector3(), camW = new THREE.Vector3();
function escOn(x, z) { return x >= ESC.x0 && x <= ESC.x1 && Math.abs(z - ESC.z) < 0.42; }
function escH(x) { return ESC.top * clamp((x - ESC.x0) / (ESC.x1 - ESC.x0), 0, 1); }
function inHall(x, z) { return walk.y < 1.1 && x > -37 && x < -11 && z > -18 && z < 1.3; }   // City Hall ground-floor lobby
function walkCeiling(x, z) {
  if (x < -54) { const c = tnCeil(x, z); if (c) return c; }   // under the tunnel's glass
  { const L = LIFTS.find(l => l.rider); if (L) return L.y + 1.95; }
  for (const L of LIFTS) if (Math.abs(x - L.x) < 0.5 && Math.abs(z - L.z) < 0.5 && Math.abs(walk.y - L.y) < 0.6) return L.y + 1.95;
  if (walk.roof !== null) return 99;
  if (walk.inCh) return walk.y > 1.5 || x > ESC.hole0 ? CH.y + CH_H : HALL.h;
  if (walk.level === 1) return POD_Y + POD_H;
  if (walk.level === 2) return SKY_Y + SKY_H - 0.2;
  if (walk.level === 3) return 99;
  if (Math.hypot(x - TW.x, z - TW.z) < 3.4) return PLAZA + LOB_H;
  if (aqIn(x, z) && walk.y < AQ.CEIL) return z > AQ_BIG.z0 - 0.2 && Math.abs(x - AQ.TX) < AQ_ARCH.hw ? AQ_ARCH.wall + AQ_ARCH.hw * 0.95 : AQ.CEIL;   // the aquarium: its ceiling, or the tunnel's glass
  if (inHall(x, z)) return HALL.h;
  { const c = vhCeiling(x, z); if (c) return c; }
  if (cabInside(x, z) && walk.y > CAB.y - 0.3) return CAB.y + cabCeilV(x, z - CAB.z);   // under the cabin's roof
  { const L = ferryLocal(x, z); if (L && walk.y < FERRY.R + ferryLift(L.lx, L.lz) - 0.5) return (walk.y > 1 || stairH(L.lx, L.lz) !== null ? FERRY.R : Math.abs(L.lz) < 4.6 ? FERRY.P - 0.05 : 99) + ferryLift(L.lx, L.lz); }
  return 99;
}
function chTier(x, z) {   // on the step under the council chamber's back row
  const dx = x - CH.x, dz = z - CH.z, r = Math.hypot(dx, dz); if (r < CH_TIER[0] || r > CH_TIER[1]) return false;
  let a = Math.atan2(dx, dz); if (a < 0) a += Math.PI * 2; return CH_TIER_A.some(([t0, t1]) => a >= t0 && a <= t1);
}
function walkHeight(x, z) {
  { const L = LIFTS.find(l => l.rider); if (L) return L.y; }                                                          // riding a City Hall lift
  if (walk.roof !== null) return LIFTS[walk.roof].roofY;                                                              // on a City Hall tower roof
  if (elev.rider) return elev.y;                                                                                      // riding the CN Tower elevator
  if (walk.level === 1) return POD_Y;                                                                                 // on the observation deck
  if (walk.level === 2) return SKY_Y;                                                                                 // in the SkyPod
  if (walk.level === 3) return PATIO_Y;                                                                               // on the patio on top of the pod
  if (walk.inCh || walk.y < 1.1) {
    if (escOn(x, z)) return escH(x);                                                                                  // on the escalator
    if (walk.inCh && walk.y > 1.5 && Math.hypot(x - CH.x, z - CH.z) < CH_R - 0.05) return ESC.top + (chTier(x, z) ? 0.18 : 0);   // in the council chamber, up on the step under the back row
  }
  { const hs = vhSurf(x, z); if (hs && hs.length) return vhPick(hs); }                                                 // inside Vari Hall, on any of its floors
  if (inHall(x, z)) return 0;                                                                                         // inside the City Hall lobby
  if (vhLawn(x, z)) return 0.16;                                                                                      // on a Vari Hall lawn
  { const fh = ferryHeight(x, z); if (fh !== null) return fh; }                                                      // aboard the ferry
  { const B = bridgeAt(x, z); if (B) return Math.max(groundAt(x, z), B.y); }                                         // on the bridge
  if (x > -40.5 && x <= -37 && z > -13 && z < -5) return 2.2 * (x + 40.5) / 3.5;                                      // ramp up to City Hall
  return groundAt(x, z);
}
// on a tower roof: the penthouse (cab and doorway only), then the open strip inside the railings
function roofBlocked(x, z) {
  const L = LIFTS[walk.roof], dx = x - L.x, dz = z - L.z;
  if (Math.abs(dx) < 0.8 && dz > -0.8 && dz < 0.85) {
    if (Math.abs(dx) >= 0.38 || dz <= -0.38) return true;
    if (dz > 0.45) return !(L.level === 1 && !L.moving && L.open > 0.6);
    return !(L.level === 1 && !L.moving);
  }
  const tx = x - CH.x - L.ox, tz = z - CH.z, d = Math.hypot(tx, tz); let a = Math.atan2(tx, tz); if (a < 0) a += Math.PI * 2;
  if (d < 6.85 || d > 8.3 || a < L.w0 || a > L.w1) return true;
  return Math.hypot(tx - Math.sin(L.mastA) * 7.45, tz - Math.cos(L.mastA) * 7.45) < 0.3;
}
function walkBlocked(x, z, y) {
  if (walkHeight(x, z) === WATER_Y) return true;
  if (x < -54 && tnBlocked(x, z)) return true;                                          // the tunnel shuttle
  if (ringParapet(x, z, 0.15)) return true;                                             // the low walls along the ring's humps
  { const fb = ferryBlocked(x, z); if (fb !== null) return fb; }                         // the ferry: its gates, walls, stairs and seats
  if (isleBlocked(x, z)) return true;                                                   // the island's trees, benches and lighthouse
  if (z < -69 && hkGround(x, z) !== null && (lakeWater(x, z) || hkObst(x, z, 0.25))) return true;   // the hiking island's lake, trees, rocks, posts and bench
  if (z < -100 && bikes.some(b => b !== walk.bike && bikeHit(b, x, z, 0.12))) return true;   // the two bikes
  if (!walk.car && (carHit(x, z) || lotBlocked(x, z))) return true;                     // the Model 3, the Superchargers and the lot lamps
  if (walk.roof !== null) return roofBlocked(x, z);
  if ((walk.inCh || walk.y < 1.1) && escOn(x, z)) {                                     // escalator: get on only at either end
    const c = walker.position;
    return !(escOn(c.x, c.z) || x < ESC.x0 + 0.35 || (walk.inCh && x > ESC.x1 - 0.35));
  }
  if (walk.inCh && walk.y > 1.5) {                                                      // inside the council chamber
    if (Math.hypot(x - CH.x, z - CH.z) > CH_R - 0.5) return true;
    if (x > ESC.hole0 - 0.15 && x < ESC.x1 && Math.abs(z - ESC.z) < ESC.hw + 0.15) return true;  // the opening and its railing
    return chamberItems.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
  }
  if (x > -31.4 && x < -14.6 && z > 5.65 && z < 14.35) return true;                     // the rink
  if (SEATS.some(st => Math.hypot(x - st.x, z - st.z) < 0.45 && Math.abs(walk.y - (st.y || 0)) < 1)) return true;   // stone benches (not the chamber's seats overhead)
  if (tramHit(x, z)) return true;                                                       // the streetcar
  {   // the bridge: not onto its timber steps or the arch's footings, and no stepping off its edge onto an island below
    const B = bridgeAt(x, z), here = bridgeAt(walker.position.x, walker.position.z);
    if (B && B.step) return true;
    if (BR_FEET.some(f => Math.hypot(x - f.x, z - f.z) < 0.6)) return true;
    if (B && BR_BENCH.some(b => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * Math.cos(b.a) - dz * Math.sin(b.a)) < 0.32 && Math.abs(dx * Math.sin(b.a) + dz * Math.cos(b.a)) < 0.82; })) return true;   // benches
    if (here && here.y > 0.6 && !B) return true;
    { const dT = railDist(x, z); if (dT < 0.24 && dT < railDist(walker.position.x, walker.position.z) - 1e-4) return true; }   // the glass railings, ramps included
  }
  if (y < 1.1 && x > -37 && x < -11 && z > -18 && z < 1.05) {                           // City Hall ground floor
    if (z > 0.6) return !(x > -25.3 && x < -22.7 && hallDoors.k > 0.7);                // the front wall, open only at the doors
    for (const L of LIFTS) {                                                            // a lift: its doorway and cab
      const dx = x - L.x, dz = z - L.z;
      if (Math.abs(dx) < 0.62 && dz > -0.62 && dz < 1.3) {
        if (Math.abs(dx) >= 0.38 || dz <= -0.38) return true;
        if (dz > 0.45 && dz < 1.0) return !(L.level === 0 && !L.moving && L.open > 0.6);
        if (dz <= 0.45) return !(L.level === 0 && !L.moving);
        return false;
      }
    }
    if (x < HALL.x0 + 0.25 || x > HALL.x1 - 0.25) return true;
    if (z < HALL.z0 + 0.25 && !(x > ALC.x0 + 0.25 && x < ALC.x1 - 0.25 && z > ALC.z0 + 0.25)) return true;   // back wall, open into the escalator alcove
    if (x > ESC.x0 + 0.05 && x < ESC.x1 + 0.15 && Math.abs(z - ESC.z) < 0.68) return true;   // the escalator's sides
    return hallItems.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
  }
  { const tb = towerBlocked(x, z); if (tb !== null) return tb; }
  { const d = Math.hypot(x - TW.x, z - TW.z);
    if (d > 6.25 && d < 9.15 && !CN_PATHS.some(a => angGap(angAt(x, z), a) < 7 * deg)) return true;   // inner ring garden
    if (CN_ROUND.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 1.7)) return true; }   // round gardens
  { const [lx, lz] = hdLocal(x, z); if ((Math.abs(lx) < 1.25 && lz > -0.85 && lz < 1.1) || Math.hypot(lx - 0.35, lz - 2.5) < 0.55) return true; }
  if (gdBlocked(x, z)) return true;                                                    // the aquarium's walls and tanks, and the gardens' trees, lamps and pond
  { const dx = x - RC.x, dz = z - RC.z, d = rcD(dx, dz);   // the Rogers Centre: open only on the field and through the tunnel
    if (d < 11.2 && !(d < 5.55 || rcInTunnel(dx, dz))) return true; }
  if (y > 1.5 && chTower(x, z, 6.3, 8.6)) return true;                                  // the two towers
  if (y > 1.5 && Math.hypot(x - CH.x, z - CH.z) < CH_R + 0.3) return true;              // council chamber
  if (y < 1 && z > 2.2 && z < 2.7) { const k = Math.round((x + 36.4) / 3.1); if (k >= 0 && k <= 8 && Math.abs(x + 36.4 - k * 3.1) < 0.3) return true; }   // colonnade
  if (vhBlocked(x, z)) return true;                                                     // York University island
  return false;
}
// the CN Tower: lobby walls with a doorway, fins, ticket desk, elevator tube, and the observation deck
function towerBlocked(x, z) {
  const dx = x - TW.x, dz = z - TW.z, d = Math.hypot(dx, dz);
  const [ae, te] = axis(dx, dz, CN_ENT);
  const tube = () => {
    if (d <= CAB_R - 0.08) return !(elev.rider || (!elev.moving && elev.level === walk.level));
    if (d < TUBE_R + 0.25) return !(ae > 0 && Math.abs(te) < 0.45);
    return false;
  };
  if (walk.level === 1) {
    if (d > DECK_R - 0.26) return true;                                                               // railing at the windows
    for (let k = 0; k < 3; k++) { const [ab, tb] = axis(dx, dz, CN_A0 + k * 120 * deg); if (ab > 2.1 && ab < 2.7 && Math.abs(tb) < 0.8) return true; }
    for (const a of [CN_PATHS[0], CN_PATHS[2], CN_ENT + Math.PI]) { const [av, tv] = axis(dx, dz, a); if (Math.hypot(av - (DECK_R - 0.38), tv) < 0.3) return true; }
    { const [al, tl] = axis(dx, dz, LADDERS[0].a); if (al > 1.12 && al < 1.48 && Math.abs(tl) < 0.32) return true; }        // the ladder up to the patio
    return tube();
  }
  if (walk.level === 2) {                                                                               // the SkyPod: its railing, and the hatch the ladder comes up through
    const [h0, h1, ht] = LADDERS[1].hatch, [al, tl] = axis(dx, dz, LADDERS[1].a);
    return d > SKY_R - 0.37 || (al > h0 - 0.1 && al < h1 + 0.1 && Math.abs(tl) < ht + 0.13);
  }
  if (walk.level === 3) {                                                                               // the patio: its railing, the shaft, the hatch and the shaft ladder
    if (d > 2.36 || hexD(dx, dz) < shaftR(PATIO_Y) * 0.866 + 0.18) return true;
    { const [h0, h1, ht] = LADDERS[0].hatch, [al, tl] = axis(dx, dz, LADDERS[0].a); if (al > h0 - 0.08 && al < h1 + 0.05 && Math.abs(tl) < ht + 0.12) return true; }
    { const [al, tl] = axis(dx, dz, LADDERS[1].a); if (al > 0 && al < 1.42 && Math.abs(tl) < 0.32) return true; }
    return false;
  }
  if (d > 5.2) return null;
  const h = hexD(dx, dz);
  if (h > 3.0) {
    if (h < 3.45 && !(ae > 0 && Math.abs(te) < 0.68)) return true;                            // lobby wall, except the doorway
    for (let k = 0; k < 3; k++) { const [af, tf] = axis(dx, dz, CN_A0 + k * 120 * deg); if (af > 3.1 && af < cnR(0) + 0.35 && Math.abs(tf) < 0.75) return true; }
    return false;
  }
  { const [ad, td] = axis(dx, dz, CN_A0); if (ad > 1.95 && ad < 2.75 && Math.abs(td) < 0.95) return true; }   // ticket desk
  return tube();
}
// the glass elevator: two stops (lobby and observation deck), fully automatic; ladders go on up from the deck to the patio and the SkyPod.
// Walk up to the tube and the cab comes to your floor; step in and it turns you to face the door, rides to the other stop
// with your controls paused, and walks you out.
const elevHint = byId('elevHint');
const ELEV_NAMES = ['Lobby', 'Observation deck'];
function elevStart(to, rider) {
  if (elev.moving || to < 0 || to >= LEVEL_Y.length || to === elev.level) return;
  Object.assign(elev, { moving: true, from: elev.level, to, k: 0, rider, dur: 2.2 + Math.abs(LEVEL_Y[to] - LEVEL_Y[elev.level]) * 0.2 });
}
const elevDist = () => Math.hypot(walker.position.x - TW.x, walker.position.z - TW.z);
const ELEV_FACE = CN_ENT + Math.PI / 2;   // facing out through the cab's door
function elevStep(dt) {
  if (elev.moving) {
    elev.k = Math.min(1, elev.k + dt / elev.dur);
    const e = elev.k < 0.5 ? 2 * elev.k * elev.k : 1 - (-2 * elev.k + 2) ** 2 / 2;
    elev.y = LEVEL_Y[elev.from] + (LEVEL_Y[elev.to] - LEVEL_Y[elev.from]) * e;
    if (elev.k >= 1) {
      elev.moving = false; elev.level = elev.to; elev.y = LEVEL_Y[elev.level];
      if (elev.rider) { walk.level = elev.to; elev.rider = false; }
    }
  }
  cab.position.y = elev.y;
  const d = walk.on ? elevDist() : 99;
  const here = walk.on && !walk.climb && !walk.eauto && !elev.rider && !walk.ride && !walk.car && !walk.bike && !walk.boat && !walk.sit
    && (walk.level === 1 || walk.level === 0 && walk.roof === null && !walk.inCh && hexD(walker.position.x - TW.x, walker.position.z - TW.z) < 3.1);
  if (here && !elev.moving && elev.level !== walk.level && d < 2.2) elevStart(walk.level, false);   // walk up to the tube and the cab comes to you
  if (here && elev.armed && !elev.moving && elev.level === walk.level && d < CAB_R - 0.15 && walk.jy === 0) {   // stepped in: it takes over
    walk.eauto = { phase: 'turn', t: 0, to: 1 - walk.level }; elev.armed = false;
    walk.jumpReq = false; setTpMenu(false); tpBtn.hidden = true;
  }
  if (!walk.eauto && !elev.rider && d > CAB_R + 0.1) elev.armed = true;
  if (elevHint) elevHint.textContent = !walk.on ? ''
    : elev.rider ? (elev.to > elev.from ? 'Going up to the ' : 'Going down to the ') + ELEV_NAMES[elev.to].toLowerCase() + '…'
    : walk.eauto ? (walk.eauto.phase === 'out' ? 'Arrived. Stepping out…' : 'Stepping into the elevator…')
    : walk.climb ? ''
    : here && d < 2.4 && (elev.moving || elev.level !== walk.level) ? 'The elevator is on its way…'
    : walk.level === 0 && here && d < 2.4 ? 'Step into the elevator to ride up to the observation deck.'
    : walk.level === 1 ? 'On the CN Tower observation deck. Step into the elevator to go down, or take the ladder up to the patio.'
    : walk.level === 3 ? 'On the CN Tower patio. Ladders go down to the deck and up the shaft to the SkyPod.'
    : walk.level === 2 ? 'In the CN Tower SkyPod. Take the ladder back down to the patio.' : '';
}
// the ride itself: no control from stepping in until you're out on the other floor
function elevAutoStep(dt) {
  const A = walk.eauto, p = walker.position; A.t += dt;
  let moving = false;
  if (A.phase === 'turn' || A.phase === 'ride') {   // glide to the middle of the cab, turn round to face the door, and go
    const k = 1 - Math.exp(-dt * 6); p.x += (TW.x - p.x) * k; p.z += (TW.z - p.z) * k;
    walk.face = angTo(walk.face, ELEV_FACE, 1 - Math.exp(-dt * 9));
    if (A.phase === 'turn' && A.t > 0.75) { elevStart(A.to, true); A.phase = 'ride'; }
    else if (A.phase === 'ride' && !elev.rider) { A.phase = 'out'; A.t = 0; }   // arrived: elevStep has moved you to the new floor
  } else {   // walk straight out through the door
    const tx = TW.x + Math.cos(CN_ENT) * 1.7, tz = TW.z - Math.sin(CN_ENT) * 1.7, dx = tx - p.x, dz = tz - p.z, dd = Math.hypot(dx, dz), v = 1.8 * dt;
    if (dd <= v || A.t > 3) { p.x = tx; p.z = tz; walk.eauto = null; tpBtn.hidden = false; walkWhere.textContent = walk.level ? 'CN Tower observation deck' : 'CN Tower lobby'; }
    else { p.x += dx / dd * v; p.z += dz / dd * v; moving = true; }
    walk.face = angTo(walk.face, ELEV_FACE, 1 - Math.exp(-dt * 9));
  }
  walker.rotation.y = walk.face;
  // the camera swings round behind you as you turn to the door, and stays there, locked, until you're out
  const kc = 1 - Math.exp(-dt * 5);
  walk.yaw = angTo(walk.yaw, walk.face + Math.PI, kc); walk.pitch += (0.32 - walk.pitch) * kc;
  walk.y = walkHeight(p.x, p.z); walker.position.y = walk.y; walk.jy = walk.vy = 0; walk.jumpReq = false;
  if (moving) { walk.phase += dt * 9; walk.swing = 0.45; } else walk.swing = Math.max(0, walk.swing - dt * 4);
  const sw = Math.sin(walk.phase) * walk.swing;
  legL.rotation.x = sw; legR.rotation.x = -sw; armL.rotation.x = -sw * 0.9; armR.rotation.x = sw * 0.9;
  fig.position.set(0, 0, 0); fig.rotation.x = 0; blob.position.y = 0.02;
  sitBtnState(false, 'Sit'); sitHintText('');
  placeWalkCam(1 - Math.exp(-dt * 10));
}
// the floor a lift is passing: G for the lobby, then the tower's floors, then R for the roof
function liftFloor(L) {
  if (!L.moving) return L.level ? 'R' : 'G';
  const n = Math.floor(1 + (L.y / L.roofY) * L.floors + 0.5);
  return n > L.floors ? 'R' : n <= 1 ? 'G' : String(n);
}
// the screen in the cab: an arrow while moving, the floor number in large type with its line under it, or just GROUND or ROOF at either end
function liftScreen(L) {
  if (!L.scr) return;
  const f = liftFloor(L), dir = L.moving ? (L.to ? 1 : -1) : 0, key = f + dir;
  if (key === L.scrKey) return;
  L.scrKey = key;
  const cv = L.scr.image, g = cv.getContext('2d'), w = cv.width, h = cv.height;
  g.fillStyle = '#07111d'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const end = f === 'G' || f === 'R', word = { G: 'GROUND', R: 'ROOF' }[f];
  g.fillStyle = '#ffb347';
  if (end) {   // at either end only the name shows, as large as fits beside the arrow
    const cx = dir ? 160 : w / 2, room = dir ? 172 : 232;
    g.font = '700 64px Archivo, Arial, sans-serif'; const fs = Math.min(64, 64 * room / g.measureText(word).width);
    g.font = `700 ${fs | 0}px Archivo, Arial, sans-serif`; g.fillText(word, cx, dir ? 66 : 80);
  } else { g.font = '700 86px Archivo, Arial, sans-serif'; g.fillText(f, w / 2 + 12, 66); }
  if (dir) {
    g.beginPath(); const ax = 44, ay = 66;
    if (dir > 0) { g.moveTo(ax, ay - 26); g.lineTo(ax + 22, ay + 10); g.lineTo(ax - 22, ay + 10); }
    else { g.moveTo(ax, ay + 26); g.lineTo(ax + 22, ay - 10); g.lineTo(ax - 22, ay - 10); }
    g.closePath(); g.fill();
  }
  if (!end) { g.fillStyle = '#d8e6f5'; g.font = '600 21px Archivo, Arial, sans-serif'; g.fillText(`FLOOR ${f} OF ${L.floors}`, w / 2, 134); }
  L.scr.needsUpdate = true;
}
// the City Hall lifts: walk up and the doors open; stand in the cab a moment and it goes non-stop to the other end
function liftStep(dt) {
  const p = walker.position; let hint = '';
  LIFTS.forEach((L, i) => {
    const dx = p.x - L.x, dz = p.z - L.z;
    const wl = !walk.on ? -1 : walk.roof === i ? 1 : walk.roof === null && walk.level === 0 && !walk.inCh && walk.y < 1.1 && !elev.rider ? 0 : -1;
    const inCab = Math.abs(dx) < 0.4 && Math.abs(dz) < 0.42, nearDoor = Math.hypot(dx, dz - 0.8) < 2.2;
    if (L.moving) {
      L.open = Math.max(0, L.open - dt * 2.5);
      if (L.open === 0) {   // the doors shut first, then the ride
        L.k = Math.min(1, L.k + dt / 7);
        const e = L.k < 0.5 ? 2 * L.k * L.k : 1 - (-2 * L.k + 2) ** 2 / 2, y0 = L.from ? L.roofY : 0, y1 = L.to ? L.roofY : 0;
        L.y = y0 + (y1 - y0) * e;
        if (L.k >= 1) {
          L.moving = false; L.level = L.to; L.y = y1;
          if (L.rider) { L.rider = false; L.armed = false; walk.roof = L.to ? i : null; walk.y = L.y; }
        }
      }
      if (L.rider) hint = (L.to ? `Going up to the ${i ? 'east' : 'west'} tower roof…` : 'Going down to the lobby…') + ({ R: ' Roof.', G: ' Ground.' }[liftFloor(L)] || ` Floor ${liftFloor(L)} of ${L.floors}.`);
    } else if (wl >= 0 && wl !== L.level) {
      if (nearDoor) Object.assign(L, { moving: true, from: L.level, to: wl, k: 0, rider: false, wait: 0 });   // call it
    } else if (wl >= 0) {
      L.open += ((nearDoor || inCab ? 1 : 0) - L.open) * (1 - Math.exp(-dt * 5));
      const inDoor = Math.abs(dx) < 0.45 && dz > -0.45 && dz < 1.15;
      if (inDoor && L.armed && L.open > 0.3 && !walk.auto && walk.jy === 0 && !walk.sit) { walk.auto = { L, phase: 'in', t: 0 }; L.armed = false; }
      if (!inDoor && !walk.auto) L.armed = true;
    } else L.open = Math.max(0, L.open - dt * 2.5);
    L.cab.position.y = L.y;
    liftScreen(L);
    for (const g of L.panels) g.position.x = g.userData.home + g.userData.dir * 0.48 * (g.userData.top === (L.level === 1) ? L.open : 0);
  });
  if (walk.on && walk.roof !== null && !hint) hint = `On the ${walk.roof ? 'east' : 'west'} tower roof of City Hall. Step back into the lift to go down.`;
  if (hint && elevHint) elevHint.textContent = hint;
}
const liftRider = () => LIFTS.find(l => l.rider);
// riding a City Hall lift takes over: you're walked in to face the floor screen, carried to the other end, and walked out
function liftAuto(dt) {
  const A = walk.auto, L = A.L, p = walker.position;
  const walkTo = (x, z) => {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), v = 2.6 * dt;
    if (d <= v) { p.x = x; p.z = z; return 0; }
    p.x += dx / d * v; p.z += dz / d * v; walk.face = Math.atan2(dx, dz); return 2.6;
  };
  let moved = 0, msg = '';
  A.t += dt;
  if (A.phase === 'in') {
    moved = walkTo(L.x, L.z); msg = 'Stepping into the lift…';
    if (!moved) { walk.face = Math.PI; Object.assign(L, { moving: true, from: L.level, to: 1 - L.level, k: 0, rider: true, wait: 0 }); A.phase = 'ride'; }
  } else if (A.phase === 'ride') {
    p.x = L.x; p.z = L.z; walk.face = Math.PI;
    if (!L.moving && !L.rider) { A.phase = 'wait'; A.t = 0; }
  } else if (A.phase === 'wait') {
    p.x = L.x; p.z = L.z; msg = L.level ? 'Arrived at the roof.' : 'Arrived at the lobby.';
    if (A.t > 0.6) walk.face = 0;
    if (L.open > 0.85 && A.t > 0.9) A.phase = 'out';
  } else {
    moved = walkTo(L.x, L.z + 1.45); msg = L.level ? 'Stepping out onto the roof…' : 'Stepping out into the lobby…';
    if (!moved) { walk.auto = null; walk.yaw = Math.PI; walk.face = 0; msg = ''; }
  }
  if (msg && elevHint) elevHint.textContent = msg;
  return moved;
}
// teleport spots, one per island: where you land, which way you face, and what the top-left label says
const TP_SPOTS = {
  hall: { x: -22, z: 16.5, face: Math.PI, name: 'Walking in Nathan Phillips Square' },
  dome: { x: 23, z: 17.3, face: Math.PI, name: 'Walking by the Rogers Centre' },
  cn: { x: TW.x + Math.cos(CN_ENT) * 14, z: TW.z - Math.sin(CN_ENT) * 14, face: Math.atan2(-Math.cos(CN_ENT), Math.sin(CN_ENT)), name: 'Walking by the CN Tower' },
  york: { x: -20.6, z: -26, face: Math.PI, name: 'Walking at York University' },
  ferry: { x: PIERS[0].x1 - 2.2, z: FERRY.zc, face: -Math.PI / 2, name: 'At the ferry dock' },
  isle: { x: ISLE.x, z: ISLE.z - 4, face: 0, name: 'On Centre Island' },
  hike: { x: 30, z: -112, face: Math.PI, name: 'On the hiking island dock' },
  cabin: { x: 97.5, z: CAB.z, face: -Math.PI / 2, name: 'On the cabin dock' },
  boat: { x: 30, z: -74, face: Math.PI, name: 'At the speedboat dock' },
  mimico: (() => { const p = tnAt((TN_ROUTE.m.pl0 + TN_ROUTE.m.pl1) / 2 + 1.3 + 1.6), q = tnLat(p, TN_O.plat - 0.2); return { x: q.x, z: q.z, y: 0.6, face: p.h, name: 'At Mimico station' }; })(),
  tunnel: (() => { const p = tnAt((TN_ROUTE.m.d1 + TN_ROUTE.m.port) / 2), o = -1.8; return { x: p.x - Math.cos(p.h) * o, z: p.z + Math.sin(p.h) * o, y: TN.deep, face: p.h, name: 'In the glass tunnel' }; })(),
  falls: { get x() { return tnW(TN_CAVE.cs, TN_CAVE.face - TN_CAVE.bal / 2).x; }, get z() { return tnW(TN_CAVE.cs, TN_CAVE.face - TN_CAVE.bal / 2).z; }, y: 0, face: Math.PI, name: 'At Niagara Falls' },
  lookout: { get x() { return TN_LOOK.x - Math.sin(TN_LOOK.h) * 1.2; }, get z() { return TN_LOOK.z - Math.cos(TN_LOOK.h) * 1.2; }, get y() { return TN_LOOK.y; }, get face() { return TN_LOOK.h; }, name: 'At the falls lookout' },
};
const walkWhere = byId('walkWhere'), tpBtn = byId('tpBtn'), tpMenu = byId('tpMenu');
function resetWalkState() {
  standUp();
  if (walk.climb) { walk.climb = null; blob.visible = true; tpBtn.hidden = false; }
  if (walk.eauto) { walk.eauto = null; tpBtn.hidden = false; } elev.armed = true;
  Object.assign(walk, { pitch: 0.32, dist: 5, phase: 0, swing: 0, level: 0, jy: 0, vy: 0, jumpReq: false, inCh: false, roof: null });
  for (const L of LIFTS) if (L.rider) { L.rider = false; L.moving = false; L.level = L.to; L.y = L.level ? L.roofY : 0; }
  walk.auto = null; for (const L of LIFTS) L.armed = true;
  if (elev.rider) { elev.rider = false; elev.moving = false; elev.level = elev.to; elev.y = LEVEL_Y[elev.level]; }
}
function teleport(id) {
  const sp = TP_SPOTS[id]; if (!sp || !walk.on) return;
  resetWalkState();
  if (sp.y !== undefined) walk.y = sp.y;   // a spot below the lake (the tunnel): stand on its deck, not the water over it
  let x = sp.x, z = sp.z;
  if (walkBlocked(x, z, 0)) {                                   // landing spot taken: try nearby points in widening rings
    search: for (let r = 0.6; r < 6; r += 0.6) for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, tx = sp.x + Math.sin(a) * r, tz = sp.z + Math.cos(a) * r;
      if (!walkBlocked(tx, tz, 0)) { x = tx; z = tz; break search; }
    }
  }
  walk.y = walkHeight(x, z); if (!(walk.y > -1) && sp.y === undefined) walk.y = 0;
  walker.position.set(x, walk.y, z); walker.rotation.y = walk.face = sp.face; walk.yaw = sp.face + Math.PI;
  walkWhere.textContent = sp.name;
  placeWalkCam(1);
}
function setTpMenu(open) { tpMenu.hidden = !open; tpBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) tpMenu.querySelector('button')?.focus(); }
tpBtn.addEventListener('click', () => setTpMenu(tpMenu.hidden));
tpMenu.querySelectorAll('[data-tp]').forEach(b => b.addEventListener('click', () => { setTpMenu(false); startTeleport(b.dataset.tp); }));
// teleport effect: a column of light rises round you, sparks spiral up, you stretch thin and vanish in a flash,
// then the same column drops onto the new spot and you reform inside it as the sparks fall
const tpFx = { on: false, t: 0, id: null, swapped: false };
const TP_OUT = 0.75, TP_ALL = 1.6, tpFlash = byId('tpFlash');
const tpGroup = new THREE.Group(); tpGroup.visible = false; scene.add(tpGroup);
const tpAdd = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const tpBeamTex = canvasTex(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const tpBeamM = tpAdd(0x8fe6ff, 0); tpBeamM.map = tpBeamTex; tpBeamM.alphaMap = tpBeamTex;
const tpBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 3.4, 24, 1, true), tpBeamM); tpBeam.position.y = 1.7; tpGroup.add(tpBeam);
const tpCoreM = tpAdd(0xffffff, 0); tpCoreM.map = tpBeamTex; tpCoreM.alphaMap = tpBeamTex;
const tpCore = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.4, 16, 1, true), tpCoreM); tpCore.position.y = 1.7; tpGroup.add(tpCore);
const tpRingM = tpAdd(0x9ff0ff, 0);
const tpRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 40), tpRingM); tpRing.rotation.x = -Math.PI / 2; tpRing.position.y = 0.03; tpGroup.add(tpRing);
const tpRing2 = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.92, 40), tpRingM); tpRing2.rotation.x = -Math.PI / 2; tpRing2.position.y = 0.035; tpGroup.add(tpRing2);
const TP_N = 48, tpSparkM = tpAdd(0xd8fbff, 1);
const tpSparks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), tpSparkM, TP_N); tpSparks.frustumCulled = false; tpGroup.add(tpSparks);
const tpSeed = Array.from({ length: TP_N }, (_, i) => ({ a: i / TP_N * Math.PI * 6, r: 0.35 + Math.random() * 0.4, d: Math.random() * 0.4, sp: 0.8 + Math.random() * 0.6 }));
const tpD = new THREE.Object3D();
tpGroup.traverse(o => { o.userData.noCast = true; o.castShadow = false; o.receiveShadow = false; });
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function startTeleport(id) {
  if (!walk.on || tpFx.on || !TP_SPOTS[id]) return;
  if (reduceMotion) { teleport(id); return; }
  standUp(); keys.clear(); Object.assign(walk.pad, { f: 0, b: 0, l: 0, r: 0 });
  Object.assign(tpFx, { on: true, t: 0, id, swapped: false });
  tpGroup.position.set(walker.position.x, walker.position.y, walker.position.z); tpGroup.visible = true;
}
function startTeleportTo(fn) {   // the same column of light, to somewhere that isn't a spot on the menu
  if (!walk.on || tpFx.on) return;
  if (reduceMotion) { fn(); return; }
  keys.clear(); Object.assign(walk.pad, { f: 0, b: 0, l: 0, r: 0 });
  Object.assign(tpFx, { on: true, t: 0, id: fn, swapped: false });
  tpGroup.position.set(walker.position.x, walker.position.y, walker.position.z); tpGroup.visible = true;
}
function rcToSeat() {
  const st = RC_SEAT; walk.sit = st; st.who = walker; walk.jy = walk.vy = 0;
  walker.position.set(st.x, st.y, st.z); walk.y = st.y; walker.rotation.y = walk.face = st.face;
  walk.yaw = Math.atan2(st.x - TW.x, st.z - TW.z); walk.pitch = -0.08;   // the camera low behind you, tilted up enough to show the CN Tower over the open end and the field below it
  rcRoofOpen();
  legL.rotation.x = legR.rotation.x = -1.5; armL.rotation.x = armR.rotation.x = -0.45;
  walkWhere.textContent = 'In the Rogers Centre stands'; placeWalkCam(1);
}
function rcToField() {
  walker.position.set(RC.x, 0, RC.z); walk.y = 0; walk.jy = walk.vy = 0; walker.rotation.y = walk.face = 0; walk.yaw = Math.PI; walk.pitch = 0.32;
  walkWhere.textContent = 'On the field at the Rogers Centre'; placeWalkCam(1);
}
function endTeleportFx() {
  tpFx.on = false; tpGroup.visible = false; tpFlash.style.opacity = 0;
  walker.scale.set(1, 1, 1); fig.position.y = 0;
}
function tpStep(dt) {
  tpFx.t += dt; const t = tpFx.t;
  if (!tpFx.swapped && t >= TP_OUT) {             // the swap happens under the brightest part of the flash
    tpFx.swapped = true; walker.scale.set(1, 1, 1); if (typeof tpFx.id === 'function') tpFx.id(); else teleport(tpFx.id);
    tpGroup.position.set(walker.position.x, walker.position.y, walker.position.z);
  }
  const out = !tpFx.swapped, u = out ? t / TP_OUT : (t - TP_OUT) / (TP_ALL - TP_OUT);   // 0..1 in each half
  const ease = x => x * x * (3 - 2 * x);
  // you: stretch tall and thin going out, the reverse coming in
  const thin = out ? ease(clamp((u - 0.25) / 0.75, 0, 1)) : 1 - ease(clamp(u / 0.6, 0, 1));
  walker.scale.set(1 - thin * 0.97, 1 + thin * 0.9, 1 - thin * 0.97); fig.position.y = thin * 0.4;
  // the light column and rings
  const beam = out ? ease(clamp(u / 0.45, 0, 1)) : 1 - ease(clamp((u - 0.35) / 0.65, 0, 1));
  tpBeamM.opacity = beam * 0.85; tpCoreM.opacity = beam * (out ? 0.4 + u * 0.6 : 1 - u * 0.6);
  tpBeam.scale.set(1 - thin * 0.25, 0.2 + 0.8 * (out ? beam : 1), 1 - thin * 0.25); tpBeam.position.y = 1.7 * tpBeam.scale.y;
  tpCore.scale.y = tpBeam.scale.y; tpCore.position.y = tpBeam.position.y;
  tpRingM.opacity = beam; const rs = 1 + (out ? u : 1 - u) * 0.5 + Math.sin(t * 18) * 0.04;
  tpRing.scale.setScalar(rs); tpRing2.scale.setScalar(rs * (1 + Math.sin(t * 9) * 0.06)); tpRing.rotation.z += dt * 3; tpRing2.rotation.z -= dt * 2;
  // sparks: spiral up and out going out, spiral down and in coming in
  for (let i = 0; i < TP_N; i++) {
    const q = tpSeed[i], k = clamp((u - q.d) / (1 - q.d), 0, 1), h = out ? k * 3.4 * q.sp : (1 - k) * 3.4 * q.sp;
    const a = q.a + t * 6 * (out ? 1 : -1), r = q.r * (out ? 1 + k * 0.6 : 1.6 - k * 0.6);
    tpD.position.set(Math.sin(a) * r, h + 0.1, Math.cos(a) * r); tpD.rotation.set(t * 5 + i, t * 4, 0);
    tpD.scale.setScalar(k > 0 && k < 1 ? 1 : 0.001); tpD.updateMatrix(); tpSparks.setMatrixAt(i, tpD.matrix);
  }
  tpSparks.instanceMatrix.needsUpdate = true; tpSparkM.opacity = beam;
  // the screen flash, peaking at the swap
  const f = t < TP_OUT ? ease(clamp((t - TP_OUT + 0.3) / 0.3, 0, 1)) : 1 - ease(clamp((t - TP_OUT) / 0.4, 0, 1));
  tpFlash.style.opacity = (f * 0.9).toFixed(3);
  if (t >= TP_ALL) endTeleportFx();
}
function startWalk() {
  if (walk.on) return;
  if (fly.on) leaveFly();
  walk.on = true; tween = null; controls.enabled = false;
  Object.assign(walk, { yaw: 0, pitch: 0.32, dist: 5, y: 0, face: Math.PI, phase: 0, swing: 0, level: 0, jy: 0, vy: 0, jumpReq: false, inCh: false, roof: null, climb: null, eauto: null }); blob.visible = true; elev.armed = true;
  for (const L of LIFTS) if (L.rider) { L.rider = false; L.moving = false; L.level = L.to; L.y = L.level ? L.roofY : 0; }
  walk.auto = null; for (const L of LIFTS) L.armed = true;
  if (elev.rider) { elev.rider = false; elev.moving = false; elev.level = elev.to; elev.y = LEVEL_Y[elev.level]; }
  walker.position.set(-22, 0, 16.5); walker.rotation.y = Math.PI; walker.visible = true; walk.tight = false; walk.fp = 0; fig.visible = true;
  camera.fov = 50; camera.updateProjectionMatrix();
  placeWalkCam(1);
  hud.hidden = true; viewsNav.hidden = true; walkHud.hidden = false; setCamMenu(false); tpBtn.hidden = false;
  walkWhere.textContent = TP_SPOTS.hall.name; setTpMenu(false);
}
const sitHint = byId('sitHint');
function freeSeat() {
  const p = walker.position;
  if ((walk.inCh && walk.y < 1.5) || walk.level !== 0 || walk.jy > 0) return null;   // in the council chamber you can take a councillor's seat
  { const t = tnSeatNear(); if (t) return t; }   // a seat on the GO train, from inside or at an open door
  if (!RC_SEAT.who && walk.y < 0.3 && rcD(p.x - RC.x, p.z - RC.z) < 10.2) return RC_SEAT;   // anywhere inside the Rogers Centre: a seat in the stands
  let best = null, bd = 1.2;
  for (const st of SEATS) { const d = Math.hypot(p.x - st.x, p.z - st.z); if (!st.who && d < bd && Math.abs(walk.y - (st.y || 0)) < 0.3) { bd = d; best = st; } }   // bridge seats sit on the deck
  return best;
}
// the CN Tower ladders: at the foot or the top of one, E or Climb takes you up or down by itself, with no control until you step off
function ladderNear() {
  if (!walk.on || walk.jy > 0 || walk.climb || elev.rider || walk.sit) return null;
  const p = walker.position;
  for (const L of LADDERS) for (const up of [true, false]) {
    if (walk.level !== (up ? L.lo : L.hi)) continue;
    const q = ladPos(L, up ? L.off0 : L.off1, 0, 0);
    if (Math.hypot(p.x - q.x, p.z - q.z) < (up ? 0.6 : 0.55)) return { L, up };
  }
  return null;
}
const angTo = (a, b, k) => a + (((b - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI) * k;
const LADDER_NAMES = { 1: 'observation deck', 2: 'SkyPod', 3: 'patio' };
function startClimb({ L, up }) {
  const p = walker.position, inF = L.a - Math.PI / 2, outF = L.a + Math.PI / 2;   // facing the ladder, and facing away from it
  const pt = (r, y) => { const v = ladPos(L, r, 0, y); return [v.x, y, v.z]; };
  const legs = up ? [[pt(L.body[0], L.y0), inF, 'walk'], [pt(L.body[1], L.y1), inF, 'climb'], [pt(L.off1, L.y1), L.topIn ? inF : outF, 'walk']]
    : [[pt(L.body[1], L.y1), inF, 'walk'], [pt(L.body[0], L.y0), inF, 'climb'], [pt(L.off0, L.y0), outF, 'walk']];
  let from = [p.x, walk.y, p.z];
  const segs = legs.map(([to, face, kind]) => {
    const d = Math.hypot(to[0] - from[0], to[2] - from[2]), dy = Math.abs(to[1] - from[1]);
    const s = { from, to, face, kind, dur: kind === 'climb' ? dy / 1.6 : Math.max(0.3, d / 1.4) }; from = to; return s;
  });
  walk.climb = { L, up, segs, i: 0, k: 0, t: 0 };
  walk.jy = walk.vy = 0; walk.jumpReq = false;
  setTpMenu(false); tpBtn.hidden = true;   // no teleporting off a ladder
}
function climbStep(dt) {
  const c = walk.climb, L = c.L, sg = c.segs[c.i];
  c.k = Math.min(1, c.k + dt / sg.dur); c.t += dt;
  const [x0, y0, z0] = sg.from, [x1, y1, z1] = sg.to, e = sg.kind === 'climb' ? c.k : c.k * c.k * (3 - 2 * c.k);
  const x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e, z = z0 + (z1 - z0) * e;
  walker.position.set(x, y, z); walk.y = y;
  const d = Math.hypot(x1 - x0, z1 - z0), want = sg.kind === 'walk' && d > 0.12 && c.k < 0.55 ? Math.atan2(x1 - x0, z1 - z0) : sg.face;
  walk.face = angTo(walk.face, want, 1 - Math.exp(-dt * 10)); walker.rotation.y = walk.face;
  if (sg.kind === 'climb') {
    walk.level = y > (L.band[0] + L.band[1]) / 2 ? L.hi : L.lo;
    if (c.k * sg.dur < 0.9) walk.yaw = angTo(walk.yaw, walk.face + Math.PI, 1 - Math.exp(-dt * 4));   // swing the view round behind you as you start up or down
    const ph = y * Math.PI * 2 / 0.6, sw = Math.sin(ph);   // a hand and the other foot move up a rung together
    legL.rotation.x = -0.75 + 0.5 * sw; legR.rotation.x = -0.75 - 0.5 * sw; armL.rotation.x = -2.55 - 0.35 * sw; armR.rotation.x = -2.55 + 0.35 * sw;
    fig.position.set(0, 0, 0); fig.rotation.x = 0; walk.swing = 0; blob.visible = false;
  } else {
    walk.phase += dt * 9; walk.swing = 0.45; blob.visible = true;
    const sw = Math.sin(walk.phase) * walk.swing;
    legL.rotation.x = sw; legR.rotation.x = -sw; armL.rotation.x = -sw * 0.9; armR.rotation.x = sw * 0.9; fig.position.set(0, 0, 0); fig.rotation.x = 0;
  }
  blob.position.y = 0.02;
  if (c.k >= 1 && ++c.i >= c.segs.length) {   // stepped off: you have your controls back
    walk.level = c.up ? L.hi : L.lo; walk.climb = null; blob.visible = true; tpBtn.hidden = false;
    walk.y = walkHeight(x, z); walker.position.y = walk.y; walk.swing = 0;
    walkWhere.textContent = 'CN Tower ' + LADDER_NAMES[walk.level];
  } else if (c.k >= 1) c.k = 0;
  sitBtnState(false, 'Climb');
  sitHintText(walk.climb ? (c.up ? 'Climbing up to the ' : 'Climbing down to the ') + LADDER_NAMES[c.up ? L.hi : L.lo] + '…' : '');
  if (carHud.hidden === false) carHud.hidden = true;
  placeWalkCam(1 - Math.exp(-dt * 10));
}
function standUp(asked = false) {
  if (walk.car) { exitCar(true); return; }
  if (walk.bike) { exitBike(true); return; }
  if (walk.boat) { exitBoat(true); return; }
  if (walk.ride) { endRide(); return; }
  const st = walk.sit; if (!st) return;
  walk.sit = null; st.who = null;
  if (st === RC_SEAT) { fig.position.set(0, 0, 0); if (asked && walk.on && !tpFx.on) startTeleportTo(rcToField); else rcToField(); return; }   // out of the stands: back down to the middle of the field
  const out = st.out ?? st.face; walker.position.x += Math.sin(out) * 0.75; walker.position.z += Math.cos(out) * 0.75;
  fig.position.z = 0; fig.position.y = 0;
}
function toggleSit() {
  if (!walk.on || walk.climb || walk.eauto || tpFx.on) return;   // no control while climbing a ladder, riding the elevator or mid-teleport
  if (walk.scope) { tnScopeEnd(); placeWalkCam(1); return; }   // step back from the coin telescope
  if (walk.bed) { bedEnd(); placeWalkCam(1); return; }   // get out of the cabin's bed
  if (walk.car) { exitCar(); return; }
  if (walk.bike) { exitBike(); return; }
  if (walk.boat) { exitBoat(); return; }
  if (walk.ride) { if (tram.wait > 0.2) endRide(); else walk.sitMsg = 1.6; return; }
  if (walk.sit) { standUp(true); return; }
  if (canBoard()) { boardTram(); return; }
  if (canDrive()) { enterCar(); return; }
  { const b = canBike(); if (b) { mountBike(b); return; } }
  { const c = canBoat(); if (c) { mountBoat(c); return; } }
  { const n = ladderNear(); if (n) { startClimb(n); return; } }
  { const S = tnScopeNear(); if (S) { tnScopeStart(S); return; } }   // a coin telescope: the mountain-top lookout or the cave balcony
  if (bedNear()) { bedStart(); return; }   // the cabin's bed
  const st = freeSeat();
  if (!st) { walk.sitMsg = 1.6; return; }
  if (st === RC_SEAT) { startTeleportTo(rcToSeat); return; }
  walk.sit = st; st.who = walker;
  walker.position.set(st.x, walk.y, st.z); walker.rotation.y = walk.face = st.face;
}
// the streetcar: board at a stop by its doors, ride in a seat looking out, get off at any stop
const tramDoor = (dz, out = 0) => tram.g.localToWorld(new THREE.Vector3(-TRAM.W / 2 - out, 0, dz));
function canBoard() {
  if (!walk.on || walk.sit || walk.ride || tram.wait < 0.6 || walk.y > 0.6 || !TRAM_SEATS.some(S => !S.who)) return false;
  const p = walker.position; return TRAM_DOORS.some(dz => { const d = tramDoor(dz); return Math.hypot(p.x - d.x, p.z - d.z) < 2.2; });
}
function boardTram(driver = false) {
  const p = walker.position; let best = driver ? TRAM_DRIVER : null, bd = Infinity;
  if (!driver) for (const S of TRAM_SEATS) if (!S.who) { const w = tram.g.localToWorld(new THREE.Vector3(S.x, 0, S.z)), d = Math.hypot(w.x - p.x, w.z - p.z); if (d < bd) { bd = d; best = S; } }
  if (!best) { toast('The streetcar is full.'); return; }
  best.who = 'you'; walk.ride = best; walker.visible = false;
  setTpMenu(false); tpBtn.hidden = true;   // no teleporting from the streetcar
  if (driver && tram.driverG) tram.driverG.visible = false;
  walk.yaw = Math.PI; walk.pitch = best.pitch || 0.32; walk.jy = walk.vy = 0;
  walkWhere.textContent = driver ? 'In the streetcar driver\'s seat' : 'Riding the streetcar';
}
function endRide() {
  const S = walk.ride; if (!S) return;
  S.who = null; walk.ride = null; walker.visible = true; tpBtn.hidden = false;
  if (S.driver && tram.driverG) tram.driverG.visible = true;
  const dz = TRAM_DOORS.reduce((a, b) => Math.abs(b - S.z) < Math.abs(a - S.z) ? b : a), d = tramDoor(dz, 0.75);
  walker.position.set(d.x, 0, d.z); walk.y = walkHeight(d.x, d.z); walker.position.y = walk.y;
  walk.face = walker.rotation.y = tram.g.rotation.y - Math.PI / 2; walk.yaw = tram.g.rotation.y + Math.PI / 2; walk.pitch = 0.32;
  walkWhere.textContent = 'At a streetcar stop';
}
const rideEye = new THREE.Vector3(), rideDir = new THREE.Vector3();
function rideStep(dt) {
  const k = c => keys.has(c) ? 1 : 0, pad = walk.pad;
  walk.yaw += (k('ArrowLeft') - k('ArrowRight') + pad.l - pad.r) * 1.8 * dt;
  walk.pitch = clamp(walk.pitch + (k('ArrowDown') - k('ArrowUp')) * 1.2 * dt, -0.6, 1.2);
  if (k('KeyW') || k('KeyS') || k('KeyA') || k('KeyD') || k('Space') || pad.f || pad.b || walk.jumpReq) {   // trying to get up
    walk.jumpReq = false;
    if (tram.wait > 0.2) { endRide(); placeWalkCam(1); return; }
    walk.sitMsg = 1.6;
  }
  walk.sitMsg = Math.max(0, (walk.sitMsg || 0) - dt);
  const S = walk.ride;
  tram.g.localToWorld(rideEye.set(S.x, TRAM.F + (S.eye || 1.22), S.z - 0.02));
  const lp = clamp(walk.pitch - 0.32, -0.9, 0.9), ya = walk.yaw + tram.g.rotation.y;   // look up/down, and round relative to the car
  rideDir.set(-Math.sin(ya) * Math.cos(lp), -Math.sin(lp), -Math.cos(ya) * Math.cos(lp));
  camera.position.copy(rideEye); camera.lookAt(rideEye.x + rideDir.x, rideEye.y + rideDir.y, rideEye.z + rideDir.z);
  walker.position.set(rideEye.x, 0, rideEye.z); walk.y = 0;
  const atStop = tram.wait > 0.2;
  sitBtnState(atStop, 'Stand up');
  sitHintText(walk.sitMsg > 0 ? 'The streetcar is moving. You can get off at the next stop.' : atStop ? 'At a stop. Press E or Exit interact to get off.' : S.driver ? 'Driver\'s view. Drag or use the arrow keys to look around.' : 'Riding the streetcar. Drag or use the arrow keys to look around.');
}
byId('rideBtn').addEventListener('click', () => { if (fly.on) leaveFly(); if (!walk.on) startWalk(); else standUp(); boardTram(true); });
byId('sit').addEventListener('click', toggleSit);
if (matchMedia('(prefers-reduced-motion: reduce)').matches) for (const [sel, at] of [['#sit .ico-act', 0.5], ['#sit .ico-exit', 1.2]]) { const ico = root.querySelector(sel); if (ico && ico.pauseAnimations) { ico.pauseAnimations(); ico.setCurrentTime(at); } }   // the icons hold still: mid-tap, and the door open
function stopWalk() {
  if (!walk.on) return;
  if (god.on) setGod(false);
  standUp(); setTpMenu(false); if (tpFx.on) endTeleportFx();
  if (walk.climb) { walk.climb = null; blob.visible = true; tpBtn.hidden = false; }
  if (walk.eauto) { walk.eauto = null; tpBtn.hidden = false; }
  tnScopeEnd(); bedEnd();
  carHud.hidden = true;
  walk.on = false; controls.enabled = true; keys.clear(); Object.assign(walk.pad, { f: 0, b: 0, l: 0, r: 0 }); walker.visible = false;
  camera.fov = 35; camera.updateProjectionMatrix();
  hud.hidden = false; viewsNav.hidden = false; walkHud.hidden = true;
  controls.target.copy(walker.position);
  go('overview');
}
byId('walkBtn').addEventListener('click', startWalk);
byId('walkExit').addEventListener('click', stopWalk);
// touch controls: a move button (hold to walk the way the camera faces; drag anywhere else to turn the camera) and a jump button.
// In a car, on a bike or in a boat the move button is the throttle, a sideways drag anywhere steers, and holding jump brakes, then reverses
const touchCtl = { jump: false, rev: false };
{
  const moveBtn = byId('moveBtn'), jumpBtn = byId('jumpBtn');
  let id = null;
  const end = e => { if (e.pointerId !== id) return; id = null; moveBtn.classList.remove('on'); walk.pad.f = 0; };
  moveBtn.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; moveBtn.setPointerCapture(id); moveBtn.classList.add('on'); walk.pad.f = 1; });
  moveBtn.addEventListener('pointerup', end); moveBtn.addEventListener('pointercancel', end); moveBtn.addEventListener('lostpointercapture', end);
  moveBtn.addEventListener('contextmenu', e => e.preventDefault());
  jumpBtn.addEventListener('pointerdown', e => { e.preventDefault(); walk.jumpReq = true; touchCtl.jump = true; jumpBtn.classList.add('on'); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) jumpBtn.addEventListener(ev, () => { touchCtl.jump = false; jumpBtn.classList.remove('on'); });
  jumpBtn.addEventListener('contextmenu', e => e.preventDefault());
}
// each frame before driving: a held jump button brakes, and once stopped it backs up
function touchDriveStep() {
  const veh = walk.car ? car : walk.bike || walk.boat;
  if (veh && touchCtl.jump) { if (veh.v > 0.4) walk.jumpReq = true; else { walk.pad.b = 1; touchCtl.rev = true; } }
  else if (touchCtl.rev) { walk.pad.b = 0; touchCtl.rev = false; }
}
// is a camera point inside the Rogers Centre stands (or their walls)? world in; the tunnel under the stands is open
function rcCamBlocked(x, y, z) {
  const dx = (x - RC.x) / RC_S, dzl = (z - RC.z) / RC_S, d = Math.hypot(dx, Math.max(0, Math.abs(dzl) - RC_A)), yl = y / RC_S;
  if (d < 5.7) return false;                                                                                  // over the field
  if (dzl > RC_A && Math.abs(Math.atan2(dx, dzl - RC_A)) < RC_TUN - 1 * deg && d < 10.4 && yl < 1.7) return false;   // inside the tunnel
  const north = dzl < -RC_A && Math.abs(Math.atan2(dx, -(dzl + RC_A))) < RC_NORTH;
  const h = d < 5.75 ? 0.5 : d < 7.35 ? 0.5 + (d - 5.75) / 1.6 * 1.35 : d < 7.6 ? 2.6 : north ? 5.2 : d < 9.5 ? 2.6 + (d - 7.6) / 1.9 * 2.35 : 5.45;
  return yl < h + 0.16;
}
function placeWalkCam(k) {
  if (walk.auto && walk.auto.phase !== 'out') {
    const L = walk.auto.L;
    camW.set(L.x, L.y + 1.42, L.z + 0.44); camT.set(L.x, L.y + 1.5, L.z - 0.47);
    walk.tight = false; walk.fp = 0; fig.visible = true;   // the lift ride has its own fixed view
    camera.position.lerp(camW, k); camera.lookAt(camT);
    camOff.set(camera.position.x - walker.position.x, camera.position.y - (walk.y + 0.85), camera.position.z - walker.position.z);   // so the view eases on from here once you step out
    return;
  }
  const p = walker.position;
  camT.set(p.x, walk.y + 0.85 + walk.jy * 0.5, p.z);
  const tdx = p.x - TW.x, tdz = p.z - TW.z;
  const inTower = !walk.climb && walk.level !== 3 && (elev.rider || walk.level >= 1 || (Math.hypot(tdx, tdz) < 3.4 && hexD(tdx, tdz) < 3.1));
  const pp = Math.max(walk.pitch, 0.02), tilt = Math.max(0, 0.02 - walk.pitch);   // below 0.02 the camera stays low and tilts up instead
  const cp = Math.cos(pp), inRC = rcD(p.x - RC.x, p.z - RC.z) < 10.6 && walk.y < 5.6 * RC_S;   // flying high over the stadium: the usual camera
  const onBoat0 = ferryLocal(p.x, p.z), onBoat = onBoat0 && walk.y < FERRY.R + ferryLift(onBoat0.lx, onBoat0.lz) - 0.5 ? onBoat0 : null;   // aboard, not flying over it
  const dist = walk.climb ? Math.min(walk.dist, 1.6) : walk.level === 3 ? Math.min(walk.dist, 3.2) : inRC ? Math.min(walk.dist, 2.4) : inTower ? Math.min(walk.dist, elev.rider ? 1.1 : 1.9) : onBoat ? Math.min(walk.dist, 2.2) : walk.dist;
  camW.set(camT.x + Math.sin(walk.yaw) * cp * dist, camT.y + Math.sin(pp) * dist - Math.min(tilt, 0.5) * 0.9, camT.z + Math.cos(walk.yaw) * cp * dist);
  camW.y = Math.max(camW.y, walkHeight(camW.x, camW.z) + 0.3);
  if (tnCarInside(p.x, p.z)) tnCarCam(camW, camT);   // aboard the GO train: stay inside the car
  else if (p.x < -140 && tnCamZone(p.x, p.z)) { camW.y = Math.max(camT.y + Math.sin(pp) * dist - Math.min(tilt, 0.5) * 0.9, walk.y + 0.3); tnCamClip(camW, camT); }   // (the mountain over the rock doesn't lift it)   // in the Niagara cave or its rock tunnel: the rock stops the camera
  if (onBoat) {   // on the ferry: the camera stays inside the cabin on the main deck, and under the roof on the promenade
    const up = walk.y > 1, az = Math.abs(onBoat.lz), inCab = !up && az < 3.6;
    const lx = up ? 1.9 : 1.75, lz = up ? 4.5 : inCab ? 3.45 : 5.4, ly = (up ? FERRY.R - 0.15 : az < 4.6 ? FERRY.P - 0.2 : 99) + ferryLift(onBoat.lx, onBoat.lz);
    const c = Math.cos(ferry.h), sn = Math.sin(ferry.h), dx = camW.x - ferry.x, dz = camW.z - ferry.z;
    const [wx, wz] = ferryWorld(clamp(dx * c - dz * sn, -lx, lx), clamp(dx * sn + dz * c, -lz, lz)); camW.x = wx; camW.z = wz;
    camW.y = Math.min(camW.y, ly);
  } else if (Math.hypot(p.x - ferry.x, p.z - ferry.z) < FERRY.hl + walk.dist + 2) {   // near the ferry but not aboard (flying over it, or on the pier): its hull and roof stop the camera
    const vx = camW.x - camT.x, vy = camW.y - camT.y, vz = camW.z - camT.z, len = Math.hypot(vx, vy, vz) || 1, n = Math.min(60, Math.ceil(len / 0.1));
    if (!ferryCamSolid(camT.x, camT.y, camT.z)) { let fw = 1;
      for (let i = 1; i <= n; i++) { const f = i / n; if (ferryCamSolid(camT.x + vx * f, camT.y + vy * f, camT.z + vz * f)) { fw = Math.max(0, f - 0.15 / len); break; } }
      if (fw < 1) camW.set(camT.x + vx * fw, camT.y + vy * fw, camT.z + vz * fw); }
  }
  if (inRC) {   // in the stadium: the seats and walls stop the camera, which moves in toward you along its own line
    const vx = camW.x - camT.x, vy = camW.y - camT.y, vz = camW.z - camT.z, len = Math.hypot(vx, vy, vz) || 1;
    let fw = 1;
    for (let i = 1; i <= 24; i++) { const f = i / 24; if (rcCamBlocked(camT.x + vx * f, camT.y + vy * f, camT.z + vz * f)) { fw = (i - 1) / 24; break; } }
    fw = Math.max(fw, Math.min(1, 0.2 / len));
    camW.set(camT.x + vx * fw, camT.y + vy * fw, camT.z + vz * fw);
  }
  const escFoot = walk.inCh && walk.y < 0.45;   // just stepped on at the bottom: the camera still swings freely round you in the lobby
  if ((!walk.inCh || escFoot) && walk.y < 1.1 && p.x > -37 && p.x < -11 && p.z > ALC.z0 && p.z < 0.75) {   // keep the camera inside the City Hall lobby
    const dd = Math.min(dist, 1.8), f = dd / dist;
    camW.x = camT.x + (camW.x - camT.x) * f; camW.z = camT.z + (camW.z - camT.z) * f;
    // a wall in the way pulls the camera in toward you along its own line, rather than sliding it along the wall, so you can still turn to face any way
    const vx = camW.x - camT.x, vz = camW.z - camT.z, inAlc = p.z < HALL.z0 + 0.3;
    const lim = (c, v, lo, hi) => v < 0 && c + v < lo ? (lo - c) / v : v > 0 && c + v > hi ? (hi - c) / v : 1;
    let fw = Math.min(inAlc ? lim(camT.x, vx, ALC.x0 + 0.3, ALC.x1 - 0.3) : lim(camT.x, vx, HALL.x0 + 0.3, HALL.x1 - 0.3), lim(camT.z, vz, -1e9, HALL.z1 - 0.15));
    { const ex = camT.x + vx * fw, zlo = inAlc || (ex > ALC.x0 + 0.3 && ex < ALC.x1 - 0.3) ? ALC.z0 + 0.3 : HALL.z0 + 0.3;   // behind the back wall only inside the alcove
      fw = Math.min(fw, lim(camT.z, vz, zlo, 1e9)); }
    fw = clamp(fw, 0, 1); camW.x = camT.x + vx * fw; camW.z = camT.z + vz * fw; camW.y = Math.min(camW.y, HALL.h - 0.2);
  }
  if (walk.inCh && !escFoot) {   // on the escalator or in the council chamber
    const dd = Math.min(dist, 1.7), f = dd / dist;
    camW.x = camT.x + (camW.x - camT.x) * f; camW.z = camT.z + (camW.z - camT.z) * f;
    if (walk.y > 1.5 && !escOn(p.x, p.z)) {
      const cx = camW.x - CH.x, cz = camW.z - CH.z, r = Math.hypot(cx, cz);
      const mr = CH_R - 0.45; if (r > mr) { camW.x = CH.x + cx / r * mr; camW.z = CH.z + cz / r * mr; }
      camW.y = clamp(camW.y, CH.y + 0.4, CH.y + CH_H - 0.2);
    } else {
      // keep the camera out of the floor: over solid floor it stays under the lobby ceiling until you're up through
      // the opening, then above the chamber floor; over the opening itself it can be anywhere in between
      const FL = CH.y + 0.055, up = camT.y > FL + 0.55;
      camW.z = clamp(camW.z, ESC.z - 0.5, ESC.z + 0.5); camW.x = clamp(camW.x, ESC.x0 - 1.6, up ? ESC.x1 + 1.2 : ESC.x1 - 0.25);
      const overOpening = camW.x > ESC.hole0 + 0.2 && camW.x < ESC.x1 - 0.2;
      camW.y = Math.min(camW.y, CH.y + CH_H - 0.2);
      if (!overOpening) camW.y = up ? Math.max(camW.y, FL + 0.4) : Math.min(camW.y, HALL.h - 0.15);
      camW.y = Math.max(camW.y, escH(camW.x) + 0.35);
    }
  }
  { const L = liftRider() || LIFTS.find(l => Math.abs(p.x - l.x) < 0.45 && Math.abs(p.z - l.z) < 0.5 && Math.abs(walk.y - l.y) < 0.6);
    if (L) {   // inside a City Hall lift cab
      const dd = Math.min(dist, 0.9), f = dd / dist;
      camW.x = clamp(camT.x + (camW.x - camT.x) * f, L.x - 0.4, L.x + 0.4); camW.z = clamp(camT.z + (camW.z - camT.z) * f, L.z - 0.4, L.z + 0.45);
      camW.y = clamp(camW.y, L.y + 0.4, L.y + 1.85);
    } }
  if (cabInside(p.x, p.z) && walk.y > CAB.y - 0.3) {   // in the cabin: stay close, inside its walls, above the floor and under the sloping roof
    const dd = Math.min(dist, 2.0), f = dd / dist;
    camW.x = camT.x + (camW.x - camT.x) * f; camW.z = camT.z + (camW.z - camT.z) * f;
    for (let i = 0; i < 12 && !cabCamIn(camW.x, camW.y, camW.z); i++) camW.lerp(camT, 0.25);
    if (!cabCamIn(camW.x, camW.y, camW.z)) camW.copy(camT);
  } else if (Math.abs(p.x - 84) < 14 && Math.abs(p.z - CAB.z) < 11) {   // round the cabin: keep the camera out of its walls and roof
    for (let i = 0; i < 14 && cabCamSolid(camW.x, camW.y, camW.z); i++) camW.lerp(camT, 0.2);
    if (cabCamSolid(camW.x, camW.y, camW.z)) camW.copy(camT);
  }
  if (p.x > 2 && p.x < 20 && p.z > -11 && p.z < 13) {   // in and round the aquarium: its walls, roof, tanks and the tunnel's glass stop the camera, which moves in toward you along its own line
    if (aqIn(p.x, p.z) && walk.y < AQ.CEIL) { const dd = Math.min(dist, 2.0), f = dd / dist; camW.x = camT.x + (camW.x - camT.x) * f; camW.z = camT.z + (camW.z - camT.z) * f; }   // inside: stay close
    const vx = camW.x - camT.x, vy = camW.y - camT.y, vz = camW.z - camT.z, len = Math.hypot(vx, vy, vz) || 1, n = Math.min(60, Math.ceil(len / 0.1));
    let fw = 1;
    if (!aqCamSolid(camT.x, camT.y, camT.z)) for (let i = 1; i <= n; i++) { const f = i / n; if (aqCamSolid(camT.x + vx * f, camT.y + vy * f, camT.z + vz * f)) { fw = Math.max(0, f - 0.15 / len); break; } }
    fw = Math.max(fw, Math.min(1, 0.2 / len));
    camW.set(camT.x + vx * fw, camT.y + vy * fw, camT.z + vz * fw);
  }
  if (vhInside(p.x, p.z) && !vhOnRoof(p.x, p.z)) {   // inside Vari Hall, on any floor: stay close and keep the camera inside the walls, above the floor and under the ceiling
    const dd = Math.min(dist, 2.2), f = dd / dist;
    camW.x = camT.x + (camW.x - camT.x) * f; camW.z = camT.z + (camW.z - camT.z) * f;
    for (let i = 0; i < 12 && !vhInside(camW.x, camW.z); i++) { camW.x = camT.x + (camW.x - camT.x) * 0.75; camW.z = camT.z + (camW.z - camT.z) * 0.75; }
    if (!vhInside(camW.x, camW.z)) { camW.x = camT.x; camW.z = camT.z; }
    camW.y = Math.max(camW.y, walkHeight(camW.x, camW.z) + 0.3);
    { const c = vhCeiling(camW.x, camW.z); if (c) camW.y = Math.min(camW.y, c - 0.25); }
  }
  else if (p.x > -43 && p.x < -3 && p.z > -60 && p.z < -24) {   // outside Vari Hall: keep the camera out of its walls
    for (let i = 0; i < 14 && vhSolid(camW.x, camW.z, camW.y); i++) { camW.x = camT.x + (camW.x - camT.x) * 0.8; camW.z = camT.z + (camW.z - camT.z) * 0.8; }
    if (vhSolid(camW.x, camW.z, camW.y)) { camW.x = camT.x; camW.z = camT.z; }
  }
  if (inTower) {   // keep the camera inside the lobby, the cab or the deck
    const cx = camW.x - TW.x, cz = camW.z - TW.z, r = Math.hypot(cx, cz), maxR = elev.rider ? CAB_R - 0.17 : walk.level === 1 ? DECK_R - 0.2 : walk.level === 2 ? SKY_R - 0.4 : 2.85;
    if (r > maxR) { camW.x = TW.x + cx / r * maxR; camW.z = TW.z + cz / r * maxR; }
    camW.y = Math.min(camW.y, elev.rider ? elev.y + CAB_H - 0.2 : walk.level === 1 ? POD_Y + POD_H - 0.25 : walk.level === 2 ? SKY_Y + SKY_H - 0.32 : PLAZA + LOB_H - 0.2);
  }
  if (walk.climb) {   // on a ladder: where the view passes through the ceiling or a floor, keep the camera in the hatch with you
    const L = walk.climb.L, [lo, hi] = L.band;
    if (Math.min(camT.y, camW.y) < hi && Math.max(camT.y, camW.y) > lo) {
      const [h0, h1, ht] = L.hatch, [ab, tb] = axis(camW.x - TW.x, camW.z - TW.z, L.a);
      const v = ladPos(L, clamp(ab, h0 + 0.08, h1 - 0.08), clamp(tb, -ht + 0.08, ht - 0.08), camW.y); camW.x = v.x; camW.z = v.z;
    } else {
      const inDeck = camW.y <= lo && L.lo === 1, inSky = camW.y >= hi && L.hi === 2;
      if (inDeck || inSky) {
        const cx = camW.x - TW.x, cz = camW.z - TW.z, r = Math.hypot(cx, cz), maxR = inDeck ? DECK_R - 0.2 : SKY_R - 0.3;
        if (r > maxR) { camW.x = TW.x + cx / r * maxR; camW.z = TW.z + cz / r * maxR; }
        if (inSky) camW.y = Math.min(camW.y, SKY_Y + SKY_H - 0.32);
      }
    }
  }
  if (walk.level === 3 && !walk.climb) {   // on the patio: keep the camera out of the upper shaft
    for (let i = 1; i <= 12; i++) {
      const f = i / 12, x = camT.x + (camW.x - camT.x) * f, y = camT.y + (camW.y - camT.y) * f, z = camT.z + (camW.z - camT.z) * f;
      if (y < SKY_B && hexD(x - TW.x, z - TW.z) < shaftR(y) * 0.866 + 0.12) { const g = (i - 1) / 12; camW.set(camT.x + (camW.x - camT.x) * g, camT.y + (camW.y - camT.y) * g, camT.z + (camW.z - camT.z) * g); break; }
    }
  }
  // tight spaces: when walls or a ceiling pull the camera in close, slide into the walker's own eyes; slide back out once there's room again
  { const free = camW.distanceTo(camT);
    if (!walk.tight && free < 1.15) walk.tight = true;
    else if (walk.tight && free > 1.6) walk.tight = false; }
  walk.fp += ((walk.tight ? 1 : 0) - walk.fp) * Math.min(1, k * 0.6);
  if (walk.fp < 0.002) walk.fp = 0;
  camA.copy(camT);   // where you are: the camera's offset is measured from here
  if (walk.fp > 0) {
    const a = clamp(walk.pitch * 0.8 - tilt, -0.8, 0.9), cy = Math.cos(a);
    fpEye.set(p.x, camT.y + 0.03, p.z);
    fpLook.set(fpEye.x - Math.sin(walk.yaw) * cy * 3, fpEye.y - Math.sin(a) * 3, fpEye.z - Math.cos(walk.yaw) * cy * 3);
    camW.lerp(fpEye, walk.fp); camT.lerp(fpLook, walk.fp);
  }
  fig.visible = walk.fp < 0.55;   // hide your own body once the view is inside it
  // the camera's direction from you follows your drag at once; only its distance eases, so a wall pulling it in or a zoom doesn't jump.
  // In first person the view sticks to your eyes
  { camW.sub(camA); const tl = camW.length(), kk = k + (1 - k) * walk.fp * walk.fp;
    if (tl < 1e-4) camOff.copy(camW); else camOff.copy(camW).multiplyScalar((camOff.length() + (tl - camOff.length()) * kk) / tl); }
  camera.position.copy(camA).add(camOff);
  camera.lookAt(camT);
  if (tilt > 0 && walk.fp < 1) camera.rotateX(tilt * (1 - walk.fp));
}
const fpEye = new THREE.Vector3(), fpLook = new THREE.Vector3(), camA = new THREE.Vector3(), camOff = new THREE.Vector3();
function sitBtnState(on, label) {   // the Sit button lights up only when there is a seat to take (or to stand up from)
  if (sitBtn.hidden === on) { sitBtn.hidden = !on; sitSep.hidden = !on; }
  // one Interact button for every way in (a seat, a ladder, the car, a bike, the boat), and one Exit interact button for every way back out
  const start = label === 'Sit' || label === 'Drive' || label === 'Ride' || label === 'Get in' || label === 'Climb' || label === 'Look' || label === 'Lie down', shown = start ? 'Interact' : 'Exit interact';
  if (sitBtn.dataset.mode !== (start ? 'act' : 'stand')) sitBtn.dataset.mode = start ? 'act' : 'stand';
  if (sitBtn.getAttribute('aria-label') !== shown) { sitBtn.setAttribute('aria-label', shown); sitBtn.title = shown + ' (E)'; }
  { const offer = on && start; if (sitBtn.classList.contains('offer') !== offer) sitBtn.classList.toggle('offer', offer); }   // breathes while a seat is offered
}
function sitHintText(t) { if (sitHint && sitHint.textContent !== t) sitHint.textContent = t; }
// Free-flight mode: five quick clicks on the settings menu's credit line turn it on or off, with nothing on screen to say so.
// While it's on, the walker flies freely through everything: WASD or the arrows move you, and moving forward with the view tilted up climbs
// (tilted down dives), Space still jumps, Shift goes faster.
const god = { on: false, y: 0, n: 0, t: 0, px: 0, pz: 0 };
function setGod(on) {
  god.on = on;
  if (on) { if (!walk.on) startWalk(); if (walk.sit) standUp(); god.y = walk.y; god.px = walker.position.x; god.pz = walker.position.z; walk.jy = 0; walk.vy = 0; blob.visible = false; }
  else { walk.y = walker.position.y; walk.jy = 0; walk.vy = 0; blob.visible = true; }   // drop gently back to the ground under you
}
function godStep(dt) {
  const k = c => keys.has(c) ? 1 : 0, pad = walk.pad;
  walk.yaw += (k('ArrowLeft') - k('ArrowRight') + pad.l - pad.r) * 1.8 * dt;
  const ahead = clamp(k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown') + pad.f - pad.b, -1, 1), side = k('KeyD') - k('KeyA');
  const fast = k('ShiftLeft') || k('ShiftRight') ? 3 : 1, p = walker.position;
  if (Math.hypot(p.x - god.px, p.z - god.pz) > 3) god.y = walkHeight(p.x, p.z);   // moved by a teleport: start from the ground there
  // the view's tilt sets the climb: the usual tilt (0.25) flies level, looking up toward the sky climbs, looking down dives
  let e = (0.32 - walk.pitch) * 1.4; e = Math.abs(e) < 0.12 ? 0 : clamp(e - Math.sign(e) * 0.12, -1.3, 1.3);
  let mx = -Math.sin(walk.yaw) * ahead + Math.cos(walk.yaw) * side, mz = -Math.cos(walk.yaw) * ahead - Math.sin(walk.yaw) * side;
  const len = Math.hypot(mx, mz), v = 14 * fast * dt;
  if (len > 0) { mx /= len; mz /= len; const ce = ahead ? Math.cos(e) : 1; p.x += mx * v * ce; p.z += mz * v * ce; walk.face = Math.atan2(mx, mz); }
  god.y = clamp(god.y + ahead * Math.sin(e) * v, -30, 400);
  // Space jumps, as it does on foot: a hop up from where you're flying and back
  if ((keys.has('Space') || walk.jumpReq) && walk.jy === 0 && walk.vy === 0) walk.vy = Math.sqrt(2 * 16 * 1.1);
  walk.jumpReq = false;
  if (walk.vy !== 0 || walk.jy > 0) { walk.vy -= 16 * dt; walk.jy += walk.vy * dt; if (walk.jy <= 0) { walk.jy = 0; walk.vy = 0; } }
  p.y = god.y + walk.jy; walk.y = god.y;
  god.px = p.x; god.pz = p.z;
  let dA = walk.face - walker.rotation.y; dA = Math.atan2(Math.sin(dA), Math.cos(dA)); walker.rotation.y += dA * (1 - Math.exp(-dt * 12));
  walk.swing += (0.2 - walk.swing) * (1 - Math.exp(-dt * 6)); walk.phase += dt * 3;   // a slow drift of the arms and legs, as if floating
  const sw = Math.sin(walk.phase) * walk.swing;
  legL.rotation.x = sw; legR.rotation.x = -sw; armL.rotation.x = -sw * 0.9 - 0.4; armR.rotation.x = sw * 0.9 - 0.4;
  fig.position.y = 0; fig.rotation.x = len > 0 ? 0.35 : 0;
  placeWalkCam(1 - Math.exp(-dt * 10));
}
function walkStep(dt) {
  if (tpFx.on) { tpStep(dt); placeWalkCam(1 - Math.exp(-dt * 10)); return; }   // mid-teleport: controls paused
  elevStep(dt); liftStep(dt);
  if (walk.ride) { rideStep(dt); return; }
  touchDriveStep();
  if (walk.car) { carDrive(dt); return; }
  if (walk.bike) { bikeDrive(dt); return; }
  if (walk.boat) { boatDrive(dt); return; }
  if (walk.climb) { climbStep(dt); return; }   // on a ladder: it climbs for you
  if (walk.eauto) { elevAutoStep(dt); return; }   // in the CN Tower elevator: it rides for you
  if (walk.scope) { tnScopeStep(dt); return; }   // looking through the coin telescope
  if (walk.bed) { bedStep(dt); return; }   // lying in the cabin's bed
  if (god.on) { godStep(dt); return; }   // god mode: fly freely, no ground and no walls
  const auto = walk.auto ? liftAuto(dt) : -1;   // while a City Hall lift has you, your controls are paused
  const k = c => !walk.auto && keys.has(c) ? 1 : 0, pad = walk.auto ? { f: 0, b: 0, l: 0, r: 0 } : walk.pad;
  walk.yaw += (k('ArrowLeft') - k('ArrowRight') + pad.l - pad.r) * 1.8 * dt;
  const ahead = clamp(k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown') + pad.f - pad.b, -1, 1);
  const side = k('KeyD') - k('KeyA');
  if (walk.sit) {   // sitting on a bench: any move or a jump stands you up
    if (ahead || side || keys.has('Space') || walk.jumpReq) { standUp(true); walk.jumpReq = false; }
    else {
      const p = walker.position; p.set(walk.sit.x, walk.sit.y || 0, walk.sit.z); walk.y = walk.sit.y || 0; walker.rotation.y = walk.sit.face;
      legL.rotation.x = legR.rotation.x = -1.5; armL.rotation.x = armR.rotation.x = -0.45;
      fig.position.set(0, 0.1, -0.1); fig.rotation.x = 0; walk.swing = 0;
      blob.position.y = 0.02;
      sitHintText(walk.sit === RC_SEAT ? 'In the stands. Move, jump or Exit interact to go back down to the field.' : walk.sit.go ? 'On the GO train. Move, jump or Exit interact to stand up in the aisle.' : 'Sitting down. Move or jump to stand up.'); sitBtnState(true, 'Stand up');
      placeWalkCam(1 - Math.exp(-dt * 10));
      return;
    }
  }
  walk.sitMsg = Math.max(0, (walk.sitMsg || 0) - dt);
  { const board = !walk.auto && canBoard(), drive = !board && !walk.auto && canDrive(), bk = !board && !drive && !walk.auto && !!canBike(), cn = !board && !drive && !bk && !walk.auto && !!canBoat();
    const lad = !board && !drive && !bk && !cn && !walk.auto ? ladderNear() : null, sc = !board && !drive && !bk && !cn && !lad && !walk.auto && tnScopeNear(), bd = !board && !drive && !bk && !cn && !lad && !sc && !walk.auto && bedNear();
    const can = board || drive || bk || cn || !!lad || sc || bd || (!walk.auto && !!freeSeat()); sitBtnState(can, drive ? 'Drive' : bk ? 'Ride' : cn ? 'Get in' : lad ? 'Climb' : sc ? 'Look' : bd ? 'Lie down' : 'Sit');
    if (carHud.hidden === drive) carHud.hidden = !drive; if (drive) carHudUpdate();
    sitHintText(walk.sitMsg > 0 ? 'Walk up to a bench by the rink, a chair at the hot dog stand, a bench in the aquarium gardens, a bench by the Vari Hall fountain, a councillor\'s seat in the City Hall council chamber or the hilltop bench on the hiking island to sit.' : board ? 'Press E or Interact to board the streetcar.' : drive ? 'Press E or Interact to get in the Model 3.' : bk ? 'Press E or Interact to get on the bike.' : cn ? 'Press E or Interact to step aboard the speedboat.' : lad ? 'Press E or Interact to climb ' + (lad.up ? 'up' : 'down') + ' to the ' + LADDER_NAMES[lad.up ? lad.L.hi : lad.L.lo] + '.' : sc ? 'Press E or Interact, or tap the telescope, to look through it.' : bd ? 'Press E or Interact to lie down in the bed.' : can ? (freeSeat() === RC_SEAT ? 'Press E or Interact to take a seat in the stands.' : freeSeat()?.go ? (tnCarInside(walker.position.x, walker.position.z) ? 'Press E or Interact to take a seat on the GO train.' : 'Press E or Interact to board the GO train and take a seat.') : 'Press E or Interact to sit down.') : ''); }
  const running = true, speed = 7;   // always running
  let mx = -Math.sin(walk.yaw) * ahead + Math.cos(walk.yaw) * side, mz = -Math.cos(walk.yaw) * ahead - Math.sin(walk.yaw) * side;
  const len = Math.hypot(mx, mz), p = walker.position;
  let moved = Math.max(0, auto);
  if (len > 0 && !elev.rider && !liftRider() && !walk.auto) {
    mx /= len; mz /= len;
    const v = speed * dt, here = walkHeight(p.x, p.z);
    const can = (x, z) => { const h = walkHeight(x, z); return h - here < 0.7 + walk.jy && !walkBlocked(x, z, h); };
    const ox = p.x, oz = p.z;
    if (can(p.x + mx * v, p.z)) p.x += mx * v;
    if (can(p.x, p.z + mz * v)) p.z += mz * v;
    moved = Math.hypot(p.x - ox, p.z - oz) / dt;
    walk.face = Math.atan2(mx, mz);
  }
  if (walk.inCh && escOn(p.x, p.z) && walk.jy === 0) {   // the escalator carries you up
    const nx = p.x + 0.72 * dt;
    if (!walkBlocked(nx, p.z, walkHeight(nx, p.z))) p.x = nx;
  }
  { const on = escOn(p.x, p.z);
    if (on && (walk.y < 1.1 || walk.inCh)) walk.inCh = true;
    else if (walk.inCh && !on && walk.y < 1.1) walk.inCh = false; }
  let dA = walk.face - walker.rotation.y; dA = Math.atan2(Math.sin(dA), Math.cos(dA));
  walker.rotation.y += dA * (1 - Math.exp(-dt * 12));
  walk.y = elev.rider ? elev.y : liftRider() ? liftRider().y : walk.auto && walk.auto.phase !== 'out' ? walk.auto.L.y : walk.y + (walkHeight(p.x, p.z) - walk.y) * (1 - Math.exp(-dt * 14));
  // jumping: Space or the Jump button, with a lower hop under a ceiling
  if ((keys.has('Space') || walk.jumpReq) && walk.jy === 0 && walk.vy === 0 && !elev.rider && !liftRider() && !walk.auto) {
    const head = walkCeiling(p.x, p.z) - walk.y - 1.45, hop = Math.min(1.1, head);
    if (hop > 0.15) walk.vy = Math.sqrt(2 * 16 * hop);
  }
  walk.jumpReq = false;
  if (walk.vy !== 0 || walk.jy > 0) {
    walk.vy -= 16 * dt; walk.jy += walk.vy * dt;
    if (walk.jy <= 0) { walk.jy = 0; walk.vy = 0; }
  }
  if (elev.rider || liftRider()) { walk.jy = 0; walk.vy = 0; }
  p.y = walk.y + walk.jy;
  blob.position.y = 0.02 - walk.jy;   // the shadow stays on the ground
  // stride animation
  const target = walk.jy > 0 ? 0.35 : moved > 0.1 ? (running ? 0.85 : 0.55) : 0;
  walk.swing += (target - walk.swing) * (1 - Math.exp(-dt * 10));
  walk.phase += dt * (running ? 13 : 9) * (moved > 0.1 ? 1 : 0);
  const sw = Math.sin(walk.phase) * walk.swing;
  legL.rotation.x = sw; legR.rotation.x = -sw; armL.rotation.x = -sw * 0.9; armR.rotation.x = sw * 0.9;
  fig.position.y = Math.abs(Math.cos(walk.phase)) * walk.swing * 0.06;
  fig.rotation.x = running && moved > 0.1 ? 0.12 : 0;
  placeWalkCam(1 - Math.exp(-dt * 10));
}

/* ---------- loop ---------- */
/* ---------- birds: pigeons on the plazas, Canada geese grazing on Centre Island and paddling in the lake ---------- */
// Each kind is a few instanced meshes (body, head or neck, wings), so the whole flock costs five draws.
const birdGeo = parts => {   // boxes [w, h, d, colour, x, y, z, tilt] merged into one flat-shaded geometry with vertex colours
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const [w, h, d, hex, x, y, z, rx = 0] of parts) {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); if (rx) g.rotateX(rx); g.translate(x, y, z);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); c.set(hex);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
};
const birdMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, emissive: 0x262626, emissiveIntensity: 1, side: THREE.DoubleSide });
const PIGEON = {   // about 32 cm long
  body: birdGeo([[0.14, 0.13, 0.24, 0x8e939c, 0, 0.13, 0], [0.15, 0.06, 0.13, 0x6f747d, 0, 0.17, -0.03], [0.1, 0.03, 0.13, 0x4f545c, 0, 0.15, -0.17, -0.25],
    [0.02, 0.07, 0.02, 0xc9706b, -0.035, 0.035, 0.01], [0.02, 0.07, 0.02, 0xc9706b, 0.035, 0.035, 0.01]]),
  head: birdGeo([[0.08, 0.08, 0.07, 0x5b7c78, 0, 0.02, 0.0], [0.075, 0.07, 0.09, 0x8a8f99, 0, 0.07, 0.04], [0.025, 0.02, 0.045, 0x3a3335, 0, 0.065, 0.1]]),
  wing: birdGeo([[0.2, 0.015, 0.11, 0x7a7f88, 0.1, 0, 0], [0.08, 0.016, 0.06, 0x4f545c, 0.17, 0, -0.03]]),
  neck: new THREE.Vector3(0, 0.17, 0.09), shoulder: new THREE.Vector3(0.06, 0.17, 0.0),
};
const GOOSE = {   // about 90 cm long, black neck and head with the white chinstrap
  body: birdGeo([[0.32, 0.28, 0.64, 0x7b6a58, 0, 0.34, 0], [0.28, 0.08, 0.5, 0xd8cfc0, 0, 0.21, 0.02], [0.34, 0.14, 0.42, 0x5c4f42, 0, 0.44, -0.05],
    [0.2, 0.08, 0.14, 0x1d1b1a, 0, 0.38, -0.36], [0.16, 0.06, 0.06, 0xf2efe8, 0, 0.32, -0.33], [0.04, 0.2, 0.04, 0x1d1b1a, -0.07, 0.1, 0.03], [0.04, 0.2, 0.04, 0x1d1b1a, 0.07, 0.1, 0.03]]),
  neck: birdGeo([[0.09, 0.42, 0.09, 0x1d1b1a, 0, 0.2, 0.02, -0.18], [0.11, 0.1, 0.18, 0x1d1b1a, 0, 0.43, 0.11], [0.115, 0.06, 0.08, 0xf4f1ea, 0, 0.4, 0.08], [0.05, 0.04, 0.08, 0x2a2626, 0, 0.42, 0.23]]),
  base: new THREE.Vector3(0, 0.42, 0.27),
};
const PIGEON_FLOCKS = [[-22, 16.3, 5], [TW.x + Math.cos(CN_ENT) * 10.5, TW.z - Math.sin(CN_ENT) * 10.5, 4], [-20.6, -26.6, 4], [20.5, 16.6, 3]];   // NPS, CN plaza, Vari Hall (beside the flagpole), Rogers Centre
const GOOSE_FLOCKS = [[ISLE.x - 3.4, ISLE.z - 0.6, 3, 'land'], [-30, 62, 3, 'swim'], [40, 79, 3, 'swim']];
const pigeons = [], geese = [];
for (const [x, z, n] of PIGEON_FLOCKS) for (let i = 0; i < n; i++) pigeons.push({ hx: x, hz: z, x, z, y: 0, yaw: rnd() * 6.28, mode: 'peck', timer: rnd() * 2, tx: x, tz: z, ph: rnd() * 6, cool: 0, f: null });
for (const [x, z, n, kind] of GOOSE_FLOCKS) for (let i = 0; i < n; i++) geese.push({ hx: x, hz: z, x, z, y: 0, yaw: rnd() * 6.28, kind, mode: 'graze', timer: rnd() * 3, tx: x, tz: z, ph: rnd() * 6, neck: 0, alert: 0 });
const pigBody = new THREE.InstancedMesh(PIGEON.body, birdMat, pigeons.length), pigHead = new THREE.InstancedMesh(PIGEON.head, birdMat, pigeons.length), pigWing = new THREE.InstancedMesh(PIGEON.wing, birdMat, pigeons.length * 2);
const gooseBody = new THREE.InstancedMesh(GOOSE.body, birdMat, geese.length), gooseNeck = new THREE.InstancedMesh(GOOSE.neck, birdMat, geese.length);
for (const m of [pigBody, pigHead, pigWing, gooseBody, gooseNeck]) { m.frustumCulled = false; m.userData.noCast = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }
const _bm = new THREE.Matrix4(), _bl = new THREE.Matrix4(), _bq = new THREE.Quaternion(), _be = new THREE.Euler(), _bp = new THREE.Vector3(), _bs = new THREE.Vector3(1, 1, 1);
let birdSpots = null;
function birdSpotsInit() {   // the open spots each flock may wander to, worked out once the whole scene exists
  const land = (hx, hz, r) => { const g0 = groundAt(hx, hz), out = [];
    for (let dx = -r; dx <= r; dx += 0.3) for (let dz = -r; dz <= r; dz += 0.3) {
      const x = hx + dx, z = hz + dz;
      if (dx * dx + dz * dz > r * r || Math.abs(groundAt(x, z) - g0) > 0.01) continue;
      let ok = true; for (const [ox, oz] of [[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]]) if (walkBlocked(x + ox, z + oz, 0) || bridgeAt(x + ox, z + oz)) ok = false;
      if (ok) out.push([x, z]);
    } return out; };
  const swim = (hx, hz, r) => { const out = [];
    for (let dx = -r; dx <= r; dx += 0.5) for (let dz = -r; dz <= r; dz += 0.5) {
      const x = hx + dx, z = hz + dz; if (dx * dx + dz * dz > r * r) continue;
      let ok = true; for (let a = 0; a < 8; a++) if (groundAt(x + Math.cos(a * 0.785) * 2, z + Math.sin(a * 0.785) * 2) !== WATER_Y) ok = false;
      if (ok && FERRY_ROUTE.pts.some(q => Math.hypot(q.x - x, q.z - z) < 6)) ok = false;
      if (ok) out.push([x, z]);
    } return out; };
  const m = new Map();
  for (const [x, z] of PIGEON_FLOCKS) m.set(x + ',' + z, land(x, z, 1.6));
  for (const [x, z, , kind] of GOOSE_FLOCKS) m.set(x + ',' + z, kind === 'land' ? land(x, z, 1.8) : swim(x, z, 4.5));
  birdSpots = m;
  for (const b of [...pigeons, ...geese]) { const sp = m.get(b.hx + ',' + b.hz); if (sp.length) [b.x, b.z] = sp[Math.floor(rnd() * sp.length)]; b.tx = b.x; b.tz = b.z; }
}
const pickSpot = b => { const sp = birdSpots.get(b.hx + ',' + b.hz); if (sp.length) [b.tx, b.tz] = sp[Math.floor(Math.random() * sp.length)]; };
const turnTo = (b, yaw, k) => { let d = yaw - b.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); b.yaw += d * k; };
// the puppy's day: zoomies round a figure of eight in the yard south of the cabin, then a sit and a wag, a snack at the plate by its house or a play bow.
// If you walk into the yard it bounds over, stops at your feet and wags. It keeps to the yard: the ground south of the cabin, from its house to the water.
const PUPY = { cx: 88.3, cz: CAB.z - 5.6, x0: 83.8, x1: 93.0, z0: CAB.z - 6.7, z1: CAB.z - 3.3, keep: [[90.6, CAB.z - 3.9, 0.85], [88.4, CAB.z - 3.5, 0.95], [89.05, CAB.z - 2.35, 0.4]],
  bowl: [91.8, CAB.z - 3.9], eatFace: -Math.PI / 2 };   // keep: the house, the rock and the deck's lantern, which it runs round
// now and then it pays the cabin a visit: past the rock, up the deck steps, in through the glass door, a nose round the room, and back out
const PUP_VISIT = { route: [[89.5, -3.4], [89.95, -1.75], [90.85, -0.45], [89.4, -0.3], [87.7, 0.95], [86.4, 0.95]].map(([x, dz]) => [x, CAB.z + dz]),
  x0: 80.8, x1: 86.5, dz: 2.1, every: 40 };
const pupClear = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.12);   // a straight trot across the room that misses the walls and furniture
  for (let i = 0; i <= n; i++) if (cabObst(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 0.24)) return false; return true; };
function pupRoomSpot(P) {   // somewhere new in the room it can trot to straight, and from which it can trot straight back to the door
  const [ex, ez] = PUP_VISIT.route[PUP_VISIT.route.length - 1];
  for (let k = 0; k < 30; k++) { const x = PUP_VISIT.x0 + Math.random() * (PUP_VISIT.x1 - PUP_VISIT.x0), z = CAB.z + (Math.random() * 2 - 1) * PUP_VISIT.dz;
    if (Math.hypot(x - P.x, z - P.z) > 1.2 && pupClear(P.x, P.z, x, z) && pupClear(x, z, ex, ez)) return [x, z]; }
  return null;
}
const pupS = { x: 88.3, z: CAB.z - 5.6, h: 0, v: 0, s: 0, mode: 'run', t: 0, dur: 7, ph: 0, wag: 6, pose: { pitch: 0, lift: 0, fl: 0, bl: 0, hp: 0, ht: 0, hy: 0 } };
const pupPath = s => [PUPY.cx + 2.4 * Math.cos(s), PUPY.cz + 0.85 * Math.sin(2 * s)];
const pupKeep = (x, z) => { for (const [hx, hz, hr] of PUPY.keep) { const dx = x - hx, dz = z - hz, d = Math.hypot(dx, dz); if (d < hr) { x = hx + dx / (d || 1) * hr; z = hz + dz / (d || 1) * hr; } } return [x, z]; };
const pupClamp = (x, z) => pupKeep(clamp(x, PUPY.x0, PUPY.x1), clamp(z, PUPY.z0, PUPY.z1));
function puppyStep(dt, t) {
  const P = pupS, B = PUP; if (dt > 0.1) dt = 0.1;
  // where it wants to be, and how
  let tx = P.x, tz = P.z, spd = 0, face = null;
  const visiting = P.mode === 'visit', V = P.vis;
  const you = !visiting && walk.on && walker.position.x > PUPY.x0 - 1.5 && walker.position.x < PUPY.x1 + 1 && walker.position.z > PUPY.z0 - 1 && walker.position.z < PUPY.z1 + 0.6 && walker.position.y < 2.5;
  P.t += dt;
  if (visiting) {   // the cabin visit: follow the route in, nose round the room a few times, then the route back out
    const R = PUP_VISIT.route; V.pose = null;
    if (V.leg === 'room') {
      if (V.pause > 0) { V.pause -= dt; V.pose = V.sniff ? 'eat' : 'sit';
        const W = walker.position;   // someone in the room with it: it looks up at them
        if (walk.on && Math.hypot(W.x - P.x, W.z - P.z) < 3 && Math.abs(W.y - CAB.y) < 0.8) { V.pose = 'greet'; face = Math.atan2(W.x - P.x, W.z - P.z); } }
      else if (Math.hypot(V.tx - P.x, V.tz - P.z) < 0.2) {
        if (V.n-- > 0) { const p = pupRoomSpot(P); if (p) [V.tx, V.tz] = p; else V.n = 0; V.pause = 1.2 + Math.random() * 2.2; V.sniff = Math.random() < 0.6; }
        else { V.leg = 'out'; V.i = R.length - 1; }
      }
      if (V.leg === 'room') { tx = V.tx; tz = V.tz; spd = V.pause > 0 ? 0 : 1.5; }
    }
    if (V.leg !== 'room') {
      if (Math.hypot(R[V.i][0] - P.x, R[V.i][1] - P.z) < 0.2) {
        if (V.leg === 'in' && ++V.i === R.length) { V.leg = 'room'; V.n = 2 + Math.floor(Math.random() * 3); V.pause = 0; [V.tx, V.tz] = [P.x, P.z]; }
        else if (V.leg === 'out' && --V.i < 0) { P.mode = 'sit'; P.t = 0; P.dur = 2; P.lastVisit = t; }
      }
      if (P.mode === 'visit' && V.leg !== 'room') { [tx, tz] = R[V.i]; spd = 1.7; }
    }
  } else if (you) {   // a visitor: bound over and stop just short of them
    const wx = walker.position.x, wz = walker.position.z, d = Math.hypot(wx - P.x, wz - P.z);
    [tx, tz] = pupClamp(wx + (P.x - wx) / (d || 1) * 0.75, wz + (P.z - wz) / (d || 1) * 0.75);
    spd = d > 0.95 ? 2.4 : 0; face = Math.atan2(wx - P.x, wz - P.z); P.mode = spd ? 'run' : 'greet'; P.t = 0; P.dur = 0.8;
  } else {
    if (P.t > P.dur) { const r = Math.random(); P.t = 0; P.at = 0;
      if (P.mode === 'run' && t - (P.lastVisit ?? -25) > PUP_VISIT.every && r < 0.35) { P.mode = 'visit'; P.vis = { leg: 'in', i: 0 }; P.dur = 1e9; }
      else if (P.mode !== 'run') { P.mode = 'run'; P.dur = 5 + Math.random() * 4; let best = 1e9; for (let k = 0; k < 24; k++) { const [x, z] = pupPath(k / 24 * 2 * Math.PI), dd = Math.hypot(x - P.x, z - P.z); if (dd < best) { best = dd; P.s = k / 24 * 2 * Math.PI; } } }
      else { P.mode = r < 0.4 ? 'sit' : r < 0.7 ? 'eat' : 'bow'; P.dur = P.mode === 'sit' ? 3 : P.mode === 'eat' ? 3.5 : 1.8; } }
    if (P.mode === 'run') { const [x, z] = pupPath(P.s); if (Math.hypot(x - P.x, z - P.z) < 0.35) P.s += dt * 1.6; [tx, tz] = pupPath(P.s); spd = 2.2; }
    else if (P.mode === 'eat') { [tx, tz] = PUPY.bowl; if (Math.hypot(tx - P.x, tz - P.z) < 0.15) P.at = 1; spd = P.at ? 0 : 1.6; if (!spd) face = PUPY.eatFace; }   // once there it stays put and faces the plate
  }
  // move: turn toward the target, then go
  const dx = tx - P.x, dz = tz - P.z, dd = Math.hypot(dx, dz);
  const want = dd > 0.05 && spd ? Math.atan2(dx, dz) : face ?? P.h;
  let da = Math.atan2(Math.sin(want - P.h), Math.cos(want - P.h)); P.h += clamp(da, -dt * 7, dt * 7);
  P.v += ((spd && Math.abs(da) < 1.4 ? Math.min(spd, dd * 4) : 0) - P.v) * (1 - Math.exp(-dt * 6));
  const nx = P.x + Math.sin(P.h) * P.v * dt, nz = P.z + Math.cos(P.h) * P.v * dt;
  [P.x, P.z] = P.mode === 'visit' ? (nz < PUPY.z1 + 0.5 ? pupKeep(nx, nz) : [nx, nz]) : pupClamp(nx, nz);
  // the pose it is easing toward
  const run = P.v > 0.15, still = !run, md = P.mode === 'visit' ? P.vis.pose : P.mode;
  P.ph += dt * (run ? 6 + P.v * 3.2 : 0);
  const g = Math.sin(P.ph), hop = run ? Math.abs(Math.sin(P.ph)) * 0.05 * Math.min(1, P.v / 1.5) : 0;
  const goal = { pitch: run ? g * 0.12 : still && md === 'sit' ? -0.5 : still && (md === 'bow' || md === 'greet' && (t % 4) < 1.6) ? 0.42 : still && md === 'eat' ? 0.0 : 0,
    lift: still && md === 'sit' ? -0.05 : still && (md === 'bow' || md === 'greet' && (t % 4) < 1.6) ? -0.06 : 0,
    fl: run ? g * 0.9 : still && (md === 'bow' || md === 'greet' && (t % 4) < 1.6) ? -1.1 : still && md === 'sit' ? 0.45 : 0,
    bl: run ? -g * 0.9 : still && md === 'sit' ? -1.3 : 0,
    hp: still && md === 'eat' ? 0.9 : still && md === 'sit' ? 0.35 : still && md === 'greet' ? 0.25 : run ? -0.1 : 0,
    ht: still && (md === 'sit' || md === 'greet') ? 0.3 * Math.sin(t * 1.3) : 0,
    hy: still && md === 'sit' ? 0.5 * Math.sin(t * 0.7) : 0 };
  const k = 1 - Math.exp(-dt * (run ? 18 : 8)), o = P.pose;
  for (const key in goal) o[key] += (goal[key] - o[key]) * k;
  P.wag = run ? 10 : md === 'eat' ? 5 : 16;
  // and apply it
  // its height follows the yard, the steps, the deck and the cabin floor, and it leans up or down a slope or the steps
  const gAt = (x, z) => hkGround(x, z) ?? hkRaw(x, z), gy = gAt(P.x, P.z), fx = Math.sin(P.h) * 0.25, fz = Math.cos(P.h) * 0.25;
  P.y = P.y === undefined ? gy : P.y + (gy - P.y) * (1 - Math.exp(-dt * (gy > P.y ? 45 : 16)));   // quick up a step, a softer drop off one
  P.lean = (P.lean || 0) + (-Math.atan((gAt(P.x + fx, P.z + fz) - gAt(P.x - fx, P.z - fz)) / 0.5) * 0.8 - (P.lean || 0)) * (1 - Math.exp(-dt * 10));
  pup.position.set(P.x, P.y - 0.02 + hop, P.z); pup.rotation.set(P.lean, P.h, 0, 'YXZ');
  B.body.rotation.x = o.pitch; B.body.position.y = 0.25 + o.lift;
  B.front.rotation.x = o.fl - o.pitch; B.back.rotation.x = o.bl - o.pitch;
  B.head.rotation.set(o.hp - o.pitch * 0.6, o.hy, o.ht);
  B.tail.rotation.set(run ? -0.4 : 0, 0, Math.sin(t * P.wag) * (run ? 0.35 : 0.7));
}
function birdStep(dt, t) {
  if (!birdSpots) birdSpotsInit();
  const W = walker.position, near = (b, r) => walk.on && !walk.car && !walk.boat && Math.hypot(W.x - b.x, W.z - b.z) < r && Math.abs(W.y - b.y) < 2;
  pigeons.forEach((b, i) => {
    b.cool -= dt; b.ph += dt;
    let pitch = 0, headDip = 0, headFwd = 0, flap = 0, flying = false;
    if (b.f) {   // flying off: up and away in a loop, then down again near home
      const f = b.f; f.k = Math.min(1, f.k + dt / f.T); const k = f.k, u = 1 - k;
      const x = u * u * f.x0 + 2 * u * k * f.cx + k * k * f.x1, z = u * u * f.z0 + 2 * u * k * f.cz + k * k * f.z1;
      turnTo(b, Math.atan2(x - b.x, z - b.z), 1 - Math.exp(-dt * 8));
      b.x = x; b.z = z; b.y = f.y0 + (f.y1 - f.y0) * k + Math.sin(k * Math.PI) * f.h;
      flying = true; flap = k > 0.85 ? Math.sin(b.ph * 22) * 0.4 - 0.2 : Math.sin(b.ph * 30) * 0.9; pitch = k < 0.2 ? -0.5 : k > 0.8 ? -0.3 : 0;   // nose up as it lifts off and as it flares to land
      if (k >= 1) { b.f = null; b.mode = 'peck'; b.timer = 1 + Math.random() * 2; b.cool = 1.5; b.tx = b.x; b.tz = b.z; }
    } else if (b.cool <= 0 && near(b, 1.8)) {   // startled: take off away from you
      const ax = b.x - W.x, az = b.z - W.z, l = Math.hypot(ax, az) || 1, sp = birdSpots.get(b.hx + ',' + b.hz);
      const [x1, z1] = sp.length ? sp[Math.floor(Math.random() * sp.length)] : [b.x, b.z];
      const away = 5 + Math.random() * 4, side = (Math.random() - 0.5) * 6;
      b.f = { k: 0, T: 3.5 + Math.random() * 1.5, x0: b.x, z0: b.z, y0: b.y, x1, z1, y1: groundAt(x1, z1), cx: b.x + ax / l * away - az / l * side, cz: b.z + az / l * away + ax / l * side, h: 2.5 + Math.random() * 2 };
      b.ph = Math.random();
    } else {
      b.timer -= dt; b.y = groundAt(b.x, b.z);
      if (b.mode === 'walk') {
        const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
        turnTo(b, Math.atan2(dx, dz), 1 - Math.exp(-dt * 10));
        const st = Math.min(d, 0.38 * dt), nx = b.x + dx / (d || 1) * st, nz = b.z + dz / (d || 1) * st;
        if (walkBlocked(nx, nz, 0)) b.timer = 0; else { b.x = nx; b.z = nz; }   // a bench or post in the way: stop there and peck instead
        headFwd = Math.sin(b.ph * 14) * 0.025;   // the pigeon's head bob as it walks
        if (d < 0.02 || b.timer <= 0) { b.mode = 'peck'; b.timer = 1 + Math.random() * 3; }
      } else {
        headDip = Math.max(0, Math.sin(b.ph * 5.5)) ** 3 * 1.4;   // pecking at the ground
        if (b.timer <= 0) { b.mode = 'walk'; b.timer = 4; pickSpot(b); }
      }
    }
    _bp.set(b.x, b.y, b.z); _bq.setFromEuler(_be.set(pitch, b.yaw, 0, 'YXZ')); _bm.compose(_bp, _bq, _bs);
    pigBody.setMatrixAt(i, _bm);
    _bl.compose(_bp.copy(PIGEON.neck).setZ(PIGEON.neck.z + headFwd), _bq.setFromEuler(_be.set(headDip, 0, 0)), _bs); pigHead.setMatrixAt(i, _bl.premultiply(_bm));
    for (const sd of [0, 1]) {   // wings only show in flight
      if (!flying) { _bl.makeScale(0, 0, 0); pigWing.setMatrixAt(i * 2 + sd, _bl); continue; }
      _bp.copy(PIGEON.shoulder); if (sd) _bp.x = -_bp.x;
      _bq.setFromEuler(_be.set(0, sd ? Math.PI : 0, flap, 'YXZ'));
      _bl.compose(_bp, _bq, _bs); pigWing.setMatrixAt(i * 2 + sd, _bl.premultiply(_bm));
    }
  });
  geese.forEach((b, i) => {
    b.ph += dt; b.timer -= dt;
    let neckK = 0;
    const swim = b.kind === 'swim';
    if (!swim && near(b, 2.2)) {   // a goose on the grass turns to face you and holds its head up
      b.alert = Math.min(1, b.alert + dt * 3); turnTo(b, Math.atan2(W.x - b.x, W.z - b.z), 1 - Math.exp(-dt * 3)); b.timer = Math.max(b.timer, 1.5);
    } else b.alert = Math.max(0, b.alert - dt);
    if (b.mode === 'walk' && b.alert === 0) {
      const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
      turnTo(b, Math.atan2(dx, dz), 1 - Math.exp(-dt * (swim ? 1.5 : 4)));
      const st = Math.min(d, (swim ? 0.32 : 0.26) * dt); b.x += dx / (d || 1) * st; b.z += dz / (d || 1) * st;
      if (d < 0.05 || b.timer <= 0) { b.mode = 'graze'; b.timer = 2 + Math.random() * 4; }
    } else if (b.mode === 'graze') {
      neckK = swim ? (Math.sin(b.ph * 1.3) > 0.6 ? 1 : 0) : 1;   // grazing on land; now and then dipping its head under on the water
      if (b.timer <= 0 && b.alert === 0) { b.mode = 'walk'; b.timer = 12; pickSpot(b); }
    }
    b.neck += ((b.alert > 0 ? 0 : neckK) - b.neck) * (1 - Math.exp(-dt * 3));
    const wob = swim ? 0 : (b.mode === 'walk' ? Math.sin(b.ph * 9) * 0.06 : 0);   // a waddle
    b.y = swim ? WATER_Y + waveH(b.x, b.z, waterU.time.value) - 0.17 : groundAt(b.x, b.z);
    _bp.set(b.x, b.y, b.z); _bq.setFromEuler(_be.set(0, b.yaw, wob, 'YXZ')); _bm.compose(_bp, _bq, _bs);
    gooseBody.setMatrixAt(i, _bm);
    _bl.compose(GOOSE.base, _bq.setFromEuler(_be.set(b.neck * (swim ? 2.4 : 2.25), 0, 0)), _bs); gooseNeck.setMatrixAt(i, _bl.premultiply(_bm));
  });
  for (const m of [pigBody, pigHead, pigWing, gooseBody, gooseNeck]) m.instanceMatrix.needsUpdate = true;
}

// Visibility uses world-space bounds. The camera follows the nearest surface of a large
// object rather than its pivot, which can be at the origin for batched geometry.
const cityFocus = new THREE.Vector3(0, 0, -20);
const distanceCull = (() => {
  const fixed=[], moving=[], hidden=[], scratch=new THREE.Vector3();
  const ignore=new Set([water,skyGroup,camera,moon.target,car.parts.cable]);
  const roam=new Set([walker,tpGroup,plane,car.g,pup,tnTrainG,tram.g,ferry.g,...boats.map(b=>b.g),...bikes.map(b=>b.g)]);
  const cell=96;
  scene.updateMatrixWorld(true);

  // Divide long, merged scenery once. Retain every attribute (including UVs, lighting,
  // flow coordinates and colours) and keep moving meshes and their references intact.
  function split(o) {
    const g=o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    const p=g.attributes.position, parts=new Map();
    for(let i=0;i<p.count;i+=3){
      const cx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3;
      const cy=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3;
      const cz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
      scratch.set(cx,cy,cz).applyMatrix4(o.matrixWorld);
      const k=Math.round(scratch.x/cell)*4096+Math.round(scratch.z/cell);
      if (!parts.has(k)) parts.set(k,[]);
      parts.get(k).push(i);
    }
    if(parts.size<2) return false;
    const parent=o.parent;
    for(const starts of parts.values()){
      const geo=new THREE.BufferGeometry();
      for(const [name,attr] of Object.entries(g.attributes)){
        const n=attr.itemSize, src=attr.array, dst=new src.constructor(starts.length*3*n);
        let w=0;
        for(const i of starts) for(let j=i*n;j<(i+3)*n;j++) dst[w++]=src[j];
        geo.setAttribute(name,new THREE.BufferAttribute(dst,n,attr.normalized));
      }
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      const tile=new THREE.Mesh(geo,o.material);
      tile.position.copy(o.position);tile.quaternion.copy(o.quaternion);tile.scale.copy(o.scale);
      tile.castShadow=o.castShadow;tile.receiveShadow=o.receiveShadow;
      tile.renderOrder=o.renderOrder; tile.name=o.name;
      parent.add(tile);tile.updateMatrixWorld(true);
      fixed.push({o:tile,box:geo.boundingBox.clone().applyMatrix4(tile.matrixWorld)});
    }
    parent.remove(o);
    return true;
  }

  function register(o) {
    if(ignore.has(o)||o.isLight||o===tnFish?.im) return;
    const box=new THREE.Box3().setFromObject(o);
    if(roam.has(o)){
      const sphere=box.getBoundingSphere(new THREE.Sphere());
      const r=box.isEmpty()?0:sphere.radius+sphere.center.distanceTo(o.getWorldPosition(scratch));
      moving.push({o,r}); return;
    }
    if(box.isEmpty())return;
    const size=box.getSize(scratch);
    if(Math.max(size.x,size.z)>cell*1.6 && !MOVERS.has(o)){
      if(o.isGroup){
        for(const child of [...o.children])register(child);
        return;
      }
      if(o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.children.length &&
         !o.geometry.isInstancedBufferGeometry && !Array.isArray(o.material) &&
         !o.geometry.morphAttributes.position && o.geometry.attributes.position && split(o))return;
    }
    fixed.push({o,box});
  }
  for(const o of [...scene.children])register(o);
  const hide=o=>{if(o.visible){o.visible=false;hidden.push(o);}};
  const radius2=VIEW_DISTANCE**2;
  // The city telescope deliberately looks across the lake. Its focus moves the
  // culling volume to Toronto so the landmarks in the eyepiece remain available.
  function apply(){
    const c=camera.position, scope=walk.on && walk.scope?.S.city;
    const eye=scope?cityFocus:c;
    waterU.cutouts.value=scope?0:1;
    // The telescope brings downtown to an apparent distance of 120 m.
    airOffset.value = scope ? Math.max(0, c.distanceTo(cityFocus) - 120) : 0;
    for(const item of fixed){
      const {o,box}=item;
      const far=box.clampPoint(eye,scratch).distanceToSquared(eye)>radius2;
      if(far)hide(o);
      if(o.castShadow && item.far!==far)renderer.shadowMap.needsUpdate=true;
      item.far=far;
    }
    for(const {o,r} of moving){
      if(o.visible && o.getWorldPosition(scratch).distanceToSquared(eye)>(VIEW_DISTANCE+r)**2)hide(o);
    }
    if(!car.g.visible)hide(car.parts.cable);
    if(tnFish && (scope || !tnFish.im.count))hide(tnFish.im);
  }
  function restore(){
    for(const o of hidden)o.visible=true;
    hidden.length=0;
  }
  return {apply,restore};
})();
const clock = new THREE.Clock();
let started = false;
const fpsEl = byId('fps'); let fpsN = 0, fpsT = performance.now();
// render resolution: three levels, Low (a quarter of the pixels each way), Med (half) and High (full).
// Auto starts at Low and keeps watching the average frame rate over the last 2 seconds for as long as the scene runs:
//  - it steps up one level when that average holds at 52 fps or more over a full window,
//  - it steps down one level when it falls under 38 fps (a 1-second average is enough to step down, so a slow patch is caught quickly),
//  - after each change it lets 1 second of frames settle before it counts again,
//  - a level it had to step down from is not tried again for a while, 8 s at first, doubling each time it fails up to a minute,
//    and back to 8 s once that level has held for 30 s, so it settles instead of see-sawing,
//  - a stall or a hidden tab (a frame over 250 ms) starts the window again rather than counting as slow.
// The first time the camera is dragged after the scene loads, Auto drops back to Low and starts over, since a still view
// can run far faster than a moving one. None of this runs unless Resolution is set to Auto.
const RES_HI = Math.min(devicePixelRatio, 2), RES_LEVELS = [RES_HI / 4, RES_HI / 2, RES_HI], RES_NAMES = ['low', 'med', 'high'];
const RES_WIN = 2000, RES_DOWN_WIN = 1000, RES_SETTLE = 1000, RES_UP_FPS = 52, RES_DOWN_FPS = 38, RES_HOLD_OK = 30000;
const res = { mode: 'auto', level: 0, times: [], last: 0, settle: 0, since: 0, moved: false };
// With upscaling on, the canvas stays at full resolution and a lower level only shrinks the buffer the scene is drawn into
// (see the upscaler below); with it off, the canvas itself shrinks and the browser stretches it
const fsr = { on: true };
const setResLevel = lv => { res.level = lv; renderer.setPixelRatio(fsr.on ? RES_HI : RES_LEVELS[lv]); };
setResLevel(0);
// shadows: Off, Low, Med or High (the moon's shadow map at 1024, 2048 or 3072), or Auto. Changing the size only remakes the map;
// switching shadows on or off changes the shaders once, so the frame times start over a little later after it.
const SHD_SIZES = [0, 1024, 2048, 3072], SHD_NAMES = ['off', 'low', 'med', 'high'];
const shd = { mode: 'auto', level: 3 };
const setShdLevel = lv => {
  if (lv === shd.level) return false; const flip = (lv > 0) !== (shd.level > 0); shd.level = lv;
  if (moon.shadow.map) { moon.shadow.map.dispose(); moon.shadow.map = null; }   // made again at the new size, or freed while off
  if (lv > 0) { moon.shadow.mapSize.set(SHD_SIZES[lv], SHD_SIZES[lv]); renderer.shadowMap.needsUpdate = true; }
  moon.castShadow = lv > 0; return flip;
};
// Auto climbs one ladder: with both Resolution and Shadows on Auto, each step raises one of them in turn, starting at Low resolution
// with Low shadows; shadows go off only when even that can't hold the frame rate. With just one of them on Auto, it climbs its own levels.
const AUTO_PATHS = {
  both: { start: 1, steps: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]] },
  res: { start: 0, steps: [[0, null], [1, null], [2, null]] },
  shd: { start: 1, steps: [[null, 0], [null, 1], [null, 2], [null, 3]] },
};
const aut = { L: null, step: 0, block: [], back: [] };
const ladder = () => res.mode === 'auto' ? (shd.mode === 'auto' ? AUTO_PATHS.both : AUTO_PATHS.res) : shd.mode === 'auto' ? AUTO_PATHS.shd : null;
const autoStep = (i, now) => {
  const [r, sl] = aut.L.steps[i]; aut.step = i;
  if (r !== null) setResLevel(r);
  const flip = sl !== null && setShdLevel(sl);
  res.times.length = 0; res.settle = now + (flip ? 1500 : RES_SETTLE); res.since = now;
};
const resRestart = () => {   // Auto from its first step, and every step free to be tried
  const now = performance.now(); aut.L = ladder(); res.last = 0; if (!aut.L) return;
  aut.block = aut.L.steps.map(() => 0); aut.back = aut.L.steps.map(() => 8000); autoStep(aut.L.start, now);
};
const resAvg = (now, span) => {   // average frame rate over the last span ms, or 0 if there are not enough frames for it
  const t = res.times; let i = t.length - 1; while (i > 0 && now - t[i - 1] <= span) i--;
  return i >= 0 && now - t[i] >= span * 0.9 ? (t.length - 1 - i) * 1000 / (t[t.length - 1] - t[i]) : 0;
};
const resTick = () => {   // called once a frame
  if (!aut.L) return;
  const now = performance.now(), t = res.times;
  if (res.last && now - res.last > 250) t.length = 0;   // a stall or a hidden tab: start the window again
  res.last = now;
  if (now < res.settle) return;   // let the first frames at a new step settle
  t.push(now); while (t.length > 2 && now - t[1] > RES_WIN) t.shift();
  const st = aut.step, top = aut.L.steps.length - 1;
  if (now - res.since > RES_HOLD_OK) aut.back[st] = 8000;   // this step has held: it may be tried again sooner next time it fails
  const down = resAvg(now, RES_DOWN_WIN);
  if (st > 0 && down && down < RES_DOWN_FPS) {   // too slow here: step down, and wait before trying this step again
    aut.block[st] = now + aut.back[st]; aut.back[st] = Math.min(aut.back[st] * 2, 60000); autoStep(st - 1, now); return;
  }
  const up = resAvg(now, RES_WIN);
  if (st < top && up >= RES_UP_FPS && now >= aut.block[st + 1]) autoStep(st + 1, now);
};
// the first drag of the camera after load (orbit, walk or ride): Auto drops back to Low and works its way up again
{ let px = 0, py = 0, down = false; const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => { down = true; px = e.clientX; py = e.clientY; });
  cv.addEventListener('pointerup', () => { down = false; }); cv.addEventListener('pointercancel', () => { down = false; });
  cv.addEventListener('pointermove', e => {
    if (!down || res.moved || Math.hypot(e.clientX - px, e.clientY - py) < 6) return;
    res.moved = true; if (aut.L) resRestart();
  }); }
let timeTick = () => {};
// Upscaler, after AMD FidelityFX Super Resolution 1: the scene is drawn into a smaller buffer, tone-mapped and sRGB-encoded there
// (the buffer is flagged so three.js treats it like the screen), then EASU scales it up along the edges it finds and RCAS sharpens it.
const fsrRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedByteType, samples: 4, depthBuffer: true });
fsrRT.isXRRenderTarget = true; fsrRT.texture.colorSpace = THREE.SRGBColorSpace; fsrRT.texture.internalFormat = 'RGBA8';
fsrRT.texture.minFilter = fsrRT.texture.magFilter = THREE.LinearFilter; fsrRT.texture.generateMipmaps = false;
const easuRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedByteType, depthBuffer: false });
easuRT.texture.minFilter = easuRT.texture.magFilter = THREE.NearestFilter; easuRT.texture.generateMipmaps = false;
const FSR_VS = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const easuMat = new THREE.ShaderMaterial({
  uniforms: { tSrc: { value: fsrRT.texture }, inSize: { value: new THREE.Vector2(1, 1) }, outSize: { value: new THREE.Vector2(1, 1) } },
  vertexShader: FSR_VS, depthTest: false, depthWrite: false, toneMapped: false,
  fragmentShader: `uniform sampler2D tSrc; uniform vec2 inSize, outSize;
    vec3 tx(ivec2 p) { return texelFetch(tSrc, clamp(p, ivec2(0), ivec2(inSize) - 1), 0).rgb; }
    float lu(vec3 c) { return c.b * 0.5 + (c.r * 0.5 + c.g); }
    void setDir(inout vec2 dir, inout float len, float w, float lA, float lB, float lC, float lD, float lE) {
      float lenX = max(abs(lD - lC), abs(lC - lB)), dirX = lD - lB;
      dir.x += dirX * w; lenX = clamp(abs(dirX) / max(lenX, 1e-5), 0.0, 1.0); len += lenX * lenX * w;
      float lenY = max(abs(lE - lC), abs(lC - lA)), dirY = lE - lA;
      dir.y += dirY * w; lenY = clamp(abs(dirY) / max(lenY, 1e-5), 0.0, 1.0); len += lenY * lenY * w;
    }
    void tap(inout vec3 aC, inout float aW, vec2 off, vec2 dir, vec2 len2, float lob, float clp, vec3 c) {
      vec2 v = vec2(off.x * dir.x + off.y * dir.y, off.x * -dir.y + off.y * dir.x) * len2;
      float d2 = min(dot(v, v), clp);
      float wB = 0.4 * d2 - 1.0, wA = lob * d2 - 1.0; wB *= wB; wA *= wA;
      wB = 1.5625 * wB - 0.5625;
      float w = wB * wA; aC += c * w; aW += w;
    }
    void main() {
      vec2 pp = gl_FragCoord.xy * (inSize / outSize) - 0.5;
      vec2 fp = floor(pp); pp -= fp; ivec2 f0 = ivec2(fp);
      // the twelve source pixels round the sample:   b c / e f g h / i j k l / n o
      vec3 bC = tx(f0 + ivec2(0, -1)), cC = tx(f0 + ivec2(1, -1));
      vec3 eC = tx(f0 + ivec2(-1, 0)), fC = tx(f0), gC = tx(f0 + ivec2(1, 0)), hC = tx(f0 + ivec2(2, 0));
      vec3 iC = tx(f0 + ivec2(-1, 1)), jC = tx(f0 + ivec2(0, 1)), kC = tx(f0 + ivec2(1, 1)), lC = tx(f0 + ivec2(2, 1));
      vec3 nC = tx(f0 + ivec2(0, 2)), oC = tx(f0 + ivec2(1, 2));
      float bL = lu(bC), cL = lu(cC), eL = lu(eC), fL = lu(fC), gL = lu(gC), hL = lu(hC), iL = lu(iC), jL = lu(jC), kL = lu(kC), lL = lu(lC), nL = lu(nC), oL = lu(oC);
      vec2 dir = vec2(0.0); float len = 0.0;
      setDir(dir, len, (1.0 - pp.x) * (1.0 - pp.y), bL, eL, fL, gL, jL);
      setDir(dir, len, pp.x * (1.0 - pp.y), cL, fL, gL, hL, kL);
      setDir(dir, len, (1.0 - pp.x) * pp.y, fL, iL, jL, kL, nL);
      setDir(dir, len, pp.x * pp.y, gL, jL, kL, lL, oL);
      float dirR = dot(dir, dir); bool zro = dirR < 1.0 / 32768.0;
      dir = zro ? vec2(1.0, 0.0) : dir * inversesqrt(dirR);
      len = len * 0.5; len *= len;
      float stretch = dot(dir, dir) / max(abs(dir.x), abs(dir.y));
      vec2 len2 = vec2(1.0 + (stretch - 1.0) * len, 1.0 - 0.5 * len);
      float lob = 0.5 + ((1.0 / 4.0 - 0.04) - 0.5) * len, clp = 1.0 / lob;
      vec3 mn = min(min(fC, gC), min(jC, kC)), mx = max(max(fC, gC), max(jC, kC));
      vec3 aC = vec3(0.0); float aW = 0.0;
      tap(aC, aW, vec2(0.0, -1.0) - pp, dir, len2, lob, clp, bC); tap(aC, aW, vec2(1.0, -1.0) - pp, dir, len2, lob, clp, cC);
      tap(aC, aW, vec2(-1.0, 1.0) - pp, dir, len2, lob, clp, iC); tap(aC, aW, vec2(0.0, 1.0) - pp, dir, len2, lob, clp, jC);
      tap(aC, aW, vec2(0.0, 0.0) - pp, dir, len2, lob, clp, fC); tap(aC, aW, vec2(-1.0, 0.0) - pp, dir, len2, lob, clp, eC);
      tap(aC, aW, vec2(1.0, 1.0) - pp, dir, len2, lob, clp, kC); tap(aC, aW, vec2(2.0, 1.0) - pp, dir, len2, lob, clp, lC);
      tap(aC, aW, vec2(2.0, 0.0) - pp, dir, len2, lob, clp, hC); tap(aC, aW, vec2(1.0, 0.0) - pp, dir, len2, lob, clp, gC);
      tap(aC, aW, vec2(1.0, 2.0) - pp, dir, len2, lob, clp, oC); tap(aC, aW, vec2(0.0, 2.0) - pp, dir, len2, lob, clp, nC);
      gl_FragColor = vec4(min(mx, max(mn, aC / aW)), 1.0);
    }`,
});
const rcasMat = new THREE.ShaderMaterial({
  uniforms: { tSrc: { value: easuRT.texture }, sharp: { value: 1.0 } },   // FSR's strongest sharpening (0 stops)
  vertexShader: FSR_VS, depthTest: false, depthWrite: false, toneMapped: false,
  fragmentShader: `uniform sampler2D tSrc; uniform float sharp;
    vec3 tx(ivec2 p) { return texelFetch(tSrc, clamp(p, ivec2(0), textureSize(tSrc, 0) - 1), 0).rgb; }
    float lu(vec3 c) { return c.b * 0.5 + (c.r * 0.5 + c.g); }
    void main() {
      ivec2 p = ivec2(gl_FragCoord.xy);
      vec3 b = tx(p + ivec2(0, 1)), d = tx(p + ivec2(-1, 0)), e = tx(p), f = tx(p + ivec2(1, 0)), h = tx(p + ivec2(0, -1));
      vec3 mn4 = min(min(b, d), min(f, h)), mx4 = max(max(b, d), max(f, h));
      vec3 hitMin = min(mn4, e) / max(4.0 * mx4, vec3(1e-4));
      vec3 hitMax = (1.0 - max(mx4, e)) / min(4.0 * mn4 - 4.0, vec3(-1e-4));
      vec3 lobeC = max(-hitMin, hitMax);
      float lobe = max(-0.1875, min(max(lobeC.r, max(lobeC.g, lobeC.b)), 0.0)) * sharp;
      float bL = lu(b), dL = lu(d), eL = lu(e), fL = lu(f), hL = lu(h);   // ease off on lone noisy pixels
      float mxL = max(max(max(bL, dL), max(eL, fL)), hL), mnL = min(min(min(bL, dL), min(eL, fL)), hL);
      float nz = abs(0.25 * (bL + dL + fL + hL) - eL) / max(mxL - mnL, 1e-4);
      lobe *= 1.0 - 0.5 * clamp(nz, 0.0, 1.0);
      gl_FragColor = vec4((lobe * (b + d + f + h) + e) / (4.0 * lobe + 1.0), 1.0);
    }`,
});
// anti-aliasing (on by default): the scene is drawn into a 4x multisampled buffer, the upscaler's own or, at full resolution, this one,
// which is then copied to the screen as it is. Off: no multisampling anywhere, and at full resolution the scene goes straight to the screen.
const aa = { on: true };
const aaRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedByteType, samples: 4, depthBuffer: true });
aaRT.isXRRenderTarget = true; aaRT.texture.colorSpace = THREE.SRGBColorSpace; aaRT.texture.internalFormat = 'RGBA8'; aaRT.texture.generateMipmaps = false;
const copyMat = new THREE.ShaderMaterial({ uniforms: { tSrc: { value: aaRT.texture } }, vertexShader: FSR_VS, depthTest: false, depthWrite: false, toneMapped: false,
  fragmentShader: `uniform sampler2D tSrc; void main() { gl_FragColor = vec4(texelFetch(tSrc, ivec2(gl_FragCoord.xy), 0).rgb, 1.0); }` });
const setAa = on => { aa.on = on; fsrRT.samples = on ? 4 : 0; fsrRT.dispose(); if (!on) aaRT.setSize(4, 4); };   // a changed sample count needs the buffer made again
const fsrScene = new THREE.Scene(), fsrCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsrQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), easuMat); fsrQuad.frustumCulled = false; fsrScene.add(fsrQuad);
const _fsrSize = new THREE.Vector2();
const fsrActive = () => fsr.on && res.level < RES_LEVELS.length - 1;
const drawHeight = () => fsrActive() ? fsrRT.height : renderer.domElement.height;   // the height of what the scene is drawn into, for point sizes
// the rink mirror draws only what could show in it: nothing that sits wholly under the ice (the lake, the ground, the island slabs),
// and nothing low and far off (MIRROR_FAR m and more from the rink's edge, and under MIRROR_TALL m), while tall things (towers, the dome) and the sky stay
const MIRROR_FAR = 60, MIRROR_TALL = 12;
const mirrorCull = (() => {
  let stat = null, movs = null; const hid = [], b3 = new THREE.Box3(), v = new THREE.Vector3();
  const ICE = pool.getWorldPosition(new THREE.Vector3()), HX = 8, HZ = 4;   // the rink's middle and half sizes
  const away = b => Math.hypot(Math.max(b.min.x - (ICE.x + HX), 0, (ICE.x - HX) - b.max.x), Math.max(b.min.z - (ICE.z + HZ), 0, (ICE.z - HZ) - b.max.z));
  const drop = b => b.max.y < ICE.y || (b.max.y < MIRROR_TALL && away(b) > MIRROR_FAR);
  const build = () => {
    scene.updateMatrixWorld(true); stat = []; movs = [];
    const roots = new Set(MOVERS); roots.delete(skyGroup);
    for (const m of roots) if (m.isObject3D && m !== pool) { b3.setFromObject(m); if (b3.isEmpty()) continue; const p = m.getWorldPosition(new THREE.Vector3()); movs.push({ m, box: b3.clone().translate(p.negate()).expandByScalar(1) }); }   // its box about where it stands now, with a metre spare for turning
    const skip = o => { for (let q = o; q && q !== scene; q = q.parent) if (roots.has(q) || q === skyGroup) return true; return false; };
    scene.traverse(o => { if (!(o.isMesh || o.isPoints || o.isLine) || o === pool || skip(o)) return;
      const g = o.geometry; if (o.isInstancedMesh) o.computeBoundingBox(); else if (!g.boundingBox) g.computeBoundingBox();
      b3.copy(o.isInstancedMesh ? o.boundingBox : g.boundingBox).applyMatrix4(o.matrixWorld); if (drop(b3)) stat.push(o); });
  };
  return { hide() {
    if (!stat) build();
    for (const o of stat) if (o.visible) { o.visible = false; hid.push(o); }
    for (const M of movs) { if (!M.m.visible) continue; b3.copy(M.box).translate(M.m.getWorldPosition(v)); if (drop(b3)) { M.m.visible = false; hid.push(M.m); } }
  }, show() { for (const o of hid) o.visible = true; hid.length = 0; } };
})();
{ const draw = pool.onBeforeRender; pool.onBeforeRender = function (...a) { mirrorCull.hide(); try { draw.apply(this, a); } finally { mirrorCull.show(); } }; }
const poolSize = () => {   // the rink's mirror is drawn at half the scene's own resolution each way, so it follows the Resolution setting (and Auto)
  renderer.getDrawingBufferSize(_fsrSize);
  const k = fsrActive() ? RES_LEVELS[res.level] / RES_HI : 1, w = Math.max(16, Math.round(_fsrSize.x * k / 2)), h = Math.max(16, Math.round(_fsrSize.y * k / 2));
  const rt = pool.getRenderTarget(); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
};
function renderFrame() {
  distanceCull.apply(); try { renderFrame0(); } finally { distanceCull.restore(); }
}
function renderFrame0() {
  poolSize();
  if (!shd.level) renderer.shadowMap.needsUpdate = false;   // nothing to redraw: don't let the flag stick on
  if (!fsrActive()) {
    if (!aa.on) { renderer.render(scene, camera); return; }
    renderer.getDrawingBufferSize(_fsrSize);
    if (aaRT.width !== _fsrSize.x || aaRT.height !== _fsrSize.y) aaRT.setSize(_fsrSize.x, _fsrSize.y);
    renderer.setRenderTarget(aaRT); renderer.render(scene, camera);
    fsrQuad.material = copyMat; renderer.setRenderTarget(null); renderer.render(fsrScene, fsrCam); return;
  }
  renderer.getDrawingBufferSize(_fsrSize);
  const k = RES_LEVELS[res.level] / RES_HI, w = Math.max(1, Math.round(_fsrSize.x * k)), h = Math.max(1, Math.round(_fsrSize.y * k));
  if (fsrRT.width !== w || fsrRT.height !== h) fsrRT.setSize(w, h);
  if (easuRT.width !== _fsrSize.x || easuRT.height !== _fsrSize.y) easuRT.setSize(_fsrSize.x, _fsrSize.y);
  for (const s of starPts) { s.material.userData.size ??= s.material.size; s.material.size = s.material.userData.size * k; }   // stars keep their size on screen
  renderer.setRenderTarget(fsrRT); renderer.render(scene, camera);
  for (const s of starPts) s.material.size = s.material.userData.size;
  easuMat.uniforms.inSize.value.set(w, h); easuMat.uniforms.outSize.value.copy(_fsrSize);
  fsrQuad.material = easuMat; renderer.setRenderTarget(easuRT); renderer.render(fsrScene, fsrCam);
  fsrQuad.material = rcasMat; renderer.setRenderTarget(null); renderer.render(fsrScene, fsrCam);
}
renderer.info.autoReset = false;
// settings, top left: graphics switches (kept between visits where the browser allows) and the credit
{
  const setBtn = byId('setBtn'), setMenu = byId('setMenu'), optFps = byId('optFps');
  const applyFps = (show, save) => { optFps.setAttribute('aria-pressed', show); fpsEl.style.display = show ? '' : 'none'; if (save) store.set('stats', show ? '1' : '0'); };
  optFps.addEventListener('click', () => applyFps(optFps.getAttribute('aria-pressed') !== 'true', true));
  const store = { get: k => { try { return localStorage.getItem('tor3d.' + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem('tor3d.' + k, v); } catch (e) {} } };
  { const sv = store.get('stats'); applyFps(sv === '1' || sv === '0' ? sv === '1' : OPT.stats); }   // a choice saved in Settings wins over the page's default
  const setMenuOpen = open => { setMenu.hidden = !open; setBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  // time of day: Night and Day hold still; Auto runs a whole day in 2 minutes (phase 0 = midnight, 0.25 sunrise, 0.5 noon, 0.75 sunset).
  // One directional light serves as moon or sun; window glows and other self-lit surfaces dim by day.
  const DAY_LEN = 120, DAY_HOLD = 10 / 24, DUSK_HOLD = 0.745;   // dusk: the sun low on the western horizon, its lower edge touching it
  // Convert the low-poly diffuse colours to Three's irradiance units once per clock change.
  // The key light comes from the sun's side of the sky (never lower than KEY_MIN_Y, so low sun still lights the ground), and from the moon's at night.
  const KEY_MIN_Y = .35, sunKey = new THREE.Vector3(), moonKey = moonDir.clone().setY(Math.max(moonDir.y, .45)).normalize();
  const key = new THREE.Vector3(), night = new THREE.Color(.22,.23,.42);
  const skyFill = new THREE.Color(1,1.04,1.19), groundFill = new THREE.Color(.36,.22,.32);
  const dayColor = new THREE.Color(.78,.74,.55), duskColor = new THREE.Color(.72,.62,.85);
  const materials = new Set(), emissive = [];
  scene.traverse(o => { for(const m of [].concat(o.material || [])) materials.add(m); });
  skyGroup.traverse(o => { if (o.material) materials.delete(o.material); });
  materials.delete(water.material);
  for (const m of materials) {
    applyAtmosphere(m);
    // Keep the original textures, normal maps, baked lights and shading detail on city models.
    if (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) m.toneMapped = false;
    if ('emissiveIntensity' in m) emissive.push([m, m.emissiveIntensity]);
  }
  materials.clear();
  const starOpacity = starPts.map(p => p.material.opacity);
  const sstep = THREE.MathUtils.smoothstep;
  let timeMode = 'night', phase = 0, shadowT = 0;
  const setPhase = p => {
    phase = ((p % 1) + 1) % 1;
    const a = (phase - .25) * Math.PI * 2;
    const sun = sunDirection.value.set(Math.cos(a), Math.sin(a)*.85, .2+Math.sin(a)*.45).normalize();
    // daylight comes up only once the sun is clear of the horizon, so dusk and dawn stay dim
    const d = sstep(sun.y, -.05, .30), tw = Math.exp(-((sun.y/.13)**2));
    daylight.value.set(d,tw);
    const lit = Math.min(1,d+TW_LIT*tw);
    airColor.value.copy(airDay).lerp(airDusk,tw).lerp(airNight,1-lit);
    for(let i=0;i<starPts.length;i++) starPts[i].material.opacity = starOpacity[i]*(1-lit)**2;
    // the moon: the sun's path half a day on, so it is up when the sun is down and sets in the west as the sun rises in the east
    const mA = a + Math.PI;
    moonDir.set(Math.cos(mA), Math.sin(mA)*.85, .2+Math.sin(mA)*.45).normalize();
    moonDisc.position.copy(moonDir).multiplyScalar(900); halo.position.copy(moonDisc.position);
    moonKey.copy(moonDir).setY(Math.max(moonDir.y, .45)).normalize();
    const moonUp = sstep(moonDir.y, -.03, .03);   // the disc sinks out of sight below the horizon
    moonDisc.material.opacity = halo.material.opacity = (1-lit)*moonUp;
    moonDisc.visible = halo.visible = lit < .99 && moonUp > 0;
    hemi.color.copy(night).multiplyScalar(1.38).lerp(skyFill,lit);
    hemi.groundColor.copy(night).multiplyScalar(.38).lerp(groundFill,lit);
    sunKey.copy(sun).setY(Math.max(sun.y, KEY_MIN_Y)).normalize();
    key.copy(moonKey).lerp(sunKey, sstep(lit, .15, .6)).normalize();
    moon.position.copy(moon.target.position).addScaledVector(key,101);
    moon.color.copy(dayColor).lerp(duskColor,tw).lerp(night,1-lit);
    moon.intensity = Math.PI;
    renderer.toneMappingExposure = 1.15 - .20*d;
    for (const [m,base] of emissive) m.emissiveIntensity=base*(1-.65*d);
    renderer.shadowMap.needsUpdate=true;
  };
  const timeBtns = [...root.querySelectorAll('#setMenu .seg button[data-time]')];
  // a change of time fast-forwards the clock to the new hour over 3 s (always forward, never backward);
  // Auto just carries on from wherever the clock is. The first setting on load is applied at once.
  const HOLD = { night: 0, dusk: DUSK_HOLD, day: DAY_HOLD }, FF = 3;
  let ff = null;
  const applyTime = (mode, instant) => {
    timeMode = ['night', 'dusk', 'day', 'auto'].includes(mode) ? mode : 'dusk';
    for (const b of timeBtns) b.setAttribute('aria-pressed', b.dataset.time === timeMode);
    ff = null;
    if (timeMode === 'auto') { if (instant) setPhase(DAY_HOLD); }   // auto starts in the morning light on load
    else {
      const dp = ((HOLD[timeMode] - phase) % 1 + 1) % 1;
      if (instant || reduce || dp < 1e-4) setPhase(HOLD[timeMode]);
      else ff = { p0: phase, dp, k: 0, sh: 0 };
    }
    renderer.shadowMap.needsUpdate = true;
    store.set('time', timeMode);
  };
  timeTick = dt => {
    if (ff) {
      ff.k = Math.min(1, ff.k + dt / FF); ff.sh += dt;
      const e = ff.k < 0.5 ? 2 * ff.k * ff.k : 1 - (-2 * ff.k + 2) ** 2 / 2;
      const was = renderer.shadowMap.needsUpdate, moved = ff.sh >= 0.1 || ff.k >= 1;   // shadows keep up every 0.1 s while the sun races
      if (moved) ff.sh = 0;
      setPhase(ff.p0 + ff.dp * e);
      renderer.shadowMap.needsUpdate = was || moved;
      if (ff.k >= 1) ff = null;
      return;
    }
    if (timeMode !== 'auto') return;
    shadowT += dt;
    const moved = shadowT >= 0.5;   // shadows are redrawn every 0.5 s, not every frame
    if (moved) shadowT = 0;
    const was = renderer.shadowMap.needsUpdate;
    setPhase(phase + dt / DAY_LEN);
    renderer.shadowMap.needsUpdate = was || moved;
  };
  for (const b of timeBtns) b.addEventListener('click', () => applyTime(b.dataset.time));
  applyTime(store.get('time') || 'dusk', true);   // Dusk on a first visit
  const optFsr = byId('optFsr');
  const applyFsr = on => { fsr.on = on; optFsr.setAttribute('aria-pressed', on); setResLevel(res.level); store.set('fsr', on ? '1' : '0'); };
  applyFsr(store.get('fsr') !== '0');
  optFsr.addEventListener('click', () => applyFsr(optFsr.getAttribute('aria-pressed') !== 'true'));
  const optAa = byId('optAa');
  const applyAa = on => { setAa(on); optAa.setAttribute('aria-pressed', on); store.set('aa', on ? '1' : '0'); };
  applyAa(store.get('aa') !== '0');
  optAa.addEventListener('click', () => applyAa(optAa.getAttribute('aria-pressed') !== 'true'));
  const resBtns = [...root.querySelectorAll('#setMenu .seg button[data-res]')];
  const applyRes = mode => {
    res.mode = mode; for (const b of resBtns) b.setAttribute('aria-pressed', b.dataset.res === mode);
    if (mode !== 'auto') setResLevel(mode === 'low' ? 0 : mode === 'med' ? 1 : 2);
    resRestart(); store.set('res', mode);
  };
  for (const b of resBtns) b.addEventListener('click', () => applyRes(b.dataset.res));
  const shdBtns = [...root.querySelectorAll('#setMenu .seg button[data-shd]')];
  const applyShd = mode => {
    shd.mode = mode; for (const b of shdBtns) b.setAttribute('aria-pressed', b.dataset.shd === mode);
    if (mode !== 'auto') setShdLevel(SHD_NAMES.indexOf(mode));
    resRestart(); store.set('shadows', mode);
  };
  for (const b of shdBtns) b.addEventListener('click', () => applyShd(b.dataset.shd));
  { const m = store.get('shadows'); applyShd(SHD_NAMES.includes(m) ? m : 'auto'); }
  { const m = store.get('res'); applyRes(m === 'low' || m === 'med' || m === 'high' ? m : m === 'lowest' ? 'low' : 'auto'); }
  // reset: put every switch back to its default, then wipe local and session storage (the defaults just written go too)
  const optReset = byId('optReset'); let resetT = 0;
  optReset.addEventListener('click', () => {
    applyFps(OPT.stats); applyFsr(true); applyAa(true); applyRes('auto'); applyShd('auto'); applyTime('dusk');
    try { localStorage.clear(); } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}
    optReset.textContent = 'Settings reset'; clearTimeout(resetT);
    resetT = setTimeout(() => { optReset.textContent = 'Reset settings'; }, 1500);
  });
  setBtn.addEventListener('click', e => { e.stopPropagation(); setMenuOpen(setMenu.hidden); });
  setMenu.querySelector('.credit').addEventListener('click', e => {   // five quick clicks on the credit (not its link) toggle god mode
    if (e.target.closest('a')) return;
    const now = performance.now(); god.n = now - god.t < 700 ? god.n + 1 : 1; god.t = now;
    if (god.n >= 5) { god.n = 0; setMenuOpen(false); setGod(!god.on); }
  });
  on(document, 'pointerdown', e => { if (!setMenu.hidden && !setMenu.contains(e.target) && !setBtn.contains(e.target)) setMenuOpen(false); });
  on(document, 'keydown', e => { if (!keysOn()) return; if (e.code === 'Escape' && !setMenu.hidden) { setMenuOpen(false); setBtn.focus(); } });
}
const frame = () => {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  resTick();
  cloudT.value = (cloudT.value + dt) % 900;   // one lap and ten rises, so the wrap is not seen
  { fpsN++; const now = performance.now(); if (now - fpsT >= 500) { const f = fpsN * 1000 / (now - fpsT); fpsEl.textContent = `${f.toFixed(0)} fps  ${(1000 / f).toFixed(1)} ms\n${renderer.info.render.calls} draws  ${RES_NAMES[res.level]} res${fsrActive() ? ' + FSR' : ''}  shadows ${SHD_NAMES[shd.level]}`; fpsN = 0; fpsT = now; } }   // frame rate, top right
  timeTick(dt);
  hallDoorStep(dt); vhDoorStep(dt); vhClassStep(t, dt);
  cookStep(t); clerkStep(t); flagStep(t); fountainStep(t); vhFanStep(dt);
  escStep(t);
  sitterStep(t); tramStep(dt); ferryStep(dt); carTick(dt, t); boatTick(dt);
  birdStep(dt, t); puppyStep(dt, t); fireStep(t); peaceFireStep(t);
  { const ph = t % 5.4, b = ph < 0.4 ? Math.sin(ph / 0.4 * Math.PI) : 0;   // low glow, one bright blink, 5 s wait
    chRed.color.copy(chRedBase).multiplyScalar(0.9 + 4.6 * b); }
  tourStep(dt);
  if (fly.on) flyStep(dt);
  else {
    if (walk.on) walkStep(dt);
    else if (tween) {
      tween.k = Math.min(1, tween.k + dt / 1.4);
      const e = tween.k < 0.5 ? 4 * tween.k ** 3 : 1 - (-2 * tween.k + 2) ** 3 / 2;
      camera.fov=tween.f0+(tween.f1-tween.f0)*e; camera.updateProjectionMatrix();
      camera.position.lerpVectors(tween.p0, tween.p1, e);
      if(tween.p0.x<-350 || tween.p1.x<-350) camera.position.y+=tween.rise*Math.sin(Math.PI*e);
      controls.target.lerpVectors(tween.t0, tween.t1, e);
      if (tween.k >= 1) tween = null;
    }
    if (!walk.on) {
      controls.update();
      // panning and tilting may go right down to street level, but never under the ground or water
      const minY = controls.target.z > TN_MT.z0 && controls.target.x < TN_MT.x1 ? TN_FALL.y0 : -1.5;
      if (controls.target.y < minY) controls.target.y = minY;
      const floor = groundAt(camera.position.x, camera.position.z) + 0.35;
      if (camera.position.y < floor) camera.position.y = floor;
    }
  }
  for (const [k, pp] of props.entries()) pp.rotation.z += dt * (tour.hold > 0 ? 9 : 30 + tour.v * 2) * (k ? -1 : 1);   // ticking over while it waits, spinning hard once it rolls
  beacon.visible = (t % 2) < 1.2;
  if (!reduce) letterU.t.value = t * 0.04;
  waterU.time.value += dt * (reduce ? 0.3 : 1);
  tnStep(dt * (reduce ? 0.3 : 1));
  { const sc = walk.on && walk.scope && walk.scope.S.city, wx = sc ? (camera.position.x + cityFocus.x) / 2 : camera.position.x, wz = sc ? (camera.position.z + cityFocus.z) / 2 : camera.position.z;   // through the telescope the lake reaches from you to the city
    water.position.x = Math.round(wx / W_STEP) * W_STEP; water.position.z = Math.round(wz / W_STEP) * W_STEP; }   // the lake moves with you a whole repeat at a time
  rcRoofStep(t); vhInner.visible = renderer.shadowMap.needsUpdate && shd.level > 0 || (camera.position.x - VH.x) ** 2 + (camera.position.z - VH.z) ** 2 < 34 * 34;
  aqInner.visible = renderer.shadowMap.needsUpdate && shd.level > 0 || (camera.position.x - AQ.TX) ** 2 + (camera.position.z - 1) ** 2 < 30 * 30; aqStep(reduce ? t * 0.5 : t); koiStep(reduce ? t * 0.5 : t); iceStep(reduce ? t * 0.5 : t); flashU.uTime.value = t; fwU.uShow.value = rcCyc(t); fwU.uScale.value = drawHeight() / (2 * Math.tan(camera.fov * deg / 2)); flashU.uScale.value = drawHeight() / (2 * Math.tan(camera.fov * deg / 2));
  gameStep(dt * (reduce ? 0.5 : 1));
  skateStep(reduce ? t * 0.5 : t);
  { // the near clip plane moves out with the orbit camera, so far-off surfaces a few centimetres apart keep their depth order instead of flickering
    const want = walk.on || (fly.on && fly.cockpit) ? 0.3 : fly.on ? 1 : clamp(camera.position.distanceTo(controls.target) * 0.02, 0.3, 3);
    if (Math.abs(camera.near - want) > want * 0.05) { camera.near = want; camera.updateProjectionMatrix(); }
  }
  skyGroup.position.copy(camera.position);
  renderer.info.reset(); renderFrame();
  if (!started) {
    started = true;
    onReady();
    ldSet(1, 'Ready');
    msg.classList.add('done');
    setTimeout(() => msg.remove(), reduce ? 0 : 650);
  }
};
// Preload textures and compile shaders behind the loader. Warm up the render passes
// with in-range scenery only, including the rink mirror and shadows.
const ldTxt = byId('ldTxt'), ldBar = byId('ldBarI');
function ldSet(f, text) { if (ldBar) ldBar.style.transform = 'scaleX(' + f.toFixed(3) + ')'; if (text && ldTxt) ldTxt.textContent = text; }
let warming = true;
const nextPaint = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
(async () => {
  try {
    ldSet(0.55, 'Preparing textures\u2026'); await nextPaint(); if (disposed) return;
    const texs = new Set();
    scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k of Object.keys(m)) { const x = m[k]; if (x && x.isTexture && !x.isRenderTargetTexture) texs.add(x); } });
    let i = 0; for (const t of texs) { renderer.initTexture(t); if (++i % 20 === 0) { ldSet(0.55 + 0.15 * i / texs.size); await nextPaint(); if (disposed) return; } }
    ldSet(0.7, 'Preparing shaders\u2026'); await nextPaint(); if (disposed) return;
    { // build every program, then wait (without blocking, where the browser can build them in the background) until they all say ready
      const mats = [...renderer.compile(scene, camera)], t0 = performance.now(), n0 = mats.length || 1;
      for (;;) {
        for (let k = mats.length - 1; k >= 0; k--) { let ok = true; try { const pr = renderer.properties.get(mats[k]).currentProgram; ok = !pr || !pr.isReady || pr.isReady(); } catch (e) {} if (ok) mats.splice(k, 1); }
        ldSet(0.7 + 0.2 * (1 - mats.length / n0));
        if (!mats.length || disposed || performance.now() - t0 > 15000) break;
        await new Promise(r => setTimeout(r, 30));
      }
    }
    if (disposed) return;
    ldSet(0.92, 'Almost there\u2026'); await nextPaint(); if (disposed) return;
    const culled = []; scene.traverse(o => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
    const vi = vhInner.visible, ai = aqInner.visible; vhInner.visible = aqInner.visible = true;
    renderFrame();
    for (const o of culled) o.frustumCulled = true;
    vhInner.visible = vi; aqInner.visible = ai;
    renderer.shadowMap.needsUpdate = shd.level > 0;   // the first real frame draws the shadows again with everything in place
    await nextPaint();
  } catch (e) { console.warn('warm-up skipped', e); }
  warming = false;
  if (disposed) return;
  clock.getDelta(); fpsN = 0; fpsT = performance.now();   // the warm-up time does not count as one long frame
  if (paused) frame(); else renderer.setAnimationLoop(frame);
})();
// the handle init() resolves to: stop and restart the render loop and input, or take the whole scene down
return {
  pause() {
    if (paused || disposed) return;
    if (!started && !warming) frame();   // paused before the first frame (say, for reduced motion): draw that one frame so the scene shows (after the warm-up, it does)
    paused = true; renderer.setAnimationLoop(null); keys.clear(); drag = null;
    root.classList.add('xht-paused'); for (const c of root.children) c.inert = true;   // no pointer, focus or keys reach the scene
  },
  resume() {
    if (!paused || disposed) return; paused = false;
    root.classList.remove('xht-paused'); for (const c of root.children) c.inert = false;
    clock.getDelta(); fpsN = 0; fpsT = performance.now();   // the time spent paused doesn't count as one long frame
    if (!warming) renderer.setAnimationLoop(frame);
  },
  get paused() { return paused; },
  dispose() {
    if (disposed) return;
    if (fill) setFill(false); else if (fsEl() === root) { const x = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (x && x.catch) x.catch(() => {}); }
    if (fsWas) { fsWas = false; if (OPT.onFullscreenChange) try { OPT.onFullscreenChange(false); } catch (e) { setTimeout(() => { throw e; }); } }   // its fullscreenchange would come after the listeners are gone
    disposed = paused = true;
    renderer.setAnimationLoop(null);
    for (const off of offs.splice(0)) off();
    ro.disconnect(); controls.dispose(); clearTimeout(toastTimer); clearTimeout(readTimer); keys.clear();
    const done = new Set(), free = x => { if (x && !done.has(x) && typeof x.dispose === 'function') { done.add(x); x.dispose(); } };
    scene.traverse(o => {
      if (o.geometry) free(o.geometry);
      for (const m of [].concat(o.material || [])) {
        for (const v of Object.values(m)) if (v && v.isTexture) free(v);
        if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u && u.value && u.value.isTexture) free(u.value);
        free(m);
      }
      if (o !== scene && (o.isLight || o.isReflector || o.isInstancedMesh) && typeof o.dispose === 'function') o.dispose();   // shadow maps, mirror targets, instance buffers
    });
    free(fsrRT); free(easuRT);
    renderer.dispose(); renderer.forceContextLoss();
    if (ownTab) root.removeAttribute('tabindex');
    root.classList.remove('xht-paused', 'xht-fill'); root.innerHTML = '';
  },
};
}
// ---- scene end ----
})();
