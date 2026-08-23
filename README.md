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
packages/editor  the TanStack Start app — the actual frame editor
packages/host    the bridge contract the editor uses to reach back into OpenCode
packages/plugin  the OpenCode TUI plugin — boots the built editor in-process
```

Run `pnpm install`, then `pnpm --filter @giftmk/opendraw-editor dev` to work
on the editor alone at `localhost:3000`.
