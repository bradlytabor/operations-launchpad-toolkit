import './style.css'
import { CRITERIA_RULES, CRITERIA_LIBRARY, LEVELS, SORTER } from './data.js'
import { initAnalytics, trackPageview, trackEvent } from './analytics.js'

// ---------- helpers ----------
const app = document.getElementById('app')
const KEY = 'opstk:v1:'
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(KEY + k)); return v ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)) } catch {} }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const num = (v) => { const n = parseFloat(String(v).replace(/[$,%\s]/g, '')); return Number.isFinite(n) ? n : 0 }
const usd = (n, d = 2) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
const usd0 = (n) => usd(Math.round(n), 0)
const pct = (n, d = 1) => n.toFixed(d) + '%'
const TIER = ['A', 'B', 'C', 'D', 'E']
const HOURS = 2080

const TOOLS = [
  { path: 'bands', book: 'pay', title: 'Pay Band & Tier Builder', blurb: 'Put in the market wage for a job. Get a band, 3 to 5 tiers, and a warning if the steps are too small to feel.' },
  { path: 'machines', book: 'pay', title: 'Machine Pay Ladder', blurb: 'Set entry and top pay for one machine, list its positions, and get A, B, C rates for each. Then move the whole ladder to market.' },
  { path: 'criteria', book: 'pay', title: 'Tier Checklist Library', blurb: 'Starter checklists for seven shop roles. Add your own roles and pay tiers, edit every line to fit your machines, then print and post it.' },
  { path: 'compa', book: 'pay', title: 'Crew Pay Check', blurb: 'Wage divided by tier rate, one person at a time. See who is underpaid, on target, or over, before you announce anything.' },
  { path: 'turnover', book: 'pay', title: 'Turnover Cost & Payroll Guardrail', blurb: 'What quitting really costs you each year, and whether a fully loaded ladder still fits your revenue.' },
  { path: 'timescale', book: 'time', title: 'Time Zone Map', blurb: 'Who owns the minutes, hours, days, weeks, and months. Sort a problem to its owner and print a one-pager for the wall.' },
  { path: 'selfcheck', book: 'time', title: 'Leader Self-Check', blurb: 'Five questions for each level, scored 1 to 5. Run it weekly on the floor, monthly at the top. Oil change, not a review.' },
]

function head(tool) {
  const t = TOOLS.find((x) => x.path === tool)
  const book = t.book === 'pay' ? 'PayScale' : 'TimeScale'
  return `<div class="crumbs noprint"><a href="#/">All tools</a> <span>/</span> <span class="tag tag--${t.book}">${book}</span></div>
  <h1 class="h1">${t.title}</h1><p class="lede">${t.blurb}</p>`
}

// ---------- home ----------
function viewHome() {
  const card = (t) => `<a class="card card--${t.book}" href="#/${t.path}">
      <span class="card__k">${t.book === 'pay' ? 'PayScale' : 'TimeScale'}</span>
      <h3>${t.title}</h3><p>${t.blurb}</p><span class="card__go">Open &rarr;</span></a>`
  app.innerHTML = `
  <section class="hero">
    <p class="eyebrow">Free. What you type in the tools stays in your browser.</p>
    <h1 class="hero__h">PayScale &amp; TimeScale<br><span>Toolkit</span></h1>
    <p class="hero__p">The working tools from the Operations Series. Build a pay ladder people can see, stop arguing about raises, and get every leader working in the right time zone. Plain math, plain checklists, printable for the breakroom wall.</p>
  </section>
  <section class="group">
    <div class="group__head"><h2 class="h2 pay">PayScale</h2><p>Fair pay, earned by checklist instead of argued in the hallway.</p></div>
    <div class="grid">${TOOLS.filter((t) => t.book === 'pay').map(card).join('')}</div>
  </section>
  <section class="group">
    <div class="group__head"><h2 class="h2 time">TimeScale</h2><p>Operators own the minutes. GMs own the months. Everyone in between knows theirs.</p></div>
    <div class="grid">${TOOLS.filter((t) => t.book === 'time').map(card).join('')}</div>
  </section>
  <section class="panel backup noprint" id="backup">
    <div class="backup__text">
      <h2 class="h3">Your saved work</h2>
      <p class="muted">Everything you type in the tools saves by itself in this browser, on this computer. Nobody else sees it, us included. Download a backup to keep a copy, or to move your work to another computer or browser.</p>
    </div>
    <div class="backup__actions">
      <button class="btn" type="button" id="bk-save">Download backup</button>
      <button class="btn btn--ghost" type="button" id="bk-load">Restore from backup</button>
      <input type="file" id="bk-file" accept=".json,application/json" hidden />
      <p class="fine" id="bk-msg" role="status" aria-live="polite"></p>
    </div>
  </section>`
  backup(app.querySelector('#backup'))
}

// ---------- email gate ----------
// The toolkit opens after a visitor leaves a name and email. The browser then
// remembers them, so they only see this once. The sign-up goes to the
// Operations Launchpad lead list on the cash site (source "toolkit"), which
// Brad reads with the OL Leads desktop shortcut.
// If the lead list can't be reached, the visitor still gets in, so the tools
// never look broken. Only a "that email is not valid" reply stops them.
const ACCESS = 'access'
let passed = false // also lets them in for this visit if the browser blocks saving
const LEADLIST_URL = location.hostname === 'localhost'
  ? 'http://localhost:3100/api/signup'
  : 'https://cash.operationslaunchpad.com/api/signup'
function viewGate() {
  const item = (t) => `<li class="gate__tool gate__tool--${t.book}"><span>${t.book === 'pay' ? 'PayScale' : 'TimeScale'}</span>${t.title}</li>`
  app.innerHTML = `
  <section class="hero gate">
    <div class="gate__intro">
      <p class="eyebrow">Free. Seven working tools from the Operations Series.</p>
      <h1 class="hero__h">PayScale &amp; TimeScale<br><span>Toolkit</span></h1>
      <p class="hero__p">Build a pay ladder people can see, stop arguing about raises, and get every leader working in the right time zone. Plain math, plain checklists, printable for the breakroom wall.</p>
      <ul class="gate__tools">${TOOLS.map(item).join('')}</ul>
    </div>
    <form class="panel gate__form" id="gate" novalidate>
      <h2 class="h3">Get free access</h2>
      <p class="muted">Enter your name and email and the toolkit opens right away.</p>
      <label>Name<input name="name" type="text" autocomplete="name" maxlength="100" required /></label>
      <label>Email<input name="email" type="email" autocomplete="email" maxlength="200" required /></label>
      <div class="hp" aria-hidden="true"><label>Leave this empty<input name="_honey" type="text" tabindex="-1" autocomplete="off" /></label></div>
      <button class="btn gate__btn" type="submit">Open the toolkit</button>
      <p class="fine" id="gate-msg" role="status" aria-live="polite"></p>
      <p class="fine">Your name and email go to Bradly Tabor. What you type in the tools stays in your browser and is never sent.</p>
    </form>
  </section>`
  gate(app.querySelector('#gate'))
}

