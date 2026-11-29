import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { loadGuides, renderGuides } from './guides.mjs'
import { loadProjects, renderProjects } from './projects.mjs'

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
const routes = { home: '', safety: 'safety/', projects: 'projects/', support: 'support/', situation: 'situation/', rights: 'rights/', books: 'books/', resources: 'resources/' }
const directoryGroups = {
  pathHelp: ['help', 'learn'],
  pathAct: ['donate', 'volunteer', 'advocacy'],
  pathRead: ['news', 'information'],
}
const directoryCategories = Object.values(directoryGroups).flat()
const guideSummaries = { safety: 'summarySafety', projects: 'summaryProjects', support: 'summarySupport', situation: 'summarySituation', rights: 'summaryRights' }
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
    en: ['Hotlines & aid', 'Humanitarian and protection services by location.', 'Services and hotlines'],
    zh: ['热线与援助', '按所在地查找人道援助与安全保护渠道。', '热线与援助服务'],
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
  advocacy: {
    en: ['Advocacy', 'Find materials for speaking up for Afghan women and girls.', 'Rights advocacy tools'],
    zh: ['权益倡议', '查找为阿富汗女性和女孩争取权利的倡议材料。', '权益倡议工具'],
  },
  learn: {
    symbol: '📖︎',
    en: ['Courses & learning', 'Find courses and learning materials for Afghan women and girls.', 'Education resources'],
    zh: ['课程与学习资料', '查找面向阿富汗女性和女孩的课程与学习资料。', '教育资源'],
  },
  news: {
    symbol: '▤',
    en: ['Afghan news', 'Reporting from Afghan journalists and newsrooms.', 'Afghan-led coverage'],
    zh: ['新闻报道', '关注阿富汗记者和媒体的报道。', '阿富汗媒体报道'],
  },
  information: {
    symbol: 'ⓘ',
    en: ['Reports, archives & radio', 'Listen to broadcasts and find national data, documented policies and resource directories.', 'Radio, data and archives'],
    zh: ['报告、档案与广播', '收听广播，查找全国数据、法令档案和资源索引。', '广播、数据与档案'],
  },
  books: {
    symbol: '▱',
    en: ['Books', 'Fiction about Afghan women and books in their own words.', 'Novels, diaries, memoirs and poetry'],
    zh: ['书单', '阅读以阿富汗女性为主角的小说，以及她们亲笔写下的作品。', '小说、日记、回忆录与诗歌'],
  },
}

if (directoryCategories.length !== Object.keys(categories).length - 1 ||
    new Set(directoryCategories).size !== directoryCategories.length ||
    directoryCategories.some(id => id === 'books' || !Object.hasOwn(categories, id))) {
  throw new Error('Each resource category must appear in one directory group')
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
    all: 'Show all',
    categoriesLabel: 'Filter by category',
    sourceLanguages: 'Languages include',
    checked: 'Checked',
    results: '{shown} of {total} resources',
    empty: 'No resources match your search.',
    reset: 'Reset filters',
    about: 'About this directory',
    aboutText: 'Contact the providers on their official pages for services, applications and donations. The safety guide lists contacts by location.',
    privacy: 'Privacy',
    privacyText: 'Search stays in your browser. Your browser or network may keep a record of pages you visit. GitHub hosts the guide and each linked provider has its own privacy policy.',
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
    all: '查看全部',
    categoriesLabel: '按类别筛选',
    sourceLanguages: '可用语言包括',
    checked: '核对日期',
    results: '显示 {shown} 条，共 {total} 条资源',
    empty: '没有找到符合条件的资源。',
    reset: '重置筛选',
    about: '关于本目录',
    aboutText: '求助、申请与捐款，请通过相应机构的官网办理。安全与庇护指南按你所在地列出联系方式。',
    privacy: '隐私',
    privacyText: '搜索在你的浏览器内完成。浏览器和网络可能记录你访问的页面。GitHub 托管本指南，各机构官网适用各自的隐私政策。',
    source: '网站源码',
    skip: '跳至资源目录',
    languageSelection: '网站语言',
  },
}

