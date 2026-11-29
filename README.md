# Afghan Women Resource Guide · 阿富汗女性资源指南

**Help, asylum information and evidence in four languages.**

The Taliban have forced Afghan girls out of secondary school and women out of most paid jobs. They must repeal these bans. Find help, read the evidence, and support the work Afghan women are leading to keep students learning, reach patients and document abuses. [Read the human rights evidence](https://huiishan99.github.io/web-afghan-women-resources/rights/).

塔利班禁止阿富汗女孩上中学，也把女性排除在大多数有薪岗位之外。这些禁令必须废除。这里记录女性和女孩失去的权利、饥饿与医疗中断的规模，以及今天能找到的求助渠道。 [查看中文版](https://huiishan99.github.io/web-afghan-women-resources/zh/) · [查看全国现状](https://huiishan99.github.io/web-afghan-women-resources/zh/situation/) · [查看人权证据](https://huiishan99.github.io/web-afghan-women-resources/zh/rights/)

**[English](https://huiishan99.github.io/web-afghan-women-resources/) · [简体中文](https://huiishan99.github.io/web-afghan-women-resources/zh/) · [دری](https://huiishan99.github.io/web-afghan-women-resources/dari/) · [پښتو](https://huiishan99.github.io/web-afghan-women-resources/pashto/)**

[![Website homepage with three sourced figures and direct navigation](docs/assets/site-preview.jpg)](https://huiishan99.github.io/web-afghan-women-resources/)

**[Get help · 保护与求助](https://huiishan99.github.io/web-afghan-women-resources/safety/) · [Protection by country · 按所在地找庇护](https://huiishan99.github.io/web-afghan-women-resources/safety/#asylum) · [Family reunion & study · 出境与移居途径](https://huiishan99.github.io/web-afghan-women-resources/safety/#pathways) · [How to help · 可以怎样帮忙](https://huiishan99.github.io/web-afghan-women-resources/support/) · [Policy timeline · 政策时间线](https://huiishan99.github.io/web-afghan-women-resources/rights/#timeline)**

<details>
<summary>资源卡、中文首页与达里语手机预览</summary>

<a href="https://huiishan99.github.io/web-afghan-women-resources/zh/resources/#donate"><img src="preview/zh-resources.jpg" width="760" alt="简体中文捐助资源卡，展示机构提供的照片和标志"></a>
<a href="https://huiishan99.github.io/web-afghan-women-resources/zh/"><img src="preview/zh-desktop.png" width="620" alt="简体中文桌面页面，展示求助、庇护、人权与资源目录入口"></a>
<a href="https://huiishan99.github.io/web-afghan-women-resources/dari/"><img src="preview/dari-mobile.png" width="230" alt="Dari mobile homepage with right-to-left text and resource categories"></a>

</details>

## What you can do · 你可以做什么

| Start here | Direct links to |
| --- | --- |
| [Apply for programmes · 可申请项目](https://huiishan99.github.io/web-afghan-women-resources/zh/projects/) | Individual programmes for girls and women in Afghanistan, with eligibility, materials, intake and application links |
| [Hotlines & aid · 热线与援助](https://huiishan99.github.io/web-afghan-women-resources/resources/#help) | Humanitarian hotlines, refugee information, and protection support |
| [Courses & learning · 课程与学习资料](https://huiishan99.github.io/web-afghan-women-resources/resources/#learn) | Free courses, videos, and digital libraries |
| [Donate · 捐款](https://huiishan99.github.io/web-afghan-women-resources/resources/#donate) | Official giving pages and where the funds are intended to go |
| [Volunteer · 志愿服务](https://huiishan99.github.io/web-afghan-women-resources/resources/#volunteer) | Remote teaching, translation, and local community roles |
| [Advocacy · 权益倡议](https://huiishan99.github.io/web-afghan-women-resources/resources/#advocacy) | Resources for defending the right to education |
| [Afghan news · 新闻报道](https://huiishan99.github.io/web-afghan-women-resources/resources/#news) | Reporting by Afghan-led newsrooms |
| [Radio & data · 广播与数据](https://huiishan99.github.io/web-afghan-women-resources/resources/#information) | Broadcasts and national data |
| [Books · 书单](https://huiishan99.github.io/web-afghan-women-resources/books/) | Novels about Afghan women, alongside the diaries, memoirs, stories and poetry they wrote |
| [Follow the situation · 追踪现状](https://huiishan99.github.io/web-afghan-women-resources/situation/) | UN monitoring, research reports and Afghan women-led journalism |

## Help the directory reach more people · 一起完善目录

- **Share** the language version that fits your audience. Star the repository to find it again.
- **Suggest a resource or a correction** with an official URL, the intended audience, and any eligibility or language limits. [Open an issue](https://github.com/huiishan99/web-afghan-women-resources/issues/new).
- **Review a Dari or Pashto translation** by pointing to the entry and suggesting revised wording. Keep personal information and requests for assistance out of public issues.

## Maintain the directory

The directory publishes provider links with scope, resource languages, and a review date. Search runs in the browser without accounts or tracking. Provider pages govern program availability and eligibility. Dari and Pashto copy is machine-assisted and awaits independent local review.

Update directory entries in `data/`, directory translations in `data/locales/`, and sourced guides and timeline in `data/guides/`. The [image manifest](data/guides/resource-media.json) records each original visual, its credit and reuse basis, and the local thumbnail where one is used. Honor restrictions in the original source, retain credit and license notices, and link to originals whose reuse has not been established.

Regenerate the eight pages in all four languages and commit them together. GitHub Pages serves `main:/docs`. See the [specification](SPEC.md) for editorial and verification requirements.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

The site serves [Inter Latin](https://fonts.googleapis.com/css2?family=Inter:wght@100..900) and [a subset of Noto Sans SC](https://github.com/google/fonts/tree/2894aab31764f10f29c421bdfd2340d3b382d384/ofl/notosanssc) from its own origin. Both [SIL Open Font License notices](docs/assets/fonts/) ship with the fonts. To refresh the Chinese subset after editing Chinese copy, build the site, download the variable TTF from the linked revision, and run `python scripts/subset-chinese-font.py "path/to/NotoSansSC[wght].ttf"` with FontTools and Brotli installed.

The homepage and previews show [an Afghan woman looking out of a bus at Iran’s Dogharoun border crossing in July 2025](https://commons.wikimedia.org/wiki/File:%D8%AE%D8%B1%D9%88%D8%AC_%D8%A7%D8%AA%D8%A8%D8%A7%D8%B9_%D8%A7%D9%81%D8%BA%D8%A7%D9%86%D8%B3%D8%AA%D8%A7%D9%86%DB%8C_%D8%BA%DB%8C%D8%B1%D9%85%D8%AC%D8%A7%D8%B2_-_%D9%85%D8%B1%D8%B2_%D8%AF%D9%88%D8%BA%D8%A7%D8%B1%D9%88%D9%86_15.jpg). Photo by Mohammad Berno / Avash Media, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The photo is resized and cropped for display.
