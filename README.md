# opendraw

A Duffle-themed, Excalidraw-powered frame editor for OpenCode.

Use `/draw` from an active OpenCode session. It opens a local browser companion with independent Excalidraw canvases for each frame, then drafts a structured frame brief into the OpenCode prompt on submission. Review it and press Enter when you are ready for the AI to respond.

## Install

```sh
opencode plugin @giftmk/opendraw
```

Restart OpenCode after installing so it loads the TUI plugin, then invoke `/draw` inside a chat.

## Data

Decks live in the active workspace at `.opencode/drawings/<deck-id>/`:

- `deck.json` stores editable frame metadata and Excalidraw scene data.
- `frames/*.png` and `frames/*.svg` are generated at submission.

The bridge listens only on `127.0.0.1`, uses an ephemeral port, and requires a per-editor URL token for all data requests.

## Visual System

The companion mirrors Duffle's iA Writer Quattro/iA Writer Mono typography, neutral warm surfaces, rust-orange primary palette, thin borders, and corresponding dark-mode token values.
