# A Timeline of AI's Mathematical Discoveries

A standalone editorial edition of the [AISocratic article](https://aisocratic.org/blog/ai-math-discoveries-timeline). The page includes the proof-map cover, timeline, charts, problem bingo, and animated explainers.

## Edit the article

1. Open [the article in GitHub’s editor](https://github.com/aisocratic/ai-math-discoveries-timeline/edit/main/docs/article.md). Use Markdown for paragraphs, headings, images, and links.
2. Choose **Commit changes**. Select a new branch and open a pull request for review, or commit to main if your team publishes directly.
3. GitHub Pages publishes the contents of `docs/` from main. Changes to the article and its metadata appear after Pages publishes. They apply to this standalone edition. The AISocratic website has its own publishing workflow.

The title, summary, author credits, media URLs and sources are in [article.json](docs/article.json). To change an existing dated heading or the opening words of a discovery passage, also update the matching entry in [events.ts](src/timeline/events.ts). Those entries connect the article, sidebar and cards. Edit card explanations in [discoveries.ts](src/timeline/discoveries.ts).

## Change the design or interactions

Use Node 22.14+ and pnpm. Run `pnpm install --frozen-lockfile`, `pnpm exec tsc --noEmit`, and `pnpm build`. Commit the generated `docs/index.html` and `docs/assets/` alongside source changes. Only code changes need a build. The published page loads `article.md` and `article.json` directly.

Repository collaborators with write access can propose or commit edits. A repository administrator can invite editors under **Settings → Collaborators and teams**.
