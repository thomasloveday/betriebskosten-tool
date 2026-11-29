// Serves the static export (./out) under the app's basePath, like the real host does.
// Usage: node e2e/serve.mjs [port]
import http from "node:http"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve("out")
const base = "/betriebskosten"
const port = Number(process.argv[2]) || 3210
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
}

http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0])
    if (url !== base && !url.startsWith(base + "/")) {
      res.writeHead(404)
      return res.end()
    }
    const rel = url.slice(base.length) || "/"
    for (const candidate of [rel, rel + ".html", path.join(rel, "index.html")]) {
      const file = path.join(root, candidate)
      if (file.startsWith(root) && fs.existsSync(file) && fs.statSync(file).isFile()) {
        res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" })
        return fs.createReadStream(file).pipe(res)
      }
    }
    res.writeHead(404, { "content-type": types[".html"] })
    fs.createReadStream(path.join(root, "404.html")).pipe(res)
  })
  .listen(port, () => console.log(`serving ${root} at http://127.0.0.1:${port}${base}/`))
