'use strict'
const $ = id => document.getElementById(id)
function el(tag, props, ...kids) { const e = Object.assign(document.createElement(tag), props || {}); e.append(...kids); return e }
const art = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content } // only for our own drawings
const calm = matchMedia('(prefers-reduced-motion:reduce)')

/* ---------- Saved progress ---------- */
const KEY = 'llm-path-v2', OLD = 'llm-path-v1', WEEK_GOAL = 3, MAX_TOKENS = 2, MIN = 6e4
const KEYS = new Set(P.flatMap(p => p.s.map(s => s[0]))), REDO_DAYS = [3, 14]
const isLc = k => k.startsWith('lc-')
const num = (v, lo, hi, d) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d
// Rebuild from known fields only, so a damaged or edited backup can't break the page.
function clean(r) {
  r = r && typeof r === 'object' ? r : {}
  const day = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s)
  return {
    v: 2,
    done: Object.fromEntries(Object.keys(r.done || {}).filter(k => KEYS.has(k) && r.done[k]).map(k => [k, true])),
    track: TRACKS.some(t => t.id === r.track) ? r.track : 'llm',
    // Every solved problem comes back twice. n counts the redos passed so far.
    redo: Object.fromEntries(Object.keys(r.done || {}).filter(k => KEYS.has(k) && isLc(k) && r.done[k]).map(k => [k, {at: num(r.redo?.[k]?.at, 0, 4e12, Date.now()), n: Math.round(num(r.redo?.[k]?.n, 0, 2, 0))}])),
    clue: Object.fromEntries(Object.entries(r.clue || {}).filter(([k, v]) => KEYS.has(k) && isLc(k) && v).map(([k, v]) => [k, String(v).slice(0, 200)])),
    hits: P.map((_, i) => [0, 1, 2].map(j => !!r.hits?.[i]?.[j])),
    reward: P.map((_, i) => String(r.reward?.[i] ?? '').slice(0, 120)),
    log: (Array.isArray(r.log) ? r.log : []).filter(x => x && Number.isFinite(x.at) && x.at > 0 && x.at < 4e12).map(x => ({at: x.at, track: TRACKS.some(t => t.id === x.track) ? x.track : 'llm', kind: x.kind === 'recall' ? 'recall' : 'study', mins: num(x.mins, 20, 600, 20), note: String(x.note ?? '').slice(0, 300)})).sort((a, b) => a.at - b.at),
    paused: (Array.isArray(r.paused) ? r.paused : []).filter(x => x && day(x.week)).map(x => ({week: x.week})),
    timer: num(r.timer, 0, 4e12, 0), backup: num(r.backup, 0, 4e12, 0), hrs: num(r.hrs, 1, 30, 10), lvl: LV[r.lvl] ? r.lvl : 'strong'
  }
}
function load() {
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
  const now = read(KEY); if (now) return clean(now)
  const old = read(OLD) || {}, done = {}
  for (const id in old.done || {}) if (old.done[id]) { const [i, j] = id.split('-'); const k = OLD_IDS[i]?.[j]; if (k) done[k] = true }
  return clean({done, hrs: old.hrs, lvl: old.lvl})
}
let S = load()
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { $('msg').textContent = 'This browser is blocking saved data, so progress will be lost when you close the page.' } }

/* ---------- Rules ---------- */
const need = p => p.s.filter(s => !p.opt?.includes(s[0]))
const beat = i => S.hits[i].every(Boolean)
const got = p => need(p).filter(s => S.done[s[0]]).length
TRACKS.forEach(t => { t.all = t.seasons.flatMap(s => s.p).sort((a, b) => a - b); t.main = t.all.filter(i => !P[i].side) })
const T = () => TRACKS.find(t => t.id === S.track)
const home = i => TRACKS.find(t => t.all.includes(i))
const no = i => home(i).first + home(i).all.indexOf(i) // the number a phase shows
function next() {
  for (const i of T().main) {
    const s = need(P[i]).find(s => !S.done[s[0]])
    if (s) return {i, s}
    if (!beat(i)) return {i}
  }
  return null
}
// A redo falls due at the start of the day, so an evening problem can be redone in the morning.
const dueOn = k => { const r = S.redo[k], d = new Date(r.at); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + REDO_DAYS[r.n]).getTime() }
const pile = () => Object.keys(S.redo).filter(k => S.redo[k].n < REDO_DAYS.length).sort((a, b) => dueOn(a) - dueOn(b))
const due = () => pile().filter(k => dueOn(k) <= Date.now())
const STEP = Object.fromEntries(P.flatMap(p => p.s.map(s => [s[0], s])))
const xp = () => S.log.reduce((n, x) => n + (x.kind === 'recall' ? 30 : 10), 0) + P.filter((_, i) => beat(i)).length * 100
const LEVELS = [[0, 'Rookie'], [50, 'Challenger'], [150, 'Contender'], [350, 'Boss hunter'], [700, 'Boss slayer'], [1200, 'Champion'], [2000, 'Legend'], [3000, 'Final boss']]
const stamp = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
// Weeks run Monday to Sunday in local time. `back` counts weeks into the past.
function week(t = Date.now(), back = 0) { const d = new Date(t); return stamp(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7 - 7 * back)) }
const inWeek = w => S.log.filter(x => week(x.at) === w).length
const isPaused = w => S.paused.some(x => x.week === w)
// Two tokens for each three months of the year, shared by every track.
const quarter = w => w.slice(0, 4) + Math.floor((+w.slice(5, 7) - 1) / 3)
const tokens = (w = week()) => Math.max(0, MAX_TOKENS - S.paused.filter(x => quarter(x.week) === quarter(w)).length)
// Weeks that met the goal, counted back until one neither met it nor was paused.
function streak(from = 0) {
  let n = 0
  for (let b = from; b < 600; b++) { const w = week(Date.now(), b); if (inWeek(w) >= WEEK_GOAL) n++; else if (!isPaused(w) && b > 0) break }
  return n
}
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's')

