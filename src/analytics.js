// ---------- analytics (GoatCounter) ----------
// To turn analytics on, replace the placeholder below with your GoatCounter site code
// (the "mycode" part of https://mycode.goatcounter.com). While the placeholder is here,
// count.js is never loaded and no requests are sent.
export const GOATCOUNTER_CODE = 'YOUR-GOATCOUNTER-CODE'

const PLACEHOLDER = 'YOUR-GOATCOUNTER-CODE'
const enabled = GOATCOUNTER_CODE !== PLACEHOLDER && /^[a-z0-9-]+$/i.test(GOATCOUNTER_CODE)

// The current tool route, e.g. '' for home, 'bands', 'criteria'.
export const currentRoute = () => location.hash.replace(/^#\/?/, '').split(/[?#]/)[0]

// '/tools/' on the main site, '/operations-launchpad-toolkit/' on the github.io backup.
const basePath = () => location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/')

// '/tools/' for home, '/tools/bands' for a tool.
export const pagePath = () => basePath() + currentRoute()

// Every call is guarded, so an ad blocker that stops count.js never breaks a tool.
function gc() {
  const g = window.goatcounter
  return g && typeof g.count === 'function' ? g : null
}

export function initAnalytics() {
  if (!enabled) return
  // Settings read by count.js on load. The path callback makes the first view count
  // as /tools/<route> instead of /tools/ with the hash dropped.
  window.goatcounter = { path: () => pagePath() }
  const s = document.createElement('script')
  s.async = true
  s.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`
  s.src = 'https://gc.zgo.at/count.js'
  document.head.appendChild(s)

  // Print tracking. Button clicks and Ctrl+P both end in beforeprint; the window
  // below keeps one print from counting twice.
  let printing = false
  const trackPrint = () => {
    if (printing) return
    printing = true
    setTimeout(() => { printing = false }, 2000)
    trackEvent(`print-${currentRoute() || 'home'}`)
  }
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#print')) trackPrint() }, true)
  window.addEventListener('beforeprint', trackPrint)
  window.addEventListener('afterprint', () => { printing = false })
}

// Called by the router on each route change. The first view is counted by count.js itself.
let firstView = true
export function trackPageview() {
  if (firstView) { firstView = false; return }
  try { const g = gc(); if (g) g.count({ path: pagePath(), title: document.title }) } catch {}
}

export function trackEvent(name) {
  try { const g = gc(); if (g) g.count({ path: name, title: name, event: true }) } catch {}
}