const catalog = await loadCatalog()
const siteCopy = JSON.parse(await readFile(new URL('data/guides/site.json', root), 'utf8'))
for (const locale of localeIds) {
  for (const field of [...Object.keys(routes), ...Object.values(guideSummaries), 'pathHelp', 'pathHelpText', 'pathAct', 'pathActText', 'pathRead', 'pathReadText', 'navigation', 'headline', 'lead', 'browse', 'booksLead', 'booksSearch', 'viewEdition', 'viewEditionCover', 'sourceImage', 'openImage', 'openCover', 'independent', 'skip', 'menu', 'more', 'findProjects', 'findProtection', 'nationalFigures', 'reading']) {
    if (!hasText(siteCopy[locale]?.[field])) throw new Error(`Missing ${locale} site copy for ${field}`)
  }
  for (const field of ['viewEdition', 'viewEditionCover']) {
    if (!siteCopy[locale][field].includes('{language}')) throw new Error(`Missing language placeholder: ${locale}.${field}`)
  }
}
const guides = await loadGuides(locales, [
  'directory', ...Object.keys(categories), ...catalog.map(entry => `resource-${entry.id}`),
])
const projects = await loadProjects(localeIds)
for (const locale of ['prs', 'ps']) {
  copy[locale] = await loadTranslation(locale)
}
const assetVersions = Object.fromEntries(await Promise.all(['style.css', 'evidence.css', 'catalog.css', 'site-preview.jpg', 'menu.js', 'directory.js', 'legacy.js'].map(async file => {
  const content = await readFile(new URL(`docs/assets/${file}`, root))
  return [file, createHash('sha256').update(content).digest('hex').slice(0, 12)]
})))
const media = await loadMedia()
const check = process.argv.includes('--check')
for (const locale of localeIds) {
  for (const [route, routePath] of Object.entries(routes)) {
    const folder = new URL(`docs/${locales[locale].path}${routePath}`, root)
    const target = new URL('index.html', folder)
    const page = renderPage(locale, route).replace(/^[ \t]+$/gm, '')
    if (check) {
      const current = await readFile(target, 'utf8')
      if (current.replaceAll('\r\n', '\n') !== page) {
        throw new Error(`Generated page is stale: ${locale}/${route}`)
      }
    } else {
      await mkdir(folder, { recursive: true })
      await writeFile(target, page)
    }
  }
}
console.log(`${check ? 'Checked' : 'Built'} ${localeIds.length * Object.keys(routes).length} pages across ${localeIds.length} languages with ${catalog.length} resources each.`)

async function loadMedia() {
  const entries = JSON.parse(await readFile(new URL('data/guides/resource-media.json', root), 'utf8'))
  const approved = new Set(['logo', 'cover', 'photo', 'screen'])
  const https = value => {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  }
  const expected = new Set(catalog.map(({ id }) => id))
  for (const id of Object.keys(entries)) if (!expected.has(id)) throw new Error(`Unknown media resource: ${id}`)
  for (const id of expected) {
    const entry = entries[id]
    if (!entry || !approved.has(entry.kind) || !https(entry.source) || !https(entry.original)) throw new Error(`Missing or invalid preview source for ${id}`)
    if (!entry.file) continue
    if (!/^[a-z0-9][a-z0-9-]*\.webp$/.test(entry.file) || !https(entry.rights) || (entry.license && !https(entry.license)) || !hasText(entry.credit) || !hasText(entry.note) ||
      !Number.isInteger(entry.width) || entry.width < 1 || !Number.isInteger(entry.height) || entry.height < 1) {
      throw new Error(`Invalid local preview for ${id}`)
    }
    const content = await readFile(new URL(`docs/assets/previews/${entry.file}`, root))
    if (content.length > 90_000 || content.toString('ascii', 8, 12) !== 'WEBP') throw new Error(`Oversized or invalid media file for ${id}`)
    entry.version = createHash('sha256').update(content).digest('hex').slice(0, 12)
  }
  return entries
}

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
    if (entry.editions !== undefined) validateBookEditions(entry, destination)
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

