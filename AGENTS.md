# Revenue Data Lab

Revenue Data Lab is an educational site about AI, data, automation, and the systems behind revenue. Articles teach a technique, projects document a real build and its tradeoffs, and conversations share practitioner perspectives. Keep public content useful to readers exploring how these systems work.

## Content references

The following files live in `$env:USERPROFILE\Downloads` on Windows. Read the applicable files before writing or substantially revising content. A supplied, finished draft remains the source for its wording and facts when the request is for formatting.

| File | When to use it |
| --- | --- |
| `Revenue Data Lab Project Writing Guide.md` | Planning or reviewing a project case study. Use it for the site's mission, audience, what a project page should deliver, and how projects relate to articles and conversations. |
| `writelikeRaymond.md` | Drafting or substantively editing prose in Raymond's voice. Use it for style and editorial decisions. Ground personal experiences and results in the material the author supplies. |
| `project article generate.md` | Working on the Access-to-PostgreSQL reporting project. Use it as that project's source draft and as a structural example when useful. Keep its specific examples and claims tied to that project. |

On another machine, check for the guides in the user's Downloads folder. Use the supplied draft and repository guidance for whatever the available material supports. Mention a missing guide if it affects the result.

## Site conventions

- Read `README.md` for commands, content organization, and form behavior. Read `HANDOFF.md` when present and relevant to the work.
- Put content in the matching directory under `src/` and start from `docs/templates/`. Preserve existing URLs during revisions unless a move is requested. Drafts are excluded from builds.
- Preserve the shared reading layout. Use H2 for main content sections and short `sectionLabels` keyed to their IDs. Reuse `articleDiagram` and the captioned table styles. Keep figures and tables legible on phones. Follow `docs/ARTICLE-IMAGE-STYLE.md` when creating new featured art.
- Use approved public facts and clearly labeled fictional examples. Keep company data, private screenshots, and credentials out of public pages.
- Keep Contact as a simple way to get in touch. Keep newsletter collection separate from contact submissions. Render a complete signup form at every placement, with the final form immediately above the footer on every article and project.

## Local checks

- Run `npm run build` to generate `public/`. Use `npm start` for the site or `npm run preview:forms` for the loopback form receiver. Stop either preview with `Ctrl+C`.
- Check changed pages at desktop and mobile widths. Verify the content card or navigation link when an entry changes, and test the relevant tracker, image, or form behavior in the rendered site.
- Netlify form detection consumes the two declarations in the static `public/` build. Use fictional data in the local form preview. Keep site changes local until the user authorizes publishing.
