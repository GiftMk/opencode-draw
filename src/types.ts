export type Scene = {
  elements: readonly Record<string, unknown>[]
  appState: Record<string, unknown>
  files: Record<string, unknown>
}

export type DrawFrame = {
  id: string
  title: string
  description: string
  scene: Scene
}

export type Deck = {
  id: string
  createdAt: string
  updatedAt: string
  frames: DrawFrame[]
}

// Excalidraw keeps live collaborators in a Set. JSON turns it into an object,
// which cannot be restored as a collaborator collection on the next launch.
export function persistScene(scene: Scene): Scene {
  const { collaborators: _collaborators, ...appState } = scene.appState
  return { ...scene, appState }
}

export function normalizeDeck(deck: Deck): Deck {
  return { ...deck, frames: deck.frames.map((frame) => ({ ...frame, scene: persistScene(frame.scene) })) }
}
