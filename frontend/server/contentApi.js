// Local content API: the data/ folder is the single source of truth for pictures, projects and the stats bar.
// Runs inside `npm run dev` and `npm run preview`. `npm run build` copies the content into dist/ (read-only).
import fs from "node:fs";
import path from "node:path";

const IMAGE_TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif", "image/avif": ".avif" };
const IMAGE_RE = /\.(jpe?g|png|webp|gif|avif|svg)$/i;
const MIME = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif",
  ".avif": "image/avif", ".svg": "image/svg+xml", ".pdf": "application/pdf",
};
const MAX_BYTES = 25 * 1024 * 1024;
const DEFAULT_STATS = { visible: true, items: [] };
const TEXT_FIELDS = ["title", "category", "place", "text", "overview", "client", "duration"];

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export default function contentApi() {
  let data, outDir, base, building;

  const SLIDER = () => path.join(data, "homepage", "home_slider");
  const STORY = () => path.join(data, "homepage", "our_story");
  const PROJECTS = () => path.join(data, "projects");
  const STATS = () => path.join(data, "homepage", "stats.json");

  const list = (dir, re) => {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
      .filter((f) => !f.startsWith(".") && re.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  };
  const url = (file) => {
    const rel = path.relative(data, file).split(path.sep).map(encodeURIComponent).join("/");
    return `${base}data/${rel}?v=${Math.round(fs.statSync(file).mtimeMs)}`;
  };
  const images = (dir) => list(dir, IMAGE_RE).map((f) => url(path.join(dir, f)));
  const readJson = (file, fallback) => {
    try {
      return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {
      if (e.code !== "ENOENT") console.warn(`[content] could not read ${file}: ${e.message}`);
      return fallback;
    }
  };
  const writeJson = (file, value) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n");
  };
  // Removed files are moved aside, not erased, so a wrong click can be undone.
  const trash = (target) => {
    const dest = path.join(data, ".trash", `${Date.now()}_${path.relative(data, target).split(path.sep).join("__")}`);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.renameSync(target, dest);
  };

  // A name coming from a request must be a single, visible path segment.
  const safe = (name) => {
    if (!name || name.startsWith(".") || /[/\\\0]/.test(name)) throw new HttpError(400, "Invalid name.");
    return name;
  };

  const projectIds = () =>
    fs.existsSync(PROJECTS())
      ? fs.readdirSync(PROJECTS(), { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith(".")).map((d) => d.name)
      : [];
  const projectDir = (id) => {
    const dir = path.join(PROJECTS(), safe(id));
    if (!fs.existsSync(dir)) throw new HttpError(404, "Project not found.");
    return dir;
  };
  const readProject = (id) => {
    const dir = path.join(PROJECTS(), id);
    const info = readJson(path.join(dir, "project.json"), {});
    const project = {
      // A folder holding only pictures is still a project, named after the folder.
      title: id.replace(/[_-]+/g, " "),
      category: "Other",
      text: "",
      highlights: [],
      createdAt: 0,
      ...info,
      id,
      photos: images(dir),
    };
    if (!Array.isArray(project.highlights)) project.highlights = [];
    return project;
  };
  const readStats = () => {
    const stats = { ...DEFAULT_STATS, ...readJson(STATS(), DEFAULT_STATS) };
    if (!Array.isArray(stats.items)) stats.items = [];
    return stats;
  };

  const getContent = () => {
    const logo = images(path.join(data, "logo"))[0] ?? null;
    const pdf = list(path.join(data, "stem_profile"), /\.pdf$/i)[0];
    const story = [1, 2].map((slot) => {
      const f = list(STORY(), IMAGE_RE).find((name) => path.parse(name).name === String(slot));
      return f ? url(path.join(STORY(), f)) : null;
    });
    return {
      logo,
      profile: pdf ? url(path.join(data, "stem_profile", pdf)) : null,
      slider: images(SLIDER()),
      story,
      stats: readStats(),
      projects: projectIds().map(readProject).sort((a, b) => b.createdAt - a.createdAt || a.title.localeCompare(b.title)),
    };
  };

  const readBody = (req) =>
    new Promise((resolve, reject) => {
      const chunks = [];
      let size = 0;
      req.on("data", (c) => {
        size += c.length;
        if (size <= MAX_BYTES) chunks.push(c);
      });
      req.on("end", () => (size > MAX_BYTES ? reject(new HttpError(413, "File is larger than 25 MB.")) : resolve(Buffer.concat(chunks))));
      req.on("error", reject);
    });
  const jsonBody = async (req) => {
    try {
      return JSON.parse(await readBody(req));
    } catch (e) {
      throw e instanceof HttpError ? e : new HttpError(400, "Invalid data.");
    }
  };

  // Saves the uploaded picture as <number>.<ext>; `slot` replaces whatever holds that number.
  const saveImage = async (req, dir, slot) => {
    const ext = IMAGE_TYPES[req.headers["content-type"]];
    if (!ext) throw new HttpError(415, "Use a JPG, PNG, WEBP, GIF or AVIF picture.");
    const body = await readBody(req);
    if (!body.length) throw new HttpError(400, "The file is empty.");
    fs.mkdirSync(dir, { recursive: true });
    const taken = list(dir, IMAGE_RE).map((f) => path.parse(f).name);
    const number = slot ?? Math.max(0, ...taken.map(Number).filter(Number.isInteger)) + 1;
    if (slot) removeSlot(dir, slot);
    fs.writeFileSync(path.join(dir, `${number}${ext}`), body, { flag: "wx" });
  };
  const removeSlot = (dir, slot) =>
    list(dir, IMAGE_RE).filter((f) => path.parse(f).name === String(slot)).forEach((f) => trash(path.join(dir, f)));
  const removeImage = (dir, name) => {
    const file = path.join(dir, safe(name));
    if (!IMAGE_RE.test(name) || !fs.existsSync(file)) throw new HttpError(404, "Picture not found.");
    trash(file);
  };

  const cleanProject = (body) => {
    const p = {};
    for (const key of TEXT_FIELDS) p[key] = String(body[key] ?? "").trim();
    p.highlights = Array.isArray(body.highlights) ? body.highlights.map((h) => String(h).trim()).filter(Boolean) : [];
    if (!p.title) throw new HttpError(400, "A project name is required.");
    return p;
  };
  const newProjectId = (title) => {
    const slug = title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "").slice(0, 60) || "project";
    const taken = new Set([...projectIds(), "new"]);
    let id = slug;
    for (let n = 2; taken.has(id); n++) id = `${slug}_${n}`;
    return id;
  };

  // Writes are accepted only from this computer, from the site's own pages.
  const assertLocalWrite = (req) => {
    const local = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress);
    const host = req.headers.host ?? "";
    const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
    const sameOrigin = !req.headers.origin || new URL(req.headers.origin).host === host;
    // The custom header forces a preflight for other websites, which is never granted.
    if (!local || !localHost || !sameOrigin || req.headers["x-admin"] !== "1") {
      throw new HttpError(403, "Editing is only allowed on this computer.");
    }
  };

  const route = async (req, parts) => {
    const [resource, a, b, c] = parts;
    const method = req.method;
    if (method === "GET" && resource === "content") return getContent();
    assertLocalWrite(req);

    if (resource === "stats" && method === "PUT") {
      const body = await jsonBody(req);
      const items = (Array.isArray(body.items) ? body.items : [])
        .map((s) => ({ value: String(s.value ?? "").trim(), label: String(s.label ?? "").trim() }))
        .filter((s) => s.value || s.label);
      return writeJson(STATS(), { visible: !!body.visible, items });
    }
    if (resource === "slider") {
      if (method === "POST") return saveImage(req, SLIDER());
      if (method === "DELETE") return removeImage(SLIDER(), a);
    }
    if (resource === "story" && (a === "1" || a === "2")) {
      if (method === "PUT") return saveImage(req, STORY(), Number(a));
      if (method === "DELETE") return removeSlot(STORY(), a);
    }
    if (resource === "projects") {
      if (method === "POST" && !a) {
        const project = cleanProject(await jsonBody(req));
        const id = newProjectId(project.title);
        writeJson(path.join(PROJECTS(), id, "project.json"), { ...project, createdAt: Date.now() });
        return { id };
      }
      const dir = projectDir(a);
      if (b === "photos" && method === "POST") return saveImage(req, dir);
      if (b === "photos" && method === "DELETE") return removeImage(dir, c);
      if (!b && method === "PUT") {
        const file = path.join(dir, "project.json");
        return writeJson(file, { ...readJson(file, {}), ...cleanProject(await jsonBody(req)) });
      }
      if (!b && method === "DELETE") return trash(dir);
    }
    throw new HttpError(404, "Unknown request.");
  };

  const send = (res, status, value) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(value));
  };

  const serveData = (res, pathname) => {
    let parts;
    try {
      parts = pathname.slice("/data/".length).split("/").map(decodeURIComponent).map(safe);
    } catch {
      // Hidden files, including .trash, are never served (next() would let Vite serve them).
      res.statusCode = 404;
      return res.end("Not found");
    }
    const file = path.join(data, ...parts);
    const type = MIME[path.extname(file).toLowerCase()];
    if (!type || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.statusCode = 404;
      return res.end("Not found");
    }
    res.setHeader("Content-Type", type);
    res.setHeader("Cache-Control", "no-cache");
    fs.createReadStream(file).pipe(res);
  };

  const middleware = (req, res, next) => {
    const { pathname } = new URL(req.url, "http://localhost");
    if (pathname.startsWith("/data/")) return serveData(res, pathname);
    if (!pathname.startsWith("/api/")) return next();
    Promise.resolve()
      .then(() => route(req, pathname.slice("/api/".length).split("/").map(decodeURIComponent)))
      .then((result) => send(res, 200, result ?? { ok: true }))
      .catch((e) => {
        if (!e.status) console.error(e);
        send(res, e.status ?? 500, { error: e.status ? e.message : "Could not save the change." });
      });
  };

  return {
    name: "stem-content-api",
    // Only the content folder: a "**/data/**" pattern would also stop src/data/ from reloading.
    config: (config) => ({
      server: { watch: { ignored: [`${path.resolve(config.root ?? ".", "data").split(path.sep).join("/")}/**`] } },
    }),
    configResolved(config) {
      building = config.command === "build";
      base = config.base;
      data = path.join(config.root, "data");
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
    closeBundle() {
      if (!building || !fs.existsSync(data)) return; // the dev server also calls this when it stops
      fs.cpSync(data, path.join(outDir, "data"), { recursive: true, filter: (src) => !path.basename(src).startsWith(".") });
      writeJson(path.join(outDir, "content.json"), getContent());
    },
  };
}
