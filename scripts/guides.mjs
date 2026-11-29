import { readFile } from 'node:fs/promises'

const guideFiles = new URL('../data/guides/', import.meta.url)
const actionSections = ['safety', 'asylum', 'pathways', 'support']
const pathwayGroups = ['family-and-work', 'destination-programmes', 'study-pathways']
const rightsTopics = ['punishment', 'names']
const eventKinds = ['order', 'law', 'announcement', 'enforcement', 'justice']
const guideAnchors = ['rights', 'timeline', 'situation', 'case-counts', ...rightsTopics, ...actionSections]

export async function loadGuides(locales, anchors) {
  const [labels, rights, legacyPaths, pathways, crisis, punishment, names] = await Promise.all(['labels', 'rights', 'paths', 'pathways', 'crisis', ...rightsTopics].map(async name =>
    JSON.parse(await readFile(new URL(`${name}.json`, guideFiles), 'utf8')),
  ))
  const paths = { ...legacyPaths, pathways }
  const allAnchors = new Set([...anchors, ...guideAnchors])
  const safetyAnchors = new Set(['safety', 'asylum', 'pathways', ...pathwayGroups])
  for (const section of actionSections) {
    if (!Array.isArray(paths[section]) || paths[section].length === 0) throw new Error(`Guide requires ${section}`)
  }
  for (const id of pathwayGroups) {
    if (allAnchors.has(id)) throw new Error(`Duplicate pathway group ID: ${id}`)
    allAnchors.add(id)
  }
  for (const section of ['asylum', 'pathways']) {
    for (const { id } of paths[section]) {
      if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || allAnchors.has(id)) {
        throw new Error(`Invalid or duplicate ${section} card ID: ${id}`)
      }
      allAnchors.add(id)
      safetyAnchors.add(id)
    }
  }
  const localeIds = Object.keys(locales)
  const requiredLabels = ['navigation', 'rights', 'shortRights', 'rightsLead', 'treaty', 'safety', 'safetyLead', 'asylum', 'asylumLead', 'support', 'shortSupport', 'timeline', 'timelineLead', 'situation', 'situationLead', 'reviewed', 'seeRights', ...eventKinds,
    'pathways', 'pathwaysLead', 'sourceChecked', ...pathwayGroups,
    'nationalOverview', 'caseCounts', 'caseCountsLead', 'accountability', 'accountabilitySource', 'advocateSource', 'supportLead',
    ...rightsTopics.flatMap(id => [id, `${id}Lead`, `${id}Short`]),
  ]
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
  const checkActionLink = item => {
    checkLink(item.href, true)
    for (const [locale, destination] of Object.entries(item.localizedUrls ?? {})) {
      checkLink(destination)
      if (!localeIds.includes(locale) || item.href.startsWith('#') || new URL(destination).origin !== new URL(item.href).origin) {
        throw new Error(`Invalid ${locale} guide alternate for ${item.href}`)
      }
    }
  }

  for (const locale of localeIds) requireText(...requiredLabels.map(key => labels[locale]?.[key]))
  checkLink(rights.rightsUrl)
  checkLink(rights.accountabilityUrl)
  checkLink(rights.advocateUrl)
  checkDate(rights.date)
  const dossiers = { punishment, names }
  const lists = { ...rights, ...dossiers, crisis }
  for (const [key, size] of [['crisis', 2], ['caseStats', 2], ['timeline', 4], ['monitoring', 3], ...rightsTopics.map(id => [id, 3])]) {
    if (!Array.isArray(lists[key]) || lists[key].length === 0) throw new Error(`Guide requires ${key}`)
    for (const item of lists[key]) {
      checkLink(item.url)
      checkCopy(item, size, key)
    }
  }
  for (const item of [...crisis, ...rights.caseStats]) requireText(item.value, item.zhValue ?? item.value)
  if (crisis.filter(item => item.featured === true).length !== 3) throw new Error('Homepage requires three nationwide indicators')
  let previousDate = ''
  for (const { date, kind, precision, extra } of rights.timeline) {
    checkDate(date)
    if (date < previousDate || date > rights.date) throw new Error(`Timeline date out of order: ${date}`)
    if (!eventKinds.includes(kind)) throw new Error(`Unknown timeline event kind on ${date}: ${kind}`)
    if (precision !== undefined && (precision !== 'month' || !date.endsWith('-01'))) {
      throw new Error(`Invalid date precision on ${date}`)
    }
    if (extra) {
      checkLink(extra.url)
      requireText(...localeIds.map(locale => extra[locale]))
    }
    previousDate = date
  }
  for (const section of actionSections) {
    for (const item of paths[section]) {
      checkActionLink(item)
      checkCopy(item, 3, section)
      if (section === 'pathways' && !pathwayGroups.includes(item.group)) {
        throw new Error(`Unknown pathway group for ${item.id}`)
      }
      if (section === 'asylum' || section === 'pathways' || item.checked !== undefined) {
        checkDate(item.checked)
      }
      if (item.links !== undefined && !Array.isArray(item.links)) {
        throw new Error(`Invalid supporting links for ${item.href}`)
      }
      for (const supporting of item.links ?? []) {
        checkActionLink(supporting)
        requireText(...localeIds.map(locale => supporting[locale]))
      }
    }
  }
  for (const group of pathwayGroups) {
    if (!paths.pathways.some(item => item.group === group)) throw new Error(`Guide requires pathway group: ${group}`)
  }
  return { labels, rights, paths, dossiers, crisis, safetyAnchors }
}

