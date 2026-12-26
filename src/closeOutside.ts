// Closes any open dropdown when the person clicks somewhere else or presses Escape.
const closeAll = (target: Node | null) => {
  document.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(d => {
    if (!target || !d.contains(target)) d.open = false
  })
  document.querySelectorAll<HTMLButtonElement>('button[aria-expanded="true"]').forEach(b => {
    const label = b.getAttribute('aria-label')
    if (label === 'Open menu') return // the panel drawer has its own backdrop
    const box = label === 'Menu' ? b.closest('nav') : b.parentElement
    if (!target || !box?.contains(target)) b.click()
  })
}
document.addEventListener('pointerdown', e => closeAll(e.target as Node))
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAll(null)
})
