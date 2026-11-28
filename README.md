# Afghan Women Resource Guide · 阿富汗女性资源指南

**Find help. Give directly. Get involved.**

One directory for people looking for services and learning resources, and for people who want to support Afghan women and girls.

一个可以直接分享的四语入口，让阿富汗女性和女孩更容易找到求助与学习资源，也让愿意支持她们的人找到捐款和志愿机会。每张资源卡都直达机构或媒体官网。

**[English](https://huiishan99.github.io/web-afghan-women-resources/) · [简体中文](https://huiishan99.github.io/web-afghan-women-resources/zh/) · [دری](https://huiishan99.github.io/web-afghan-women-resources/dari/) · [پښتو](https://huiishan99.github.io/web-afghan-women-resources/pashto/)**

[![Website preview showing Find help, Donate, Volunteer, Education, News, and Information](docs/assets/site-preview.jpg)](https://huiishan99.github.io/web-afghan-women-resources/)

<details>
<summary>中文桌面与达里语手机预览</summary>

<a href="https://huiishan99.github.io/web-afghan-women-resources/zh/"><img src="preview/zh-desktop.png" width="620" alt="简体中文桌面页面，展示六个资源入口和搜索"></a>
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

## Help the directory reach more people · 一起完善目录

- **Share** the language version that fits your audience. Star the repository to find it again.
- **Suggest a resource or a correction** with an official URL, the intended audience, and any eligibility or language limits. [Open an issue](https://github.com/huiishan99/web-afghan-women-resources/issues/new).
- **Review a Dari or Pashto translation** by pointing to the entry and suggesting revised wording. Keep personal information and requests for assistance out of public issues.

## Maintain the directory

The directory publishes provider links with scope, resource languages, and a review date. Search runs in the browser without accounts or tracking. Provider pages govern program availability and eligibility. Dari and Pashto copy is machine-assisted and awaits independent local review.

Update entries in `data/` and translations in `data/locales/`. Regenerate all four pages and commit them together. GitHub Pages serves `main:/docs`. The [specification](SPEC.md) has the editorial and verification requirements.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

The homepage and previews show [an Afghan woman looking out of a bus at Iran’s Dogharoun border crossing in July 2025](https://commons.wikimedia.org/wiki/File:%D8%AE%D8%B1%D9%88%D8%AC_%D8%A7%D8%AA%D8%A8%D8%A7%D8%B9_%D8%A7%D9%81%D8%BA%D8%A7%D9%86%D8%B3%D8%AA%D8%A7%D9%86%DB%8C_%D8%BA%DB%8C%D8%B1%D9%85%D8%AC%D8%A7%D8%B2_-_%D9%85%D8%B1%D8%B2_%D8%AF%D9%88%D8%BA%D8%A7%D8%B1%D9%88%D9%86_15.jpg). Photo by Mohammad Berno / Avash Media, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The photo is resized and cropped for display.
