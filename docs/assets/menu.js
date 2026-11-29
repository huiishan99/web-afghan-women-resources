const menus = document.querySelectorAll('.site-header details')

// The searchable directory updates its own category and resource links after pushState.
if (!document.querySelector('.directory')) {
  const languageLinks = document.querySelectorAll('.language-switch a')
  const matchSection = () => {
    const fragment = document.getElementById(location.hash.slice(1)) ? location.hash : ''
    for (const link of languageLinks) link.hash = fragment
  }
  matchSection()
  window.addEventListener('hashchange', matchSection)
}

// Native disclosure keeps both menus usable before the script loads.
document.addEventListener('click', event => {
  for (const menu of menus) {
    if (menu.open && !menu.contains(event.target)) menu.open = false
  }
})

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  for (const menu of menus) {
    if (!menu.open) continue
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
