import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const baseUrl = 'https://huiishan99.github.io/web-afghan-women-resources/'
const repoUrl = 'https://github.com/huiishan99/web-afghan-women-resources'

const categories = {
  help: ['Get help', '寻求帮助', 'Humanitarian information and support, by location.', '按所在地查找人道援助与社区支持。'],
  donate: ['Donate', '捐款', 'Give through the organizations that run the programs.', '通过项目主办机构的官方渠道捐款。'],
  volunteer: ['Volunteer', '志愿服务', 'Contribute your time, language skills, or expertise.', '投入时间，贡献语言能力或专业技能。'],
  news: ['News', '新闻', 'Reporting from Afghan journalists and newsrooms.', '关注阿富汗记者和媒体的报道。'],
  information: ['Information', '信息渠道', 'Find research, monitoring, and advocacy resources.', '查找研究、人权监测与倡议资料。'],
  learn: ['Education', '教育资源', 'Explore courses and learning materials for Afghan women and girls.', '查找面向阿富汗女性和女孩的课程与学习资料。'],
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
    description: 'A bilingual directory of official resources for Afghan women and girls and for people who want to support them.',
    heroStart: 'A guide to supporting',
    heroEnd: 'Afghan women.',
    heroText: 'Find places to give, ways to volunteer, and resources for Afghan women and girls. Read Afghan-led reporting and go directly to the organizations behind the work.',
    browse: 'Browse resources',
    help: 'Find help',
    directory: 'Resource directory',
    directoryText: 'Explore official links by category, or search by name, language, or location.',
    search: 'Search resources',
    placeholder: 'Search, e.g. Dari or education',
    clear: 'Clear search',
    all: 'All resources',
    categories: 'Filter by category',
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
    description: '为阿富汗女性、女孩及愿意提供支持的人整理的中英双语官方资源目录。',
    heroStart: '支持阿富汗女性',
    heroEnd: '从这里开始。',
    heroText: '查找捐款渠道、志愿机会，以及阿富汗女性和女孩可以使用的资源。阅读阿富汗媒体的报道，直接访问提供服务的机构。',
    browse: '浏览资源',
    help: '寻找帮助',
    directory: '资源目录',
    directoryText: '按类别浏览官方链接，也可以用名称、语言或地区搜索。',
    search: '搜索资源',
    placeholder: '搜索，例如「达里语」或「教育」',
    clear: '清除搜索',
    all: '全部资源',
    categories: '按类别筛选',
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
const check = process.argv.includes('--check')
for (const locale of ['en', 'zh']) {
  const folder = new URL(locale === 'en' ? 'docs/' : 'docs/zh/', root)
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
console.log(`${check ? 'Checked' : 'Built'} both languages with ${catalog.length} resources.`)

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
    if (destination.protocol !== 'https:' || destination.username || destination.password || urls.has(destination.href)) {
      throw new Error(`Invalid or duplicate destination for ${id}`)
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
      for (const field of ['name', 'summary', 'scope', 'action']) {
        if (typeof entry[locale]?.[field] !== 'string' || !entry[locale][field].trim()) {
          throw new Error(`Missing ${locale}.${field} on ${id}`)
        }
      }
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

function renderPage(locale) {
  const text = copy[locale]
  const chinese = locale === 'zh'
  const langIndex = chinese ? 1 : 0
  const languageTag = chinese ? 'zh-Hans' : 'en'
  const assets = chinese ? '../assets/' : './assets/'
  const sections = Object.entries(categories).map(([id, names]) => `
        <section class="category" id="${id}" data-category="${id}" aria-labelledby="${id}-heading">
          <div class="category-heading">
            <div class="category-mark" aria-hidden="true"></div>
            <div>
              <h3 id="${id}-heading">${html(names[langIndex])}</h3>
              <p>${html(names[langIndex + 2])}</p>
            </div>
          </div>
          <div class="card-grid">
            ${catalog.filter(entry => entry.category === id).map(entry => renderCard(entry, locale, langIndex)).join('\n            ')}
          </div>
        </section>`).join('\n')
  const buttons = Object.entries(categories).map(([id, names]) =>
    `<button type="button" data-filter="${id}" aria-pressed="false">${html(names[langIndex])}</button>`).join('\n              ')
  return `<!doctype html>
<html lang="${languageTag}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${html(text.description)}">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">
  <meta name="theme-color" content="#fbf8f3">
  <title>${html(text.title)}</title>
  <link rel="canonical" href="${baseUrl}${chinese ? 'zh/' : ''}">
  <link rel="alternate" hreflang="en" href="${baseUrl}">
  <link rel="alternate" hreflang="zh-Hans" href="${baseUrl}zh/">
  <link rel="icon" type="image/png" href="${assets}icon.png">
  <link rel="stylesheet" href="${assets}style.css">
  <script src="${assets}directory.js" defer></script>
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
        <a href="${chinese ? '../' : './'}" lang="en" hreflang="en"${chinese ? '' : ' aria-current="page"'}>English</a>
        <a href="${chinese ? './' : './zh/'}" lang="zh-Hans" hreflang="zh-Hans"${chinese ? ' aria-current="page"' : ''}>简体中文</a>
      </nav>
    </div>
  </header>
  <main>
    <div class="shell hero">
      <div class="hero-content">
        <h1>${html(text.heroStart)}<br><em>${html(text.heroEnd)}</em></h1>
        <p>${html(text.heroText)}</p>
        <div class="hero-actions">
          <a class="primary-action" href="#directory">${html(text.browse)}</a>
          <a class="secondary-action" href="#help">${html(text.help)}</a>
        </div>
      </div>
      <div class="hero-image" aria-hidden="true">
        <img src="${assets}cover.jpg" alt="" width="1080" height="720" fetchpriority="high">
      </div>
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
            <input id="resource-search" type="search" placeholder="${html(text.placeholder)}" autocomplete="off" spellcheck="false">
            <button type="button" class="clear-search" data-clear aria-label="${html(text.clear)}" hidden>×</button>
          </div>
        </div>
        <div class="filter-bar" data-controls hidden>
          <div class="filters" role="group" aria-label="${html(text.categories)}">
            <button type="button" data-filter="all" aria-pressed="true">${html(text.all)}</button>
            ${buttons}
          </div>
          <p class="results" role="status" data-format="${html(text.results)}"></p>
        </div>
        <div class="empty-state" data-empty hidden>
          <p>${html(text.empty)}</p>
          <button type="button" data-reset>${html(text.reset)}</button>
        </div>${sections}
      </div>
    </div>
  </main>
  <footer class="site-footer">
    <div class="shell footer-inner">
      <div>
        <h2>${html(text.about)}</h2>
        <p>${html(text.aboutText)}</p>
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

function renderCard(entry, locale, langIndex) {
  const text = copy[locale]
  const item = entry[locale]
  const destination = new URL(entry.url)
  const host = destination.hostname.replace(/^www\./, '')
  const labels = entry.languages.map(language => languages[language][langIndex]).join(locale === 'en' ? ', ' : '、')
  const date = new Intl.DateTimeFormat(locale === 'en' ? 'en' : 'zh-CN', {
    dateStyle: 'medium', timeZone: 'UTC',
  }).format(new Date(entry.checked))
  const searchText = [
    ...Object.values(entry.en), ...Object.values(entry.zh), host,
    ...categories[entry.category].slice(0, 2),
    ...entry.languages.flatMap(language => languages[language]),
  ].join(' ')

  return `<article class="card" id="resource-${entry.id}" data-search="${html(searchText)}">
              <div class="card-body">
                <p class="card-scope">${html(item.scope)}</p>
                <h4>${html(item.name)}</h4>
                <p class="card-summary">${html(item.summary)}</p>
              </div>
              <div class="card-footer">
                <p class="card-meta">${html(text.sourceLanguages)} · ${html(labels)}<br>${html(text.checked)} · <time datetime="${entry.checked}">${html(date)}</time></p>
                <a href="${html(destination.href)}" rel="noreferrer" aria-label="${html(`${item.action} · ${item.name}`)}">
                  <span>${html(item.action)}</span><small>${html(host)}</small>
                </a>
              </div>
            </article>`
}

function html(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
}
