// Small vector posters for the selector. No renderer, match, or map chunk
// is needed while the player decides where to deploy.
function poster(range){
  const id=range?'sand':'sea'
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
function underground(){
  return `<svg viewBox="0 0 620 330" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="tunnel" x2="0" y2="1"><stop stop-color="#060f21"/><stop offset=".53" stop-color="#527e88"/><stop offset="1" stop-color="#142337"/></linearGradient></defs>
    <path fill="url(#tunnel)" d="M0 0h620v330H0z"/>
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
export function mapSelect(){
  const cards=[['wake','Wake Island','Conquest','32 vs 32','Capture six flags by land, sea and air.'],
    ['metro','Operation Metro','Conquest','32 vs 32','Fight on foot through three levels of a transit hub.'],
    ['range','Training Range','Free practice','Solo','Try every vehicle and shoot at marked targets.']]
  return `<section id="maps" aria-label="Select map">
    <header><h2>GLOBAL ACTION</h2><button id="mapDesktop">Desktop</button></header>
    <div class="mapPicker"><h3>SELECT MAP</h3><div class="mapGrid">${cards.map(([id,name,mode,players,detail],i)=>`
      <button class="mapOption" id="${id}" aria-label="${name}">
        <span class="mapArt">${id==='metro'?underground():poster(id==='range')}<small>0${i+1}　/　${players.toUpperCase()}</small></span>
        <span class="mapCopy"><small>${mode.toUpperCase()}</small><strong>${name}</strong><span>${detail}</span><b aria-hidden="true">→</b></span>
      </button>`).join('')}</div></div>
    <footer><span id="mapStatus" role="status">Select a map to begin.</span><span>ESC　/　DESKTOP</span></footer>
  </section>`
}
