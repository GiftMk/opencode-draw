/** @jsxImportSource @opentui/solid */
import type { TuiPlugin, TuiPluginApi, TuiPluginModule } from "@opencode-ai/plugin/tui"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { basename, extname, join, normalize, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { createDeck } from "./deck"
import type { Deck } from "./types"

type SubmittedExport = { id: string; png: number[]; svg: string }
type SubmitBody = { deck: Deck; exports: SubmittedExport[] }

const contentType = (path: string) => {
  const types: Record<string, string> = {
    ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".svg": "image/svg+xml",
  }
  return types[extname(path)] ?? "application/octet-stream"
}

async function loadDeck(path: string) {
  try {
    return JSON.parse(await readFile(path, "utf8")) as Deck
  } catch {
    return createDeck()
  }
}

async function saveDeck(path: string, deck: Deck) {
  await writeFile(path, `${JSON.stringify(deck, null, 2)}\n`)
  return deck
}

function sessionID(api: TuiPluginApi) {
  const route = api.route.current
  if (route.name !== "session" || !route.params) return
  return typeof route.params.sessionID === "string" ? route.params.sessionID : undefined
}

function openBrowser(url: string) {
  const command = process.platform === "darwin" ? "open" : process.platform === "win32" ? "cmd" : "xdg-open"
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url]
  Bun.spawn([command, ...args], { stdout: "ignore", stderr: "ignore" })
}

async function submit(api: TuiPluginApi, activeSessionID: string, directory: string, deckDir: string, body: SubmitBody) {
  const exportsDir = join(deckDir, "frames")
  await mkdir(exportsDir, { recursive: true })
  const files = await Promise.all(body.exports.map(async (item) => {
    const frame = body.deck.frames.find((value) => value.id === item.id)
    const prefix = `${String(body.deck.frames.indexOf(frame! as never) + 1).padStart(2, "0")}-${item.id}`
    const pngPath = join(exportsDir, `${prefix}.png`)
    await writeFile(pngPath, new Uint8Array(item.png))
    await writeFile(join(exportsDir, `${prefix}.svg`), item.svg)
    return { ...item, path: pngPath, title: frame?.title ?? "Untitled frame", description: frame?.description ?? "" }
  }))
  const deckPath = join(deckDir, "deck.json")
  await saveDeck(deckPath, body.deck)
  const brief = [
    "I created a Draw deck for this discussion.",
    `Editable deck: ${deckPath.replace(`${directory}/`, "")}`,
    ...files.map((file, index) => `${index + 1}. ${file.title}${file.description ? ` - ${file.description}` : ""}\n   Image: ${file.path.replace(`${directory}/`, "")}`),
  ].join("\n\n")
  const result = await api.client.session.prompt({
    sessionID: activeSessionID,
    parts: [
      { type: "text", text: brief },
      ...files.map((file) => ({ type: "file" as const, mime: "image/png", filename: basename(file.path), url: pathToFileURL(file.path).href })),
    ],
  })
  if (result.error) throw new Error("OpenCode could not attach the Draw deck to this session.")
}

function startEditor(api: TuiPluginApi, activeSessionID: string) {
  const directory = api.state.path.worktree || api.state.path.directory
  if (!directory) throw new Error("OpenCode workspace paths are still loading. Try /draw again.")
  const deckKey = `giftmk.draw.deck.${activeSessionID}`
  const deckID = api.kv.get<string>(deckKey, crypto.randomUUID())
  api.kv.set(deckKey, deckID)
  const deckDir = join(directory, ".opencode", "drawings", deckID)
  const deckPath = join(deckDir, "deck.json")
  const webRoot = resolve(new URL("./web/", import.meta.url).pathname)
  const token = crypto.randomUUID()
  let server: ReturnType<typeof Bun.serve>

  const handler = async (request: Request) => {
    const url = new URL(request.url)
    const authorized = url.searchParams.get("token") === token
    if (url.pathname.startsWith("/api/") && !authorized) return new Response("Not found", { status: 404 })
    if (url.pathname === "/api/deck" && request.method === "GET") {
      await mkdir(deckDir, { recursive: true })
      return Response.json(await loadDeck(deckPath))
    }
    if (url.pathname === "/api/deck" && request.method === "PUT") {
      const deck = await request.json() as Deck
      await mkdir(deckDir, { recursive: true })
      return Response.json(await saveDeck(deckPath, deck))
    }
    if (url.pathname === "/api/submit" && request.method === "POST") {
      const body = await request.json() as SubmitBody
      try {
        await submit(api, activeSessionID, directory, deckDir, body)
        api.ui.toast({ variant: "success", title: "Draw submitted", message: `${body.deck.frames.length} frame(s) attached to chat.` })
        setTimeout(() => server.stop(), 1000)
        return Response.json({ ok: true })
      } catch (error) {
        return new Response(error instanceof Error ? error.message : "Submission failed", { status: 500 })
      }
    }
    const safePath = normalize(url.pathname === "/" ? "/index.html" : url.pathname).replace(/^[/\\]+/, "")
    const file = resolve(webRoot, safePath)
    if (!file.startsWith(webRoot)) return new Response("Not found", { status: 404 })
    const asset = Bun.file(file)
    if (!(await asset.exists())) return new Response("Not found", { status: 404 })
    const headers = { "Content-Type": contentType(file), "Cache-Control": "no-store" }
    return new Response(asset, { headers })
  }

  server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: handler })
  api.lifecycle.onDispose(() => server.stop())
  openBrowser(`${server.url}?token=${token}`)
  api.ui.toast({ variant: "info", title: "Draw opened", message: "The frame editor is open in your browser." })
}

const tui: TuiPlugin = async (api) => {
  api.keymap.registerLayer({
    commands: [{
      name: "draw.open",
      title: "Draw frames",
      category: "Plugin",
      namespace: "palette",
      slashName: "draw",
      run() {
        const id = sessionID(api)
        if (!id) {
          api.ui.toast({ variant: "warning", title: "Open a chat first", message: "/draw needs an active OpenCode session." })
          return
        }
        try {
          startEditor(api, id)
        } catch (error) {
          api.ui.toast({ variant: "error", title: "Draw could not open", message: error instanceof Error ? error.message : "Unknown error" })
        }
      },
    }],
  })
}

export default { id: "giftmk.draw", tui } satisfies TuiPluginModule & { id: string }