function gate(form) {
  const msg = form.querySelector('#gate-msg')
  const btn = form.querySelector('button')
  const f = form.elements
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const name = f.name.value.trim()
    const email = f.email.value.trim()
    if (!name) { msg.textContent = 'Please enter your name.'; f.name.focus(); return }
    if (!email || !f.email.checkValidity()) { msg.textContent = 'Please enter a valid email address.'; f.email.focus(); return }
    btn.disabled = true
    msg.textContent = 'Opening...'
    let bad = ''
    try {
      const ctl = new AbortController()
      const timer = setTimeout(() => ctl.abort(), 8000)
      const res = await fetch(LEADLIST_URL, {
        method: 'POST',
        body: new URLSearchParams({ name, email, source: 'toolkit', website: f._honey.value }),
        signal: ctl.signal,
      })
      clearTimeout(timer)
      if (res.status === 400) bad = (await res.json().catch(() => ({}))).error || 'Please enter a valid email address.'
    } catch { /* lead list unreachable: let them in anyway */ }
    if (bad) { msg.textContent = bad; btn.disabled = false; f.email.focus(); return }
    trackEvent('signup-toolkit-email')
    passed = true
    save(ACCESS, { name, email, at: new Date().toISOString() })
    route()
  })
}

// ---------- backup and restore ----------
// Saves every tool's data (everything under the opstk key prefix, except the
// gate pass) to a JSON file on the visitor's computer, and loads it back.
const BACKUP_APP = 'operations-launchpad-toolkit'
const toolKeys = () => Object.keys(localStorage).filter((k) => k.startsWith(KEY) && k !== KEY + ACCESS)
function backup(box) {
  const msg = box.querySelector('#bk-msg')
  const file = box.querySelector('#bk-file')
  box.querySelector('#bk-save').onclick = () => {
    const keys = toolKeys()
    if (!keys.length) { msg.textContent = 'Nothing saved yet. Use a tool first, then come back here.'; return }
    const data = Object.fromEntries(keys.map((k) => [k.slice(KEY.length), localStorage.getItem(k)]))
    const blob = new Blob([JSON.stringify({ app: BACKUP_APP, version: 1, saved: new Date().toISOString(), data }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `operations-toolkit-backup-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    msg.textContent = 'Backup downloaded. Keep that file somewhere safe.'
    trackEvent('toolkit-backup')
  }
  box.querySelector('#bk-load').onclick = () => { file.value = ''; file.click() }
  file.onchange = async () => {
    const f = file.files[0]
    if (!f) return
    let parsed
    try { parsed = JSON.parse(await f.text()) } catch { parsed = null }
    if (!parsed || parsed.app !== BACKUP_APP || !parsed.data || typeof parsed.data !== 'object') {
      msg.textContent = 'That file is not a Toolkit backup. Pick the .json file you downloaded from this page.'
      return
    }
    const entries = Object.entries(parsed.data).filter(([k, v]) => k !== ACCESS && typeof v === 'string')
    if (!confirm(`Restore the backup from ${String(parsed.saved || '').slice(0, 10) || 'that file'}? It replaces what is saved in the tools on this computer now.`)) return
    try {
      toolKeys().forEach((k) => localStorage.removeItem(k))
      entries.forEach(([k, v]) => localStorage.setItem(KEY + k, v))
      msg.textContent = `Restored. ${entries.length} saved item${entries.length === 1 ? '' : 's'} loaded. Open any tool to see your work.`
      trackEvent('toolkit-restore')
    } catch {
      msg.textContent = 'Could not restore. This browser may be out of storage space.'
    }
  }
}

// ---------- bands ----------
function bandCalc({ median, spread, tiers }) {
  const s = spread / 100
  const x = s / (2 + s)
  const floor = median * (1 - x)
  const ceil = median * (1 + x)
  const r = Math.pow(ceil / floor, 1 / (tiers - 1))
  const rates = Array.from({ length: tiers }, (_, i) => floor * Math.pow(r, i))
  return { floor, ceil, rates, step: (r - 1) * 100 }
}

function viewBands() {
  const st = load('bands', { pos: 'Machine operator', median: 20, spread: 35, tiers: 4, p25: '', p75: '' })
  const sheet = load('sheet', [])
  app.innerHTML = `${head('bands')}
  <div class="two">
    <form class="panel noprint" id="f">
      <label>Position<input name="pos" value="${esc(st.pos)}"></label>
      <label>Market median, $/hour <small>The middle of the market for a fully competent person in your area. Free at bls.gov/oes or your state labor office.</small>
        <input name="median" inputmode="decimal" value="${esc(st.median)}"></label>
      <div class="row">
        <label>Band spread % <small>30 to 40 is standard</small><input name="spread" inputmode="decimal" value="${esc(st.spread)}"></label>
        <label>Tiers <small>4 is the sweet spot</small>
          <select name="tiers">${[3, 4, 5].map((n) => `<option ${+st.tiers === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      </div>
      <p class="sub">Optional check against local percentiles</p>
      <div class="row">
        <label>25th percentile $/hr<input name="p25" inputmode="decimal" value="${esc(st.p25)}" placeholder="optional"></label>
        <label>75th percentile $/hr<input name="p75" inputmode="decimal" value="${esc(st.p75)}" placeholder="optional"></label>
      </div>
    </form>
    <div class="panel" id="out"></div>
  </div>
  <div class="panel" id="sheet"></div>`

  const f = app.querySelector('#f')
  const out = app.querySelector('#out')
  const sheetEl = app.querySelector('#sheet')
  let current = null

  const renderSheet = () => {
    const list = load('sheet', [])
    if (!list.length) { sheetEl.innerHTML = `<h2 class="h3">Pay sheet</h2><p class="muted">Add positions above to line them up side by side. That is your stacking check: the harder job to learn and fill should have the higher middle.</p>`; return }
    const max = Math.max(...list.map((p) => p.rates.length))
    let flags = []
    for (let i = 1; i < list.length; i++) {
      if (list[i].median < list[i - 1].median) flags.push(`${esc(list[i].pos)} has a lower middle than ${esc(list[i - 1].pos)}. If ${esc(list[i].pos)} is the harder job, you are paying people to avoid it.`)
    }
    sheetEl.innerHTML = `<div class="between"><h2 class="h3">Pay sheet</h2><div class="noprint"><button class="btn btn--ghost" id="print">Print</button></div></div>
      <p class="muted">List positions from the easiest job to learn up to the hardest. Each row's middle should climb.</p>
      <div class="tablewrap"><table class="t"><thead><tr><th>Position</th><th>Market middle</th>${Array.from({ length: max }, (_, i) => `<th>Tier ${TIER[i]}</th>`).join('')}<th class="noprint"></th></tr></thead><tbody>
      ${list.map((p, i) => `<tr><td><b>${esc(p.pos)}</b></td><td>${usd(p.median)}</td>${Array.from({ length: max }, (_, j) => `<td>${p.rates[j] != null ? usd(p.rates[j]) : ''}</td>`).join('')}
        <td class="noprint"><button class="x" data-del="${i}" aria-label="Remove">&times;</button></td></tr>`).join('')}
      </tbody></table></div>
      ${flags.map((m) => `<p class="flag flag--warn">${m}</p>`).join('')}`
    sheetEl.querySelector('#print').onclick = () => window.print()
    sheetEl.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => { const l = load('sheet', []); l.splice(+b.dataset.del, 1); save('sheet', l); renderSheet() }))
  }

  const render = () => {
    const d = Object.fromEntries(new FormData(f))
    save('bands', d)
    const median = num(d.median), spread = num(d.spread), tiers = +d.tiers
    if (median <= 0 || spread <= 0) { out.innerHTML = `<p class="muted">Put in a market median and a spread.</p>`; current = null; return }
    const b = bandCalc({ median, spread, tiers })
    current = { pos: d.pos || 'Position', median, rates: b.rates.map((r) => Math.round(r * 100) / 100) }
    const flags = []
    if (spread < 30 || spread > 40) flags.push(['warn', `A ${pct(spread, 0)} spread is outside the usual 30 to 40%. Fine if you mean it, but know why.`])
    if (b.step < 8) flags.push(['warn', `Each step is only ${pct(b.step)}. Under 8% is hard to feel, and under 5% gets eaten by the grocery bill. Use fewer tiers or a wider spread.`])
    else if (b.step > 15) flags.push(['warn', `Each step is ${pct(b.step)}. Over 15% gets hard to keep honoring, and a ladder the boss hesitates on is dead. Add a tier or narrow the spread.`])
    else flags.push(['ok', `Each step is ${pct(b.step)}. Big enough to feel, small enough to keep honoring.`])
    const p25 = num(d.p25), p75 = num(d.p75)
    if (p25 > 0) flags.push(b.rates[0] < p25 * 0.97 ? ['warn', `Your bottom tier (${usd(b.rates[0])}) sits under the local 25th percentile (${usd(p25)}). Expect trouble hiring.`] : ['ok', `Bottom tier is at or above the local 25th percentile.`])
    if (p75 > 0) flags.push(b.rates.at(-1) < p75 ? ['warn', `Your top tier (${usd(b.rates.at(-1))}) pays under the local 75th percentile (${usd(p75)}). Posting that is posting a reason to quit.`] : ['ok', `Top tier reaches the local 75th percentile.`])
    const career = b.rates.at(-1) - b.rates[0]
    out.innerHTML = `<div class="between"><h2 class="h3">${esc(d.pos || 'Position')}</h2><span class="muted mono">${usd(b.floor)} to ${usd(b.ceil)}</span></div>
      <div class="tablewrap"><table class="t"><thead><tr><th>Tier</th><th>Per hour</th><th>Per year</th><th>Step up</th></tr></thead><tbody>
      ${b.rates.map((r, i) => `<tr><td><b>${TIER[i]}</b>${i === 0 ? ' <span class="muted">start</span>' : i === tiers - 1 ? ' <span class="muted">mastery</span>' : ''}</td><td class="mono">${usd(r)}</td><td class="mono">${usd0(r * HOURS)}</td><td class="mono">${i ? '+' + usd(r - b.rates[i - 1]) : ''}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="big">${usd(career)}/hr <span>of career inside one position. About ${usd0(career * HOURS)} a year, no title needed.</span></p>
      ${flags.map(([k, m]) => `<p class="flag flag--${k}">${m}</p>`).join('')}
      <button class="btn noprint" id="add">Add to pay sheet</button>
      <p class="fine">Top of the band is what the job is worth mastered. When someone maxes it out, the answer is a bigger job, a second track, or a bonus. Never a quiet stretch of the ceiling.</p>`
    out.querySelector('#add').onclick = () => { const l = load('sheet', []); l.push(current); save('sheet', l); renderSheet() }
  }

  f.addEventListener('input', render)
  f.addEventListener('submit', (e) => e.preventDefault())
  render()
  renderSheet()
}

// ---------- machine pay ladder ----------
// One machine, one ladder: entry pay at the bottom rung of the first position,
// top pay at the last rung of the last position, every rung between spaced by
// the same percentage. Each position gets its own tiers (A, B, C...).
// A market move shifts the whole ladder by one percentage, floors too.
// "Fit to market" re-picks entry and top pay so the first and last positions'
// middle rates land on their market medians.
function ladderCalc({ entry, max, positions, tiers }) {
  const n = positions.length * tiers
  if (!(entry > 0) || !(max > entry) || n < 2) return null
  const r = Math.pow(max / entry, 1 / (n - 1))
  const rate = (k) => entry * Math.pow(r, k)
  const mid = (p) => entry * Math.pow(r, p * tiers + (tiers - 1) / 2)
  return { r, step: (r - 1) * 100, rate, mid, n }
}
const MACHINE_DEFAULT = () => ({
  name: 'Flexo folder-gluer', entry: 16, max: 30, tiers: 3, move: 0,
  positions: [
    { name: 'Helper', median: 17.75 },
    { name: 'Feeder / 2nd hand', median: 22.5 },
    { name: 'Operator', median: 28.4 },
  ],
})

function viewMachines() {
  let list = load('machines', null)
  if (!Array.isArray(list) || !list.length) list = [MACHINE_DEFAULT()]
  let cur = Math.min(Math.max(0, +load('machines:cur', 0) || 0), list.length - 1)
  const m = () => list[cur]
  const persist = () => { save('machines', list); save('machines:cur', cur) }

  app.innerHTML = `${head('machines')}
  <div class="panel noprint">
    <div class="between">
      <label class="inline">Machine <select id="pick"></select></label>
      <div><button class="btn btn--ghost" id="new" type="button">+ New machine</button> <button class="btn btn--ghost" id="del" type="button">Delete machine</button></div>
    </div>
  </div>
  <div class="two">
    <form class="panel noprint" id="f" autocomplete="off">
      <label>Machine name<input name="name"></label>
      <div class="row">
        <label>Entry pay $/hr <small>What a brand-new person starts at on this machine</small><input name="entry" inputmode="decimal"></label>
        <label>Top pay $/hr <small>The most the top position pays, fully mastered</small><input name="max" inputmode="decimal"></label>
      </div>
      <label>Tiers in each position <small>3 gives every position an A, B and C</small>
        <select name="tiers">${[2, 3, 4, 5].map((n) => `<option value="${n}">${n} (${TIER.slice(0, n).join(', ')})</option>`).join('')}</select></label>
      <p class="sub">Positions on this machine</p>
      <p class="muted" style="margin:0 0 8px">Easiest to learn at the top, hardest at the bottom. Market median is optional: the middle of the market for a fully competent person in that job, from bls.gov/oes or your state labor office.</p>
      <div class="tablewrap"><table class="t t--edit"><thead><tr><th>Position</th><th>Market median $/hr</th><th></th></tr></thead><tbody id="pos"></tbody></table></div>
      <button class="btn btn--ghost" id="addpos" type="button">+ Add position</button>
    </form>
    <div class="panel" id="out"></div>
  </div>
  <div class="panel" id="mkt"></div>`

  const f = app.querySelector('#f')
  const posEl = app.querySelector('#pos')
  const out = app.querySelector('#out')
  const mkt = app.querySelector('#mkt')
  const pick = app.querySelector('#pick')

  const fill = () => {
    pick.innerHTML = list.map((x, i) => `<option value="${i}" ${i === cur ? 'selected' : ''}>${esc(x.name || 'Machine ' + (i + 1))}</option>`).join('')
    f.elements.name.value = m().name ?? ''
    f.elements.entry.value = m().entry ?? ''
    f.elements.max.value = m().max ?? ''
    f.elements.tiers.value = String(m().tiers || 3)
    drawPos()
  }
  const drawPos = () => {
    posEl.innerHTML = m().positions.map((p, i) => `<tr data-i="${i}">
      <td><input data-k="name" value="${esc(p.name)}" placeholder="Position"></td>
      <td><input data-k="median" inputmode="decimal" value="${esc(p.median)}" placeholder="optional"></td>
      <td><button class="x" type="button" data-del="${i}" aria-label="Remove position">&times;</button></td></tr>`).join('')
    calc()
  }

  const calc = () => {
    const M = m()
    const positions = M.positions
    const tiers = +M.tiers || 3
    const entry = num(M.entry), max = num(M.max)
    const L = ladderCalc({ entry, max, positions, tiers })
    pick.options[cur] && (pick.options[cur].textContent = M.name || 'Machine ' + (cur + 1))
    persist()
    if (!positions.length) { out.innerHTML = `<p class="muted">Add at least one position.</p>`; mkt.innerHTML = ''; return }
    if (!L) { out.innerHTML = `<p class="muted">Put in an entry pay and a top pay. Top pay has to be higher than entry.</p>`; mkt.innerHTML = ''; return }

    const move = num(M.move)
    const k = 1 + move / 100
    const moved = move !== 0
    const flags = []
    if (L.step < 5) flags.push(['warn', `Each step is only ${pct(L.step)}. Under 5% gets eaten by the grocery bill. Use fewer tiers, fewer positions, or a wider gap between entry and top pay.`])
    else if (L.step < 8) flags.push(['warn', `Each step is ${pct(L.step)}. Under 8% is hard to feel. Fewer tiers, or more room between entry and top pay, would make each step count.`])
    else if (L.step > 15) flags.push(['warn', `Each step is ${pct(L.step)}. Over 15% gets hard to keep honoring. Add a tier or narrow the gap between entry and top pay.`])
    else flags.push(['ok', `Each step is ${pct(L.step)}. Big enough to feel, small enough to keep honoring.`])

    const rows = positions.map((p, pi) => TIER.slice(0, tiers).map((t, ti) => {
      const kk = pi * tiers + ti, r = L.rate(kk)
      return `<tr class="${ti === 0 && pi ? 'grp' : ''}"><td>${ti === 0 ? `<b>${esc(p.name || 'Position ' + (pi + 1))}</b>` : ''}</td>
        <td><b>${t}</b>${kk === 0 ? ' <span class="muted">entry</span>' : kk === L.n - 1 ? ' <span class="muted">top</span>' : ''}</td>
        <td class="mono">${usd(r)}</td>${moved ? `<td class="mono hot">${usd(r * k)}</td>` : ''}<td class="mono">${usd0((moved ? r * k : r) * HOURS)}</td><td class="mono">${kk ? '+' + usd((moved ? k : 1) * (r - L.rate(kk - 1))) : ''}</td></tr>`
    }).join('')).join('')

    out.innerHTML = `<div class="between"><h2 class="h3">${esc(M.name || 'Machine')}</h2><span class="muted mono">${usd(entry * k)} to ${usd(max * k)}</span></div>
      <div class="tablewrap"><table class="t ladder"><thead><tr><th>Position</th><th>Tier</th><th>${moved ? 'Now' : 'Per hour'}</th>${moved ? `<th>After ${move > 0 ? '+' : ''}${pct(move)} move</th>` : ''}<th>Per year</th><th>Step up</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="big">${usd((max - entry) * k)}/hr <span>of career on one machine, from the first day to mastering the top job. About ${usd0((max - entry) * k * HOURS)} a year.</span></p>
      ${flags.map(([c, t]) => `<p class="flag flag--${c}">${t}</p>`).join('')}
      <div class="noprint"><button class="btn btn--ghost" id="print" type="button">Print</button></div>
      <p class="fine">Positions never overlap, on purpose. The top of one position sits just under the bottom of the next, so the way to more money is reaching for the next position. Each tier is earned by checklist, not by time served. Build the checklists in the Tier Checklist Library.</p>`
    out.querySelector('#print').onclick = () => window.print()

    // market check
    const withM = positions.map((p, pi) => ({ p, pi, med: num(p.median), mid: L.mid(pi) })).filter((x) => x.med > 0)
    const gaps = withM.map((x) => x.med / x.mid - 1)
    const avg = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0
    const sugg = Math.round(avg * 1000) / 10
    const mflags = []
    for (let i = 1; i < withM.length; i++) {
      if (withM[i].med < withM[i - 1].med) mflags.push(['warn', `${esc(withM[i].p.name)} has a lower market median than ${esc(withM[i - 1].p.name)}. Check the order: harder jobs go lower on the list.`])
    }
    if (gaps.length >= 2 && Math.max(...gaps) - Math.min(...gaps) > 0.08) mflags.push(['warn', `The market gaps differ a lot from one position to the next. One move for the whole machine won't fix that. Try Fit to market, which sets entry and top pay from your first and last medians.`])
    const canFit = withM.length >= 2 && withM[withM.length - 1].med > withM[0].med
    mkt.innerHTML = `<h2 class="h3">Shift to the market</h2>
      ${withM.length ? `<div class="tablewrap"><table class="t"><thead><tr><th>Position</th><th>Your middle</th><th>Market median</th><th>Gap</th></tr></thead><tbody>
        ${withM.map((x, i) => `<tr><td><b>${esc(x.p.name || 'Position ' + (x.pi + 1))}</b></td><td class="mono">${usd(x.mid * k)}</td><td class="mono">${usd(x.med)}</td>
          <td>${(() => { const g = x.med / (x.mid * k) - 1; const c = g > 0.03 ? 'under' : g < -0.03 ? 'over' : 'fit'; return Math.abs(g) < 0.005 ? '<span class="chip chip--fit">On the market</span>' : `<span class="chip chip--${c}">Market pays ${pct(Math.abs(g) * 100)} ${g > 0 ? 'more' : 'less'}</span>` })()}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="muted">Your middle is the center of that position's tiers. If the market pays more than your middle, you'll lose people to the shop down the road. If it pays less, you have room, or a position listed in the wrong order.</p>`
      : `<p class="muted">Add market medians to the positions to see how this ladder compares and how far to move it.</p>`}
      <div class="noprint mv">
        <label>Market move % <small>Moves every rate on the machine, entry and top pay too. Average gap: ${withM.length ? (sugg > 0 ? '+' : '') + pct(sugg) : 'no medians yet'}</small><input id="move" inputmode="decimal" value="${esc(M.move ?? 0)}"></label>
        <div class="mv__btns">
          ${withM.length ? `<button class="btn btn--ghost" type="button" id="usesugg">Use average gap</button>` : ''}
          ${moved ? `<button class="btn" type="button" id="apply">Apply the move</button>` : ''}
          ${canFit ? `<button class="btn btn--ghost" type="button" id="fit">Fit to market</button>` : ''}
        </div>
      </div>
      ${mflags.map(([c, t]) => `<p class="flag flag--${c}">${t}</p>`).join('')}
      <p class="fine">Do the market check once a year. Some years the ladder needs 2%, some years 6%. The whole ladder moves, floors too. Apply the move makes the new rates your entry and top pay.</p>`

    const mv = mkt.querySelector('#move')
    mv.oninput = () => { M.move = mv.value; calc(); const el = mkt.querySelector('#move'); el.focus(); el.setSelectionRange(el.value.length, el.value.length) }
    const us = mkt.querySelector('#usesugg'); if (us) us.onclick = () => { M.move = String(sugg); calc() }
    const ap = mkt.querySelector('#apply'); if (ap) ap.onclick = () => {
      M.entry = String(Math.round(entry * k * 100) / 100); M.max = String(Math.round(max * k * 100) / 100); M.move = 0; fill()
    }
    const ft = mkt.querySelector('#fit'); if (ft) ft.onclick = () => {
      // first and last positions with medians land their middles on the market
      const a = withM[0], b = withM[withM.length - 1]
      const ia = a.pi * tiers + (tiers - 1) / 2, ib = b.pi * tiers + (tiers - 1) / 2
      const r = Math.pow(b.med / a.med, 1 / (ib - ia))
      const e = a.med / Math.pow(r, ia), top = e * Math.pow(r, L.n - 1)
      if (!confirm(`Set entry pay to ${usd(e)} and top pay to ${usd(top)} so ${a.p.name || 'the first position'} and ${b.p.name || 'the last position'} sit on their market medians?`)) return
      M.entry = String(Math.round(e * 100) / 100); M.max = String(Math.round(top * 100) / 100); M.move = 0; fill()
    }
  }

  f.addEventListener('input', (e) => {
    const t = e.target
    if (t.dataset.k) { m().positions[+t.closest('tr').dataset.i][t.dataset.k] = t.value; calc(); return }
    if (t.name === 'tiers') m().tiers = +t.value
    else if (t.name) m()[t.name] = t.value
    calc()
  })
  f.addEventListener('change', (e) => { if (e.target.name === 'tiers') { m().tiers = +e.target.value; calc() } })
  f.addEventListener('submit', (e) => e.preventDefault())
  posEl.addEventListener('click', (e) => { if (e.target.dataset.del != null) { m().positions.splice(+e.target.dataset.del, 1); drawPos() } })
  app.querySelector('#addpos').onclick = () => { m().positions.push({ name: '', median: '' }); drawPos(); posEl.lastElementChild.querySelector('input').focus() }
  pick.onchange = () => { cur = +pick.value; persist(); fill() }
  app.querySelector('#new').onclick = () => {
    list.push({ name: 'New machine', entry: '', max: '', tiers: 3, move: 0, positions: [{ name: '', median: '' }, { name: '', median: '' }, { name: '', median: '' }] })
    cur = list.length - 1; persist(); fill(); f.elements.name.select()
  }
  app.querySelector('#del').onclick = () => {
    if (!confirm(`Delete ${m().name || 'this machine'} and its ladder?`)) return
    list.splice(cur, 1)
    if (!list.length) list.push(MACHINE_DEFAULT())
    cur = Math.max(0, cur - 1); persist(); fill()
  }
  fill()
}

// ---------- criteria ----------
function viewCriteria() {
  // Built-in roles come from the book. Roles the visitor adds live in
  // 'crit:custom' (names). Every role's lines live in 'crit:<role>' as
  // { B: [...], C: [...], D: [...] }. Tier A is the start tier with no lines.
  // A role can have tiers B up to E; the top one is the mastery tier.
  const BUILT = Object.keys(CRITERIA_LIBRARY)
  const MAX_TIER = 'E'
  const custom = () => load('crit:custom', []).filter((r) => typeof r === 'string' && r && !BUILT.includes(r))
  const allRoles = () => [...BUILT, ...custom()]
  let role = load('crit:role', BUILT[0])
  if (!allRoles().includes(role)) role = BUILT[0]
  const isCustom = () => !BUILT.includes(role)
  const blank = () => ({ B: [''], C: [''], D: [''] })
  const getData = () => {
    const d = load('crit:' + role, null) || (isCustom() ? blank() : CRITERIA_LIBRARY[role])
    return d && typeof d === 'object' ? d : blank()
  }
  const tiersOf = (d) => TIER.slice(1, TIER.indexOf(MAX_TIER) + 1).filter((t) => Array.isArray(d[t]))

  app.innerHTML = `${head('criteria')}
  <div class="panel rules"><h2 class="h3">Five rules for a line that holds up</h2>
    <ol>${CRITERIA_RULES.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ol></div>
  <div class="panel">
    <div class="between noprint">
      <label class="inline">Role <select id="role"></select></label>
      <div class="crit__btns">
        <button class="btn btn--ghost" id="newrole" type="button">+ New role</button>
        <button class="btn btn--ghost" id="rename" type="button">Rename</button>
        <button class="btn btn--ghost" id="reset" type="button"></button>
        <button class="btn" id="print" type="button">Print</button>
      </div>
    </div>
    <p class="muted noprint">Click any line to rewrite it for your plant. Edits save in this browser. A line you copied without adapting is a line you can't defend when someone fails it.</p>
    <p class="fine noprint" id="crit-msg" role="status" aria-live="polite"></p>
    <div id="tiers"></div>
  </div>`
  const tiersEl = app.querySelector('#tiers')
  const pick = app.querySelector('#role')
  const msg = app.querySelector('#crit-msg')
  const resetBtn = app.querySelector('#reset')
  const renameBtn = app.querySelector('#rename')

  const draw = () => {
    pick.innerHTML = `<optgroup label="From the book">${BUILT.map((r) => `<option ${r === role ? 'selected' : ''}>${esc(r)}</option>`).join('')}</optgroup>`
      + (custom().length ? `<optgroup label="Your roles">${custom().map((r) => `<option ${r === role ? 'selected' : ''}>${esc(r)}</option>`).join('')}</optgroup>` : '')
    resetBtn.textContent = isCustom() ? 'Delete role' : 'Reset this role'
    renameBtn.hidden = !isCustom()
    const data = getData()
    const tiers = tiersOf(data)
    const top = tiers.at(-1)
    tiersEl.innerHTML = `<h2 class="h3 printonly">${esc(role)}: tier checklist</h2>
      <div class="tier"><h3><span class="pill">Tier A</span> Start</h3><p class="muted">Hired in and learning the job. Pays the band floor.</p></div>
      ${tiers.map((t) => `<div class="tier" data-t="${t}"><h3><span class="pill">Tier ${t}</span> ${t === top ? 'Mastery' : 'Earning'}</h3>
        <ul class="checks">${data[t].map((l) => `<li><span class="box"></span><span class="line" contenteditable="true" spellcheck="true">${esc(l)}</span></li>`).join('')}</ul>
        <button class="link noprint" type="button" data-addline="${t}">+ Add a line</button></div>`).join('')}
      <div class="noprint tier__btns">
        ${top !== MAX_TIER ? `<button class="btn btn--ghost" type="button" id="addtier">+ Add pay tier ${TIER[TIER.indexOf(top) + 1]}</button>` : ''}
        ${tiers.length > 2 ? `<button class="btn btn--ghost" type="button" id="droptier">Remove tier ${top}</button>` : ''}
      </div>
      <p class="fine">A tier should take a motivated person 6 to 18 months. Evidence for every line goes in the file with three signatures: employee, trainer, verifier. Three to five tiers per position is the range; four is the sweet spot.</p>`
    const at = tiersEl.querySelector('#addtier')
    if (at) at.onclick = () => { persist(); const d = getData(); d[TIER[TIER.indexOf(tiersOf(d).at(-1)) + 1]] = ['']; save('crit:' + role, d); draw(); [...tiersEl.querySelectorAll('.tier[data-t] .line')].at(-1)?.focus() }
    const dt = tiersEl.querySelector('#droptier')
    if (dt) dt.onclick = () => {
      persist(); const d = getData(); const t = tiersOf(d).at(-1)
      if (d[t].some(Boolean) && !confirm(`Remove Tier ${t} and its ${d[t].filter(Boolean).length} line(s)?`)) return
      delete d[t]; save('crit:' + role, d); draw()
    }
  }
  const persist = () => {
    const data = {}
    tiersEl.querySelectorAll('.tier[data-t]').forEach((el) => { data[el.dataset.t] = [...el.querySelectorAll('.line')].map((x) => x.textContent.trim()).filter(Boolean) })
    save('crit:' + role, data)
  }
  const askName = (text, current = '') => {
    const n = (prompt(text, current) || '').trim().slice(0, 60)
    if (!n) return ''
    if (allRoles().some((r) => r.toLowerCase() === n.toLowerCase()) && n.toLowerCase() !== current.toLowerCase()) { msg.textContent = `There is already a role called ${n}.`; return '' }
    return n
  }
  tiersEl.addEventListener('input', persist)
  tiersEl.addEventListener('click', (e) => {
    const t = e.target.dataset.addline
    if (!t) return
    const ul = e.target.previousElementSibling
    ul.insertAdjacentHTML('beforeend', `<li><span class="box"></span><span class="line" contenteditable="true"></span></li>`)
    ul.lastElementChild.querySelector('.line').focus()
  })
  tiersEl.addEventListener('focusout', persist)
  pick.onchange = () => { role = pick.value; save('crit:role', role); msg.textContent = ''; draw() }
  app.querySelector('#newrole').onclick = () => {
    const n = askName('Name the new role, for example Corrugator operator or Shipping lead:')
    if (!n) return
    save('crit:custom', [...custom(), n]); save('crit:' + n, blank())
    role = n; save('crit:role', role); msg.textContent = `${n} added. Write the lines for each tier.`; draw()
    tiersEl.querySelector('.line')?.focus()
  }
  renameBtn.onclick = () => {
    const n = askName('Rename this role:', role)
    if (!n || n === role) return
    persist(); const d = getData()
    save('crit:custom', custom().map((r) => (r === role ? n : r)))
    save('crit:' + n, d); localStorage.removeItem(KEY + 'crit:' + role)
    role = n; save('crit:role', role); msg.textContent = 'Renamed.'; draw()
  }
  resetBtn.onclick = () => {
    if (isCustom()) {
      if (!confirm(`Delete ${role} and all its lines? This can't be undone, unless you have a backup.`)) return
      save('crit:custom', custom().filter((r) => r !== role)); localStorage.removeItem(KEY + 'crit:' + role)
      msg.textContent = `${role} deleted.`
      role = BUILT[0]; save('crit:role', role); draw(); return
    }
    if (!confirm(`Put ${role} back to the book's starter lines? Your edits to this role will be lost.`)) return
    localStorage.removeItem(KEY + 'crit:' + role); msg.textContent = ''; draw()
  }
  app.querySelector('#print').onclick = () => window.print()
  draw()
}

// ---------- compa ----------
function viewCompa() {
  let rows = load('compa', [
    { name: 'Maria', wage: 18.5, rate: 20.6 },
    { name: 'Dave', wage: 22, rate: 20.6 },
    { name: 'Luis', wage: 18.9, rate: 18.75 },
  ])
  app.innerHTML = `${head('compa')}
  <div class="panel">
    <p class="muted">For each person: their current wage, and the tier rate for the tier you would honestly place them in today, by the checklist, not by seniority. Example names are filled in. Replace them.</p>
    <div class="tablewrap"><table class="t t--edit"><thead><tr><th>Name</th><th>Current $/hr</th><th>Tier rate $/hr</th><th>Ratio</th><th>Where they land</th><th class="noprint"></th></tr></thead><tbody id="rows"></tbody></table></div>
    <div class="noprint"><button class="btn btn--ghost" id="add">+ Add person</button> <button class="btn btn--ghost" id="print">Print</button></div>
  </div>
  <div class="panel" id="sum"></div>`
  const body = app.querySelector('#rows')
  const sum = app.querySelector('#sum')
  const bucket = (r) => (r < 0.95 ? ['under', 'Underpaid'] : r > 1.05 ? ['over', 'Over the tier'] : ['fit', 'On target'])
  const draw = () => {
    body.innerHTML = rows.map((r, i) => `<tr data-i="${i}">
      <td><input data-k="name" value="${esc(r.name)}" placeholder="Name"></td>
      <td><input data-k="wage" inputmode="decimal" value="${esc(r.wage)}"></td>
      <td><input data-k="rate" inputmode="decimal" value="${esc(r.rate)}"></td>
      <td class="mono" data-ratio></td><td data-bucket></td>
      <td class="noprint"><button class="x" data-del="${i}" aria-label="Remove">&times;</button></td></tr>`).join('')
    calc()
  }
  const calc = () => {
    let counts = { under: 0, fit: 0, over: 0 }, raise = 0, overBy = 0
    body.querySelectorAll('tr').forEach((tr, i) => {
      const r = rows[i], w = num(r.wage), t = num(r.rate)
      const ratioEl = tr.querySelector('[data-ratio]'), bEl = tr.querySelector('[data-bucket]')
      if (w > 0 && t > 0) {
        const ratio = w / t, [k, label] = bucket(ratio)
        counts[k]++
        if (k === 'under') raise += (t - w) * HOURS
        if (k === 'over') overBy += (w - t) * HOURS
        ratioEl.textContent = ratio.toFixed(2)
        bEl.innerHTML = `<span class="chip chip--${k}">${label}</span>`
      } else { ratioEl.textContent = ''; bEl.textContent = '' }
    })
    save('compa', rows)
    sum.innerHTML = `<h2 class="h3">What the sheet is telling you</h2>
      <div class="stats">
        <div><b>${counts.under}</b><span>Underpaid (under 0.95)</span></div>
        <div><b>${counts.fit}</b><span>On target (0.95 to 1.05)</span></div>
        <div><b>${counts.over}</b><span>Over the tier (above 1.05)</span></div>
        <div><b>${usd0(raise)}</b><span>Per year to bring the underpaid up to their tier</span></div>
      </div>
      <p class="flag flag--ok"><b>Nobody's pay goes down.</b> People over their tier keep their wage and skip the general raise until the band catches up, or they earn the next tier.</p>
      <p class="fine">The underpaid are usually your quiet good people, the ones who never threatened to leave. Fix them first, on a published schedule. Do this mapping in private before you announce anything.</p>`
  }
  body.addEventListener('input', (e) => {
    const k = e.target.dataset.k
    if (!k) return
    const i = +e.target.closest('tr').dataset.i
    rows[i][k] = e.target.value
    calc()
  })
  body.addEventListener('click', (e) => { if (e.target.dataset.del != null) { rows.splice(+e.target.dataset.del, 1); draw() } })
  app.querySelector('#add').onclick = () => { rows.push({ name: '', wage: '', rate: '' }); draw(); body.lastElementChild.querySelector('input').focus() }
  app.querySelector('#print').onclick = () => window.print()
  draw()
}

// ---------- turnover ----------
function viewTurnover() {
  const st = load('turnover', { heads: 100, wage: 22, turn: 25, cost: 25, target: 15, revenue: '', payroll: '', loaded: '' })
  const field = (n, label, hint) => `<label>${label}${hint ? ` <small>${hint}</small>` : ''}<input name="${n}" inputmode="decimal" value="${esc(st[n])}"></label>`
  app.innerHTML = `${head('turnover')}
  <div class="two">
    <form class="panel" id="f1">
      <h2 class="h3">What turnover costs you</h2>
      <div class="row">${field('heads', 'Hourly headcount')}${field('wage', 'Average wage $/hr')}</div>
      <div class="row">${field('turn', 'Turnover % per year')}${field('cost', 'Cost per quit, % of pay', '25% is conservative')}</div>
      ${field('target', 'Turnover % you could get to', 'Posted ladders help')}
      <div id="o1"></div>
    </form>
    <form class="panel" id="f2">
      <h2 class="h3">Payroll guardrail</h2>
      <p class="muted">Total payroll divided by revenue. Then price the fantasy roster where every person is at the top tier and divide again.</p>
      ${field('revenue', 'Annual revenue $')}
      ${field('payroll', 'Current annual payroll $')}
      ${field('loaded', 'Payroll if everyone hit top tier $', 'Use the Band Builder top tiers')}
      <div id="o2"></div>
    </form>
  </div>`
  const f1 = app.querySelector('#f1'), f2 = app.querySelector('#f2')
  const render = () => {
    const d = { ...Object.fromEntries(new FormData(f1)), ...Object.fromEntries(new FormData(f2)) }
    save('turnover', d)
    const heads = num(d.heads), wage = num(d.wage), turn = num(d.turn) / 100, cost = num(d.cost) / 100, target = num(d.target) / 100
    const pay = wage * HOURS, quits = heads * turn, each = pay * cost, annual = quits * each
    const saved = Math.max(0, (turn - target) * heads * each)
    app.querySelector('#o1').innerHTML = heads > 0 && wage > 0 ? `
      <div class="stats">
        <div><b>${quits.toFixed(1)}</b><span>People leaving per year</span></div>
        <div><b>${usd0(each)}</b><span>Cost of each one</span></div>
        <div class="hot"><b>${usd0(annual)}</b><span>Lost per year, spread across overtime, scrap, and slow lines</span></div>
        <div><b>${usd0(saved)}</b><span>Back per year at ${pct(target * 100, 0)} turnover</span></div>
      </div>
      <p class="fine">Only about a third of that cost shows up as hiring expense. The rest is overtime to cover the empty station, scrap while the new hire learns, and leads babysitting instead of leading.</p>` : ''
    const rev = num(d.revenue), p = num(d.payroll), l = num(d.loaded)
    let o2 = ''
    if (rev > 0 && p > 0) {
      const cur = (p / rev) * 100
      o2 += `<div class="stats"><div><b>${pct(cur)}</b><span>Payroll share of revenue today</span></div>`
      if (l > 0) {
        const full = (l / rev) * 100
        o2 += `<div class="${full - cur > 5 ? 'hot' : ''}"><b>${pct(full)}</b><span>Fully loaded, everyone at top tier</span></div></div>`
        o2 += full - cur <= 3
          ? `<p class="flag flag--ok">Fully loaded adds ${pct(full - cur)} of revenue. That is the cost of the most capable crew you've ever had, and it will never fully arrive. Turn it on.</p>`
          : full - cur <= 5
            ? `<p class="flag flag--warn">Fully loaded adds ${pct(full - cur)} of revenue. Workable, but look hard at your widest bands before you post.</p>`
            : `<p class="flag flag--warn">Fully loaded adds ${pct(full - cur)} of revenue. Your bands are too wide or your tiers too fat. Narrow the spread toward 30% or hold to 3 tiers, on paper, now.</p>`
      } else o2 += `</div>`
      o2 += `<p class="fine">For manufacturers the healthy range runs roughly 12 to 30% depending on automation. Your own last three years are the real baseline.</p>`
    }
    app.querySelector('#o2').innerHTML = o2
  }
  ;[f1, f2].forEach((f) => { f.addEventListener('input', render); f.addEventListener('submit', (e) => e.preventDefault()) })
  render()
}

// ---------- timescale ----------
function viewTimescale() {
  const names = load('ts:names', {})
  const plant = load('ts:plant', '')
  app.innerHTML = `${head('timescale')}
  <div class="ladder noprint">${LEVELS.map((l, i) => `<div class="rung" style="--i:${i}"><span class="rung__z">${l.zone}</span><b>${l.role}</b><span>${l.owns}</span></div>`).join('')}</div>
  <div class="two noprint">
    <div class="panel">
      <h2 class="h3">Whose problem is it?</h2>
      <p class="muted">Pick the line that best fits the problem in front of you.</p>
      <div class="opts" id="sort">${SORTER.map((s, i) => `<label class="opt"><input type="radio" name="s" value="${i}"> <span>${s.q}</span></label>`).join('')}</div>
      <div id="who"></div>
    </div>
    <form class="panel" id="f">
      <h2 class="h3">One-pager for the wall</h2>
      <p class="muted">Type who owns each zone. Leave a zone blank to show the role only.</p>
      <label>Plant or crew name<input name="plant" value="${esc(plant)}" placeholder="e.g. Plant 2, Line 3"></label>
      ${LEVELS.map((l) => `<label>${l.role}s <small>${l.zone.toLowerCase()}</small><input name="${l.key}" value="${esc(names[l.key] || '')}" placeholder="Names, comma separated"></label>`).join('')}
      <button class="btn" type="button" id="print">Print the one-pager</button>
    </form>
  </div>
  <div class="poster printonly" id="poster"></div>`
  const who = app.querySelector('#who')
  app.querySelector('#sort').addEventListener('change', (e) => {
    const l = LEVELS.find((x) => x.key === SORTER[+e.target.value].level)
    const own = names[l.key] ? ` On your crew that's <b>${esc(names[l.key])}</b>.` : ''
    who.innerHTML = `<p class="flag flag--ok">That belongs to the <b>${l.role.toLowerCase()}</b>, who owns the <b>${l.zone.toLowerCase()}</b>.${own} If someone above that level is fixing it, they are working out of their zone, and their own zone is going unowned.</p>`
  })
  const f = app.querySelector('#f')
  const poster = app.querySelector('#poster')
  const drawPoster = () => {
    const d = Object.fromEntries(new FormData(f))
    LEVELS.forEach((l) => (names[l.key] = d[l.key]))
    save('ts:names', names); save('ts:plant', d.plant)
    poster.innerHTML = `<h1>${esc(d.plant || 'Who owns what')}</h1><p class="poster__sub">Everyone knows their time zone. Stay in it, and the floor runs.</p>
      ${LEVELS.map((l) => `<div class="poster__row"><div class="poster__z">${l.zone}</div><div><h2>${names[l.key] ? esc(names[l.key]) + ' <span>' + (/,| and | & /.test(names[l.key]) ? 'own' : 'owns') + ' the ' + l.zone.toLowerCase() + '</span>' : l.role + 's <span>own the ' + l.zone.toLowerCase() + '</span>'}</h2><p>${l.role}. ${l.owns}</p></div></div>`).join('')}
      <p class="poster__foot">Operation TimeScale &middot; operationslaunchpad.com/tools</p>`
  }
  f.addEventListener('input', drawPoster)
  app.querySelector('#print').onclick = () => { drawPoster(); document.body.dataset.print = 'poster'; window.print(); delete document.body.dataset.print }
  drawPoster()
}

// ---------- self-check ----------
function viewSelfcheck() {
  let level = load('sc:level', 'minutes')
  let scores = {}
  app.innerHTML = `${head('selfcheck')}
  <div class="panel">
    <div class="tabs noprint" id="tabs">${LEVELS.map((l) => `<button class="tab ${l.key === level ? 'on' : ''}" data-l="${l.key}">${l.role}<small>${l.zone}</small></button>`).join('')}</div>
    <div id="q"></div>
  </div>
  <div class="panel" id="hist"></div>`
  const q = app.querySelector('#q')
  const draw = () => {
    scores = {}
    const l = LEVELS.find((x) => x.key === level)
    q.innerHTML = `<h2 class="h3">${l.role}: owns the ${l.zone.toLowerCase()}</h2>
      <p class="muted">${l.owns} Score each one honestly. 1 = not at all, 5 = every time. Don't grade on a curve.</p>
      <ol class="qs">${l.prompts.map((p, i) => `<li><p>${p}</p><div class="scale" data-q="${i}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}">${n}</button>`).join('')}</div></li>`).join('')}</ol>
      <label>Notes for tomorrow<textarea id="note" rows="2" placeholder="The one thing you'll do differently"></textarea></label>
      <div id="res"></div>`
    q.querySelectorAll('.scale').forEach((s) => s.addEventListener('click', (e) => {
      const n = +e.target.dataset.n
      if (!n) return
      scores[s.dataset.q] = n
      s.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.n === n))
      result()
    }))
  }
  const result = () => {
    const l = LEVELS.find((x) => x.key === level)
    const done = Object.keys(scores).length
    const res = q.querySelector('#res')
    if (done < 5) { res.innerHTML = `<p class="muted">${5 - done} to go.</p>`; return }
    const total = Object.values(scores).reduce((a, b) => a + b, 0)
    const low = l.prompts[+Object.entries(scores).sort((a, b) => a[1] - b[1])[0][0]]
    const msg = total >= 21 ? ['ok', 'Solid. You are in your zone. Keep the oil changes coming.']
      : total >= 15 ? ['warn', `Some drift. Pick your lowest score and fix that one this week: "${low}"`]
        : ['warn', `You are working outside your zone. Start with: "${low}" Then ask who should own the work that's pulling you away.`]
    res.innerHTML = `<p class="big">${total}<span> / 25</span></p><p class="flag flag--${msg[0]}">${esc(msg[1])}</p>
      <div class="noprint"><button class="btn" id="log">Save to my history</button> <button class="btn btn--ghost" id="print">Print</button></div>`
    res.querySelector('#print').onclick = () => window.print()
    res.querySelector('#log').onclick = (e) => {
      const h = load('sc:hist', [])
      h.unshift({ d: new Date().toISOString().slice(0, 10), l: level, s: total, n: q.querySelector('#note').value.slice(0, 200) })
      save('sc:hist', h.slice(0, 50))
      e.target.textContent = 'Saved'; e.target.disabled = true
      hist()
    }
  }
  const hist = () => {
    const h = load('sc:hist', [])
    const el = app.querySelector('#hist')
    if (!h.length) { el.innerHTML = `<h2 class="h3">History</h2><p class="muted">Saved checks show up here, in this browser only. Weekly for operators, leads, and supervisors. Monthly for plant managers and GMs.</p>`; return }
    el.innerHTML = `<div class="between"><h2 class="h3">History</h2><button class="link noprint" id="clear">Clear</button></div>
      <div class="tablewrap"><table class="t"><thead><tr><th>Date</th><th>Level</th><th>Score</th><th>Note</th></tr></thead><tbody>
      ${h.map((r) => `<tr><td class="mono">${r.d}</td><td>${LEVELS.find((x) => x.key === r.l)?.role || ''}</td><td class="mono">${r.s}/25</td><td>${esc(r.n)}</td></tr>`).join('')}</tbody></table></div>`
    el.querySelector('#clear').onclick = () => { if (confirm('Clear all saved self-checks in this browser?')) { save('sc:hist', []); hist() } }
  }
  app.querySelector('#tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]')
    if (!b) return
    level = b.dataset.l; save('sc:level', level)
    app.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t === b))
    draw()
  })
  draw()
  hist()
}

// ---------- router ----------
const ROUTES = { '': viewHome, bands: viewBands, machines: viewMachines, criteria: viewCriteria, compa: viewCompa, turnover: viewTurnover, timescale: viewTimescale, selfcheck: viewSelfcheck }
function route() {
  const path = location.hash.replace(/^#\/?/, '')
  const view = ROUTES[path] || viewHome
  const t = TOOLS.find((x) => x.path === path)
  document.body.dataset.book = t ? t.book : ''
  document.title = t ? `${t.title} | Free PayScale & TimeScale Toolkit` : 'Free PayScale & TimeScale Toolkit | Operations Launchpad'
  const open = passed || load(ACCESS, null)
  if (open) view()
  else { document.body.dataset.book = ''; viewGate() }
  window.scrollTo(0, 0)
  trackPageview(!open ? 'gate' : ROUTES[path] && path ? path : 'home')
}
window.addEventListener('hashchange', route)
initAnalytics()
route()
