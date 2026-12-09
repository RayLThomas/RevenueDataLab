# Revenue Data Lab

Static site built with [Eleventy](https://www.11ty.dev/) 3.

- `npm install` – install dependencies
- `npm start` – local dev server
- `npm run build` – build to `public/`

Source lives in `src/`; `public/` is generated output and is git-ignored.

## Adding content

Copy a starter from `docs/templates/` into the matching folder in `src/`, fill in the front matter, and remove `draft: true` to publish. Drafts are never built. Navigation and homepage sections appear when they have published content. Published entries appear in the section index, sitemap and (for articles) the RSS feed automatically.

| Content | Folder | Starter | Notes |
| --- | --- | --- | --- |
| Project | `src/projects/` | `docs/templates/project.md` | `featured: true` prioritizes it on the homepage. When no project is marked featured, the homepage shows the three newest published projects. |
| Article | `src/articles/` | `docs/templates/article.md` | Optional `categories`, `tags`, `author`, `readingTime`; related articles share a category; images follow `docs/ARTICLE-IMAGE-STYLE.md` |
| Conversation | `src/conversations/` | `docs/templates/conversation.md` | `youtubeId` embeds the video via youtube-nocookie; related conversations share a topic |

Files are Markdown; the file name becomes the URL (`src/articles/my-post.md` → `/articles/my-post/`). All entries use `title` and `date`, and listings are newest first.

## Reading layout

Article, project, and conversation pages share a section tracker. Use H2 headings for main sections and H3 headings for subsections. The tracker appears when a page has at least two headings and reuses any explicit heading IDs. Readers on small screens can expand **On this page** to jump to a section. Optional sectionLabels front matter maps a heading ID to a short tracker label and section label. Section backgrounds blend at the boundaries. A short accent line and heading movement follow scroll position, with a static fallback for reduced motion.

Use an inline HTML figure with the articleDiagram class for explanatory diagrams. Keep labels as selectable text, describe the takeaway in a figcaption, and preview the figure at narrow and wide widths.

For captioned data tables, place an HTML table with the articleTable class inside an articleTableScroll wrapper. Give column headers a scope, name the wrapper from the caption, and apply articleTableNumber to cells that should align numerically.

## Custom 404 page

`src/404.njk` builds to `public/404.html`. Netlify serves that file for unmatched static routes. The local form preview also serves it with HTTP 404. Test by opening a missing path on port 8081. [Netlify custom 404 handling](https://docs.netlify.com/manage/routing/redirects/redirect-options/#custom-404-page-handling)

## Contact and newsletter

Run `npm run preview:forms` (Python 3 is needed for this optional preview) and open [http://127.0.0.1:8081/](http://127.0.0.1:8081/). Stop it with `Ctrl+C`. The preview accepts and validates test submissions on loopback, without sending or retaining them. It builds into `.form-preview/`; the normal static build still goes to `public/`. If the preview port is occupied, pass `-- --port 8082`.

The production build declares `contact` and `newsletter` for Netlify Forms. The homepage declares the newsletter once, and the other signup forms post under the same name. Each form sends to the site's `/thanks/` route. Enable form detection in the Netlify site settings before deploying the `public/` build. Contact submissions and newsletter signup addresses appear separately in the site's Forms tab. Sending a newsletter requires a mailing tool that uses those addresses. [Netlify Forms setup](https://docs.netlify.com/manage/forms/setup/)

The static HTML for each article and project contains a newsletter signup form in the body and another immediately above the footer. Entries with at least 2,000 words of prose and enough text blocks get a second signup form in the body. The homepage has its own signup form.

## Icons

Each icon is its own file in `src/images/icons/` (24x24 viewBox, transparent background). Outlines are white (`#F8FAFC`) with blue/cyan/teal (`#3B82F6`, `#06B6D4`, `#2DD4BF`) gradient accents defined with native `<linearGradient>`. The shortcode gives every rendered icon unique gradient ids (`rdl-a` / `rdl-b` become `rdl-a-N`), so repeats never collide. On white cards, CSS switches the outline to dark navy. Render one in any template:

```njk
{% icon "date" %}                         {# decorative: aria-hidden #}
{% icon "linkedin", "LinkedIn profile" %} {# meaningful: role="img" + aria-label #}
{% icon "database", "", "32px" %}         {# optional size #}
```

To add an icon, drop a new `name.svg` in that folder using the same pattern: white root stroke, accent paths with `stroke="url(#rdl-a)"` or `url(#rdl-b)`, and gradients defined with `gradientUnits="userSpaceOnUse"`. An unknown name fails the build. Technology and category names map to icons through the `techIcon` filter in `.eleventy.js`.

## Configuration

`src/_data/site.json` is the one place for site-wide settings: `name`, `url`, `description`, `authorName`, `linkedin`, `github` and `ogImage`. The footer LinkedIn/GitHub links, the About page link and bylines appear only once these are set. A page can override the byline with `author` and `authorLinkedin`. Navigation lives in `src/_data/navigation.json`.

SEO output: canonical and Open Graph tags (from `site.url`), `/sitemap.xml`, `/robots.txt` and the articles feed at `/feed.xml`. Code blocks are highlighted at build time (Prism, no client JavaScript).
