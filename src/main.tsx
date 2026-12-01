import { createRoot } from "react-dom/client"
import { useEffect } from "react"
import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeRaw from "rehype-raw"
import rehypeSanitize, { defaultSchema } from "rehype-sanitize"
import { MathParts } from "./timeline/math-parts"
import { MathLayout } from "./timeline/math-layout"
import { ProofMapCover } from "./timeline/proof-map-cover"
import { TooltipProvider } from "./tooltip"
import { slugify } from "./slugify"
import "./article.css"

type Reference = { title: string; url: string }
type Metadata = {
  title: string; summary: string; cover_image: string; cover_video: string; authors: string[];
  public_url: string; sources: Reference[]; who_to_read: {name:string; url:string; note:string}[]
}
const editUrl = "https://github.com/aisocratic/ai-math-discoveries-timeline/edit/main/docs/article.md"
const schema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "iframe", "video"],
  attributes: {...defaultSchema.attributes, iframe:["src","title"], video:["src","poster","controls","muted","autoPlay","loop","playsInline"]},
}
function renderMarkdown(id: string, content: string) {
  return <div key={id} className="markdown-content"><Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw,[rehypeSanitize,schema]]}
    components={{
      h1: ({ children }) => <h1 id={slugify(String(children))}>{children}</h1>,
      iframe: ({src}) => src && /^https:\/\/(www\.youtube(?:-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/)/.test(src)
        ? <iframe src={src} loading="lazy" title="Article video" allowFullScreen /> : null,
      img: ({src,alt}) => <img src={src} alt={alt ?? ""} loading="lazy" />,
    }}>{content}</Markdown></div>
}
function Article({ post, text }: { post: Metadata; text: string }) {
  useEffect(() => {
    document.title = post.title
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
  }, [post])
  return <TooltipProvider><main>
    <header className="relative isolate h-dvh overflow-hidden">
      <img className="absolute inset-0 size-full object-cover" src={post.cover_image} alt="" />
      <ProofMapCover src={post.cover_video} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-black/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-12 mx-auto max-w-6xl px-6">
        <h1 className="max-w-4xl font-display text-5xl leading-tight md:text-7xl">{post.title}</h1>
        <p className="mt-4 max-w-3xl text-lead">{post.summary}</p>
      </div>
    </header>
    <MathLayout><p className="mb-8 flex flex-wrap justify-between gap-2 text-sm text-muted-foreground">{post.authors.join(", ")}<a className="underline" href={editUrl}>Edit this article on GitHub</a></p>
      <MathParts content={text} renderMarkdown={renderMarkdown} />
      <footer className="sources space-y-6 border-t border-border py-8">
        <a href="https://aisocratic.org/subscribe">Join the AI Socratic newsletter</a>
        <details><summary>Sources ({post.sources.length})</summary><ul>{post.sources.map(s=><li key={s.url}><a href={s.url}>{s.title}</a></li>)}</ul></details>
        <details><summary>Who to read</summary><ul>{post.who_to_read.map(s=><li key={s.url}><a href={s.url}>{s.name}</a> — {s.note}</li>)}</ul></details>
        <a href={post.public_url}>Read the AISocratic edition</a>
      </footer>
    </MathLayout>
  </main></TooltipProvider>
}
async function load(path: string) {
  const response = await fetch(new URL(path, document.baseURI))
  if (!response.ok) throw new Error(`Could not load ${path}`)
  return response
}
const root = createRoot(document.getElementById("root")!)
Promise.all([load("article.md").then(r=>r.text()), load("article.json").then(r=>r.json())])
  .then(([text,post])=>root.render(<Article text={text} post={post} />))
  .catch(()=>root.render(<p>Could not load the article. <a href="https://github.com/aisocratic/ai-math-discoveries-timeline/blob/main/docs/article.md">Read the Markdown source.</a></p>))