/* ---------- The path ---------- */
TRACKS.forEach(tr => { const wrap = el('div', {id: 't-' + tr.id}); $('path').append(wrap); tr.seasons.forEach((sn, k) => {
  const sec = el('section', {className: 'season'}); sec.style.setProperty('--c', `var(--s${k + 1})`)
  sec.append(art(`<svg class="edge" viewBox="0 0 1200 46" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--s${k + 1})" d="${['M0 46V30C200-6 420 4 640 26S1040 40 1200 8V46Z', 'M0 46V10C220 44 430 44 660 22S1060-4 1200 20V46Z', 'M0 46V24C160 4 380-2 600 22s420 20 600-8V46Z'][k]}"/></svg><span class="peek idle">${hero(['plus', 'minus', 'zero'][k])}</span>`))
  const w = el('div', {className: 'wrap'}, el('h2', null, `Season ${k + 1}: ${sn.t}`), el('p', null, sn.d))
  sn.p.forEach(i => w.append(phase(P[i], i)))
  if (tr.id === 'dsa' && !k) w.querySelector('p').after(el('div', {className: 'redo', id: 'redo'}))
  sec.append(w); wrap.append(sec)
}) })
function phase(p, i) {
  const ul = el('ul', {className: 'steps'})
  p.s.forEach(s => {
    const box = el('input', {type: 'checkbox', id: 'c-' + s[0], checked: !!S.done[s[0]]})
    box.addEventListener('change', () => { if (box.checked) { S.done[s[0]] = true; if (isLc(s[0])) S.redo[s[0]] = {at: Date.now(), n: 0}; cheer(box, 5) } else { delete S.done[s[0]]; delete S.redo[s[0]] } save(); draw() })
    let clue = []
    if (isLc(s[0])) { const c = el('input', {type: 'text', maxLength: 200, value: S.clue[s[0]] || '', placeholder: 'The clue was…, so the trick was…', ariaLabel: 'What gave it away in ' + s[1]}); c.addEventListener('input', () => { S.clue[s[0]] = c.value; save() }); c.className = 'clue'; clue = [c] }
    const lab = el('label', {htmlFor: box.id}, s[1])
    ul.append(el('li', {id: 's-' + s[0]}, box, el('div', null, lab, ...(p.opt?.includes(s[0]) ? [el('em', null, 'Side quest')] : []), isLc(s[0]) ? el('details', {className: 'nudge'}, el('summary', null, 'Need a nudge?'), el('p', null, s[2])) : el('p', null, s[2]),
      el('a', {href: s[3], target: '_blank', rel: 'noopener'}, s[4]), ...(s[5] ? [' and ', el('a', {href: s[5], target: '_blank', rel: 'noopener'}, s[6])] : []), ...clue)))
  })
  const hits = el('div', {className: 'hits'})
  ;(p.hits || HITS).forEach((h, j) => {
    const b = el('input', {type: 'checkbox', id: `h-${i}-${j}`, checked: S.hits[i][j]})
    b.addEventListener('change', () => {
      S.hits[i][j] = b.checked; save(); draw()
      const f = $('w' + i)
      if (b.checked) { f.classList.remove('ouch'); void f.offsetWidth; f.classList.add('ouch'); setTimeout(() => f.classList.remove('ouch'), 500); cheer(b, beat(i) ? 60 : 8) }
    })
    hits.append(el('label', {htmlFor: b.id}, b, h))
  })
  const rew = el('input', {type: 'text', id: 'r-' + i, maxLength: 120, value: S.reward[i], placeholder: 'Something you actually want'})
  rew.addEventListener('input', () => { S.reward[i] = rew.value; save() })
  const copy = el('button', {className: 'btn ghost', type: 'button'}, 'Copy')
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(p.ask); copy.textContent = 'Copied' } catch { copy.textContent = 'Select and copy it' }
    setTimeout(() => copy.textContent = 'Copy', 1800)
  })
  const pic = el('div', {className: 'pic'}, art(boss(i)))
  const fight = el('div', {className: 'fight', id: 'f' + i}, pic, el('div', null,
    el('h4', null, p.boss), el('p', {className: 'taunt'}, p.taunt), el('p', null, p.proof), el('div', {className: 'hp', id: 'hp' + i}, el('i'), el('i'), el('i')), hits,
    el('label', {className: 'reward'}, 'Your reward for winning', rew), el('p', {className: 'small', id: 'won' + i})))
  const d = el('details', {className: 'ph', id: 'p' + i}, el('summary', null, el('h3', null, no(i) + '. ' + p.t), el('p', null, `${p.why} About ${p.h} hours${p.side ? ', all optional' : ''}.`), el('div', {className: 'pips', id: 'n' + i})),
    el('div', {className: 'in'}, ul, fight, el('div', {className: 'ask'}, el('div', null, el('h4', null, 'Get quizzed by Claude before the second hit'), el('p', null, p.ask)), copy)))
  return el('div', {className: 'phase', id: 'w' + i}, el('div', {className: 'mug'}, art(boss(i))), d)
}
function open(i) { $('p' + i).open = true }

