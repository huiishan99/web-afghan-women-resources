import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { loadGuides, renderGuideNav, renderGuides } from './guides.mjs'

const root = new URL('../', import.meta.url)
const baseUrl = 'https://huiishan99.github.io/web-afghan-women-resources/'
const repoUrl = 'https://github.com/huiishan99/web-afghan-women-resources'
const locales = {
  en: { path: '', language: 'en', label: 'English', direction: 'ltr', separator: ', ' },
  zh: { path: 'zh/', language: 'zh-Hans', label: '简体中文', direction: 'ltr', separator: '、' },
  prs: { path: 'dari/', language: 'fa-AF', label: 'دری', direction: 'rtl', separator: '، ' },
  ps: { path: 'pashto/', language: 'ps', label: 'پښتو', direction: 'rtl', separator: '، ' },
}
const localeIds = Object.keys(locales)
const heroPhoto = {
  file: 'dogharoun-bus-window-2025.jpg',
  width: 1200,
  height: 857,
  source: 'https://commons.wikimedia.org/wiki/File:%D8%AE%D8%B1%D9%88%D8%AC_%D8%A7%D8%AA%D8%A8%D8%A7%D8%B9_%D8%A7%D9%81%D8%BA%D8%A7%D9%86%D8%B3%D8%AA%D8%A7%D9%86%DB%8C_%D8%BA%DB%8C%D8%B1%D9%85%D8%AC%D8%A7%D8%B2_-_%D9%85%D8%B1%D8%B2_%D8%AF%D9%88%D8%BA%D8%A7%D8%B1%D9%88%D9%86_15.jpg',
  license: 'https://creativecommons.org/licenses/by/4.0/',
  credit: 'Mohammad Berno / Avash Media',
  en: {
    alt: 'A woman looks out of a bus window from behind a blue curtain.',
    framing: 'Cropped for display',
  },
  zh: {
    alt: '一名女性从蓝色窗帘后望向客车窗外。',
    framing: '展示时裁切',
  },
  prs: {
    alt: 'زنی از پشت پردۀ آبی، از پنجرۀ بس به بیرون نگاه می‌کند.',
    framing: 'برای نمایش برش داده شده',
  },
  ps: {
    alt: 'یوه ښځه له آبي پردې شاته د بس له کړکۍ بهر ګوري.',
    framing: 'د ښودلو لپاره پرې شوی انځور',
  },
}

const categories = {
  help: {
    symbol: '+',
    en: ['Get help', 'Humanitarian and community support by location.', 'Services and hotlines'],
    zh: ['寻求帮助', '按所在地查找人道援助与社区支持。', '热线与援助服务'],
  },
  donate: {
    symbol: '♡',
    en: ['Donate', 'Give through the organizations that run the programs.', 'Official giving pages'],
    zh: ['捐款', '通过项目主办机构的官方渠道捐款。', '机构官方募捐'],
  },
  volunteer: {
    symbol: '✋︎',
    en: ['Volunteer', 'Contribute your time, language skills, or expertise.', 'Find a role'],
    zh: ['志愿服务', '投入时间，贡献语言能力或专业技能。', '远程与社区岗位'],
  },
  learn: {
    symbol: '📖︎',
    en: ['Education', 'Find courses and learning materials for Afghan women and girls.', 'Courses and libraries'],
    zh: ['教育资源', '查找面向阿富汗女性和女孩的课程与学习资料。', '免费课程与图书馆'],
  },
  news: {
    symbol: '▤',
    en: ['News', 'Reporting from Afghan journalists and newsrooms.', 'Afghan-led coverage'],
    zh: ['新闻', '关注阿富汗记者和媒体的报道。', '阿富汗媒体报道'],
  },
  information: {
    symbol: 'ⓘ',
    en: ['Information', 'Find broadcasts, research, and advocacy resources.', 'Radio and reports'],
    zh: ['信息渠道', '查找广播、研究与倡议资料。', '广播、数据与倡议'],
  },
  books: {
    symbol: '▱',
    en: ['Books', 'Read memoirs, fiction and short stories by Afghan women.', 'Memoirs and fiction'],
    zh: ['书单', '阅读阿富汗女性写下的回忆录、小说与短篇故事。', '回忆录与小说'],
  },
}

