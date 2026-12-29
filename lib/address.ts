/** Changes one choice in the address of the page and keeps the others. An empty value takes the choice away. */
export function changeAddress(choice: string, value: string) {
  const choices = new URLSearchParams(window.location.search)
  if (value) choices.set(choice, value)
  else choices.delete(choice)
  window.history.replaceState(null, "", choices.size > 0 ? `?${choices}` : window.location.pathname)
}
