(() => {
  const search = document.querySelector('#resource-search')
  const clear = document.querySelector('[data-clear]')
  const reset = document.querySelector('[data-reset]')
  const empty = document.querySelector('[data-empty]')
  const status = document.querySelector('[role="status"]')
  const allFragment = '#directory'
  const picker = document.querySelector('.category-picker')
  const selectedCategory = picker?.querySelector('[data-selected-category]')
  const wideLayout = window.matchMedia('(min-width: 52.01rem)')
  const categoryLinks = [...document.querySelectorAll('[data-category-link]')]
  const categoryFragments = new Set(categoryLinks.map(link => link.hash))
  const languageLinks = [...document.querySelectorAll('.language-switch a')].map(link => ({
    link,
    href: link.getAttribute('href'),
  }))
  const formatCount = new Intl.NumberFormat(document.documentElement.lang)
  const groups = [...document.querySelectorAll('[data-category]')].map(section => ({
    section,
    cards: [...section.querySelectorAll('[data-search]')].map(element => ({
      element,
      text: normalize(element.dataset.search),
    })),
  }))
  const total = groups.reduce((sum, group) => sum + group.cards.length, 0)
  let activeFragment = allFragment
  let currentFragment

  if (picker) {
    picker.open = wideLayout.matches
    wideLayout.addEventListener('change', event => { picker.open = event.matches })
  }
  for (const element of document.querySelectorAll('[data-controls]')) element.hidden = false
  search.addEventListener('input', update)
  clear.addEventListener('click', () => {
    search.value = ''
    update()
    search.focus()
  })
  reset.addEventListener('click', () => {
    selectCategory(categoryLinks.length ? allFragment : location.hash)
    search.focus()
  })
  for (const link of categoryLinks) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      selectCategory(link.hash)
      if (picker && !wideLayout.matches) {
        picker.open = false
        picker.querySelector('summary').focus()
      }
    })
  }
  window.addEventListener('popstate', syncLocation)
  window.addEventListener('hashchange', syncLocation)
  syncLocation()

  function selectCategory(fragment) {
    if (fragment !== location.hash) history.pushState(null, '', fragment)
    resetSearch()
  }

  function syncLocation() {
    if (currentFragment !== location.hash) resetSearch()
  }

  function resetSearch() {
    search.value = ''
    currentFragment = location.hash
    activeFragment = categoryFragments.has(currentFragment) ? currentFragment : allFragment
    for (const link of categoryLinks) {
      if (link.hash === activeFragment) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    }
    if (selectedCategory) {
      selectedCategory.textContent = activeFragment === allFragment ? ''
        : categoryLinks.find(link => link.hash === activeFragment).textContent
    }
    const resource = currentFragment.startsWith('#resource-') &&
      document.getElementById(currentFragment.slice(1))?.matches('[data-search]')
    const languageFragment = categoryFragments.has(currentFragment) || resource ? currentFragment : ''
    for (const { link, href } of languageLinks) link.setAttribute('href', href + languageFragment)
    update()
  }

  function update() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean)
    let visible = 0
    for (const { section, cards } of groups) {
      const categoryMatches = activeFragment === allFragment || activeFragment === `#${section.id}`
      let sectionMatches = false
      for (const { element, text } of cards) {
        const matches = categoryMatches && terms.every(term => text.includes(term))
        element.hidden = !matches
        if (matches) {
          visible += 1
          sectionMatches = true
        }
      }
      section.hidden = !sectionMatches
    }
    clear.hidden = search.value === ''
    empty.hidden = visible !== 0
    status.textContent = status.dataset.format.replace('{shown}', formatCount.format(visible))
      .replace('{total}', formatCount.format(total))
  }

  function normalize(text) {
    return text.normalize('NFKC').toLowerCase()
      .replace(/[\u0660-\u0669]/g, digit => String(digit.charCodeAt(0) - 0x0660))
      .replace(/[\u06f0-\u06f9]/g, digit => String(digit.charCodeAt(0) - 0x06f0))
      .replaceAll('ي', 'ی').replaceAll('ك', 'ک')
  }
})()
