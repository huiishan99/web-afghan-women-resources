import { readFile } from 'node:fs/promises'

const groups = ['apply', 'learn', 'help', 'watch']
const details = ['eligibility', 'materials', 'cost', 'timing']
const fields = ['title', 'summary', ...details, 'action']
const labelFields = [...groups, ...details, 'navigation', 'checked', 'source', 'privacy']

export async function loadProjects(locales) {
  const [entries, labels] = await Promise.all(['projects', 'project-labels'].map(async file =>
    JSON.parse(await readFile(new URL(`../data/guides/${file}.json`, import.meta.url), 'utf8')),
  ))
  const requireText = (value, field) => {
    if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing project text: ${field}`)
  }
  const checkUrl = href => {
    const url = new URL(href)
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error(`Invalid project URL: ${href}`)
  }
  for (const locale of locales) {
    for (const key of labelFields) requireText(labels[locale]?.[key], `${locale}.${key}`)
  }
  const ids = new Set()
  for (const entry of entries) {
    const { id, status, checked, href, source } = entry
    if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id)) {
      throw new Error(`Invalid or duplicate project ID: ${id}`)
    }
    ids.add(id)
    if (!groups.includes(status)) throw new Error(`Invalid project status: ${id}`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checked) || new Date(checked).toISOString().slice(0, 10) !== checked) {
      throw new Error(`Invalid source review date: ${id}`)
    }
    checkUrl(href)
    checkUrl(source)
    for (const [locale, url] of Object.entries(entry.localizedUrls ?? {})) {
      if (!locales.includes(locale)) throw new Error(`Invalid project link locale: ${id}.${locale}`)
      checkUrl(url)
    }
    for (const locale of locales) {
      for (const field of fields) requireText(entry[locale]?.[field], `${id}.${locale}.${field}`)
    }
    if (entry.extra !== undefined && !Array.isArray(entry.extra)) throw new Error(`Invalid project links: ${id}`)
    for (const link of entry.extra ?? []) {
      checkUrl(link.href)
      for (const locale of locales) requireText(link[locale], `${id}.${locale}.link`)
    }
  }
  return { entries, labels }
}

export function renderProjects(projects, locale, language, html) {
  const labels = projects.labels[locale]
  const formatDate = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'UTC', calendar: 'gregory' })
  const sections = groups.map(id => [id, projects.entries.filter(entry => entry.status === id)]).filter(([, entries]) => entries.length)
  const external = (href, label, className) =>
    `<a${className ? ` class="${className}"` : ''} href="${html(href)}" rel="noreferrer">${html(label)}</a>`
  const renderEntry = entry => {
    const copy = entry[locale]
    const id = `project-${entry.id}`
    const links = (entry.extra ?? []).map(link => external(link.href, link[locale])).join('\n              ')
    const href = entry.localizedUrls?.[locale] ?? entry.href
    const source = href === entry.source ? '' : ` · ${external(entry.source, labels.source)}`
    return `<article class="project-card" id="${id}" aria-labelledby="${id}-title" tabindex="-1">
          <h3 id="${id}-title">${html(copy.title)}</h3>
          <p>${html(copy.summary)}</p>
          <dl class="project-details">
            ${details.map(key => `<div><dt>${html(labels[key])}</dt><dd>${html(copy[key])}</dd></div>`).join('\n            ')}
          </dl>
          <div class="project-actions">
            ${external(href, copy.action, 'project-action')}${links ? `\n            <div class="guide-card-links">\n              ${links}\n            </div>` : ''}
          </div>
          <p class="guide-source-checked">${html(labels.checked)} · <time datetime="${entry.checked}">${html(formatDate.format(new Date(entry.checked)))}</time>${source}</p>
        </article>`
  }
  return `<div class="shell project-index">
      <nav class="guide-nav" aria-label="${html(labels.navigation)}">${sections.map(([id]) => `<a href="#projects-${id}">${html(labels[id])}</a>`).join(' ')}</nav>
      <p class="guide-advice">${html(labels.privacy)}</p>
    </div>
    ${sections.map(([id, entries]) => `<section class="shell guide-section" id="projects-${id}" aria-labelledby="projects-${id}-title" tabindex="-1">
      <h2 id="projects-${id}-title">${html(labels[id])}</h2>
      <div class="project-grid">
        ${entries.map(renderEntry).join('\n        ')}
      </div>
    </section>`).join('\n    ')}`
}