const languages = {
  en: ['English', '英语'],
  zh: ['Chinese', '中文'],
  prs: ['Dari', '达里语'],
  ps: ['Pashto', '普什图语'],
  ur: ['Urdu', '乌尔都语'],
  ar: ['Arabic', '阿拉伯语'],
  fr: ['French', '法语'],
  es: ['Spanish', '西班牙语'],
}

const copy = {
  en: {
    title: 'Afghan Women Resource Guide',
    brand: 'Afghan Women',
    brandSubtitle: 'Resource Guide',
    description: 'Find safety and asylum information, support Afghan women’s work, and see how Taliban policies violate their rights. Official resources in four site languages.',
    heroStart: 'Support Afghan',
    heroEnd: 'women and girls.',
    heroText: 'The Taliban bar Afghan girls from secondary school. Find protection and learning resources, or support women working to defend their rights.',
    browse: 'Explore by category',
    help: 'Find help',
    support: 'See donation options',
    directory: 'Resource directory',
    directoryText: 'Explore official links by category, or search by name, language, or location.',
    search: 'Search resources',
    placeholder: 'Search, e.g. Dari or education',
    clear: 'Clear search',
    all: 'All resources',
    categoriesLabel: 'Filter by category',
    sourceLanguages: 'Languages include',
    checked: 'Checked',
    results: '{shown} of {total} resources',
    empty: 'No resources match your search.',
    reset: 'Reset filters',
    about: 'About this directory',
    aboutText: 'This independent guide links to public information from each provider. Check the official page for current eligibility and availability. The guide does not provide emergency response or handle donations or applications.',
    privacy: 'Privacy',
    privacyText: 'Search runs in your browser. The directory uses no accounts, tracking scripts, or forms. Visits can still appear in browser or network records. GitHub hosts this site and external providers set their own privacy practices.',
    source: 'Website source',
    skip: 'Skip to resources',
    languageSelection: 'Site language',
  },
  zh: {
    title: '阿富汗女性资源指南',
    brand: '阿富汗女性',
    brandSubtitle: '资源指南',
    description: '查找阿富汗女性的保护、庇护和学习渠道，了解塔利班禁令如何侵犯人权，支持阿富汗女性主导的行动。',
    heroStart: '支持阿富汗',
    heroEnd: '女性和女孩',
    heroText: '塔利班禁止阿富汗女孩上中学。在这里查找保护和学习资源，也可以支持阿富汗女性争取自己的权利。',
    browse: '按用途查找',
    help: '寻找帮助',
    support: '查看捐款渠道',
    directory: '资源目录',
    directoryText: '按类别浏览官方链接，也可以用名称、语言或地区搜索。',
    search: '搜索资源',
    placeholder: '搜索，例如「达里语」或「教育」',
    clear: '清除搜索',
    all: '全部资源',
    categoriesLabel: '按类别筛选',
    sourceLanguages: '可用语言包括',
    checked: '核对日期',
    results: '显示 {shown} 条，共 {total} 条资源',
    empty: '没有找到符合条件的资源。',
    reset: '重置筛选',
    about: '关于本目录',
    aboutText: '这是一个独立整理的目录，链接指向资源提供方公开发布的信息。申请条件和服务状态请以官网为准。本站不提供紧急救援，也不经手捐款或申请。',
    privacy: '隐私',
    privacyText: '搜索在你的浏览器内运行。本站没有账户、追踪脚本或表单。访问仍可能留下浏览器或网络记录。本站由 GitHub 托管，外部机构适用各自的隐私政策。',
    source: '网站源码',
    skip: '跳至资源目录',
    languageSelection: '网站语言',
  },
}

const catalog = await loadCatalog()
const guides = await loadGuides(locales, [
  'directory', ...Object.keys(categories), ...catalog.map(entry => `resource-${entry.id}`),
])
for (const locale of ['prs', 'ps']) {
  copy[locale] = await loadTranslation(locale)
}
const assetVersions = Object.fromEntries(await Promise.all(['style.css', 'directory.js'].map(async file => {
  const content = await readFile(new URL(`docs/assets/${file}`, root))
  return [file, createHash('sha256').update(content).digest('hex').slice(0, 12)]
})))
const previewVersions = Object.fromEntries(await Promise.all(catalog.map(async ({ id }) => {
  const content = await readFile(new URL(`docs/assets/previews/${id}.webp`, root))
  if (content.toString('ascii', 8, 12) !== 'WEBP' || content.length > 32_000) {
    throw new Error(`Invalid or oversized preview for ${id}`)
  }
  return [id, createHash('sha256').update(content).digest('hex').slice(0, 12)]
})))
const check = process.argv.includes('--check')
for (const locale of localeIds) {
  const folder = new URL(`docs/${locales[locale].path}`, root)
  const target = new URL('index.html', folder)
  const page = renderPage(locale)
  if (check) {
    const current = await readFile(target, 'utf8')
    if (current.replaceAll('\r\n', '\n') !== page) {
      throw new Error(`Generated page is stale: ${locale}`)
    }
  } else {
    await mkdir(folder, { recursive: true })
    await writeFile(target, page)
  }
}
console.log(`${check ? 'Checked' : 'Built'} ${localeIds.length} languages with ${catalog.length} resources each.`)

