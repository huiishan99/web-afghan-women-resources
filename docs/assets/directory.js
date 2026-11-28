(() => {
  const search = document.querySelector('#resource-search')
  const clear = document.querySelector('[data-clear]')
  const reset = document.querySelector('[data-reset]')
  const empty = document.querySelector('[data-empty]')
  const status = document.querySelector('[role="status"]')
  const filter = document.querySelector('#category-filter')
  const formatCount = new Intl.NumberFormat(document.documentElement.lang)
  const groups = [...document.querySelectorAll('[data-category]')].map(section => ({
    section,
    cards: [...section.querySelectorAll('[data-search]')].map(element => ({
      element,
      text: normalize(element.dataset.search),
    })),
  }))
  const total = groups.reduce((sum, group) => sum + group.cards.length, 0)

  for (const element of document.querySelectorAll('[data-controls]')) element.hidden = false
  filter.addEventListener('change', update)
  search.addEventListener('input', update)
  clear.addEventListener('click', () => {
    search.value = ''
    update()
    search.focus()
  })
  reset.addEventListener('click', () => {
    resetFilters()
    search.focus()
  })
  for (const link of document.querySelectorAll('[data-category-jump]')) {
    link.addEventListener('click', resetFilters)
  }
  update()

  function resetFilters() {
    search.value = ''
    filter.value = 'all'
    update()
  }

  function update() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean)
    let visible = 0
    for (const { section, cards } of groups) {
      const categoryMatches = filter.value === 'all' || filter.value === section.dataset.category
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
