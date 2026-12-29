const STORAGE_KEY = "theme"
const DEVICE_IS_DARK = "(prefers-color-scheme: dark)"

/**
 * Runs in the head, before the page is painted, so the wrong colours never flash. A visitor who has not chosen gets the
 * theme of the device. The page also follows when the device changes, and when the visitor chooses in another tab.
 */
export const themeScript = `(() => {
  const device = matchMedia("${DEVICE_IS_DARK}")
  const showTheme = () => {
    let chosen
    try { chosen = localStorage.getItem("${STORAGE_KEY}") } catch {}
    document.documentElement.dataset.theme = chosen ?? (device.matches ? "dark" : "light")
  }
  showTheme()
  device.addEventListener("change", showTheme)
  addEventListener("storage", showTheme)
  addEventListener("pageshow", ({ persisted }) => persisted && showTheme())
})()`

export function switchTheme() {
  const { dataset } = document.documentElement
  const theme = dataset.theme === "dark" ? "light" : "dark"
  const deviceTheme = window.matchMedia(DEVICE_IS_DARK).matches ? "dark" : "light"
  try {
    // Back to what the device shows means that the page follows the device again.
    if (theme === deviceTheme) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // A browser that stores nothing forgets the choice on the next page.
  }
  const show = () => {
    dataset.theme = theme
  }
  if ("startViewTransition" in document) document.startViewTransition(show)
  else show()
}
