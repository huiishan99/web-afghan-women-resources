# Afghan Women Resource Guide · 阿富汗女性资源指南

**Find protection. Defend the right to learn. Support Afghan women’s work.**

The Taliban have barred Afghan girls from secondary school and imposed restrictions on women’s work, movement and public life. This guide brings together practical help, a sourced timeline of those policies, and concrete ways to support Afghan women and girls. [Read the human rights evidence](https://huiishan99.github.io/web-afghan-women-resources/#rights).

塔利班禁止阿富汗女孩上中学，并限制女性工作、出行及参与公共生活。这里汇集了求助与庇护指引、带原始来源的政策时间线、阿富汗女性的作品，以及普通人能采取的行动。 [查看中文人权与时间线栏目](https://huiishan99.github.io/web-afghan-women-resources/zh/#rights)。

**[English](https://huiishan99.github.io/web-afghan-women-resources/) · [简体中文](https://huiishan99.github.io/web-afghan-women-resources/zh/) · [دری](https://huiishan99.github.io/web-afghan-women-resources/dari/) · [پښتو](https://huiishan99.github.io/web-afghan-women-resources/pashto/)**

[![Website home page showing practical help, guides and resource categories](docs/assets/site-preview.jpg)](https://huiishan99.github.io/web-afghan-women-resources/)

**[Get help · 保护与求助](https://huiishan99.github.io/web-afghan-women-resources/#safety) · [Asylum · 庇护与安置](https://huiishan99.github.io/web-afghan-women-resources/#asylum) · [How to help · 可以怎样帮忙](https://huiishan99.github.io/web-afghan-women-resources/#support) · [Policy timeline · 政策时间线](https://huiishan99.github.io/web-afghan-women-resources/#timeline)**

<details>
<summary>资源卡、中文首页与达里语手机预览</summary>

<a href="https://huiishan99.github.io/web-afghan-women-resources/zh/#learn"><img src="preview/zh-resources.jpg" width="760" alt="简体中文教育栏目，展示课程、视频和图书馆的资源卡预览"></a>
<a href="https://huiishan99.github.io/web-afghan-women-resources/zh/"><img src="preview/zh-desktop.png" width="620" alt="简体中文桌面页面，展示求助、庇护、人权与资源目录入口"></a>
<a href="https://huiishan99.github.io/web-afghan-women-resources/dari/"><img src="preview/dari-mobile.png" width="230" alt="Dari mobile homepage with right-to-left text and resource categories"></a>

</details>

## What you can do · 你可以做什么

| Start here | Direct links to |
| --- | --- |
| [Get help · 寻求帮助](https://huiishan99.github.io/web-afghan-women-resources/#help) | Humanitarian hotlines, refugee information, and protection support |
| [Donate · 捐款](https://huiishan99.github.io/web-afghan-women-resources/#donate) | Official giving pages and where the funds are intended to go |
| [Volunteer · 志愿服务](https://huiishan99.github.io/web-afghan-women-resources/#volunteer) | Remote teaching, translation, and local community roles |
| [Education · 教育资源](https://huiishan99.github.io/web-afghan-women-resources/#learn) | Free courses, videos, and digital libraries |
| [News · 新闻](https://huiishan99.github.io/web-afghan-women-resources/#news) | Reporting by Afghan-led newsrooms |
| [Information · 信息渠道](https://huiishan99.github.io/web-afghan-women-resources/#information) | Radio, research, and advocacy materials |
| [Books · 书单](https://huiishan99.github.io/web-afghan-women-resources/#books) | Diaries, memoirs, short stories and poetry by Afghan women |
| [Follow the situation · 追踪现状](https://huiishan99.github.io/web-afghan-women-resources/#situation) | UN monitoring, research reports and Afghan women-led journalism |

## Help the directory reach more people · 一起完善目录

- **Share** the language version that fits your audience. Star the repository to find it again.
- **Suggest a resource or a correction** with an official URL, the intended audience, and any eligibility or language limits. [Open an issue](https://github.com/huiishan99/web-afghan-women-resources/issues/new).
- **Review a Dari or Pashto translation** by pointing to the entry and suggesting revised wording. Keep personal information and requests for assistance out of public issues.

## Maintain the directory

The directory publishes provider links with scope, resource languages, and a review date. Search runs in the browser without accounts or tracking. Provider pages govern program availability and eligibility. Dari and Pashto copy is machine-assisted and awaits independent local review.

Update directory entries in `data/`, directory translations in `data/locales/`, and sourced guides and timeline in `data/guides/`. Each directory entry uses an original thematic image at `docs/assets/previews/<id>.webp`. The illustrations depict the type of resource and are created for this guide. To update them, run `python scripts/draw-previews.py` with Pillow installed and Georgia and Arial available, or supply font paths using the script’s options.

Regenerate all four pages and commit them together. GitHub Pages serves `main:/docs`. See the [specification](SPEC.md) for editorial and verification requirements.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

The homepage and previews show [an Afghan woman looking out of a bus at Iran’s Dogharoun border crossing in July 2025](https://commons.wikimedia.org/wiki/File:%D8%AE%D8%B1%D9%88%D8%AC_%D8%A7%D8%AA%D8%A8%D8%A7%D8%B9_%D8%A7%D9%81%D8%BA%D8%A7%D9%86%D8%B3%D8%AA%D8%A7%D9%86%DB%8C_%D8%BA%DB%8C%D8%B1%D9%85%D8%AC%D8%A7%D8%B2_-_%D9%85%D8%B1%D8%B2_%D8%AF%D9%88%D8%BA%D8%A7%D8%B1%D9%88%D9%86_15.jpg). Photo by Mohammad Berno / Avash Media, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The photo is resized and cropped for display.
