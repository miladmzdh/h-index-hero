let promptEvent
let installed = false
let registration

export function isInstalled() {
  return installed || navigator.standalone === true ||
    window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches
}

export function canInstall() {
  return !!promptEvent && !isInstalled()
}

function notify() {
  window.dispatchEvent(new Event('gameinstallchange'))
}

// Call once. Never leave a worker in the way of local hot reload.
export function registerGame() {
  if (registration) return registration
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    promptEvent = event
    notify()
  })
  window.addEventListener('appinstalled', () => {
    installed = true
    promptEvent = null
    notify()
  })
  const supported = import.meta.env.PROD && window.isSecureContext &&
    'serviceWorker' in navigator && /^https?:$/.test(location.protocol)
  registration = supported
    ? navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
        .catch(() => null) // Embedded previews may block service workers.
    : Promise.resolve(null)
  return registration
}

// Call directly from a tap. Safari requires instructions via the Share sheet.
export async function installGame() {
  if (isInstalled()) return 'installed'
  if (!promptEvent) return 'manual'
  const event = promptEvent
  promptEvent = null
  try {
    await event.prompt()
    return (await event.userChoice).outcome
  } catch {
    return 'manual'
  } finally {
    notify()
  }
}