/* ---------- Trail map ---------- */
const STOPS = [[.075, .88], [.18, .8], [.31, .87], [.43, .77], [.55, .81], [.655, .645], [.75, .46], [.845, .255]]
const TALL = [[.14, .85], [.22, .77], [.37, .84], [.5, .73], [.64, .76], [.76, .62], [.67, .47], [.8, .3]]
let W = 0, H = 0, folk = {}
const along = (i, f = 0) => Math.min(7, (T().all.indexOf(i) + f) * 7 / (T().all.length - 1)) // where a phase sits on the trail, 0 to 7
function at(u) { // smooth curve through the stops; u = 2.5 is halfway from stop 2 to stop 3
  const pts = W < 700 ? TALL : STOPS, i = Math.min(6, Math.max(0, Math.floor(u))), t = u - i, g = k => pts[Math.min(7, Math.max(0, k))]
  const f = a => { const [p, q, r, s] = [g(i - 1)[a], g(i)[a], g(i + 1)[a], g(i + 2)[a]]; return .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t) }
  return [f(0) * W, f(1) * H]
}
const size = u => (W < 700 ? .56 : .8) * (1 - u * .052)
const tree = (x, y, s) => `<g transform="translate(${x * W} ${y * H}) scale(${s})"><g class="tree" style="animation-delay:-${(x * 7).toFixed(1)}s"><path d="M0 0V-34" stroke="var(--trunk)" stroke-width="9" stroke-linecap="round"/><path fill="var(--leaf2)" d="M0-118c22 0 33 26 33 52S20-22 0-22s-33-18-33-44 11-52 33-52Z"/><path fill="var(--leaf)" d="M12-115c14 8 21 29 21 49C33-40 20-22 0-22c-9 0-17-4-23-10 34-2 44-42 35-83Z"/></g></g>`
const cloud = (y, s, c) => `<g class="cloud ${c}"><path transform="translate(0 ${y * H}) scale(${s})" fill="var(--cloud)" opacity=".92" d="M-70 0a22 22 0 0 1 4-43 34 34 0 0 1 62-14 27 27 0 0 1 44 12A23 23 0 0 1 62 0Z"/></g>`
function land() {
  const r = $('scene').getBoundingClientRect(); if (!r.width) return
  W = r.width; H = r.height
  const x = f => (f * W).toFixed(1), y = f => (f * H).toFixed(1), n = W < 700, pk = n ? .8 : .845, py = n ? .2 : .145
  $('scene').setAttribute('viewBox', `0 0 ${W} ${H}`)
  // The trail narrows as it climbs, which is what makes the hill feel tall.
  const L = [], R = []
  for (let u = 0; u <= 7.001; u += .1) { const a = at(Math.max(0, u - .04)), b = at(Math.min(7, u + .04)), c = at(u), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (n ? 8 : 13) * (1 - u * .085), dx = -(b[1] - a[1]) / l * w, dy = (b[0] - a[0]) / l * w; L.push(`${c[0] + dx} ${c[1] + dy}`); R.unshift(`${c[0] - dx} ${c[1] - dy}`) }
  const stop = T().all.map(i => { const p = P[i], [a, b] = at(along(i)), k = size(along(i)) * 1.15, win = beat(i); return `<a class="stop" href="#w${i}" data-i="${i}" aria-label="Phase ${no(i)}, ${p.t}${win ? ', won' : ''}"><title>${p.t}</title><g transform="translate(${a} ${b}) scale(${k})"><circle cy="-30" r="36" fill="transparent"/><ellipse rx="13" ry="4" fill="#1c2050" opacity=".25"/><path d="M0 0V-66" stroke="#fff" stroke-width="6" stroke-linecap="round"/><g class="flag"><path fill="${win ? '#ffc928' : '#ff5d47'}" d="M2-68q20-9 42 0l-9 15 9 15q-22-8-42 0Z"/><text x="18" y="-46" text-anchor="middle" fill="#1c2050">${no(i)}</text></g></g></a>` }).join('')
  const hx = n ? .9 : .6, hy = n ? .9 : .9
  $('land').innerHTML = `
    <circle cx="${x(n ? .5 : .62)}" cy="${y(n ? .2 : .2)}" r="${n ? 34 : 56}" fill="var(--sun)"/>${cloud(.2, 1, '')}${cloud(.36, .7, 'c2')}${cloud(.12, .6, 'c3')}
    <path fill="var(--far)" d="M0 ${y(.66)}C${x(.12)} ${y(.5)} ${x(.2)} ${y(.52)} ${x(.3)} ${y(.62)}S${x(.46)} ${y(.36)} ${x(.56)} ${y(.44)} ${x(.7)} ${y(.6)} ${x(1)} ${y(.3)}V${H}H0Z"/>
    <path fill="var(--hill)" d="M0 ${y(.75)}C${x(.14)} ${y(.64)} ${x(.26)} ${y(.75)} ${x(.4)} ${y(.67)}S${x(.6)} ${y(.56)} ${x(.67)} ${y(.4)} ${x(pk - .06)} ${y(py)} ${x(pk)} ${y(py)} ${x(pk + .08)} ${y(.36)} ${x(1)} ${y(.46)}V${H}H0Z"/>
    <path fill="var(--hill2)" d="M${x(pk)} ${y(py)}C${x(pk + .05)} ${y(py)} ${x(pk + .08)} ${y(.36)} ${W} ${y(.46)}V${H}H${x(.62)}C${x(.8)} ${y(.86)} ${x(pk + .1)} ${y(.6)} ${x(pk)} ${y(py)}Z"/>
    ${n ? tree(.95, .62, .5) + tree(.06, .74, .5) + tree(.9, .72, .62) : tree(.02, .78, .7) + tree(.115, .75, .6) + tree(.245, .75, .75) + tree(.5, .69, .6) + tree(.93, .5, .55) + tree(.97, .57, .75) + tree(.9, .66, .9) + tree(.7, .78, .95) + tree(.765, .72, .8)}
    <path fill="var(--trail)" d="M${L.join('L')}L${R.join('L')}Z"/>
    ${n || S.track !== 'llm' ? '' : `<g transform="translate(${x(.485)} ${y(.79)}) scale(.62)"><path fill="#1c2050" opacity=".2" d="M-34 0h84l-8 8h-76Z"/><path fill="#5a67ea" d="M-34-96h68V0h-68Z"/><path fill="#2b318f" d="M14-96h20V0H14ZM-28-88h36v22h-36ZM-28-60h36v22h-36ZM-28-32h36v22h-36Z"/><g fill="#ffc928"><circle class="led" cx="-20" cy="-77" r="4"/><circle class="led" style="animation-delay:-.4s" cx="-20" cy="-49" r="4"/><circle class="led" style="animation-delay:-.7s" cx="-20" cy="-21" r="4"/></g></g>`}
    ${stop}
    <path fill="var(--fore)" d="M0 ${y(.93)}C${x(.2)} ${y(.88)} ${x(.4)} ${y(.97)} ${x(.62)} ${y(.925)}S${x(.9)} ${y(.9)} ${W} ${y(.94)}V${H}H0Z"/>`
  for (const f of Object.values(folk)) place(f)
}
$('land').addEventListener('click', e => { const a = e.target.closest('.stop'); if (a) open(+a.dataset.i) })