export function renderGuides(guides, locale, language, route, linkTo, html) {
  const { rights, paths, dossiers, crisis } = guides
  const labels = guides.labels[locale]
  const formatter = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'UTC', calendar: 'gregory' })
  const monthFormatter = new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric', timeZone: 'UTC', calendar: 'gregory' })
  const date = (value, precision) => precision === 'month'
    ? `<time datetime="${value.slice(0, 7)}">${html(monthFormatter.format(new Date(value)))}</time>`
    : `<time datetime="${value}">${html(formatter.format(new Date(value)))}</time>`
  const link = (href, label) => href.startsWith('#')
    ? `<a href="${html(linkTo(href.slice(1)))}">${html(label)}</a>`
    : `<a href="${html(href)}" rel="noreferrer">${html(label)}</a>`
  const actionCard = (title, summary, href, label, item = {}) => {
    const related = (item.links ?? []).map(supporting =>
      link(supporting.localizedUrls?.[locale] ?? supporting.href, supporting[locale]))
    const actions = [link(href, label), ...related].join('\n            ')
    const anchor = item.id ? ` id="${html(item.id)}" tabindex="-1"` : ''
    const heading = item.group ? 'h4' : 'h3'
    const checked = item.checked ? `\n          <p class="guide-source-checked">${html(labels.sourceChecked)} · ${date(item.checked)}</p>` : ''
    return `<li class="guide-card"${anchor}>
          <${heading}>${html(title)}</${heading}>
          <p>${html(summary)}</p>
          <div class="guide-card-links">
            ${actions}
          </div>${checked}
        </li>`
  }
  const actionCards = entries => `<ul class="guide-grid">
        ${entries.map(item => {
      const [title, summary, label] = item[locale]
      return actionCard(title, summary, item.localizedUrls?.[locale] ?? item.href, label, item)
    }).join('\n        ')}
      </ul>`
  const actions = Object.fromEntries(actionSections.map(id => {
    const entries = paths[id]
    const shortcuts = id === 'asylum' ? entries.map(item => [item.id, item[locale][0]])
      : id === 'pathways' ? pathwayGroups.map(group => [group, labels[group]]) : []
    const jumpLinks = shortcuts.length ? `\n      <nav class="guide-nav" aria-labelledby="${id}-heading">${shortcuts.map(([target, label]) =>
      `<a href="#${html(target)}">${html(label)}</a>`).join(' ')}</nav>` : ''
    const cards = id === 'pathways' ? pathwayGroups.map(group => `<section class="guide-subsection" id="${group}" tabindex="-1" aria-labelledby="${group}-heading">
        <h3 id="${group}-heading">${html(labels[group])}</h3>
        ${actionCards(entries.filter(item => item.group === group))}
      </section>`).join('\n      ') : actionCards(entries)
    return [id, `<section class="guide-section shell" id="${id}" tabindex="-1" aria-labelledby="${id}-heading">
      <h2 id="${id}-heading">${html(labels[id])}</h2>
      <p class="${id === 'support' ? 'guide-intro' : 'guide-advice'}">${html(labels[`${id}Lead`])}</p>${jumpLinks}
      ${cards}
    </section>`]
  }))
  const statCards = records => records.map(item => {
    const [name, note] = item[locale]
    const value = locale === 'zh' ? item.zhValue ?? item.value : item.value
    return `<li class="rights-stat">
          <bdi class="stat-value">${html(value)}</bdi>
          ${link(item.url, name)}
          <p>${html(note)}</p>
        </li>`
  }).join('\n        ')
  const timeline = rights.timeline.map(item => {
    const [title, rule, source, impact] = item[locale]
    return `<li data-kind="${item.kind}">
          <div class="policy-meta">${date(item.date, item.precision)} <span>${html(labels[item.kind])}</span></div>
          <div>
            <h3>${html(title)}</h3>
            <p class="policy-impact">${html(impact)}</p>
            <p class="policy-rule">${html(rule)}</p>
            <p class="policy-sources">${link(item.url, source)}${item.extra ? ` ${link(item.extra.url, item.extra[locale])}` : ''}</p>
          </div>
        </li>`
  }).join('\n        ')
  const monitoring = rights.monitoring.map(item => {
    const [title, summary, source] = item[locale]
    return actionCard(title, summary, item.url, source)
  }).join('\n        ')
  const statList = `<ul class="rights-stats${route === 'home' ? '' : ' overview-stats'}">
          ${statCards(route === 'home' ? crisis.filter(item => item.featured) : crisis)}
        </ul>
        <p class="guide-review">${html(labels.reviewed)} · ${date(rights.date)}</p>`
  const rightsLinks = `<nav class="evidence-links" aria-label="${html(labels.navigation)}">
        ${link('#timeline', labels.seeRights)}
        ${rightsTopics.map(id => link(`#${id}`, labels[`${id}Short`])).join('\n        ')}
        ${link(route === 'home' ? '#situation' : '#case-counts', route === 'home' ? labels.nationalOverview : labels.caseCounts)}
      </nav>`
  const evidenceSections = rightsTopics.map(id => {
    const rows = dossiers[id].map(item => {
      const [title, summary, source] = item[locale]
      return `<li>
          <h3>${html(title)}</h3>
          <p>${html(summary)}</p>
          ${link(item.url, source)}
        </li>`
    }).join('\n        ')
    return `<section class="evidence-section guide-section shell" id="${id}" tabindex="-1" aria-labelledby="${id}-heading">
      <h2 id="${id}-heading">${html(labels[id])}</h2>
      <p class="guide-intro">${html(labels[`${id}Lead`])}</p>
      <ul class="evidence-records">
        ${rows}
      </ul>
    </section>`
  }).join('\n    ')
  const rightsSection = `<section class="rights-band" id="rights" tabindex="-1" aria-labelledby="rights-heading">
      <div class="shell guide-section">
        <h2 id="rights-heading">${html(labels.rights)}</h2>
        <p class="rights-lead">${html(labels.rightsLead)}</p>
        <p class="rights-lead">${html(labels.accountability)}</p>
        <p class="guide-links">${link(rights.accountabilityUrl, labels.accountabilitySource)} ${link(rights.advocateUrl, labels.advocateSource)} ${link(rights.rightsUrl, labels.treaty)}</p>
        ${rightsLinks}
        <h3 class="overview-heading">${html(labels.nationalOverview)}</h3>
        ${statList}
      </div>
    </section>
    <section class="guide-section shell" id="timeline" tabindex="-1" aria-labelledby="timeline-heading">
      <h2 id="timeline-heading">${html(labels.timeline)}</h2>
      <p class="guide-intro">${html(labels.timelineLead)}</p>
      <ol class="policy-timeline">
        ${timeline}
      </ol>
    </section>
    ${evidenceSections}
    <section class="evidence-section guide-section shell" id="case-counts" tabindex="-1" aria-labelledby="case-counts-heading">
      <h2 id="case-counts-heading">${html(labels.caseCounts)}</h2>
      <p class="guide-intro">${html(labels.caseCountsLead)}</p>
      <ul class="rights-stats case-stats">
          ${statCards(rights.caseStats)}
      </ul>
    </section>`
  const situationSection = `<section class="guide-section shell" id="situation" tabindex="-1" aria-labelledby="situation-heading">
      <h2 id="situation-heading">${html(labels.situation)}</h2>
      <p class="guide-intro">${html(labels.situationLead)}</p>
      ${statList}
      <ul class="guide-grid">
        ${monitoring}
      </ul>
    </section>`
  return {
    home: `${statList}\n      ${rightsLinks}`,
    safety: `${actions.safety}\n    ${actions.asylum}\n    ${actions.pathways}`,
    rights: rightsSection,
    situation: situationSection,
    support: actions.support,
  }[route] ?? ''
}
