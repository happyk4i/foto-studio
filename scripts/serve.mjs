// Server statis untuk hasil `npm run build` (folder dist/), tanpa dependency.
// Rute yang tidak punya berkas fisik dibelokkan ke index.html supaya SPA tetap jalan
// saat tautan dibuka langsung (mis. /booking/MS-..., /admin, /seleksi/GS-...).
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../dist/", import.meta.url));
const PORT = Number(process.env.PORT ?? 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".ico": "image/x-icon",
};

const isFile = async (path) => {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
};

const send = (res, file, status = 200) => {
  const ext = extname(file).toLowerCase();
  const immutable = file.includes(`${sep}assets${sep}`);
  res.writeHead(status, {
    "Content-Type": TYPES[ext] ?? "application/octet-stream",
    "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
    "X-Content-Type-Options": "nosniff",
  });
  createReadStream(file).pipe(res);
};

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  if (path.endsWith("/")) path += "index.html";

  const target = resolve(join(ROOT, normalize(path).replace(/^(\.\.[/\\])+/, "")));
  if (!target.startsWith(ROOT)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  if (await isFile(target)) {
    send(res, target);
    return;
  }

  // Berkas ber-ekstensi yang tidak ada memang 404; selain itu fallback ke shell SPA.
  if (extname(path)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    return;
  }

  const shell = join(ROOT, "index.html");
  if (await isFile(shell)) send(res, shell);
  else res.writeHead(500, { "Content-Type": "text/plain" }).end("dist/ belum dibangun: jalankan npm run build");
}).listen(PORT, () => console.log(`Mutu Studio siap di http://localhost:${PORT}`));