/* ---------- The three weights ---------- */
const LINES = {
  zero: ['Multiply by me and you can skip the maths.', 'I do nothing, very efficiently.', 'Twenty minutes counts. I checked.', 'First try: zero. Second try: less zero.', 'Half of sparsity is just me, standing around.'],
  plus: ['One more step. That\'s my whole personality.', 'Did the loss go down? It went down, right?', 'Type it yourself. I\'ll wait.', 'Three sessions a week. That\'s it. That\'s the plan.'],
  minus: ['If you can\'t explain it, you\'ve only watched it.', 'I\'m not grumpy. I\'m signed.', 'Close the tutorial. Now do it again.', 'Stuck for 25 minutes? Read the answer. Then hide it.', 'Pausing is fine. Vanishing is for gradients.']
}
const ground = (f) => H * (f.who === 'plus' ? .965 : .99)
for (const who of ['zero', 'plus', 'minus']) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  g.setAttribute('class', 'folk idle'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', {zero: 'Zero', plus: 'Plus one', minus: 'Minus one'}[who] + ', say something')
  g.innerHTML = `<ellipse rx="34" ry="6" fill="#1c2050" opacity=".22"/><g class="jump">${HERO[who]}</g>`
  $('folk').append(g)
  const f = folk[who] = {who, g, x: who === 'plus' ? .34 : .62, dir: 1, u: null, to: null, mode: 'idle', till: 0, n: 0}
  const talk = () => { hop(f); say(f, LINES[who][f.n++ % LINES[who].length]) }
  g.addEventListener('click', talk); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); talk() } })
}
function spot(f) { if (f.who !== 'zero') return [f.x * W, ground(f), W < 700 ? .62 : .95]; const [x, y] = at(f.u ?? 0), k = size(f.u ?? 0); return [x - 30 * k, y + 5, k] }
function place(f) { const [x, y, k] = spot(f); f.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k * f.dir).toFixed(3)} ${k.toFixed(3)})`) }
function gait(f, m) { if (f.mode !== m) { f.mode = m; f.g.classList.toggle('walking', m === 'walk'); f.g.classList.toggle('idle', m !== 'walk') } }
function hop(f) { const j = f.g.querySelector('.jump'); j.classList.remove('hop'); void j.getBoundingClientRect(); j.classList.add('hop') }
let hush
function say(f, text) {
  const [x, y, k] = spot(f), b = $('say'); b.textContent = text; b.classList.add('on'); gait(f, 'idle'); f.till = performance.now() + 3200
  const half = b.offsetWidth / 2 + 10; b.style.left = Math.min(W - half, Math.max(half, x)) + 'px'; b.style.top = y - (f.who === 'minus' ? 62 : 118) * k + 'px'
  clearTimeout(hush); hush = setTimeout(() => b.classList.remove('on'), 3200)
}
let last = 0, seen = true, resting = false, raf = 0
function tick(t) {
  raf = 0; if (!seen || resting || calm.matches || document.hidden) return
  const dt = Math.min(50, t - last) / 1000; last = t
  for (const f of Object.values(folk)) {
    if (f.who === 'zero') {
      const gap = f.to - f.u
      if (Math.abs(gap) > .004) { gait(f, 'walk'); f.dir = Math.sign(at(f.u + Math.sign(gap) * .02)[0] - at(f.u)[0]) || f.dir; f.u += Math.sign(gap) * Math.min(Math.abs(gap), dt * Math.max(.22, Math.abs(gap) * .5)); place(f) }
      else if (f.mode === 'walk') { gait(f, 'idle'); f.dir = 1; place(f); hop(f) }
      continue
    }
    if (t > f.till) { const go = f.mode !== 'walk'; gait(f, go ? 'walk' : 'idle'); f.till = t + (go ? 3500 + Math.random() * 5000 : 1200 + Math.random() * 2600); if (go && Math.random() < .5) f.dir *= -1; if (!go && f.who === 'plus') hop(f) }
    if (f.mode === 'walk') { f.x += f.dir * dt * (f.who === 'plus' ? 62 : 38) / W; if (f.x > .94) { f.x = .94; f.dir = -1 } if (f.x < .06) { f.x = .06; f.dir = 1 } place(f) }
  }
  raf = requestAnimationFrame(tick)
}
function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake() }).observe($('scene'))
document.addEventListener('visibilitychange', wake)
new ResizeObserver(land).observe($('scene'))
$('rest').addEventListener('click', () => { resting = !resting; document.documentElement.classList.toggle('still', resting); $('rest').setAttribute('aria-pressed', resting); $('rest').textContent = resting ? 'Wake them up' : 'Let them rest'; wake() })
// Everyone in the scene watches the pointer.
$('scene').addEventListener('pointermove', e => {
  if (resting || calm.matches) return
  const b = $('scene').getBoundingClientRect()
  for (const f of Object.values(folk)) { const [x, y, k] = spot(f), a = Math.atan2(e.clientY - b.top - y + 70 * k, (e.clientX - b.left - x) * f.dir); f.g.querySelectorAll('.pu').forEach(p => p.setAttribute('transform', `translate(${(Math.cos(a) * 3 - 2).toFixed(1)} ${(Math.sin(a) * 3).toFixed(1)})`)) }
})
function cheer(from, n) {
  if (calm.matches || resting) return
  const r = from.getBoundingClientRect(), c = [['+1', '#ff5d47'], ['0', '#ffc928'], ['−1', '#8d98ff']]
  for (let i = 0; i < n; i++) {
    const [t, bg] = c[i % 3], b = el('span', {className: 'bit', textContent: t, ariaHidden: 'true'}); b.style.cssText = `background:${bg};left:${r.left}px;top:${r.top}px`; document.body.append(b)
    const a = -Math.PI * (.15 + Math.random() * .7), d = 90 + Math.random() * (n > 20 ? 380 : 110), x = Math.cos(a) * d, y = Math.sin(a) * d, s = Math.random() * 500 - 250
    b.animate([{transform: 'scale(.3)'}, {transform: `translate(${x}px,${y}px) rotate(${s / 2}deg)`, offset: .4, easing: 'ease-in'}, {transform: `translate(${x * 1.25}px,${y + 420}px) rotate(${s}deg)`, opacity: 0}], {duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.1,.8,.4,1)'}).onfinish = () => b.remove()
  }
}

/* ---------- Campfire ---------- */
function fire(n) {
  const k = [0, .5, .78, 1.12][Math.min(3, n)], log = (x, y, r, on) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-52" y="-11" width="104" height="22" rx="11" fill="${on ? '#a3602d' : '#474d8f'}"/><ellipse cx="46" rx="7" ry="10" fill="${on ? '#e9b27a' : '#6a71b8'}"/></g>`
  const sit = (who, x, s, flip) => `<g class="idle" transform="translate(${x} 282) scale(${flip * s} ${s})"><ellipse rx="36" ry="6" fill="#0b0e2c" opacity=".5"/>${HERO[who]}</g>`
  $('fire').innerHTML = `<g fill="#fff3b8"><circle cx="478" cy="58" r="24"/><circle cx="60" cy="52" r="3"/><circle cx="142" cy="96" r="2.5"/><circle cx="208" cy="40" r="3"/><circle cx="318" cy="74" r="2.5"/><circle cx="390" cy="36" r="3"/><circle cx="26" cy="124" r="2.5"/></g><circle cx="468" cy="52" r="21" fill="#2c3276"/><path fill="#20265f" d="M0 250l34-96 24 60 34-118 38 112 26-70 36 84 40-130 42 126 34-80 34 72 40-124 38 118 30-76 34 86 36-104 40 140v80H0Z"/>
    <path fill="#151942" d="M0 262q280-34 560 0v68H0Z"/>${n ? `<ellipse cx="280" cy="286" rx="${120 + 100 * k}" ry="${18 + 14 * k}" fill="#ff9a3d" opacity=".28"/>` : ''}
    ${sit('plus', 96, .98, 1)}${sit('minus', 478, 1, -1)}${sit('zero', 182, .86, 1)}
    ${n ? `<g transform="translate(280 282) scale(${k})"><path class="flame" fill="#ff5d47" d="M0 0c-46 0-60-34-46-70 8 12 14 14 20 12-12-42 10-76 34-98-2 30 20 40 30 64 4-6 6-12 5-20C70-72 54 0 0 0Z"/><path class="flame f2" fill="#ffc928" d="M0 0c-28 0-36-24-26-46 6 8 10 8 14 6-4-24 6-40 18-52 2 18 24 30 24 56C30-12 20 0 0 0Z"/><path class="flame" fill="#fff3b8" d="M0 0c-14 0-18-12-10-26 6-8 8-14 10-22 8 12 14 20 14 30C14-6 8 0 0 0Z"/></g>` : '<path d="M280 250q-10-14 0-26t0-28" stroke="#6a71b8" stroke-width="5" fill="none" stroke-linecap="round"/>'}
    ${log(252, 292, 14, n > 0)}${log(308, 292, 166, n > 1)}${log(280, 304, 0, n > 2)}`
}

