/** Changes one choice in the address of the page and keeps the others. An empty value takes the choice away. */
export function changeAddress(choice: string, value: string) {
  const choices = new URLSearchParams(window.location.search)
  // Next.js forgets a page that is still loading when the address changes, so it only changes when it must.
  if ((choices.get(choice) ?? "") === value) return

  if (value) choices.set(choice, value)
  else choices.delete(choice)
  window.history.replaceState(null, "", choices.size > 0 ? `?${choices}` : window.location.pathname)
}