async function loadCatalog() {
  const dataFolder = new URL('data/', root)
  const files = (await readdir(dataFolder)).filter(file => file.endsWith('.json')).sort()
  const records = (await Promise.all(files.map(async file => {
    const entries = JSON.parse(await readFile(new URL(file, dataFolder), 'utf8'))
    if (!Array.isArray(entries)) throw new Error(`Expected a catalog array in ${file}`)
    return entries
  }))).flat()
  const ids = new Set()
  const urls = new Set()
  const populated = new Set()
  for (const entry of records) {
    const { id, category, url, checked } = entry
    if (typeof id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || ids.has(id)) {
      throw new Error(`Invalid or duplicate entry ID: ${id}`)
    }
    if (!Object.hasOwn(categories, category)) throw new Error(`Invalid category for ${id}`)
    const destination = new URL(url)
    for (const [locale, value] of Object.entries(entry.localizedUrls ?? {})) {
      const alternate = new URL(value)
      if (!localeIds.includes(locale) || !entry.languages?.includes(locale) ||
          alternate.origin !== destination.origin || alternate.username || alternate.password) {
        throw new Error(`Invalid ${locale} destination for ${id}`)
      }
    }
    if (destination.protocol !== 'https:' || destination.username || destination.password || urls.has(destination.href)) {
      throw new Error(`Invalid or duplicate primary destination for ${id}`)
    }
    const date = new Date(checked)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checked) || !Number.isFinite(+date) || date.toISOString().slice(0, 10) !== checked) {
      throw new Error(`Invalid checked date for ${id}`)
    }
    if (!Array.isArray(entry.languages) || entry.languages.length === 0 ||
        new Set(entry.languages).size !== entry.languages.length ||
        entry.languages.some(language => !Object.hasOwn(languages, language))) {
      throw new Error(`Invalid resource languages for ${id}`)
    }
    for (const locale of ['en', 'zh']) {
      validateEntryCopy(locale, id, entry[locale])
    }
    ids.add(id)
    urls.add(destination.href)
    populated.add(category)
  }
  for (const category of Object.keys(categories)) {
    if (!populated.has(category)) throw new Error(`No entries in category: ${category}`)
  }
  return records
}

async function loadTranslation(locale) {
  const text = JSON.parse(await readFile(new URL(`data/locales/${locale}.json`, root), 'utf8'))
  const expectedKeys = [...Object.keys(copy.en), 'translationNote']
  for (const field of expectedKeys) {
    if (!hasText(text[field])) throw new Error(`Missing ${locale}.${field}`)
  }
  if (!text.results.includes('{shown}') || !text.results.includes('{total}')) {
    throw new Error(`Invalid ${locale} result count template`)
  }
  for (const id of Object.keys(categories)) {
    const category = text.categories?.[id]
    if (!Array.isArray(category) || category.length !== 3 || !category.every(hasText)) {
      throw new Error(`Missing ${locale} category copy for ${id}`)
    }
  }
  for (const language of Object.keys(languages)) {
    if (!hasText(text.languages?.[language])) throw new Error(`Missing ${locale} language label for ${language}`)
  }
  for (const { id } of catalog) validateEntryCopy(locale, id, text.entries?.[id])
  for (const id of Object.keys(text.entries)) {
    if (!catalog.some(entry => entry.id === id)) throw new Error(`Unknown ${locale} entry ${id}`)
  }
  return text
}

function validateEntryCopy(locale, id, entry) {
  for (const field of ['name', 'summary', 'scope', 'action']) {
    if (!hasText(entry?.[field])) throw new Error(`Missing ${locale}.${field} on ${id}`)
  }
}

