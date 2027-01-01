// IDs drive equipment, spawn ownership and scoring. Only the viewer decides
// which palette to use, including while previewing a different team.
export const factions=['Alliance','Horde']
// Resolve Random once per round. The first option and the manual choices
// always map to real team IDs, including when the player switches back.
export function factionChoices(random=Math.random){
  return [Math.floor(random()*factions.length),...factions.keys()]
}
export const friendly={hud:'#64bafa',paint:0x328efe,cloth:0x557f98,vest:0x394f61,trim:0x658292}
export const hostile={hud:'#ff7764',paint:0xff5c42,cloth:0xad6054,vest:0x654444,trim:0xb57a63}
const neutral={hud:'#f3faf7',paint:0xf2edce}
export const teamStyle=(team,viewer)=>team==null?neutral:team===viewer?friendly:hostile
export const teamColor=(team,viewer)=>teamStyle(team,viewer).hud

// The simulation stores signed capture progress from team 0 to team 1.
// On screen the local team always owns the left half.
export const captureBar=(progress,viewer)=>viewer===0?progress:-progress
