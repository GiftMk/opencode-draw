import { expect, test } from "bun:test"
import { createDeck, createFrame } from "./deck"

test("a new deck begins with one editable independent frame", () => {
  const deck = createDeck()
  const next = createFrame(2)

  expect(deck.frames).toHaveLength(1)
  expect(deck.frames[0].title).toBe("Frame 1")
  expect(next.title).toBe("Frame 2")
  expect(next.id).not.toBe(deck.frames[0].id)
  expect(next.scene).not.toBe(deck.frames[0].scene)
})