/* ---------- Session timer and log ---------- */
let beeped = false
function clock() {
  const on = S.timer > 0, gone = on ? Date.now() - S.timer : 0, left = 20 * MIN - gone, a = Math.abs(left) / 1000, sec = left > 0 ? Math.ceil(a) : Math.floor(a)
  $('clock').textContent = (on && left <= 0 ? '+' : '') + (on ? Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') : '20:00')
  $('start').textContent = on ? (left > 0 ? 'Finish early' : 'Finish') : 'Start 20 minutes'; $('drop').hidden = !on
  $('clockText').textContent = !on ? 'Twenty minutes is a full session. Stop there with a clear conscience.' : left > 0 ? 'Phone away. They\'ll keep the fire going.' : 'That counts. Stop here, or carry on while it\'s fun.'
  document.title = on ? $('clock').textContent + ' · Boss Rush' : TITLE
  if (on && left <= 0 && !beeped) { beeped = true; if (gone < 21 * MIN) cheer($('clock'), 18) }
}
const TITLE = document.title
$('start').addEventListener('click', () => {
  if (!S.timer) { S.timer = Date.now(); beeped = false } else {
    const m = Math.round((Date.now() - S.timer) / MIN); S.timer = 0
    $('mins').value = m > 360 ? 20 : Math.max(20, m)
    $('clockText').textContent = ''; $('noteIn').focus()
    if (m < 20) { save(); clock(); $('clockText').textContent = `You did ${plural(m, 'minute')}. A session needs 20, so finish the rest before you log it.`; return }
    if (m > 360) { save(); clock(); $('clockText').textContent = 'That timer ran for hours, so I\'ve set it back to 20 minutes. Change it if you did more.'; return }
  }
  save(); clock()
})
$('drop').addEventListener('click', () => { S.timer = 0; save(); clock() })
setInterval(() => { if (S.timer) clock() }, 500)
$('form').addEventListener('submit', e => {
  e.preventDefault(); const note = $('noteIn').value.trim(); if (!note) { $('noteIn').value = ''; $('noteIn').reportValidity(); return }
  const before = inWeek(week())
  S.log.push({at: Date.now(), track: new FormData(e.target).get('track'), kind: new FormData(e.target).get('kind'), mins: num(+$('mins').value, 20, 600, 20), note}); S.timer = 0
  save(); e.target.reset(); draw(); cheer($('fire'), before + 1 === WEEK_GOAL ? 50 : 14)
})
$('pause').addEventListener('click', () => { const w = week(); if (isPaused(w)) S.paused = S.paused.filter(x => x.week !== w); else if (tokens()) S.paused.push({week: w}); save(); draw() })
$('rescue').addEventListener('click', () => { const w = week(Date.now(), 1); if (tokens(w)) S.paused.push({week: w}); save(); draw() })

/* ---------- Backup ---------- */
$('export').addEventListener('click', () => {
  S.backup = Date.now(); save()
  const u = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], {type: 'application/json'})), a = el('a', {href: u, download: 'boss-rush-progress.json'})
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); draw(); $('msg').textContent = 'Downloaded. Keep it somewhere safe. It includes your session notes.'
})
$('import').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return
  let r; try { r = JSON.parse(await f.text()) } catch {}
  if (r?.v !== 2 || typeof r.done !== 'object') { $('msg').textContent = 'That file isn\'t a backup from this page. Nothing was changed.'; return }
  const n = clean(r); if (!confirm(`Replace what's here with this backup? It has ${plural(Object.keys(n.done).length, 'step')} and ${plural(n.log.length, 'session')}.`)) return
  S = n; save(); location.reload()
})
$('reset').addEventListener('click', () => { if (confirm('Erase every tick, session and boss win on this page? Download a backup first if you might want them back.')) { S = clean({hrs: S.hrs, lvl: S.lvl, track: S.track}); save(); location.reload() } })

