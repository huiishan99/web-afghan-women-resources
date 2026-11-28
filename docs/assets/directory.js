(() => {
  const search = document.querySelector('#resource-search')
  const clear = document.querySelector('[data-clear]')
  const reset = document.querySelector('[data-reset]')
  const empty = document.querySelector('[data-empty]')
  const status = document.querySelector('[role="status"]')
  const filters = [...document.querySelectorAll('[data-filter]')]
  const groups = [...document.querySelectorAll('[data-category]')].map(section => ({
    section,
    cards: [...section.querySelectorAll('[data-search]')].map(element => ({
      element,
      text: normalize(element.dataset.search),
    })),
  }))
  const total = groups.reduce((sum, group) => sum + group.cards.length, 0)
  let category = 'all'

  for (const element of document.querySelectorAll('[data-controls]')) element.hidden = false
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      category = filter.dataset.filter
      update()
    })
  }
  search.addEventListener('input', update)
  clear.addEventListener('click', () => {
    search.value = ''
    update()
    search.focus()
  })
  reset.addEventListener('click', () => {
    search.value = ''
    category = 'all'
    update()
    search.focus()
  })
  document.querySelector('.secondary-action').addEventListener('click', () => {
    if (category !== 'all' || search.value !== '') {
      search.value = ''
      category = 'all'
      update()
    }
  })
  update()

  function update() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean)
    let visible = 0
    for (const { section, cards } of groups) {
      const categoryMatches = category === 'all' || category === section.dataset.category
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
    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(filter.dataset.filter === category))
    }
    clear.hidden = search.value === ''
    empty.hidden = visible !== 0
    status.textContent = status.dataset.format.replace('{shown}', visible).replace('{total}', total)
  }

  function normalize(text) {
    return text.normalize('NFKC').toLowerCase()
  }
})()
