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
    'situationFigures', 'reporting', 'moreNews', 'moreArchives', 'rightsHeadline', 'topics', 'timelineShort',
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
  for (const item of crisis) requireText(...localeIds.map(locale => item.citation?.[locale]))
  if (crisis.filter(item => item.featured === true).length !== 3) throw new Error('Homepage requires three nationwide indicators')
  if (crisis.filter(item => item.spotlight === true).length !== 1) throw new Error('Situation report requires one lead indicator')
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

export function renderGuides(guides, locale, language, route, linkTo, html, site, categoryName, heading) {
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
  const actionCard = (title, summary, href, label, item, heading) => {
    const related = (item.links ?? []).map(supporting =>
      link(supporting.localizedUrls?.[locale] ?? supporting.href, supporting[locale]))
    const actions = [link(href, label), ...related].join('\n            ')
    const anchor = item.id ? ` id="${html(item.id)}" tabindex="-1"` : ''
    const checked = item.checked ? `\n          <p class="guide-source-checked">${html(labels.sourceChecked)} · ${date(item.checked)}</p>` : ''
    return `<li class="guide-card"${anchor}>
          <${heading}>${html(title)}</${heading}>
          <p>${html(summary)}</p>
          <div class="guide-card-links">
            ${actions}
          </div>${checked}
        </li>`
  }
  const actionCards = (entries, heading) => `<ul class="guide-grid">
        ${entries.map(item => {
      const [title, summary, label] = item[locale]
      return actionCard(title, summary, item.localizedUrls?.[locale] ?? item.href, label, item, heading)
    }).join('\n        ')}
      </ul>`
  const renderActionSection = id => {
    const entries = paths[id]
    const shortcuts = id === 'asylum' ? entries.map(item => [item.id, item[locale][0]])
      : id === 'pathways' ? pathwayGroups.map(group => [group, labels[group]]) : []
    const jumpLinks = shortcuts.length ? `\n      <nav class="guide-nav" aria-labelledby="${id}-heading">${shortcuts.map(([target, label]) =>
      `<a href="#${html(target)}">${html(label)}</a>`).join(' ')}</nav>` : ''
    const firstSection = id === 'safety' || id === 'support'
    const titleTag = firstSection ? 'h1' : 'h2'
    const cards = id === 'pathways' ? pathwayGroups.map(group => `<section class="guide-subsection" id="${group}" tabindex="-1" aria-labelledby="${group}-heading">
        <h3 id="${group}-heading">${html(labels[group])}</h3>
        ${actionCards(entries.filter(item => item.group === group), 'h4')}
      </section>`).join('\n      ') : actionCards(entries, firstSection ? 'h2' : 'h3')
    const otherRoutes = id === 'safety' ? `<nav class="evidence-contents" aria-label="${html(labels.navigation)}">
        ${link('#asylum', labels.asylum)} ${link('#pathways', labels.pathways)} ${link('#projects', site.projects)}
      </nav>` : ''
    const moreSupport = id === 'support' ? `<nav class="evidence-contents support-directory" aria-label="${html(site.resources)}">
        <strong>${html(site.resources)}</strong>
        ${['donate', 'volunteer', 'advocacy'].map(category => link(`#${category}`, categoryName(category))).join(' ')}
      </nav>` : ''
    return `<section class="guide-section shell action-section" id="${id}" tabindex="-1" aria-labelledby="${id}-heading">
      <${titleTag} id="${id}-heading">${heading(labels[id])}</${titleTag}>
      ${otherRoutes}
      <p class="${id === 'support' ? 'guide-intro' : 'guide-advice'}">${html(labels[`${id}Lead`])}</p>${jumpLinks}
      ${cards}
      ${moreSupport}
    </section>`
  }
  if (route === 'safety') return ['safety', 'asylum', 'pathways'].map(renderActionSection).join('\n    ')
  if (route === 'support') return renderActionSection('support')
  const statValue = item => html(locale === 'zh' ? item.zhValue ?? item.value : item.value)
  const statCard = (item, compact = false) => {
    const [name, note] = item[locale]
    return `<li class="rights-stat">
          <bdi class="stat-value">${statValue(item)}</bdi>
          <strong class="stat-label">${html(name)}</strong>
          ${compact ? '' : `<p>${html(note)}</p>`}
          <a class="stat-citation" href="${html(item.url)}" rel="noreferrer">${html(item.citation[locale])}</a>
        </li>`
  }
  if (route === 'home') return `<ul class="rights-stats">${crisis.filter(item => item.featured).map(item => statCard(item, true)).join('\n        ')}</ul>`
  const reviewed = `<p class="report-date"><strong>${html(site[route])}</strong><span>${html(labels.reviewed)} · ${date(rights.date)}</span></p>`
  if (route === 'situation') {
    const headlineStat = crisis.find(item => item.spotlight)
    const [name, note] = headlineStat[locale]
    const monitoring = rights.monitoring.map(item => {
      const [title, summary, source] = item[locale]
      return `<li><h3>${html(title)}</h3><div><p>${html(summary)}</p>${link(item.url, source)}</div></li>`
    }).join('\n        ')
    return `<article class="shell situation-report" id="situation" aria-labelledby="situation-heading" tabindex="-1">
      <header class="report-opening">
        <div class="report-lede">
          ${reviewed}
          <h1 id="situation-heading">${heading(labels.situation)}</h1>
          <p>${html(labels.situationLead)}</p>
        </div>
        <div class="lead-indicator">
          <bdi class="stat-value">${statValue(headlineStat)}</bdi>
          <strong class="stat-label">${html(name)}</strong>
          <p>${html(note)}</p>
          <a class="stat-citation" href="${html(headlineStat.url)}" rel="noreferrer">${html(headlineStat.citation[locale])}</a>
        </div>
      </header>
      <section class="report-section" aria-labelledby="national-figures">
        <h2 id="national-figures">${html(labels.situationFigures)}</h2>
        <ul class="rights-stats overview-stats">${crisis.filter(item => !item.spotlight).map(item => statCard(item)).join('\n        ')}</ul>
      </section>
      <section class="report-section" aria-labelledby="reporting">
        <h2 id="reporting">${html(labels.reporting)}</h2>
        <ul class="report-list">${monitoring}</ul>
        <nav class="evidence-contents" aria-label="${html(site.resources)}">
          ${link('#news', labels.moreNews)} ${link('#information', labels.moreArchives)} ${link('#timeline', labels.seeRights)}
        </nav>
      </section>
    </article>`
  }
  if (route !== 'rights') return ''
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
  const caseStats = rights.caseStats.map(item => {
    const [name, note] = item[locale]
    return `<li class="rights-stat">
          <bdi class="stat-value">${statValue(item)}</bdi>
          ${link(item.url, name)}
          <p>${html(note)}</p>
        </li>`
  }).join('\n        ')
  return `<header class="shell rights-opening" id="rights" tabindex="-1">
      ${reviewed}
      <h1 id="rights-heading">${heading(labels.rightsHeadline)}</h1>
      <p class="rights-lead">${html(labels.timelineLead)}</p>
      <nav class="evidence-contents evidence-links" aria-label="${html(labels.topics)}">
        ${link('#timeline', labels.timelineShort)}
        ${rightsTopics.map(id => link(`#${id}`, labels[`${id}Short`])).join('\n        ')}
        ${link('#case-counts', labels.caseCounts)}
      </nav>
    </header>
    <section class="guide-section shell chronology" id="timeline" tabindex="-1" aria-labelledby="timeline-heading">
      <h2 id="timeline-heading" class="sr-only">${html(labels.timelineShort)}</h2>
      <ol class="policy-timeline">
        ${timeline}
      </ol>
    </section>
    ${evidenceSections}
    <section class="evidence-section guide-section shell" id="case-counts" tabindex="-1" aria-labelledby="case-counts-heading">
      <h2 id="case-counts-heading">${html(labels.caseCounts)}</h2>
      <p class="guide-intro">${html(labels.caseCountsLead)}</p>
      <ul class="rights-stats case-stats">
          ${caseStats}
      </ul>
    </section>
    <section class="guide-section shell rights-accountability" aria-labelledby="accountability-heading">
      <h2 id="accountability-heading">${html(labels.rights)}</h2>
      <p class="rights-lead">${html(labels.rightsLead)}</p>
      <p class="rights-lead">${html(labels.accountability)}</p>
      <div class="guide-links">${link(rights.accountabilityUrl, labels.accountabilitySource)} ${link(rights.advocateUrl, labels.advocateSource)} ${link(rights.rightsUrl, labels.treaty)} ${link('#situation', labels.nationalOverview)}</div>
    </section>`
}
