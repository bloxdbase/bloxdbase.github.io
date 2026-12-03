# BloxdBase

The creator command center for [Bloxd.io](https://bloxd.io) — one station that wires the
**BloxdBlocks** logic engine and the **BloxdBuilder** world studio into a single terminal,
with every related resource indexed in one registry.

The whole site is a single, self-contained **`index.html`** — markup, styles and scripts
inline. No framework, no build step, no runtime dependencies, no backend: the file can be
served as-is by any static host (GitHub Pages included).

---

## The four views

| Route          | View                 | What it does                                                                                                      |
| -------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `#/`           | **Nexus**            | Landing station: hero readouts, live counters, category matrix, featured drops.                                    |
| `#/forge`      | **The Logic Forge**  | Three-pane workbench: logic node rail, the live BloxdBlocks editor embedded in an iframe, and a command terminal.  |
| `#/plinth`     | **Architect's Plinth** | Isometric construction stage with a five-layer stack, blueprint/render toggle and a validated deploy hand-off.   |
| `#/registry`   | **The Global Registry** | Searchable, filterable index of every external node (logic, structure, asset, core).                            |

Routes live in the URL hash, so every deep link — `#/forge`, `#/registry?type=logic` — is a
real, shareable URL that works on any static host (GitHub Pages project sites included) and
even when the file is opened locally, with no server rewrite. Unknown hashes render a
"Signal lost" 404 inside the shell. A path-style link (`/forge`) is still honoured when the
host serves `index.html` for it, which the sandbox dev server does.

## Connected tools

| Tool         | URL                                                                        | Where it appears            |
| ------------ | -------------------------------------------------------------------------- | --------------------------- |
| BloxdBlocks  | `https://christynege4-creator.github.io/BloxdBlox/bloxdcodetool`            | Embedded on `#/forge`       |
| BloxdBlocks docs / download / home | `.../BloxdBlox/{docs/docs.html,download.html,}` | Registry + header/footer links |
| BloxdBuilder | `https://christynege4-creator.github.io/`                                   | `/plinth` hand-off links    |

Every external URL lives in one place: the `TOOLS` and `RESOURCES` objects in `index.html`.
Nothing else hardcodes a destination.

> The Plinth does not frame BloxdBuilder: that URL currently serves an empty document, so
> the view renders its own isometric stage and hands off through "Open BloxdBuilder" /
> "Deploy to Bloxd". When the studio publishes a real page, point `TOOLS.builder.url` at it
> and the frame can take over.

## Running it

There is nothing to install or compile — serve the folder:

```bash
npx vite --port 5173      # or: python3 -m http.server 5173
```

Open <http://localhost:5173>.

In the Base44 sandbox the same file is served by Docker Compose on **host port 3000**,
from a `node:22-alpine` image with the repository bind-mounted and Vite in dev mode, so
edits to `index.html` hot-reload with no rebuild. See the environment setup notes for the
Compose file, healthcheck and preview-host configuration.

### Preview hosts

Vite accepts the sandbox preview hostname through the platform-provided
`__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` variable (appended to `server.allowedHosts` by
Vite ≥ 6.1). No `vite.config.ts` is needed today; if one is added, keep appending that
variable so the preview keeps working.

## Project layout

Everything lives in `index.html`, in this order:

| Block | What it holds |
| --- | --- |
| `<head>` + `<style>` | design tokens, layout, header/footer, hero and cards, then the page styles (workbench, studio, registry matrix) and the responsive rules |
| `<body>` markup | scan beam, `#site-header`, `<main id="app">`, `#site-footer`, toast |
| `<script>` — data | `TOOLS` (external URLs), `LOGIC_NODES`, `TERMINAL_COMMANDS`, `RESOURCES`, `FEATURED_DROPS`, `CATEGORIES`, `LAYERS`, `HERO_STATS` |
| `<script>` — components | header + nav indicator, footer blueprint tree, toast/clipboard, scroll beam & reveal, counters, voxel artwork, isometric stage |
| `<script>` — pages | `renderHome`, `renderForge`, `renderPlinth`, `renderRegistry` |
| `<script>` — boot | `createRouter` (hash routes, `hashchange`), the route table and the 404 view |

`assets/` holds the logo and favicon, referenced relatively so the file works from any path.

Content is data-driven: to add a registry entry, a logic node or a featured drop, edit the
data block at the top of the `<script>` and the views pick it up.

## Design system

"Structural Synapse" / Obsidian Blueprint — a dark charcoal base (`#0A0B10`) with teal and
orange accents, Space Grotesk for display/UI and JetBrains Mono for readouts, hairline
grid overlays and a single scan beam. Tokens live at the top of the `<style>` block; both
fonts load from Google Fonts and degrade to system fonts when blocked. Icons are Font
Awesome 6 (CDN): nav tabs, header actions, footer nodes, registry actions and the Plinth
deploy button. Nav icons are hidden on narrow screens.

## Behaviour notes

- **Copy to clipboard** — the Forge terminal and node cartridges copy the generated
  JavaScript. If the browser denies clipboard access (unfocused or headless tab), the
  snippet is printed to the console and the toast reports the fallback instead of failing
  silently.
- **Motion** — reveal-on-scroll and the header's sliding nav indicator respect
  `prefers-reduced-motion`.
- **No data collection** — the site stores nothing, sets no cookies and calls no API of its
  own. It only links to and frames the external tools above.

## License

[MIT](LICENSE) © 2026 BloxdBase
