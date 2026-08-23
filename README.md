# opendraw ✎ᕕ( ᐛ )ᕗ

A `/draw` plugin for OpenCode. Opens an Excalidraw canvas for each frame in
your browser, then drafts what you sketch straight into the chat prompt.

## Install

```sh
opencode plugin @giftmk/opendraw
```

Restart OpenCode, then run `/draw` inside a chat.

## Local Development

opendraw is a pnpm workspace:

```
packages/editor  the TanStack Start editor app
packages/host    the bridge used by the editor to call OpenCode
packages/plugin  the OpenCode TUI plugin that boots up the editor
```

Run `pnpm install`, then `pnpm --filter @giftmk/opendraw-editor dev` to work
on the editor alone at `localhost:3000`.
