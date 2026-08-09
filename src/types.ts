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
