// Every drawing on the page. Heroes stand on (0,0); bosses fill a 200 x 180 box.
const eye = (x, y, r, look = 0) => `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="pu" cx="${x + look}" cy="${y}" r="${r * .52}" fill="#1c2050"/></g>`
const legs = (xs, y, c, w = 8) => xs.map((x, i) => `<path class="leg ${i % 2 ? 'b' : 'a'}" d="M${x} ${y}V-3h5" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')

const HERO = {
  zero: `${legs([-13, 11], -18, '#b87a00')}
    <g class="body"><path fill-rule="evenodd" fill="#ffc928" d="M0-104c24 0 37 20 37 47S24-10 0-10-37-30-37-57s13-47 37-47Zm0 50c-9 0-14 6-14 15s5 15 14 15 14-6 14-15-5-15-14-15Z"/>
    <path fill="#eda200" d="M22-96c10 8 15 22 15 39C37-30 24-10 0-10c-9 0-17-3-23-8 30 5 51-14 51-46 0-13-2-24-6-32Z"/>
    <path d="M-25-76q3-13 12-18" stroke="#fff3b8" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eye(-9, -73, 8, 2)}${eye(12, -73, 8, 2)}<path d="M-3-60q5 4 10 0" stroke="#1c2050" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
  plus: `${legs([-9, 8], -18, '#a82a1c')}
    <g class="body"><path fill="#ff5d47" d="M-17-92q0-9 9-9H8q9 0 9 9v20h20q9 0 9 9v13q0 9-9 9H17v19q0 9-9 9H-8q-9 0-9-9v-19h-20q-9 0-9-9v-13q0-9 9-9h20Z"/>
    <path fill="#d93d2b" d="M8-101q9 0 9 9v20h20q9 0 9 9v13q0 9-9 9H17v19q0 9-9 9H-8q-5 0-7-3Q6-14 6-38v-10h22q8 0 8-8t-8-8H8Z"/>
    ${eye(-8, -66, 8, 2)}${eye(12, -66, 8, 2)}<path d="M-5-51q7 9 14 0Z" fill="#1c2050"/></g>`,
  minus: `${legs([-40, -27, 25, 38], -18, '#2b318f')}
    <g class="body"><rect x="-58" y="-48" width="116" height="36" rx="16" fill="#5a67ea"/>
    <path fill="#424cc9" d="M-57-25q50 8 98 1 14-2 16-13v9q0 16-16 16h-83q-13 0-15-13Z"/>
    ${eye(28, -36, 8, 2)}${eye(47, -36, 8, 2)}<path d="M33-21h11" stroke="#1c2050" stroke-width="3" stroke-linecap="round"/>
    <path d="M21-49l12 4M55-49l-9 4" stroke="#1c2050" stroke-width="4" stroke-linecap="round"/></g>`
}

// Boss eyes come in two states: awake, and crossed out once beaten.
const stare = (list, r = 11) => `<g class="al">${list.map(([x, y]) => eye(x, y, r)).join('')}</g><g class="ko" stroke="#1c2050" stroke-width="5" stroke-linecap="round">${list.map(([x, y]) => `<path d="M${x - 7} ${y - 7}l14 14m0-14l-14 14"/>`).join('')}</g>`
const sh = '<ellipse cx="100" cy="170" rx="66" ry="7" fill="#1c2050" opacity=".16"/>'
const grid = (x, y, s, n) => Array.from({length: n * n}, (_, k) => { const c = k % n, r = k / n | 0; return `<rect x="${x + c * s}" y="${y + r * s}" width="${s - 3}" height="${s - 3}" rx="4" fill="${c > r ? '#1c2050' : '#fff3c9'}"/>` }).join('')

