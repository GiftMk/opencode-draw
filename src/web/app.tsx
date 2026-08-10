import { Excalidraw, exportToBlob, exportToSvg } from "@excalidraw/excalidraw"
import { memo, useEffect, useRef, useState, type ComponentProps } from "react"
import { createFrame } from "../deck"
import { persistScene, type Deck, type Scene } from "../types"

type ExcalidrawApi = Parameters<NonNullable<ComponentProps<typeof Excalidraw>["excalidrawAPI"]>>[0]

const FrameCanvas = memo(function FrameCanvas(props: {
  frame: { id: string; scene: Scene }
  api: { current: ExcalidrawApi | null }
  onSceneChange: (scene: Scene) => void
}) {
  // Excalidraw treats initialData as mount-only. Keep it stable while edits update the parent deck.
  const [initialScene] = useState(props.frame.scene)

  return <Excalidraw
    initialData={initialScene as never}
    excalidrawAPI={(value) => { props.api.current = value }}
    onChange={(elements, appState, files) => props.onSceneChange(persistScene({ elements, appState, files } as unknown as Scene))}
  />
}, (previous, next) => previous.frame.id === next.frame.id)

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const endpoint = new URL(url, window.location.href)
  const token = new URLSearchParams(window.location.search).get("token")
  if (token) endpoint.searchParams.set("token", token)
  const response = await fetch(endpoint, { headers: { "Content-Type": "application/json" }, ...options })
  if (!response.ok) throw new Error(await response.text())
  return response.json() as Promise<T>
}

export function App() {
  const [deck, setDeck] = useState<Deck | null>(null)
  const [selected, setSelected] = useState(0)
  const [status, setStatus] = useState("Loading")
  const api = useRef<ExcalidrawApi | null>(null)

  useEffect(() => {
    void request<Deck>("/api/deck").then((value) => {
      setDeck(value)
      setStatus("Saved")
    }).catch((error: Error) => setStatus(error.message))
  }, [])

  const frame = deck?.frames[selected]
  const update = (fn: (value: Deck) => Deck) => {
    setDeck((current) => current ? { ...fn(current), updatedAt: new Date().toISOString() } : current)
    setStatus("Unsaved")
  }

  useEffect(() => {
    if (!deck || status !== "Unsaved") return
    const timer = window.setTimeout(() => {
      void request<Deck>("/api/deck", { method: "PUT", body: JSON.stringify(deck) })
        .then(() => setStatus("Saved"))
        .catch((error: Error) => setStatus(error.message))
    }, 500)
    return () => window.clearTimeout(timer)
  }, [deck, status])

  const addFrame = () => {
    if (!deck) return
    const next = createFrame(deck.frames.length + 1)
    update((value) => ({ ...value, frames: [...value.frames, next] }))
    setSelected(deck.frames.length)
  }

  const remove = () => {
    if (!deck || deck.frames.length === 1) return
    update((value) => ({ ...value, frames: value.frames.filter((_, index) => index !== selected) }))
    setSelected(Math.max(0, selected - 1))
  }

  const duplicate = () => {
    if (!deck || !frame) return
    const copy = { ...frame, id: crypto.randomUUID(), title: `${frame.title} copy` }
    update((value) => ({ ...value, frames: [...value.frames.slice(0, selected + 1), copy, ...value.frames.slice(selected + 1)] }))
    setSelected(selected + 1)
  }

  const submit = async () => {
    if (!deck) return
    setStatus("Exporting")
    const currentApi = api.current
    let submissionDeck = deck
    if (currentApi && frame) {
      const scene = persistScene({ elements: currentApi.getSceneElements(), appState: currentApi.getAppState(), files: currentApi.getFiles() } as unknown as Scene)
      submissionDeck = { ...deck, updatedAt: new Date().toISOString(), frames: deck.frames.map((item, index) => index === selected ? { ...item, scene } : item) }
      setDeck(submissionDeck)
    }
    const latest = await request<Deck>("/api/deck", { method: "PUT", body: JSON.stringify(submissionDeck) })
    const exports = await Promise.all(latest.frames.map(async (item) => {
      const blob = await exportToBlob({ elements: item.scene.elements as never, appState: item.scene.appState as never, files: item.scene.files as never, mimeType: "image/png" })
      const svg = await exportToSvg({ elements: item.scene.elements as never, appState: item.scene.appState as never, files: item.scene.files as never })
      return { id: item.id, png: await blob.arrayBuffer(), svg: new XMLSerializer().serializeToString(svg) }
    }))
    await request("/api/submit", {
      method: "POST",
      body: JSON.stringify({ deck: latest, exports: exports.map((item) => ({ ...item, png: Array.from(new Uint8Array(item.png)) })) }),
    })
    setStatus("Drafted in OpenCode")
  }

  if (!deck || !frame) return <main className="empty">{status}</main>

  return <main className="draw-app">
    <header className="topbar">
      <div className="brand"><h1>opendraw</h1></div>
      <div className="actions"><span className="saved">{status}</span><button className="button primary" onClick={() => void submit()}>Submit to chat</button></div>
    </header>
    <section className="workspace">
      <aside className="frames">
        <div className="frames-header"><span>Frames</span><button className="icon-button" title="Add frame" onClick={addFrame}>+</button></div>
        {deck.frames.map((item, index) => <button className={`frame-card ${index === selected ? "active" : ""}`} key={item.id} onClick={() => setSelected(index)}>
          <span className="frame-number">{String(index + 1).padStart(2, "0")}</span><span className="frame-title">{item.title}</span>
        </button>)}
      </aside>
      <section className="editor">
        <div className="frame-meta">
          <div className="field"><label htmlFor="title">Title</label><input id="title" value={frame.title} onChange={(event) => update((value) => ({ ...value, frames: value.frames.map((item, index) => index === selected ? { ...item, title: event.target.value } : item) }))} /></div>
          <div className="field"><label htmlFor="description">Description</label><textarea id="description" rows={1} value={frame.description} placeholder="What does this frame communicate?" onChange={(event) => update((value) => ({ ...value, frames: value.frames.map((item, index) => index === selected ? { ...item, description: event.target.value } : item) }))} /></div>
          <div className="frame-tools"><button className="button" onClick={duplicate}>Duplicate</button><button className="button" disabled={deck.frames.length === 1} onClick={remove}>Remove</button></div>
        </div>
        <div className="canvas">
          <FrameCanvas key={frame.id} frame={frame} api={api} onSceneChange={(scene) => update((value) => ({ ...value, frames: value.frames.map((item, index) => index === selected ? { ...item, scene } : item) }))} />
        </div>
      </section>
    </section>
  </main>
}