/* ---------- Draw ---------- */
for (const k in LV) { const b = el('button', {type: 'button'}, k[0].toUpperCase() + k.slice(1)); b.dataset.k = k; b.addEventListener('click', () => { S.lvl = k; save(); draw() }); $('lvl').append(b) }
$('hrs').value = S.hrs; $('hrs').addEventListener('input', () => { S.hrs = +$('hrs').value; save(); draw() })
$('nxGo').addEventListener('click', () => { const n = next(); if (n) open(n.i) })
document.querySelectorAll('.tabs').forEach(box => TRACKS.forEach(t => { const b = el('button', {type: 'button'}); b.dataset.t = t.id; b.addEventListener('click', () => go(t.id)); box.append(b) }))
TRACKS.forEach(t => { const r = el('input', {type: 'radio', name: 'track', value: t.id}); $('logTrack').append(el('label', {className: 'pick'}, r, el('span', null, t.name))) })
function go(id) { if (id === S.track) return; S.track = id; folk.zero.u = null; $('say').classList.remove('on'); save(); draw(); const n = next(); if (n) open(n.i); hop(folk.zero) }
function redone(k, alone) { const r = S.redo[k]; r.at = Date.now(); r.n = alone ? r.n + 1 : 0; save(); draw() }
function drawRedo() {
  const all = pile(), d = due(), later = all.filter(k => !d.includes(k)), link = k => el('a', {href: STEP[k][3], target: '_blank', rel: 'noopener'}, STEP[k][1])
  const act = (k, text, alone) => { const b = el('button', {type: 'button', className: 'btn' + (alone ? '' : ' ghost'), ariaLabel: `${text}: ${STEP[k][1]}`}, text); b.addEventListener('click', () => { if (alone) cheer(b, 10); redone(k, alone) }); return b }
  $('redo').replaceChildren(el('h3', null, d.length ? `Redo pile: ${d.length} waiting` : 'Redo pile'),
    el('p', null, d.length ? 'Start here, before anything new. Use an empty file and don\'t look at your old answer.' : all.length ? 'Nothing due today. Go and solve something new.' : 'Tick a problem and it comes back after 3 days, then again after 2 weeks. That\'s what makes it stick.'),
    ...(d.length ? [el('ul', null, ...d.map(k => el('li', null, link(k), el('span', null, S.redo[k].n ? 'last redo' : 'first redo'), act(k, 'Solved it alone', true), act(k, 'Needed help', false))))] : []),
    ...(later.length ? [el('p', {className: 'small'}, 'Coming back: ', later.slice(0, 5).map(k => `${STEP[k][1]} on ${day(dueOn(k))}`).join(', ') + (later.length > 5 ? `, and ${later.length - 5} more` : '') + '.')] : []))
}
$('walker').append(art(hero('zero')))
$('parade').append(...['minus', 'zero', 'plus'].map(w => el('span', {className: 'walking'}, art(hero(w)))))
const day = t => new Date(t).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'})