const BOSS = [
  // The Tangle: a knot of cables
  `${sh}<g fill="none" stroke-linecap="round" stroke-width="13">
    <path stroke="#2b318f" d="M30 150c-20-60 40-110 80-96s60 80 10 96-100-20-70-66 110-40 112 10"/>
    <path stroke="#ff5d47" d="M172 152c14-50-20-112-70-110S24 92 52 130s92 30 100-12-50-60-84-34"/>
    <path stroke="#ffc928" d="M54 164c40 8 96-4 104-46S118 40 78 56 46 128 92 138"/></g>
    <g fill="#1c2050"><rect x="18" y="146" width="24" height="18" rx="4"/><path d="M22 164h5v10h-5zM33 164h5v10h-5z"/><rect x="160" y="148" width="24" height="18" rx="4"/><path d="M164 166h5v9h-5zM175 166h5v9h-5z"/></g>
    <circle cx="80" cy="88" r="19" fill="#1c2050"/><circle cx="122" cy="88" r="19" fill="#1c2050"/><g class="al">${eye(80, 88, 13)}${eye(122, 88, 13)}</g><g class="ko" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M73 81l14 14m0-14l-14 14M115 81l14 14m0-14l-14 14"/></g>
    <path d="M86 118q16-12 30 0" stroke="#1c2050" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  // The Vanisher: a gradient that fades before it reaches the ground
  `<defs><linearGradient id="vg" x1="0" x2="0" y1="0" y2="1"><stop offset=".35" stop-color="#8d7be8"/><stop offset="1" stop-color="#8d7be8" stop-opacity=".08"/></linearGradient></defs>
    <path fill="url(#vg)" d="M42 84c0-40 24-66 58-66s58 26 58 66v76q-10 14-20 0t-19 0-19 0-19 0-19 0-20 0Z"/>
    <path d="M44 96q-26 2-30-22M156 96q26 2 30-22" stroke="#8d7be8" stroke-width="13" stroke-linecap="round" fill="none"/>
    <path d="M60 60q8-22 28-27" stroke="#cfc6ff" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${stare([[80, 76], [120, 76]], 14)}<ellipse cx="100" cy="108" rx="11" ry="14" fill="#1c2050"/>`,
  // The Causal Mask: you can't see the future through it
  `${sh}<path d="M70 150v16M130 150v16" stroke="#0d5c63" stroke-width="13" stroke-linecap="round"/>
    <path fill="#1fa3a3" d="M28 98c0-46 28-78 72-78s72 32 72 78-28 62-72 62-72-16-72-62Z"/>
    <path fill="#15807f" d="M146 42c17 13 26 32 26 56 0 46-28 62-72 62-20 0-37-3-50-11 70 8 104-34 96-107Z"/>
    <path d="M34 72L14 58M166 72l20-14" stroke="#1c2050" stroke-width="5" stroke-linecap="round"/>
    ${grid(50, 48, 26, 4)}${stare([[76, 88], [126, 88]], 14)}<path d="M84 124h34" stroke="#ff5d47" stroke-width="6" stroke-linecap="round"/>`,
  // The Memory Hog
  `${sh}<path d="M58 136v28M82 140v24M122 140v24M146 136v28" stroke="#c4507f" stroke-width="15" stroke-linecap="round"/>
    <path d="M22 92q-16-4-10-18t14 2-8 10" stroke="#d9668f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path fill="#f58fb4" d="M20 104c0-36 34-54 80-54s80 18 80 54-34 50-80 50-80-14-80-50Z"/>
    <path fill="#dd6d98" d="M22 118c34 22 110 24 156-2-6 28-38 38-78 38s-72-10-78-36Z"/>
    <g><rect x="38" y="34" width="62" height="22" rx="3" fill="#1b7f5c"/><path d="M44 40h11v9H44zM60 40h11v9H60zM76 40h11v9H76z" fill="#1c2050"/><path d="M42 56h54" stroke="#ffc928" stroke-width="4" stroke-dasharray="4 3"/><rect x="50" y="10" width="62" height="22" rx="3" fill="#23996f"/><path d="M56 16h11v9H56zM72 16h11v9H72zM88 16h11v9H88z" fill="#1c2050"/><path d="M54 32h54" stroke="#ffc928" stroke-width="4" stroke-dasharray="4 3"/></g>
    <path fill="#dd6d98" d="M112 58l4-24 22 20ZM176 66l8-24-28 10Z"/>${stare([[124, 82], [157, 82]], 10)}
    <ellipse cx="148" cy="108" rx="24" ry="17" fill="#ffc0d6"/><ellipse cx="140" cy="108" rx="4" ry="7" fill="#1c2050"/><ellipse cx="156" cy="108" rx="4" ry="7" fill="#1c2050"/>`,
  // The Rounder: every curve snapped to a step
  `${sh}<path fill="#ff8a3d" d="M60 20h80v20h20v20h20v80h-20v28h-30v-16H70v16H40v-28H20V60h20V40h20Z"/>
    <path fill="#dc6418" d="M140 20v20h20v20h20v80h-20v28h-30v-16H70v-16h70v-20h20V60h-20Z"/>
    <path fill="#ffb37d" d="M60 40h20v12H60zM40 60h20v12H40z"/>
    <path fill="#1c2050" d="M50 100h100v34H50z"/><path fill="#fff" d="M54 100h16v12H54zM76 100h16v12H76zM98 100h16v12H98zM120 100h16v12h-16zM64 122h16v12H64zM88 122h16v12H88zM112 122h16v12h-16z"/>
    <g class="al"><path fill="#fff" d="M62 62h28v26H62zM110 62h28v26h-28z"/><path class="pu" fill="#1c2050" d="M74 72h14v14H74zM112 72h14v14h-14z"/></g>
    <g class="ko" stroke="#1c2050" stroke-width="6" stroke-linecap="round"><path d="M68 68l16 16m0-16L68 84M116 68l16 16m0-16l-16 16"/></g>`,
  // The Overfitter: a parrot that only repeats its training data
  `<path d="M20 160h160" stroke="#8a5226" stroke-width="10" stroke-linecap="round"/><path fill="#2b318f" d="M82 138h28l-8 40H88Z"/>
    <path fill="#e8413a" d="M96 18c34 0 52 24 52 62 0 46-18 76-52 76s-50-30-50-74 16-64 50-64Z"/>
    <path fill="#b92a2c" d="M130 32c12 10 18 27 18 48 0 46-18 76-52 76-10 0-19-3-26-8 48 0 70-52 60-116Z"/>
    <path fill="#ffc928" d="M42 84q-16 34 6 62 34-12 30-60-18-18-36-2Z"/><path fill="#3d8fe0" d="M42 104q-8 24 6 42 26-8 29-36-18 10-35-6Z"/>
    <ellipse cx="116" cy="62" rx="28" ry="24" fill="#fff0e0"/>${stare([[110, 58]], 12)}
    <path fill="#1c2050" d="M130 50q32 0 28 36-8-10-28-8-8-14 0-28Z"/><path d="M84 156v8M104 156v8" stroke="#ffc928" stroke-width="8" stroke-linecap="round"/>
    <path fill="#fff" d="M146 6h44q6 0 6 6v28q0 6-6 6h-22l-12 10 2-10h-12q-6 0-6-6V12q0-6 6-6Z"/><path d="M150 17h36M150 26h36M150 35h36" stroke="#1c2050" stroke-width="3.5" stroke-linecap="round"/>`,
  // The Kernel: corn, freshly popped
  `${sh}<path d="M84 148v17M118 148v17" stroke="#b87a00" stroke-width="11" stroke-linecap="round"/>
    <path fill="#eda200" d="M50 100q0 56 50 56t50-56Z"/><path fill="#ffc928" d="M50 100q0 46 40 54 30-12 34-54Z"/>
    <g fill="#e6d7b4"><circle cx="54" cy="84" r="29"/><circle cx="146" cy="84" r="29"/><circle cx="104" cy="92" r="36"/></g>
    <g fill="#fffaf0"><circle cx="52" cy="78" r="28"/><circle cx="76" cy="46" r="31"/><circle cx="122" cy="44" r="32"/><circle cx="146" cy="78" r="28"/><circle cx="100" cy="82" r="38"/></g>
    <path d="M58 46q4-14 18-16M108 30q8-8 20-4" stroke="#f1dfae" stroke-width="6" fill="none" stroke-linecap="round"/>${stare([[84, 78], [118, 78]], 12)}<path d="M88 103q13 12 26 0" stroke="#1c2050" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  // The Gatekeeper: a door with opinions
  `${sh}<path fill="#a9a6c4" d="M30 168V88c0-46 28-72 70-72s70 26 70 72v80Z"/><path fill="#84809f" d="M146 36c16 12 24 30 24 52v80h-18V88c0-21-2-38-6-52Z"/>
    <path fill="#9b5a2c" d="M48 168V92c0-36 20-56 52-56s52 20 52 56v76Z"/><path d="M74 42v126M100 36v132M126 42v126" stroke="#7a4219" stroke-width="4"/>
    <path fill="#3b3f78" d="M48 112h104v9H48zM48 148h104v9H48z"/>${stare([[78, 84], [122, 84]], 14)}
    <path d="M60 62l26 8M140 62l-26 8" stroke="#1c2050" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="112" r="11" fill="#ffc928"/><path fill="#1c2050" d="M100 105a4 4 0 0 1 3 7l2 8h-10l2-8a4 4 0 0 1 3-7Z"/>
    <path d="M166 122q20 4 18-14" stroke="#84809f" stroke-width="9" fill="none" stroke-linecap="round"/><rect x="168" y="74" width="30" height="38" rx="3" fill="#fff"/><path d="M174 84h18M174 92h18M174 100h10" stroke="#1c2050" stroke-width="3"/>`
]
const hero = (who, cls = '') => `<svg class="hero-fig ${cls}" viewBox="-64 -110 128 114" aria-hidden="true">${HERO[who]}</svg>`
const boss = i => `<svg class="boss-fig" viewBox="0 0 200 180" aria-hidden="true">${BOSS[i]}</svg>`
