import {maps,mapNumber} from './maps.js'

// Small vector posters for the selector. No renderer, match, or map chunk
// is needed while the player decides where to deploy.
function poster(range,id){
  const colors=range?['#455d69','#d9905a','#ffda85']:['#136480','#62c5ce','#ffe6ab']
  const jet='<path d="M-48 4 -32 0 -30 -10 -26 -10 -16 -2 1 -3 -12 -28 -6 -28 15 -4 29 -4 44 0 29 3 15 3 -6 26 -12 26 1 3 -16 2 -27 10 -30 10 -31 3Z"/>'
  return `<svg aria-hidden="true" viewBox="0 0 620 330" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="${id}" x2="0" y2="1">
        <stop stop-color="${colors[0]}"/><stop offset=".58" stop-color="${colors[1]}"/><stop offset=".77" stop-color="${colors[2]}"/>
      </linearGradient>
      <pattern id="${id}grid" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M46 0H0V46" fill="none" stroke="#fff" opacity=".095"/></pattern>
    </defs>
    <path fill="url(#${id})" d="M0 0H620V330H0z"/>
    <circle cx="${range?446:183}" cy="143" r="63" fill="#fff3bd"/>
    <path d="M0 130L100 127 112 121 195 121 226 128 290 132H0 M357 89L438 85 455 81 498 81 520 85 611 89Z" fill="#fff6d5" opacity=".49"/>
    <g fill="#193c47" transform="translate(${range?'247 90':'374 84'}) rotate(-18) scale(.92)">${jet}</g>
    <g fill="#234953" transform="translate(${range?'317 116':'321 121'}) rotate(-17) scale(.46)">${jet}</g>
    ${range?`
    <path fill="#ab6441" d="M0 143 62 157 84 126 126 130 135 160 198 170 254 190 294 188 353 151 428 151 448 181 509 182 556 135 610 129 620 155V330H0Z"/>
    <path fill="#704337" d="M0 195 65 175 137 187 169 162 243 197 327 207 394 184 492 204 620 160V330H0Z"/>
    <path fill="#de9655" d="M0 224L620 208V330H0Z"/>
    <path fill="#795545" d="M-10 330 302 215 352 215 490 330Z"/>
    <path d="M314 224L193 330M336 224L403 330" stroke="#f6bd71" stroke-width="4"/>
    <g fill="#302f30"><path d="M108 228V132H91V119H111L124 96H158L173 117H195V131H175V225Z M17 238V197L89 169 140 194V230Z"/>
      <path d="M141 99V50M166 126V84" stroke="#302f30" stroke-width="3"/><path fill="#f6b55e" d="M111 134H173V151H111Z"/>
      <path d="M123 133V152M139 133V152M155 133V152" stroke="#302f30" stroke-width="4"/>
      <path d="M358 330L620 259V330ZM425 297L452 169H469L455 297ZM517 289L487 194H503L548 293Z"/>
    </g>
    <g transform="translate(472 185) rotate(7)">
      <circle r="83" fill="#382d28"/><circle r="75" fill="#f7d99c"/><circle r="58" fill="#b33f23"/><circle r="40" fill="#ffe1a2"/><circle r="20" fill="#b33f23"/>
      <path d="M-99 0H-38M38 0H99M0 -99V-38M0 38V99" stroke="#302522" stroke-width="4"/>
    </g>`:`
    <path d="M0 171L127 200 223 171 272 185 373 144 394 162 448 147 554 190 620 166V256H0Z" fill="#427f7d"/>
    <path d="M0 194L97 212 241 200 271 220 398 208 487 178 562 199 620 193V265H0Z" fill="#255759"/>
    <path d="M0 220H620V330H0Z" fill="#1f8593"/>
    <path d="M0 245L482 241 413 255 156 258 392 270 28 277 281 287 0 304Z" fill="#42bdc1"/>
    <path d="M185 219L252 231H126L165 236H241L131 243 225 248 82 268 269 259 155 253 283 239Z" fill="#ffe7ad" opacity=".7"/>
    <g fill="#163743"><path d="M130 190L476 182 458 209 421 211 398 228H213L179 207 143 207Z M231 190V155H221V146H248V129H291V149H313V159H302V188Z"/>
    <path stroke="#163743" stroke-width="5" d="M260 143V81M278 148V109M238 144V111M242 104H282M254 89H268"/>
    <path stroke="#e6cb8f" stroke-width="5" stroke-dasharray="9 3" d="M235 152H295"/>
    <path d="M0 230L78 250 143 287 297 330H0ZM620 215L566 250 488 279 308 330H620Z"/>
    </g>
    <g fill="#0b2c36" transform="translate(79 132) rotate(-12)"><path d="M0 0Q-27 59 -25 170H-7Q-16 62 6 0Z"/>
    ${Array.from({length:8},(_,i)=>'<path transform="rotate('+i*42+')" d="M0 2Q43 -34 103 5Q43 -12 0 8Z"/>').join('')}</g>`}
    <path fill="url(#${id}grid)" d="M0 0H620V330H0z"/>
  </svg>`
}
function underground(id){
  return `<svg viewBox="0 0 620 330" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#060f21"/><stop offset=".53" stop-color="#527e88"/><stop offset="1" stop-color="#142337"/></linearGradient></defs>
    <path fill="url(#${id})" d="M0 0h620v330H0z"/>
    <path fill="#1d374a" d="M0 0H620L383 121H267Z"/><path fill="#091828" d="M0 277L329 164l291 80v86H0"/>
    <path fill="#49707c" d="M70 330L312 164h46l212 166Z"/>
    <path fill="none" stroke="#ffd07c" stroke-width="5" d="M114 330L313 167M518 330L355 167"/>
    <path fill="#d3ffed" d="M96 0h52l149 122h-12zM479 0h53L365 122h-11z"/>
    <path fill="#e6a153" d="M0 93l242 51 51 4v43L0 280Z"/>
    <path fill="#426175" d="M0 74l242 58 51 16-44 4L0 112Z"/>
    <path fill="#142638" d="M0 123l247 29v35L0 226ZM255 154h32v19l-32 6Z"/>
    <path stroke="#e7ab62" stroke-width="10" d="M45 115v113M112 125v88m48-80v80m43-76v65"/>
    <path fill="#f4fddd" d="M256 185l9-2v5l-9 3zm21-5 9-2v5l-9 2z"/>
    ${[390,425,487,584].map((x,i)=>`<path stroke="#102938" stroke-width="${12+9*i}" d="M${x} ${103-i*i*10}V${209+i*i*13}"/><path stroke="#ec7444" stroke-width="${13+9*i}" d="M${x} 141v10"/>`).join('')}
    <rect fill="#0d1e2c" x="277" y="70" width="140" height="39" rx="3"/><rect fill="#eb8141" x="285" y="77" width="25" height="25"/>
    <text x="290" y="96" font-size="19" font-weight="bold" fill="#071629">B</text>
    <text x="317" y="94" fill="white" font-weight="bold" font-size="14">Ticket Hall ↑</text>
  </svg>`
}
function harbour(){
  return `<svg viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="harbourSky" x2="0" y2="1"><stop stop-color="#8870bd"/><stop offset=".5" stop-color="#ffb275"/><stop offset="1" stop-color="#ffc968"/></linearGradient></defs>
    <rect width="600" height="320" fill="url(#harbourSky)"/>
    <circle cx="483" cy="115" r="39" fill="#ffefaa"/>
    <path d="M0 114L105 80 202 143 312 109 360 125 447 134 512 140 600 112V205H0" fill="#82608d"/>
    <path d="M0 111L188 125 319 167 510 143 600 147V205H0" fill="#424575"/>
    <path d="M0 164H600V320H0" fill="#336799"/>
    <path d="M420 167h121l-88 8 119 7-106 9 62 9-76 2 54 11-150-12 78-12-53-7 69-8" fill="#ffb474"/>
    <path d="M0 71L270 182 372 320H0" fill="#333263"/>
    ${Array.from({length:12},(_,i)=>'<g transform="translate('+(i%4*53-14)+','+(83+i%4*19+Math.floor(i/4)*53)+')"><path d="M0 0H61V69H0" fill="#ffdfbe"/><path d="M0 0H16V69H0" fill="#aa86ab"/><path d="M24 17h11v18H24m18-18h10v32H42" fill="#264f90"/></g>').join('')}
    <path d="M215 320V151h51v169m6 0V216h123v104" fill="#fff0da"/>
    <path d="M223 195v-23a16 16 0 0 1 32 0v23zm72 69v-17a8 8 0 0 1 16 0v17m39 0v-17a8 8 0 0 1 16 0v17" fill="#504273"/>
    <path d="M211 151a29 29 0 0 1 58 0zm52 65a70 70 0 0 1 140 0z" fill="#1664a8"/>
    <path stroke="#fff" stroke-width="5" d="M333 146v-31m-10 12h20M240 123v-21m-7 8h14"/>
    <path d="M0 206L196 244 437 320H0" fill="#dda09c"/>
    <path d="M0 218L180 254 352 320H0" fill="#644779"/>
  </svg>`
}
function harvest(){
  return `<svg viewBox="0 0 620 330" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="front" x2="0" y2="1"><stop stop-color="#213348"/><stop offset=".42" stop-color="#697d95"/><stop offset=".65" stop-color="#ffe1aa"/></linearGradient></defs>
    <path fill="url(#front)" d="M0 0H620V330H0z"/>
    <path fill="#344254" d="M0 0H620V62L448 101 370 94 252 132 161 107 74 127 0 110Z"/>
    <circle cx="477" cy="159" r="32" fill="#fff1c4"/>
    <path fill="#878397" d="M0 210L184 160 304 193 410 151 521 196 620 166V273H0Z"/>
    <path fill="#ce572a" d="M0 189L34 135 61 166 85 143 100 180 164 192 0 224Z"/>
    <path fill="#edc56a" d="M0 203Q315 177 620 209V330H0Z"/>
    <path fill="#af7536" d="M0 235L620 206 620 237 0 286ZM302 330L601 243 620 330Z"/>
    <g fill="#28313a"><path d="M67 255L106 218H327L357 242 327 277H103ZM137 217L163 180H277L309 215ZM182 179V166H218V179ZM264 193L458 176 459 186 267 207Z"/>
    <path d="M472 203L485 130 499 130 511 205Z"/>
    <path stroke="#28313a" stroke-width="9" d="M436 105L542 167M459 188L520 82"/></g>
    <path stroke="#c78b4a" stroke-width="23" stroke-linecap="round" stroke-dasharray="1 32" d="M117 251H331"/>
  </svg>`
}
function carrier(){
  return `<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="360" height="180" fill="#bd7168"/><circle cx="85" cy="92" r="40" fill="#ffd093"/>
    <path fill="#664f63" d="M0 0H360V26L304 35 217 18 173 37 82 26 0 52Z"/>
    <path fill="#225468" d="M0 107H360V180H0Z"/><path fill="#ed9665" d="M0 110H168L63 118 128 124 0 143Z"/>
    <path fill="#142635" d="M65 111L265 91 354 98 313 130 182 158 112 148Z"/>
    <path fill="#556171" d="M65 111L265 91 354 98 182 133Z"/>
    <path stroke="#ffbc56" stroke-width="3" d="M115 118L284 94M178 129L320 96"/>
    <path fill="#172939" d="M219 102V76H210V62H222V51H232V23H236V51H247V62H268V76H260V99Z"/>
    <path stroke="#ff9953" stroke-width="4" d="M210 66H269M211 75H268"/>
    <path stroke="#172939" stroke-width="3" d="M218 35H249M211 42H237"/>
    ${[[105,65,1],[175,43,.6],[296,60,.6]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#122737">
    <path d="M-47 -7L-16 0 -12 -7H15L29 4 22 11H-11L-17 5 -49 -3 -54 -15H-49Z"/>
    <path stroke="#122737" stroke-width="3" d="M0 -7V-14M-47 -14H48M-9 15H25"/></g>`).join('')}
    </svg>`
}
function fort(){
  return `<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="fort-sky" x2="0" y2="1"><stop stop-color="#577a91"/><stop offset=".63" stop-color="#ffc78e"/></linearGradient></defs>
    <rect width="360" height="180" fill="url(#fort-sky)"/><circle cx="59" cy="81" r="27" fill="#ffecaf"/>
    <path fill="#3c7380" d="M0 105H360V180H0Z"/><path fill="#ffcd8e" d="M0 111H94L16 115L70 120H0"/>
    <path fill="#824b3d" d="M130 100V76L178 63L213 74L280 61L342 92V128H130"/>
    <path fill="#ffe2b4" d="M225 91V40H250V91M168 94V76H300V100"/>
    <path fill="#265059" d="M220 41Q222 24 236 22V12H239V22Q254 24 255 41M233 60V46H242V60"/>
    <path fill="#e1b485" d="M20 141L65 81L151 94L184 113L278 76L360 91V180H98Z"/>
    <path fill="#86614e" d="M65 81L151 94L178 157L76 146ZM278 76L360 91V177L297 164"/>
    <path fill="#838444" d="M48 99L65 76L151 86L156 101L66 91ZM170 111L278 69L360 82V98L278 83Z"/>
    <path fill="#253b40" d="M0 145L94 155L187 112L318 157L360 143V180H0Z"/>
    <path fill="#a6a058" d="M94 155L187 109L318 157L184 129Z"/>
  </svg>`
}
export function mapSelect(){
  return `<section id="maps" aria-label="Select map">
    <header><h2>GLOBAL ACTION</h2><button id="mapDesktop">Desktop</button></header>
    <div class="mapPicker"><h3>SELECT MAP</h3><div class="mapGrid">${maps.map(map=>{
      const {id,name,mode,players,detail,art,practice}=map
      return `<button class="mapOption${practice?' practice':''}" id="${id}" aria-label="${name}">
        <span class="mapArt">${art==='fort'?fort():art==='carrier'?carrier():art==='harvest'?harvest():art==='harbour'?harbour():art==='tunnel'?underground('art-'+id):poster(art==='sand','art-'+id)}<small>${mapNumber(map)}　/　${players.toUpperCase()}</small></span>
        <span class="mapCopy"><small>${mode.toUpperCase()}</small><strong>${name}</strong><span>${detail}</span><b aria-hidden="true">→</b></span>
      </button>`}).join('')}</div></div>
    <footer><span id="mapStatus" role="status">Select a map to begin.</span><span>ESC　/　DESKTOP</span></footer>
  </section>`
}