function hasText(value) {
  return typeof value === 'string' && value.trim() !== ''
}

function categoryCopy(locale, id) {
  return categories[id][locale] ?? copy[locale].categories[id]
}

function languageLabel(locale, language) {
  return copy[locale].languages?.[language] ?? languages[language][locale === 'zh' ? 1 : 0]
}

function renderPage(locale) {
  const text = copy[locale]
  const photo = heroPhoto[locale]
  const { path, language, direction } = locales[locale]
  const parent = path ? '../' : './'
  const assets = `${parent}assets/`
  const alternates = localeIds.map(code =>
    `<link rel="alternate" hreflang="${locales[code].language}" href="${baseUrl}${locales[code].path}">`).join('\n  ')
  const languageLinks = localeIds.map(code => {
    const option = locales[code]
    const current = code === locale ? ' aria-current="page"' : ''
    return `<a href="${parent}${option.path}" lang="${option.language}" hreflang="${option.language}"${current}>${option.label}</a>`
  }).join('\n        ')
  const quickLinks = Object.keys(categories).map(id => {
    const [name, , caption] = categoryCopy(locale, id)
    return `<a class="quick-link tone-${id}" href="#${id}" data-category-jump>
          <span class="category-mark" aria-hidden="true">${categories[id].symbol}</span>
          <span class="quick-link-text"><strong>${html(name)}</strong><small>${html(caption)}</small></span>
        </a>`
  }).join('\n        ')
  const sections = Object.keys(categories).map(id => {
    const [name, description] = categoryCopy(locale, id)
    return `
        <section class="category tone-${id}" id="${id}" data-category="${id}" aria-labelledby="${id}-heading" tabindex="-1">
          <div class="category-heading">
            <div class="category-mark" aria-hidden="true">${categories[id].symbol}</div>
            <div>
              <h3 id="${id}-heading">${html(name)}</h3>
              <p>${html(description)}</p>
            </div>
          </div>
          <div class="card-grid">
            ${catalog.filter(entry => entry.category === id).map(entry => renderCard(entry, locale, assets)).join('\n            ')}
          </div>
        </section>`
  }).join('\n')
  const options = Object.keys(categories).map(id =>
    `<option value="${id}">${html(categoryCopy(locale, id)[0])}</option>`).join('\n              ')
  const translationNote = text.translationNote ? `\n        <p>${html(text.translationNote)}</p>` : ''
  return `<!doctype html>
<html lang="${language}" dir="${direction}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${html(text.description)}">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">
  <meta name="theme-color" content="#fbf8f3">
  <title>${html(text.title)}</title>
  <meta property="og:type" content="website">
  <meta property="og:title" content="${html(text.title)}">
  <meta property="og:description" content="${html(text.description)}">
  <meta property="og:url" content="${baseUrl}${path}">
  <meta property="og:image" content="${baseUrl}assets/site-preview.jpg?v=${assetVersions['style.css']}">
  <meta property="og:image:width" content="1280">
  <meta property="og:image:height" content="640">
  <meta property="og:image:alt" content="Afghan Women Resource Guide with help, support and rights resources">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${baseUrl}${path}">
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${baseUrl}">
  <link rel="icon" type="image/png" href="${assets}icon.png">
  <link rel="stylesheet" href="${assets}style.css?v=${assetVersions['style.css']}">
  <script src="${assets}directory.js?v=${assetVersions['directory.js']}" defer></script>
</head>
<body>
  <a class="skip-link" href="#directory">${html(text.skip)}</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="./">
        <span class="brand-mark" aria-hidden="true"><i></i></span>
        <span class="brand-text"><strong>${html(text.brand)}</strong><small>${html(text.brandSubtitle)}</small></span>
      </a>
      <nav class="language-switch" aria-label="${html(text.languageSelection)}">
        ${languageLinks}
      </nav>
    </div>
  </header>
  <main>
    <div class="shell hero">
      <div class="hero-content">
        <h1>${html(text.heroStart)}<br><em>${html(text.heroEnd)}</em></h1>
        <p>${html(text.heroText)}</p>
        <div class="hero-actions">
          <a class="primary-action" href="#safety">${html(text.help)}</a>
          <a class="secondary-action" href="#donate" data-category-jump>${html(text.support)}</a>
        </div>
        ${renderGuideNav(guides, locale, html)}
      </div>
      <div class="quick-access">
        <h2 id="quick-heading">${html(text.browse)}</h2>
        <nav class="quick-links" aria-labelledby="quick-heading">
          ${quickLinks}
        </nav>
      </div>
      <figure class="hero-figure">
        <img class="hero-photo" src="${assets}${heroPhoto.file}" width="${heroPhoto.width}" height="${heroPhoto.height}" alt="${html(photo.alt)}" decoding="async">
        <figcaption>
          <span><bdi><a href="${heroPhoto.source}" rel="noreferrer">${html(heroPhoto.credit)}</a> · <a href="${heroPhoto.license}" rel="noreferrer">CC BY 4.0</a></bdi> · ${html(photo.framing)}</span>
        </figcaption>
      </figure>
    </div>
    <div class="directory-band">
      <div class="shell directory" id="directory" tabindex="-1">
        <div class="directory-heading">
          <div>
            <h2>${html(text.directory)}</h2>
            <p>${html(text.directoryText)}</p>
          </div>
          <div class="search" data-controls hidden>
            <label class="sr-only" for="resource-search">${html(text.search)}</label>
            <span class="search-icon" aria-hidden="true"></span>
            <input id="resource-search" type="search" dir="auto" placeholder="${html(text.placeholder)}" autocomplete="off" spellcheck="false">
            <button type="button" class="clear-search" data-clear aria-label="${html(text.clear)}" hidden>×</button>
          </div>
        </div>
        <div class="filter-bar" data-controls hidden>
          <div class="filter-field">
            <label class="sr-only" for="category-filter">${html(text.categoriesLabel)}</label>
            <select id="category-filter">
              <option value="all">${html(text.all)}</option>
              ${options}
            </select>
          </div>
          <p class="results" role="status" data-format="${html(text.results)}"></p>
        </div>
        <div class="empty-state" data-empty hidden>
          <p>${html(text.empty)}</p>
          <button type="button" data-reset>${html(text.reset)}</button>
        </div>${sections}
      </div>
    </div>
    ${renderGuides(guides, locale, language, html)}
  </main>
  <footer class="site-footer">
    <div class="shell footer-inner">
      <div>
        <h2>${html(text.about)}</h2>
        <p>${html(text.aboutText)}</p>${translationNote}
        <a href="${repoUrl}" rel="noreferrer">${html(text.source)}</a>
      </div>
      <div>
        <h2>${html(text.privacy)}</h2>
        <p>${html(text.privacyText)}</p>
      </div>
    </div>
  </footer>
</body>
</html>
`
}

