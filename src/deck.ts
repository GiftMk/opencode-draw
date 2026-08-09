import type { Deck, DrawFrame, Scene } from "./types"

export const createScene = (): Scene => ({ elements: [], appState: {}, files: {} })

export const createFrame = (number: number): DrawFrame => ({
  id: crypto.randomUUID(),
  title: `Frame ${number}`,
  description: "",
  scene: createScene(),
})

export const createDeck = (): Deck => {
  const now = new Date().toISOString()
  return { id: crypto.randomUUID(), createdAt: now, updatedAt: now, frames: [createFrame(1)] }
}
