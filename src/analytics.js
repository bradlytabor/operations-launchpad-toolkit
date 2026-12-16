// ---------- analytics (free, self-hosted) ----------
// Page views and a few events go to the counter on Brad's own cash site
// (POST /api/hit), which appends them to /data/hits.csv on its Railway volume.
// Brad reads them with the OL Leads desktop shortcut. $0, no outside company.
//
// What is sent: kind (view or event), name (the tool route or event name) and
// source (utm_source from the link, or the referring site, or "direct").
// Nothing typed into the tools is ever sent, and there are no cookies or visitor IDs.
// Every send is fire-and-forget, so a blocked or failed request never breaks a tool.

const HIT_URL = location.hostname === 'localhost'
  ? 'http://localhost:3100/api/hit'
  : 'https://cash.operationslaunchpad.com/api/hit'

// The current tool route, e.g. '' for home, 'bands', 'criteria'.
export const currentRoute = () => location.hash.replace(/^#\/?/, '').split(/[?#]/)[0]

// Where this visit came from, worked out once per page load.
const SOURCE = (() => {
  const utm = new URLSearchParams(location.search).get('utm_source')
  if (utm) return utm
  try {
    const ref = document.referrer && new URL(document.referrer).hostname
    if (ref && ref !== location.hostname) return ref.replace(/^www\./, '')
  } catch {}
  return 'direct'
})()

function send(kind, name) {
  const body = new URLSearchParams({ kind, name, source: SOURCE })
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(HIT_URL, body)) return
    fetch(HIT_URL, { method: 'POST', body, keepalive: true, mode: 'no-cors' }).catch(() => {})
  } catch {}
}

export function initAnalytics() {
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

// Called by the router on each screen shown: 'gate', 'home' or a tool route.
export function trackPageview(name) { send('view', name) }

export function trackEvent(name) { send('event', name) }
