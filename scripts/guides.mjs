import { readFile } from 'node:fs/promises'

const guideFiles = new URL('../data/guides/', import.meta.url)
const actionSections = ['safety', 'asylum', 'support']
const guideAnchors = ['rights', 'timeline', 'situation', ...actionSections]

export async function loadGuides(locales, anchors) {
  const [labels, rights, paths] = await Promise.all(['labels', 'rights', 'paths'].map(async name =>
    JSON.parse(await readFile(new URL(`${name}.json`, guideFiles), 'utf8')),
  ))
  const allAnchors = new Set([...anchors, ...guideAnchors])
  const localeIds = Object.keys(locales)
  const requiredLabels = ['navigation', 'rights', 'shortRights', 'rightsLead', 'treaty', 'safety', 'safetyLead', 'asylum', 'asylumLead', 'support', 'shortSupport', 'timeline', 'timelineLead', 'situation', 'situationLead', 'reviewed', 'seeRights']
  const requireText = (...values) => {
    if (values.some(value => typeof value !== 'string' || !value.trim())) {
      throw new Error('Guide contains missing text')
    }
  }
  const checkCopy = (item, size, context) => {
    for (const locale of localeIds) {
      if (!Array.isArray(item[locale]) || item[locale].length !== size) {
        throw new Error(`Missing ${locale} copy in ${context}`)
      }
      requireText(...item[locale])
    }
  }
  const checkLink = (href, internal = false) => {
    requireText(href)
    if (internal && href.startsWith('#') && allAnchors.has(href.slice(1))) return
    const url = new URL(href)
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error(`Invalid guide link: ${href}`)
  }
  const checkDate = date => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date).toISOString().slice(0, 10) !== date) {
      throw new Error(`Invalid guide date: ${date}`)
    }
  }

  for (const locale of localeIds) requireText(...requiredLabels.map(key => labels[locale]?.[key]))
  checkLink(rights.rightsUrl)
  checkDate(rights.date)
  for (const [key, size] of [['stats', 2], ['timeline', 3], ['monitoring', 3]]) {
    if (!Array.isArray(rights[key]) || rights[key].length === 0) throw new Error(`Guide requires ${key}`)
    for (const item of rights[key]) {
      checkLink(item.url)
      checkCopy(item, size, key)
    }
  }
  for (const item of rights.stats) requireText(item.value)
  let previousDate = ''
  for (const { date } of rights.timeline) {
    checkDate(date)
    if (date < previousDate || date > rights.date) throw new Error(`Timeline date out of order: ${date}`)
    previousDate = date
  }
  for (const section of actionSections) {
    if (!Array.isArray(paths[section]) || paths[section].length === 0) throw new Error(`Guide requires ${section}`)
    for (const item of paths[section]) {
      checkLink(item.href, true)
      checkCopy(item, 3, section)
      for (const [locale, destination] of Object.entries(item.localizedUrls ?? {})) {
        checkLink(destination)
        if (!localeIds.includes(locale) || new URL(destination).origin !== new URL(item.href).origin) {
          throw new Error(`Invalid ${locale} guide alternate for ${item.href}`)
        }
      }
    }
  }
  return { labels, rights, paths }
}

export function renderGuideNav(guides, locale, html) {
  const { navigation, shortRights, asylum, shortSupport, situation } = guides.labels[locale]
  return `<nav class="guide-nav" aria-label="${html(navigation)}">
          <a href="#asylum">${html(asylum)}</a>
          <a href="#rights">${html(shortRights)}</a>
          <a href="#situation">${html(situation)}</a>
          <a href="#support">${html(shortSupport)}</a>
        </nav>`
}

export function renderGuides(guides, locale, language, html) {
  const { rights, paths } = guides
  const labels = guides.labels[locale]
  const formatter = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'UTC', calendar: 'gregory' })
  const date = value => `<time datetime="${value}">${html(formatter.format(new Date(value)))}</time>`
  const link = (href, label) => href.startsWith('#')
    ? `<a href="${html(href)}" data-category-jump>${html(label)}</a>`
    : `<a href="${html(href)}" rel="noreferrer">${html(label)}</a>`
  const actionCard = (title, summary, href, label) => `<li class="guide-card">
          <h3>${html(title)}</h3>
          <p>${html(summary)}</p>
          ${link(href, label)}
        </li>`
  const actions = actionSections.map(id => {
    const lead = labels[`${id}Lead`]
    const cards = paths[id].map(item => {
      const [title, summary, label] = item[locale]
      return actionCard(title, summary, item.localizedUrls?.[locale] ?? item.href, label)
    }).join('\n        ')
    return `<section class="guide-section shell" id="${id}" tabindex="-1" aria-labelledby="${id}-heading">
      <h2 id="${id}-heading">${html(labels[id])}</h2>${lead ? `\n      <p class="guide-advice">${html(lead)}</p>` : ''}
      <ul class="guide-grid">
        ${cards}
      </ul>
    </section>`
  }).join('\n    ')
  const stats = rights.stats.map(item => {
    const [name, note] = item[locale]
    return `<li class="rights-stat">
          <bdi class="stat-value">${html(item.value)}</bdi>
          ${link(item.url, name)}
          <p>${html(note)}</p>
        </li>`
  }).join('\n        ')
  const timeline = rights.timeline.map(item => {
    const [title, impact, source] = item[locale]
    return `<li>
          ${date(item.date)}
          <div>
            <h3>${html(title)}</h3>
            <p>${html(impact)}</p>
            ${link(item.url, source)}
          </div>
        </li>`
  }).join('\n        ')
  const monitoring = rights.monitoring.map(item => {
    const [title, summary, source] = item[locale]
    return actionCard(title, summary, item.url, source)
  }).join('\n        ')
  return `${actions}
    <section class="rights-band" id="rights" tabindex="-1" aria-labelledby="rights-heading">
      <div class="shell guide-section">
        <h2 id="rights-heading">${html(labels.rights)}</h2>
        <p class="rights-lead">${html(labels.rightsLead)}</p>
        <p class="guide-links">${link(rights.rightsUrl, labels.treaty)} ${link('#timeline', labels.seeRights)}</p>
        <ul class="rights-stats">
          ${stats}
        </ul>
        <p class="guide-review">${html(labels.reviewed)} · ${date(rights.date)}</p>
      </div>
    </section>
    <section class="guide-section shell" id="timeline" tabindex="-1" aria-labelledby="timeline-heading">
      <h2 id="timeline-heading">${html(labels.timeline)}</h2>
      <p class="guide-intro">${html(labels.timelineLead)}</p>
      <ol class="policy-timeline">
        ${timeline}
      </ol>
    </section>
    <section class="guide-section shell" id="situation" tabindex="-1" aria-labelledby="situation-heading">
      <h2 id="situation-heading">${html(labels.situation)}</h2>
      <p class="guide-intro">${html(labels.situationLead)}</p>
      <ul class="guide-grid">
        ${monitoring}
      </ul>
    </section>`
}
