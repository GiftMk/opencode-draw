import { expect, test } from "bun:test"
import { createDeck, createFrame } from "./deck"
import { normalizeDeck, persistScene } from "./types"

test("a new deck begins with one editable independent frame", () => {
  const deck = createDeck()
  const next = createFrame(2)

  expect(deck.frames).toHaveLength(1)
  expect(deck.frames[0].title).toBe("Frame 1")
  expect(next.title).toBe("Frame 2")
  expect(next.id).not.toBe(deck.frames[0].id)
  expect(next.scene).not.toBe(deck.frames[0].scene)
})

test("scene persistence omits Excalidraw's runtime collaborators collection", () => {
  const scene = persistScene({ elements: [], files: {}, appState: { collaborators: new Map(), theme: "light" } })

  expect(scene.appState).toEqual({ theme: "light" })
})

test("existing JSON decks discard a previously serialized collaborators object", () => {
  const deck = createDeck()
  deck.frames[0].scene.appState = { collaborators: {}, theme: "dark" }

  expect(normalizeDeck(deck).frames[0].scene.appState).toEqual({ theme: "dark" })
})