function draw() {
  const tr = T(), rd = due(), owes = tr.id === 'dsa' && rd.length > 0
  document.querySelectorAll('.tabs button').forEach(b => { const t = TRACKS.find(t => t.id === b.dataset.t); b.setAttribute('aria-pressed', t === tr); b.textContent = t.name + (t.id === 'dsa' && rd.length ? ` (${rd.length} to redo)` : '') })
  document.querySelectorAll('[data-only]').forEach(x => x.hidden = x.dataset.only !== tr.id)
  TRACKS.forEach(t => $('t-' + t.id).hidden = t !== tr)
  $('blurb').textContent = tr.blurb; const pick = document.querySelector(`#logTrack input[value=${tr.id}]`); if (pick.dataset.on !== '1') { document.querySelectorAll('#logTrack input').forEach(r => { r.dataset.on = r === pick ? '1' : ''; r.defaultChecked = r === pick; r.checked = r === pick }) }
  drawRedo()
  const n = next(), total = tr.main.reduce((a, i) => a + need(P[i]).length + 1, 0), did = tr.main.reduce((a, i) => a + got(P[i]) + beat(i), 0), pc = Math.round(100 * did / total)
  $('fill').style.width = $('walker').style.left = pc + '%'; $('track').setAttribute('aria-valuenow', pc); $('pct').textContent = pc + '%'
  const x = xp(), lv = LEVELS.findLastIndex(l => x >= l[0]); $('lvName').textContent = LEVELS[lv][1]; $('lvXp').textContent = LEVELS[lv + 1] ? `${x} of ${LEVELS[lv + 1][0]} XP` : x + ' XP'

  const l = S.log.filter(x => x.track === tr.id).at(-1), away = l ? (Date.now() - l.at) / 864e5 : 0
  $('nxWhy').textContent = owes ? `${plural(rd.length, 'problem')} to solve again before anything new. Start with` : l ? (away > 10 ? 'Welcome back. No catching up needed, just this. You planned to start by' : `Your note from ${day(l.at)}. Start by`) : !n ? 'Every boss is beaten' : n.s ? `First up, in phase ${no(n.i)}` : `All steps done in phase ${no(n.i)}. Time to face`
  $('nxTitle').textContent = owes ? STEP[rd[0]][1] : l ? l.note : !n ? 'Pick a new thing to build.' : n.s ? n.s[1] : P[n.i].boss
  $('nxGo').hidden = !n; if (n) { $('nxGo').href = n.s ? '#s-' + n.s[0] : '#f' + n.i; $('nxGo').textContent = n.s ? 'Go to my next step' : 'Fight the boss' }
  if (owes) { $('nxGo').hidden = false; $('nxGo').href = '#redo'; $('nxGo').textContent = 'Open the redo pile' }

  let left = 0
  P.forEach((p, i) => {
    const r = need(p); if (tr.main.includes(i)) left += p.h * (1 - got(p) / r.length)
    $('n' + i).replaceChildren(...p.s.map(s => el('i', {className: (S.done[s[0]] ? 'on' : '') + (p.opt?.includes(s[0]) || p.side ? ' opt' : ''), textContent: S.done[s[0]] ? '+1' : '0', ariaHidden: 'true'})), el('span', null, `${got(p)} of ${r.length} steps${beat(i) ? ', boss beaten' : ''}`))
    p.s.forEach(s => $('s-' + s[0]).className = S.done[s[0]] ? 'ok' : '')
    $('w' + i).classList.toggle('beat', beat(i))
    const hp = S.hits[i].filter(Boolean).length; [...$('hp' + i).children].forEach((b, j) => b.className = j >= 3 - hp ? 'gone' : '')
    $('won' + i).textContent = beat(i) ? '100 XP earned. Go and collect that reward.' : ''
  })
  const w = Math.ceil(left / S.hrs), end = new Date(Date.now() + w * 6048e5)
  $('pace').replaceChildren(`${plural(S.hrs, 'hour')} a week`, el('span', null, left < 1 ? 'Finished.' : `About ${Math.round(left)} hours left: roughly ${plural(w, 'week')}, to ${end.toLocaleDateString('en-GB', {month: 'long', year: 'numeric'})}.`))
  document.querySelectorAll('#lvl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.lvl)); $('lvlText').textContent = LV[S.lvl]

  const now = week(), c = inWeek(now), st = streak(), pz = isPaused(now), lw = week(Date.now(), 1), tk = tokens(now)
  fire(c)
  $('fireTitle').textContent = pz && c < 3 ? 'The fire is banked for the week' : ['Light this week\'s fire', 'One log on', 'Two logs on', 'Roaring'][Math.min(3, c)]
  $('fireText').textContent = (pz && c < 3 ? 'You\'ve paused this week, so your streak is safe. See you Monday. ' : c >= 3 ? `${plural(c, 'session')} this week. Anything more is a bonus. ` : `${plural(3 - c, 'more session')} by Sunday night keeps it going. `) + (st ? `Your streak is ${plural(st, 'week')}.` : 'Three sessions in a week starts a streak.')
  $('pause').textContent = pz ? 'Unpause this week' : 'Pause this week'; $('pause').disabled = !pz && !tk; $('pause').hidden = !pz && (c >= 3 || !tk)
  const lost = !isPaused(lw) && inWeek(lw) < 3 && tokens(lw) > 0 && streak(2) > 0
  $('rescue').hidden = !lost; $('rescue').textContent = 'Save last week\'s streak'
  $('tokens').textContent = `${tk ? plural(tk, 'pause token') : 'No pause tokens'} left. Use one when life gets heavy. You get two every three months.`
  $('past').replaceChildren(...(S.log.length ? S.log.slice(-8).reverse().map(x => { const b = el('button', {type: 'button', ariaLabel: 'Remove session from ' + day(x.at)}, 'Remove'); b.addEventListener('click', () => { S.log.splice(S.log.indexOf(x), 1); save(); draw() }); return el('li', null, el('span', null, `${day(x.at)}, ${TRACKS.find(t => t.id === x.track).name}, ${x.mins} min${x.kind === 'recall' ? ', from memory' : ''}: ${x.note}`), b) }) : [el('li', null, 'Nothing yet. Your first one goes here.')]))
  $('backupText').textContent = 'Progress is saved in this browser only. Download a backup now and then to keep it safe or move it to another computer. ' + (S.backup ? `Last backup: ${day(S.backup)}.` : 'You haven\'t made one yet.')

  const z = folk.zero; z.to = n ? along(n.i, n.s ? got(P[n.i]) / need(P[n.i]).length * .6 : .7) : 7
  if (z.u === null || calm.matches || resting) z.u = z.u === null && !calm.matches ? Math.max(0, z.to - .6) : z.to
  land(); wake()
}
const aim = location.hash && document.getElementById(location.hash.slice(1)), inTrack = aim && aim.closest('#path > div')
if (inTrack) S.track = inTrack.id.slice(2)
draw(); clock()
const first = next(); if (first) open(first.i)
if (aim) { aim.closest('details')?.setAttribute('open', ''); aim.scrollIntoView() }