function validateBookEditions(entry, destination) {
  const { id, category, editions, languages: availableLanguages } = entry
  if (category !== 'books' || !Array.isArray(editions) || editions.length === 0) {
    throw new Error(`Invalid editions for ${id}`)
  }
  const seenLanguages = new Set()
  for (const edition of editions) {
    if (!availableLanguages.includes(edition.language) || seenLanguages.has(edition.language)) {
      throw new Error(`Invalid edition language for ${id}`)
    }
    for (const value of [edition.url, edition.cover]) {
      const link = new URL(value)
      if (link.protocol !== 'https:' || link.username || link.password || link.href === destination.href) {
        throw new Error(`Invalid edition link for ${id}`)
      }
    }
    seenLanguages.add(edition.language)
  }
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

function renderPage(locale, route) {
  const text = copy[locale]
  const site = siteCopy[locale]
  const routePath = routes[route]
  const { path, language, direction } = locales[locale]
  const parent = '../'.repeat(Number(Boolean(path)) + Number(Boolean(routePath))) || './'
  const local = routePath ? '../' : './'
  const assets = `${parent}assets/`
  const alternates = localeIds.map(code =>
    `<link rel="alternate" hreflang="${locales[code].language}" href="${baseUrl}${locales[code].path}${routePath}">`).join('\n  ')
  const languageLinks = localeIds.map(code => {
    const option = locales[code]
    const current = code === locale ? ' aria-current="page"' : ''
    return `<a href="${parent}${option.path}${routePath}" lang="${option.language}" hreflang="${option.language}"${current}>${option.label}</a>`
  }).join('\n        ')
  const linkTo = id => {
    const item = catalog.find(entry => `resource-${entry.id}` === id)
    const target = item ? (item.category === 'books' ? 'books' : 'resources')
      : guides.safetyAnchors.has(id) ? 'safety'
        : ({ timeline: 'rights', names: 'rights', punishment: 'rights', 'case-counts': 'rights', directory: 'resources' }[id] ?? (Object.hasOwn(routes, id) ? id : 'resources'))
    return `${target === route ? '' : `${local}${routes[target]}`}#${id}`
  }
  const topRoutes = ['projects', 'safety', 'support', 'situation']
  const secondaryRoute = route !== 'home' && !topRoutes.includes(route)
  const navLink = (name, extra = '') => `<a href="${local}${routes[name]}"${extra}${name === route ? ' aria-current="page"' : ''}>${html(site[name])}</a>`
  const topLinks = topRoutes.map(name => navLink(name)).join('\n        ')
  const allLinks = Object.keys(routes).map(name => navLink(name, topRoutes.includes(name) ? ' class="compact-only"' : '')).join('\n            ')
  const title = route === 'home' ? text.title : `${site[route]} · ${text.title}`
  const description = site[guideSummaries[route]] ?? text.description
  const isCatalog = route === 'resources' || route === 'books'
  const script = isCatalog ? 'directory.js' : route === 'home' ? 'legacy.js' : ''
  const scripts = ['menu.js', ...(script ? [script] : [])]
  const scriptTag = scripts.map(file => `\n  <script src="${assets}${file}?v=${assetVersions[file]}" defer></script>`).join('')
  const extraStyle = isCatalog || route === 'projects' ? 'catalog.css' : 'evidence.css'
  const guide = renderGuides(guides, locale, language, route, linkTo, html, site, id => categoryCopy(locale, id)[0], renderHeadline)
  const content = route === 'home' ? renderHome(locale, assets, linkTo, guide)
    : isCatalog ? renderDirectory(locale, route, assets)
    : route === 'projects' ? `<header class="shell page-intro" id="projects">
      <h1>${html(site.projects)}</h1>
      <p>${html(site.summaryProjects)}</p>
    </header>
    ${renderProjects(projects, locale, language, html)}` : guide
  const translationNote = text.translationNote ? `\n        <p>${html(text.translationNote)}</p>` : ''
  return `<!doctype html>
<html lang="${language}" dir="${direction}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${html(description)}">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">
  <meta name="theme-color" content="#fbfaf7">
  <title>${html(title)}</title>
  <meta property="og:type" content="website">
  <meta property="og:title" content="${html(title)}">
  <meta property="og:description" content="${html(description)}">
  <meta property="og:url" content="${baseUrl}${path}${routePath}">
  <meta property="og:image" content="${baseUrl}assets/site-preview.jpg?v=${assetVersions['site-preview.jpg']}">
  <meta property="og:image:width" content="1280">
  <meta property="og:image:height" content="640">
  <meta property="og:image:alt" content="Afghan Women Resource Guide with sourced data on rights violations">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${baseUrl}${path}${routePath}">
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${baseUrl}${routePath}">
  <link rel="icon" type="image/png" href="${assets}icon.png">
  <link rel="stylesheet" href="${assets}style.css?v=${assetVersions['style.css']}">
  <link rel="stylesheet" href="${assets}${extraStyle}?v=${assetVersions[extraStyle]}">${scriptTag}
</head>
<body>
  <a class="skip-link" href="#main-content">${html(site.skip)}</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="${local}">
        <span class="brand-text"><strong>${html(text.brand)}</strong><small>${html(text.brandSubtitle)}</small></span>
      </a>
      <nav class="site-navigation" aria-label="${html(site.navigation)}">
        <div class="primary-links">${topLinks}</div>
        <details class="header-menu${secondaryRoute ? ' current-section' : ''}" name="masthead">
          <summary><span class="wide-only">${html(secondaryRoute ? site[route] : site.more)}</span><span class="compact-only">${html(site.menu)}</span></summary>
          <div class="menu-links">${allLinks}</div>
        </details>
      </nav>
      <details class="language-menu" name="masthead">
        <summary aria-label="${html(text.languageSelection)} · ${locales[locale].label}"><span lang="${language}">${locales[locale].label}</span></summary>
        <nav class="language-switch menu-links" aria-label="${html(text.languageSelection)}">
          ${languageLinks}
        </nav>
      </details>
    </div>
  </header>
  <main id="main-content" tabindex="-1">
    ${content}
  </main>
  <footer class="site-footer">
    <div class="shell footer-inner">
      <div>
        <h2>${html(text.about)}</h2>
        <p>${html(text.aboutText)}</p>
        <p>${html(site.independent)}</p>${translationNote}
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

function renderHome(locale, assets, linkTo, evidence) {
  const text = copy[locale]
  const site = siteCopy[locale]
  const labels = guides.labels[locale]
  const photo = heroPhoto[locale]
  const sectionLink = (id, label, className = '') => `<a id="${id}" class="${className}" href="${linkTo(id)}" data-legacy>${html(label)}</a>`
  const legacyLinks = [['asylum', labels.asylum], ['timeline', labels.timeline], ...Object.keys(categories)
    .filter(id => id !== 'books').map(id => [id, categoryCopy(locale, id)[0]])]
  const anchors = legacyLinks.map(([id, label]) => `<a class="skip-link legacy-card" id="${id}" href="${linkTo(id)}" data-legacy tabindex="-1">${html(label)}</a>`).join('\n      ')
  const oldCards = catalog.map(entry => {
    const id = `resource-${entry.id}`
    const name = (entry[locale] ?? text.entries[entry.id]).name
    return `<a class="skip-link legacy-card" id="${id}" href="${linkTo(id)}" data-legacy tabindex="-1">${html(name)}</a>`
  }).join('\n      ')
  return `<div class="shell home-front">
      <header class="home-lead">
        <h1 id="home-heading">${renderHeadline(site.headline)}</h1>
        <p>${html(site.lead)}</p>
        <nav class="home-actions" aria-label="${html(site.pathHelp)}">
          ${sectionLink('projects', site.findProjects, 'primary-action')}
          ${sectionLink('safety', site.findProtection, 'secondary-action')}
        </nav>
      </header>
      <section class="home-facts" aria-labelledby="home-facts-title">
        <div class="home-facts-head">
          <h2 id="home-facts-title">${html(site.nationalFigures)}</h2>
          ${sectionLink('situation', site.situation, 'text-action')}
        </div>
        ${evidence}
      </section>
      <figure class="hero-figure">
        <img class="hero-photo" src="${assets}${heroPhoto.file}" width="${heroPhoto.width}" height="${heroPhoto.height}" alt="${html(photo.alt)}" decoding="async" fetchpriority="high">
        <figcaption><bdi><a href="${heroPhoto.source}" rel="noreferrer">${html(heroPhoto.credit)}</a> · <a href="${heroPhoto.license}" rel="noreferrer">CC BY 4.0</a></bdi> · ${html(photo.framing)}</figcaption>
      </figure>
    </div>
    <div class="home-explore">
      <div class="shell home-sections">
        <section>
          <h2>${html(site.pathAct)}</h2>
          <ul><li>${sectionLink('support', site.support)}</li><li>${sectionLink('directory', site.resources)}</li></ul>
        </section>
        <section>
          <h2>${html(site.reading)}</h2>
          <ul><li>${sectionLink('rights', site.rights)}</li><li>${sectionLink('books', site.books)}</li></ul>
        </section>
      </div>
    </div>
    <div class="shell">${anchors}
      ${oldCards}</div>`

}

function renderDirectory(locale, route, assets) {
  const text = copy[locale]
  const site = siteCopy[locale]
  const booksOnly = route === 'books'
  const ids = booksOnly ? ['books'] : directoryCategories
  const links = booksOnly ? '' : `<details class="category-picker">
        <summary>${html(text.browse)}<span data-selected-category></span></summary>
        <nav class="category-links" aria-label="${html(text.browse)}">
          <a class="category-all" href="#directory" data-category-link>${html(text.all)}</a>
          ${Object.entries(directoryGroups).map(([key, group]) => `<div class="category-link-group">
            <p id="${key}">${html(site[key])}</p>
            <ul aria-labelledby="${key}">
              ${group.map(id => `<li><a href="#${id}" data-category-link>${html(categoryCopy(locale, id)[0])}</a></li>`).join('\n              ')}
            </ul>
          </div>`).join('\n          ')}
        </nav>
      </details>`
  const sections = ids.map(id => {
    const [name, description] = categoryCopy(locale, id)
    return `
        <section class="category" id="${id}" data-category="${id}" aria-label="${html(name)}" tabindex="-1">${booksOnly ? '' : `\n          <div class="category-heading"><div><h2>${html(name)}</h2><p>${html(description)}</p></div></div>`}
          <div class="card-grid">
            ${catalog.filter(entry => entry.category === id).map(entry => renderCard(entry, locale, assets)).join('\n            ')}
          </div>
        </section>`
  }).join('\n')
  return `<div class="directory-band">
      <div class="shell directory" id="directory" tabindex="-1">
        <div class="directory-heading">
          <div>
            <h1>${html(site[route])}</h1>
            <p>${html(booksOnly ? site.booksLead : text.directoryText)}</p>${booksOnly ? '' : `\n            <a class="directory-projects" href="../projects/">${html(site.projects)}</a>`}
          </div>
        </div>
        <div class="directory-layout${booksOnly ? ' directory-books' : ''}">
            <div class="directory-tools" data-controls hidden>
              <div class="search">
                <label class="sr-only" for="resource-search">${html(text.search)}</label>
                <input id="resource-search" type="search" dir="auto" placeholder="${html(booksOnly ? site.booksSearch : text.placeholder)}" autocomplete="off" spellcheck="false">
                <button type="button" class="clear-search" data-clear aria-label="${html(text.clear)}" hidden>×</button>
              </div>
              <p class="results" role="status" data-format="${html(text.results)}"></p>
            </div>
            ${links}
          <div class="directory-results">
            <div class="empty-state" data-empty hidden>
              <p>${html(text.empty)}</p>
              <button type="button" data-reset>${html(text.reset)}</button>
            </div>${sections}
          </div>
        </div>
      </div>
    </div>`
}

function renderCard(entry, locale, assets) {
  const text = copy[locale]
  const item = entry[locale] ?? text.entries[entry.id]
  const destination = new URL(entry.localizedUrls?.[locale] ?? entry.url)
  const preview = media[entry.id]
  const isBook = entry.category === 'books'
  const titleTag = isBook ? 'h2' : 'h3'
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

  const figure = preview.file ? `
              <figure class="card-preview card-preview-${preview.kind}">
                <img src="${assets}previews/${preview.file}?v=${preview.version}" width="${preview.width}" height="${preview.height}" loading="lazy" decoding="async" alt="">
                <figcaption><a href="${html(preview.source)}" rel="noreferrer">${html(siteCopy[locale].sourceImage)}<span aria-hidden="true"> · </span><bdi>${html(preview.credit)}</bdi></a>${preview.license ? ` · <a href="${html(preview.license)}" rel="noreferrer">CC BY 4.0</a>` : ''}</figcaption>
              </figure>` : ''
  const site = siteCopy[locale]
  const mediaLink = preview.file ? '' : `<a class="card-media-link" href="${html(preview.original)}" rel="noreferrer">${html(isBook ? site.openCover : site.openImage)}</a>`
  const editionLinks = (entry.editions ?? []).map(edition => {
    const language = languageLabel(locale, edition.language)
    return `<a href="${html(edition.url)}" rel="noreferrer">${html(site.viewEdition.replace('{language}', language))}</a>
                  <a href="${html(edition.cover)}" rel="noreferrer">${html(site.viewEditionCover.replace('{language}', language))}</a>`
  })
  const bookLinks = isBook ? [mediaLink, ...editionLinks].filter(Boolean) : []

  return `<article class="card${preview.file ? ' with-preview' : ''}" id="resource-${entry.id}" data-search="${html(searchText)}" tabindex="-1">
              <div class="card-body">
                <${titleTag} dir="auto">${html(item.name)}</${titleTag}>
                <p class="card-scope">${html(item.scope)}</p>
                ${isBook ? '' : `<p class="card-summary">${html(item.summary)}</p>`}
                <div class="resource-destinations">
                <a class="card-action" href="${html(destination.href)}" rel="noreferrer" aria-label="${html(`${item.action} · ${item.name}`)}">
                  <span>${html(item.action)}</span><small><bdi>${html(host)}</bdi></small>
                </a>${bookLinks.length ? `\n                <div class="book-editions">${bookLinks.join('\n                  ')}</div>` : ''}
                </div>
                ${isBook ? `<p class="card-summary">${html(item.summary)}</p>` : ''}
              </div>${figure}
              <div class="card-footer">
                <p class="card-meta"><span>${html(text.sourceLanguages)} · ${html(labels)}</span><span>${html(text.checked)} · <time datetime="${entry.checked}">${html(date)}</time></span></p>${!isBook && mediaLink ? `\n                ${mediaLink}` : ''}
              </div>
            </article>`
}

// Editors can suggest a break between phrases without changing the accessible title.
function renderHeadline(value) {
  return value.split('\n').map(html).join('<wbr>')
}

function html(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
}
