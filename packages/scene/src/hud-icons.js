// Original filled glyphs from the approved HUD. No icon font or runtime dependency.
const marks={
 school:'M1 8l11-6 11 6-11 6zM5 12l7 4 7-4v6l-7 4-7-4zM21 11h2v7h-2z',
 stadium:'M1 8a11 5 0 1 1 22 0l-2 10q-9 6-18 0zM4 8a8 2.6 0 1 0 16 0 8 2.6 0 1 0-16 0M6 13l.5 5 2 .5-.5-5zM11 14v5h2v-5zM16 13.5l-.5 5 2-.5.5-5z',
 landmark:'M1 8l11-6 11 6v2H1zM4 11h3v8H4zM10.5 11h3v8h-3zM17 11h3v8h-3zM2 20h20v2H2z',
 bridge:'M1 15h3V9l-3 4v-3l3-4V3h3v3q5 8 10 0V3h3v3l3 4v3l-3-4v6h3v3h-3v3h-3v-3H7v3H4v-3H1zM7 9v6h10V9q-5 7-10 0',
 ferry:'M4 11V5h5V2h6v3h5v6l-8-3zM1 14l11-4 11 4-4 6-7-2-7 2zM2 21l5-1 5 1 5-1 5 1v2l-5-1-5 1-5-1-5 1z',
 park:'M12 1l7 9h-3l6 8h-8v5h-4v-5H2l6-8H5z',
 monitor:'M2 3h20v14h-8v2h4v2H6v-2h4v-2H2zM4 5v10h16V5z',
 shop:'M3 7h4V6a5 5 0 0 1 10 0v1h4l1 15H2zM9 7h6V6a3 3 0 0 0-6 0zM7 10v3h2v-3zM15 10v3h2v-3z',
 food:'M2 2h2v6h2V2h2v6h2V2h2v8l-3 3v9H5v-9l-3-3zM21 2v20h-4v-8h-3Q14 3 21 2',
 parking:'M2 2h20v20H2zM7 5v14h3v-5h3a4.5 4.5 0 0 0 0-9zM10 8h3a1.5 1.5 0 0 1 0 3h-3z',
 flask:'M7 2h10v2h-2v5l6.4 10a2 2 0 0 1-1.7 3H4.3a2 2 0 0 1-1.7-3L9 9V4H7zM11 4v5.6L8.2 14h7.6L13 9.6V4zM9 16a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 9 16M14 17.4a.9.9 0 1 0 0 1.8.9.9 0 1 0 0-1.8',
 brake:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M8 8h8v8H8z',
 reverse:'M2 10V6l10 8 10-8v4L12 18z',
 exit:'M2 2h10v3H5v14h7v3H2zM8 10h8V6l7 6-7 6v-4H8z',
 house:'M1 11 12 2l11 9-2 2-1.5-1.2V22H14v-7h-4v7H4.5V11.8L3 13z',
 'map-pin':'M12 23C10 20 4 14 4 9a8 8 0 1 1 16 0c0 5-6 11-8 14M12 5.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 1 0 0-6.8',
 'chevron-down':'M2 7h5l5 5 5-5h5L12 18z',
 pause:'M5 3h5v18H5zM14 3h5v18h-5z',
 play:'M5 2 22 12 5 22z',
 settings:'M10 1h4l.8 3 2 .9 2.8-1.5 2 3.6-2.1 2.2.3 1.4L23 12l-1 4-3.2.1-1.2 1.5.6 3-3.8 1.7-1.8-2.6h-1.2l-1.8 2.6-3.8-1.7.6-3-1.2-1.5L2 16l-1-4 3.2-1.4.3-1.4L2.4 7l2-3.6 2.8 1.5 2-.9zM12 7.7a4 4 0 1 0 0 8 4 4 0 1 0 0-8',
 maximize:'M2 2h8v3H5v5H2zM14 2h8v8h-3V5h-5zM2 14h3v5h5v3H2zM19 14h3v8h-8v-3h5z',
 minimize:'M7 2h3v8H2V7h5zM14 2h3v5h5v3h-8zM2 14h8v8H7v-5H2zM14 14h8v3h-5v5h-3z',
 orbit:'M12 2.7a9.3 9.3 0 1 0 0 18.6 9.3 9.3 0 1 0 0-18.6M12 4.8a7.2 7.2 0 1 0 0 14.4 7.2 7.2 0 1 0 0-14.4',
 footprints:'M4 15C1 11 1 5 4 4 8 3 10 9 9 13L4 15M5 17l5-2c2 5-3 8-5 2M14 10C13 6 16 0 19 1 23 2 22 7 19 12L14 10M13 12l5 2c-2 5-7 3-5-2',
 plane:'M22.4 1.6c-1.7-1-4 .6-5.6 2.2l-4.1 4.1L2.5 5.8.6 7.7l8.3 4.6-4.1 5.1-3.4-.3L0 18.5l4.2 1.3L5.5 24l1.4-1.4-.3-3.4 5.1-4.1 4.6 8.3 1.9-1.9-2.1-10.2 4.1-4.1c1.6-1.6 3.2-3.9 2.2-5.6',
 'tram-front':'M7 1h10v2h-4v1h5l2 2v11l-2 2h-1l3 4h-3l-1-1.5H8L7 23H4l3-4H6l-2-2V6l2-2h5V3H7zM6.5 7v5h11V7zM7 14v2h2v-2zM15 14v2h2v-2zM9.5 19 9 20h6l-.5-1z',
 hand:'M7.5 14.5V5a1.25 1.25 0 0 1 2.5 0v6h1V2.6a1.3 1.3 0 1 1 2.6 0V11h1V4a1.25 1.25 0 0 1 2.5 0v8h1V7a1.25 1.25 0 0 1 2.5 0v8.5l-2.4 6.9H9.4L2 13a1.6 1.6 0 0 1 2.4-2zM11 18h6v-1.6h-6z',
 'chevrons-up':'M2 10 12 2l10 8v4L12 6 2 14zM2 18l10-8 10 8v4l-10-8-10 8z',
 'arrow-up-from-line':'M12 1 1.5 12H9v5h6v-5h7.5zM3 19h18v3H3z',
 view:'M1 12Q12-5 23 12 12 29 1 12M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5',
 camera:'M2 6h5l2-3h6l2 3h5v14H2zM12 8a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9',
 x:'M3 5.5 5.5 3 12 9.5 18.5 3 21 5.5 14.5 12l6.5 6.5-2.5 2.5-6.5-6.5L5.5 21 3 18.5 9.5 12z'
};

export function glyph(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('fill-rule','evenodd');
  path.setAttribute('d',marks[name]);
  svg.append(path);
  if(name==='orbit'){
    const ring=document.createElementNS(svg.namespaceURI,'path');
    ring.setAttribute('d','M3 13C-2 17-2 21 5 19Q17 16 23 8C26 3 22 3 19 4L20 6Q26 4 15 12Q3 20 2 17L4 15Z');
    svg.append(ring);
  }
  return svg;
}