function renderCard(entry, locale, assets) {
  const text = copy[locale]
  const item = entry[locale] ?? text.entries[entry.id]
  const destination = new URL(entry.localizedUrls?.[locale] ?? entry.url)
  const host = destination.hostname.replace(/^www\./, '')
  const { language, separator } = locales[locale]
  const labels = entry.languages.map(code => languageLabel(locale, code)).join(separator)
  const date = new Intl.DateTimeFormat(language, {
    dateStyle: 'medium', timeZone: 'UTC', calendar: 'gregory',
  }).format(new Date(entry.checked))
  const searchText = [
    ...new Set([item, entry.en, entry.zh].flatMap(translation => Object.values(translation))),
    host,
    ...categoryCopy(locale, entry.category),
    ...entry.languages.flatMap(code => [languageLabel(locale, code), languages[code][0]]),
  ].join(' ')

  return `<article class="card" id="resource-${entry.id}" data-search="${html(searchText)}">
              <img class="card-preview" src="${assets}previews/${entry.id}.webp?v=${previewVersions[entry.id]}" width="640" height="280" loading="lazy" decoding="async" alt="">
              <div class="card-body">
                <p class="card-scope">${html(item.scope)}</p>
                <h4 dir="auto">${html(item.name)}</h4>
                <p class="card-summary">${html(item.summary)}</p>
              </div>
              <div class="card-footer">
                <p class="card-meta">${html(text.sourceLanguages)} · ${html(labels)}<br>${html(text.checked)} · <time datetime="${entry.checked}">${html(date)}</time></p>
                <a href="${html(destination.href)}" rel="noreferrer" aria-label="${html(`${item.action} · ${item.name}`)}">
                  <span>${html(item.action)}</span><small><bdi>${html(host)}</bdi></small>
                </a>
              </div>
            </article>`
}

function html(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
}
