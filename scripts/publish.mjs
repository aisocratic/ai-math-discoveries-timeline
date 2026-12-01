import { createHash } from "node:crypto"
import { readFile, readdir } from "node:fs/promises"
import { extname } from "node:path"
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3"

const required = ["R2_S3_ENDPOINT", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"]
for (const name of required) if (!process.env[name]) throw new Error(`Missing ${name}`)

const store = new S3Client({
  endpoint: process.env.R2_S3_ENDPOINT,
  region: "auto",
  credentials: {accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY},
})
const types = {".html":"text/html; charset=utf-8", ".md":"text/plain; charset=utf-8", ".json":"application/json", ".js":"application/javascript", ".css":"text/css"}
const directory = new URL("../docs/", import.meta.url)
const assets = await readdir(new URL("assets/", directory))
for (const path of [...assets.map(file => "assets/" + file), "article.md", "article.json", "index.html"]) {
  const body = await readFile(new URL(path, directory))
  await store.send(new PutObjectCommand({
    Bucket: process.env.R2_BUCKET,
    Key: "editorial/ai-math-discoveries-timeline/" + path,
    Body: body, ContentType: types[extname(path)],
    ContentMD5: createHash("md5").update(body).digest("base64"),
    CacheControl: path.startsWith("assets/") ? "public, max-age=31536000, immutable" : "no-cache",
  }))
}
