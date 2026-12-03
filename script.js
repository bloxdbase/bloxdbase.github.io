(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
const PALETTES = {
  teal: { top: "#7CFFDF", left: "#00D6A3", right: "#007E5E" },
  orange: { top: "#FFB27A", left: "#FF7A2E", right: "#A93900" },
  ghost: { top: "#F4F4F9", left: "#C9CEDF", right: "#7E8598" }
};
function cube(cx, cy, size, palette) {
  const w = size;
  const h = size * 0.5;
  const d = size * 0.85;
  return [
    `<polygon points="${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h} ${cx - w},${cy}" fill="${palette.top}"/>`,
    `<polygon points="${cx - w},${cy} ${cx},${cy + h} ${cx},${cy + h + d} ${cx - w},${cy + d}" fill="${palette.left}"/>`,
    `<polygon points="${cx},${cy + h} ${cx + w},${cy} ${cx + w},${cy + d} ${cx},${cy + h + d}" fill="${palette.right}"/>`
  ].join("");
}
function voxelArt(accent) {
  const p = PALETTES[accent];
  const faces = [
    cube(100, 84, 20, p),
    cube(134, 96, 34, p),
    cube(100, 112, 34, p),
    cube(118, 142, 34, p)
  ].join("");
  return `<svg class="voxel" viewBox="0 0 240 200" aria-hidden="true" focusable="false">${faces}</svg>`;
}
function logoMark(className = "brand__mark") {
  return `<svg class="${className}" viewBox="0 0 40 44" aria-hidden="true" focusable="false">
    <polygon points="20,1 38,11 20,21 2,11" fill="#00FFC2"/>
    <polygon points="2,11 20,21 20,43 2,33" fill="#0A5E4C"/>
    <polygon points="38,11 20,21 20,43 38,33" fill="#FF5C00"/>
  </svg>`;
}
const TOOLS = {
  blocks: {
    url: "https://bloxdbase.github.io/BloxdBlox/bloxdcodetool.html",
    home: "https://bloxdbase.github.io/BloxdBlox/",
    docs: "https://bloxdbase.github.io/BloxdBlox/docs/docs.html",
    download: "https://bloxdbase.github.io/BloxdBlox/download.html"
  },
  builder: {
    url: "https://bloxdbase.github.io/"
  },
  bloxd: {
    url: "https://bloxd.io"
  }
};
const LOGIC_NODES = [
  {
    id: "on-join",
    category: "EVENT",
    name: "On Player Join",
    detail: "Fires once for every player entering the world.",
    snippet: 'onPlayerJoin = (playerId) => {\n  api.sendMessage(playerId, "Welcome!");\n};'
  },
  {
    id: "on-tick",
    category: "EVENT",
    name: "On Tick",
    detail: "Runs on every server tick — keep the body cheap.",
    snippet: "onTick = (time) => {\n  // runs every server tick\n};"
  },
  {
    id: "send-message",
    category: "ACTION",
    name: "Send Message",
    detail: "Push one chat line to a single player.",
    snippet: 'api.sendMessage(playerId, "Your message");'
  },
  {
    id: "give-item",
    category: "ACTION",
    name: "Give Item",
    detail: "Add an item stack to a player inventory.",
    snippet: 'api.giveItem(playerId, "itemId", 1);'
  },
  {
    id: "set-block",
    category: "ACTION",
    name: "Set Block",
    detail: "Write a single block into world coordinates.",
    snippet: 'api.setBlock(x, y, z, "blockId");'
  },
  {
    id: "if-alive",
    category: "CONTROL",
    name: "If Alive",
    detail: "Guard a branch behind a liveness check.",
    snippet: "if (api.isAlive(playerId)) {\n  // do something\n}"
  },
  {
    id: "random-int",
    category: "VALUE",
    name: "Random Int",
    detail: "Roll an integer inside an inclusive range.",
    snippet: "api.randomInt(1, 10)"
  }
];
const TERMINAL_COMMANDS = [
  {
    id: "sendMessage",
    name: "api.sendMessage",
    signature: "api.sendMessage(playerId, message)",
    note: "Send a chat line to one player."
  },
  {
    id: "broadcast",
    name: "api.broadcast",
    signature: "api.broadcast(message)",
    note: "Send a chat line to every player online."
  },
  {
    id: "setBlock",
    name: "api.setBlock",
    signature: "api.setBlock(x, y, z, blockId)",
    note: "Write a single block into the world."
  },
  {
    id: "giveItem",
    name: "api.giveItem",
    signature: "api.giveItem(playerId, itemId, count)",
    note: "Add an item stack to an inventory."
  },
  {
    id: "getPosition",
    name: "api.getPosition",
    signature: "api.getPosition(playerId)",
    note: "Read a player world position."
  },
  {
    id: "isAlive",
    name: "api.isAlive",
    signature: "api.isAlive(playerId)",
    note: "Boolean check for condition blocks."
  }
];
const RESOURCES = [
  {
    id: "bloxdblocks-editor",
    name: "BloxdBlocks Editor",
    kind: "Visual code builder",
    type: "logic",
    source: "GitHub Pages",
    url: TOOLS.blocks.url,
    note: "Wire events, game APIs and logic blocks, then copy the generated JavaScript.",
    tags: "editor logic javascript scripting workspace"
  },
  {
    id: "bloxdblocks-docs",
    name: "BloxdBlocks Docs",
    kind: "Reference manual",
    type: "logic",
    source: "GitHub Pages",
    url: TOOLS.blocks.docs,
    note: "Every block, event and API method documented inside the tool.",
    tags: "docs reference api events methods"
  },
  {
    id: "bloxdblocks-download",
    name: "BloxdBlocks Download",
    kind: "Offline build",
    type: "logic",
    source: "GitHub Pages",
    url: TOOLS.blocks.download,
    note: "Take the builder offline and keep workspaces on your own machine.",
    tags: "download offline workspace file"
  },
  {
    id: "bloxdblocks-home",
    name: "BloxdBlocks",
    kind: "Product home",
    type: "logic",
    source: "GitHub Pages",
    url: TOOLS.blocks.home,
    note: "The landing page for the visual world-code builder.",
    tags: "home landing product bloxdblocks"
  },
  {
    id: "bloxdbuilder",
    name: "BloxdBuilder",
    kind: "World construction studio",
    type: "structure",
    source: "GitHub Pages",
    url: TOOLS.builder.url,
    note: "Lay out terrain, structures and props for Bloxd.io worlds.",
    tags: "builder structure terrain voxel world studio"
  },
  {
    id: "plinth-workspace",
    name: "Architect's Plinth",
    kind: "BloxdBase workspace",
    type: "structure",
    source: "BloxdBase",
    url: "/plinth",
    note: "Layer stack, blueprint/render modes and a validated deploy hand-off.",
    tags: "plinth workspace layers blueprint render deploy"
  },
  {
    id: "texture-packs",
    name: "Texture Pack Library",
    kind: "Reskins & visual styles",
    type: "asset",
    source: "BloxdBase Library",
    url: "https://bloxdbase.base44.app/texture-packs",
    note: "Community texture packs for every block face in your world.",
    tags: "texture pack asset reskin visual"
  },
  {
    id: "mods",
    name: "Mod Library",
    kind: "Gameplay modifications",
    type: "asset",
    source: "BloxdBase Library",
    url: "https://bloxdbase.base44.app/mods",
    note: "Drop-in gameplay mods built by the community.",
    tags: "mod asset gameplay plugin"
  },
  {
    id: "schematics",
    name: "Schematic Library",
    kind: "Build templates",
    type: "asset",
    source: "BloxdBase Library",
    url: "https://bloxdbase.base44.app/schematics",
    note: "Ready-made structures to paste into a fresh world.",
    tags: "schematic asset build template structure"
  },
  {
    id: "bloxd-io",
    name: "Bloxd.io",
    kind: "The game",
    type: "core",
    source: "bloxd.io",
    url: TOOLS.bloxd.url,
    note: "The voxel platform both engines build for.",
    tags: "bloxd game platform core"
  },
  {
    id: "creator-github",
    name: "Creator GitHub",
    kind: "Source repositories",
    type: "core",
    source: "github.com",
    url: "https://github.com/bloxdbase",
    note: "Source for BloxdBlocks, BloxdBuilder and every deployment.",
    tags: "github source code repository core"
  },
  {
    id: "discord",
    name: "Community Discord",
    kind: "Creator channel",
    type: "core",
    source: "dc.gg",
    url: "https://dc.gg/bloxdbase",
    note: "Share builds, request nodes and ship alongside other creators.",
    tags: "discord community chat core"
  }
];
const FEATURED_DROPS = [
  {
    id: "gravity-shift",
    name: "Gravity Shift Mod",
    kind: "Mod",
    copy: "Toggle gravity on command and float through your builds.",
    author: "Newton",
    saves: "2,101 saves",
    accent: "teal",
    url: "https://bloxdbase.base44.app/mods"
  },
  {
    id: "spawn-castle",
    name: "Spawn Castle",
    kind: "Schematic",
    copy: "A ready-to-use medieval castle schematic for spawn areas.",
    author: "ArchBuilder",
    saves: "1,500 saves",
    accent: "orange",
    url: "https://bloxdbase.base44.app/schematics"
  },
  {
    id: "neon-cyber",
    name: "Neon Cyber Pack",
    kind: "Texture Pack",
    copy: "A glowing neon reskin with cyberpunk vibes for your world.",
    author: "PixelMage",
    saves: "1,244 saves",
    accent: "ghost",
    url: "https://bloxdbase.base44.app/texture-packs"
  }
];
const CATEGORIES = [
  { name: "Texture Packs", note: "Reskins & visual styles", count: "38", type: "asset" },
  { name: "Mods", note: "Gameplay modifications", count: "24", type: "logic" },
  { name: "Schematics", note: "Build templates & structures", count: "61", type: "structure" },
  { name: "World Tools", note: "Editors & script engines", count: "09", type: "logic" }
];
const LAYERS = [
  { id: "terrain", name: "Terrain", note: "base plate" },
  { id: "structures", name: "Structures", note: "build volumes" },
  { id: "props", name: "Props", note: "scatter" },
  { id: "lighting", name: "Lighting", note: "emissive pass" },
  { id: "scripts", name: "Scripts", note: "bloxdblocks link" }
];
const HERO_STATS = [
  { label: "Builds created", value: 128400 },
  { label: "Blocks scripted", value: 4812e3 },
  { label: "Creators online", value: 1204 },
  { label: "Nodes wired", value: 96300 }
];
const NAV = [
  { path: "/", label: "Nexus" },
  { path: "/forge", label: "Forge" },
  { path: "/plinth", label: "Plinth" },
  { path: "/registry", label: "Registry" }
];
function mountHeader(root) {
  root.innerHTML = `
    <div class="shell site-header__shell">
      <a class="brand" href="/" data-link aria-label="BloxdBase home">
        ${logoMark()}
        <span class="brand__text">
          <strong>BloxdBase</strong>
          <em>creator command center</em>
        </span>
      </a>

      <nav class="nav" aria-label="Primary">
        <div class="nav__track">
          <span class="nav__indicator" aria-hidden="true"></span>
          ${NAV.map(
    (item) => `<a class="nav__link" href="${item.path}" data-link data-nav="${item.path}">${item.label}</a>`
  ).join("")}
        </div>
      </nav>

      <div class="header__actions">
        <a class="btn btn--ghost btn--sm" href="${TOOLS.blocks.home}" target="_blank" rel="noopener">
          BloxdBlocks <span aria-hidden="true">↗</span>
        </a>
        <a class="btn btn--primary btn--sm" href="/forge" data-link>Launch Forge</a>
      </div>
    </div>
  `;
  const track = root.querySelector(".nav__track");
  const indicator = root.querySelector(".nav__indicator");
  const links = Array.from(root.querySelectorAll("[data-nav]"));
  if (!track || !indicator) return;
  let current = "/";
  const paint = () => {
    const active = links.find((link) => link.dataset.nav === current) ?? links[0];
    links.forEach((link) => link.classList.toggle("is-active", link === active));
    indicator.style.width = `${active.offsetWidth}px`;
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
  };
  const setActive = (path) => {
    current = path;
    paint();
    requestAnimationFrame(paint);
  };
  setActive(location.pathname);
  window.addEventListener("resize", paint);
  document.addEventListener("route:change", (event) => {
    setActive(event.detail.path);
  });
}
const TREE = [
  { glyph: "/", label: "bloxdbase", desc: "command center", href: "/" },
  { glyph: "├──", label: "forge/", desc: "bloxdblocks · logic engine", href: "/forge", indent: 1 },
  { glyph: "│   ├──", label: "nodes/", desc: "07 cartridges online", href: "/forge", indent: 2 },
  { glyph: "│   └──", label: "terminal/", desc: "reference commands", href: "/forge", indent: 2 },
  { glyph: "├──", label: "plinth/", desc: "bloxdbuilder · world studio", href: "/plinth", indent: 1 },
  { glyph: "│   ├──", label: "layers/", desc: "terrain · structures · props", href: "/plinth", indent: 2 },
  { glyph: "│   └──", label: "deploy/", desc: "export to bloxd", href: "/plinth", indent: 2 },
  { glyph: "├──", label: "registry/", desc: "global resource index", href: "/registry", indent: 1 },
  { glyph: "└──", label: "external/", desc: "off-station nodes", href: "/registry", indent: 1 }
];
const EXTERNAL = [
  { label: "BloxdBlocks editor", href: TOOLS.blocks.url },
  { label: "BloxdBlocks docs", href: TOOLS.blocks.docs },
  { label: "BloxdBuilder", href: TOOLS.builder.url },
  { label: "Bloxd.io", href: TOOLS.bloxd.url },
  { label: "Creator GitHub", href: "https://github.com/bloxdbase" },
  { label: "Community Discord", href: "https://dc.gg/bloxdbase" }
];
function mountFooter(root) {
  root.innerHTML = `
    <div class="shell footer__grid">
      <div class="footer__col footer__col--brand">
        <a class="brand" href="/" data-link aria-label="BloxdBase home">
          ${logoMark()}
          <span class="brand__text">
            <strong>BloxdBase</strong>
            <em>structural synapse</em>
          </span>
        </a>
        <p class="footer__note">
          The command center for Bloxd.io creation. One station, two engines,
          every resource on the grid.
        </p>
        <div class="footer__status"><span class="dot"></span> All systems nominal</div>
      </div>

      <div class="footer__col footer__col--tree">
        <span class="footer__label">Site map / blueprint</span>
        <div class="tree">
          ${TREE.map(
    (row) => `
            <div class="tree__row" style="--indent:${row.indent ?? 0}">
              <span class="tree__glyph" aria-hidden="true">${row.glyph}</span>
              <a class="tree__link" href="${row.href}" data-link>${row.label}</a>
              <em class="tree__desc">${row.desc}</em>
            </div>`
  ).join("")}
        </div>
      </div>

      <div class="footer__col footer__col--links">
        <span class="footer__label">External nodes</span>
        <ul class="footer__links">
          ${EXTERNAL.map(
    (item) => `<li><a href="${item.href}" target="_blank" rel="noopener">${item.label} <span aria-hidden="true">↗</span></a></li>`
  ).join("")}
        </ul>
        <div class="footer__readout">
          <div><span>Build</span><strong>v2.6.0</strong></div>
          <div><span>Node</span><strong>EU-WEST / 01</strong></div>
          <div><span>Latency</span><strong>18 ms</strong></div>
        </div>
      </div>
    </div>

    <div class="shell footer__base">
      <span>© 2026 BloxdBase</span>
      <span>Structural Synapse · Obsidian Blueprint</span>
      <span>Made for creators, not consumers</span>
    </div>
  `;
}
let observer = null;
function observeReveals() {
  const targets = document.querySelectorAll("[data-reveal]:not(.is-in)");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((node) => node.classList.add("is-in"));
    return;
  }
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer == null ? void 0 : observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
  }
  targets.forEach((node) => observer == null ? void 0 : observer.observe(node));
  window.setTimeout(() => {
    document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((node) => node.classList.add("is-in"));
  }, 2600);
}
function initEffects() {
  const beam = document.querySelector(".scan-beam");
  let frame = 0;
  const updateBeam = () => {
    frame = 0;
    if (!beam) return;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    beam.style.setProperty("--scan-progress", progress.toFixed(4));
    beam.classList.toggle("is-scrolling", progress > 0.01 && progress < 0.99);
  };
  const onScroll = () => {
    if (frame) return;
    frame = requestAnimationFrame(updateBeam);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateBeam();
  document.addEventListener("route:change", () => {
    window.setTimeout(() => {
      observeReveals();
      updateBeam();
    }, 20);
  });
  observeReveals();
  window.setTimeout(updateBeam, 60);
}
function createRouter(routes, fallback) {
  const resolve = (url) => {
    const pathname = url.split("?")[0];
    return routes.find((route) => route.path === pathname) ?? fallback;
  };
  const render = (url, push) => {
    const mount = document.getElementById("app");
    if (!mount) return;
    const route = resolve(url);
    mount.innerHTML = "";
    route.render(mount);
    document.title = route.title;
    if (push) history.pushState({}, "", url);
    window.scrollTo(0, 0);
    document.dispatchEvent(
      new CustomEvent("route:change", { detail: { path: url.split("?")[0] } })
    );
  };
  const onDocumentClick = (event) => {
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const target = event.target;
    const link = target == null ? void 0 : target.closest("a[data-link]");
    if (!link) return;
    const url = new URL(link.href, location.origin);
    if (url.origin !== location.origin) return;
    event.preventDefault();
    render(url.pathname + url.search, true);
  };
  return {
    init() {
      document.addEventListener("click", onDocumentClick);
      window.addEventListener("popstate", () => render(location.pathname + location.search, false));
    },
    start() {
      render(location.pathname + location.search, false);
    },
    go(path) {
      render(path, true);
    }
  };
}
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const format = (value) => Math.round(value).toLocaleString("en-US");
function startCounter(node, target) {
  if (prefersReducedMotion()) {
    node.textContent = format(target);
    return;
  }
  const duration = 1500;
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    node.textContent = format(target * eased);
    if (progress < 1) {
      requestAnimationFrame(step);
      return;
    }
    node.textContent = format(target);
    drift(node, target);
  };
  requestAnimationFrame(step);
}
function drift(node, base) {
  let value = base;
  const loop = () => {
    value += Math.ceil(Math.random() * 4);
    node.textContent = format(value);
    node.classList.add("is-tick");
    window.setTimeout(() => node.classList.remove("is-tick"), 280);
    window.setTimeout(loop, 3400 + Math.random() * 2600);
  };
  window.setTimeout(loop, 2600);
}
function featuredCard(drop) {
  return `
    <a class="card" href="${drop.url}" target="_blank" rel="noopener">
      <div class="card__art">
        ${voxelArt(drop.accent)}
        <span class="card__badge">${drop.kind}</span>
        <span class="card__grid" aria-hidden="true"></span>
      </div>
      <div class="card__body">
        <h3 class="card__title">${drop.name}</h3>
        <p class="card__copy">${drop.copy}</p>
        <div class="card__meta"><span>by ${drop.author}</span><span>${drop.saves}</span></div>
      </div>
      <span class="card__cta">Get access <span aria-hidden="true">↗</span></span>
    </a>
  `;
}
function renderHome(mount) {
  mount.innerHTML = `
    <section class="hero">
      <div class="hero__head" data-reveal>
        <span class="eyebrow"><span class="dot"></span>Structural Synapse · creator command center</span>
        <h1 class="display">BLOXDBASE</h1>
        <div class="hero__meta">
          <p class="lede">
            The orbital station for Bloxd.io creation. Two engines — one for logic, one
            for structure — wired into a single terminal.
          </p>
          <div class="hero__readout">
            <div><span>Node</span><strong>EU-WEST / 01</strong></div>
            <div><span>Uptime</span><strong>99.98%</strong></div>
            <div><span>Build</span><strong>v2.6.0</strong></div>
          </div>
        </div>
      </div>

      <div class="gate" data-gate data-reveal>
        <div class="gate__grid" aria-hidden="true"></div>
        <div class="gate__glow gate__glow--logic" aria-hidden="true"></div>
        <div class="gate__glow gate__glow--build" aria-hidden="true"></div>

        <a class="gate__side gate__side--logic" href="/forge" data-link data-side="logic">
          <span class="side__index">01 / logic engine</span>
          <h2 class="side__title">Bloxd<span>Blocks</span></h2>
          <p class="side__copy">
            Wire events, game APIs and control blocks in a visual workspace — then copy
            production-ready JavaScript into your world.
          </p>
          <dl class="side__specs">
            <div><dt>Events</dt><dd>07</dd></div>
            <div><dt>API methods</dt><dd>120+</dd></div>
            <div><dt>Output</dt><dd>JS · copy</dd></div>
          </dl>
          <span class="side__cta">Enter the Forge <i aria-hidden="true">→</i></span>
        </a>

        <div class="nexus">
          <span class="nexus__label">Nexus / live feed</span>
          <div class="nexus__stats">
            ${HERO_STATS.map(
    (stat, index) => `
              <div class="nexus__stat">
                <span class="nexus__num" data-counter="${index}">0</span>
                <span class="nexus__cap">${stat.label}</span>
              </div>`
  ).join("")}
          </div>
          <div class="nexus__actions">
            <a class="btn btn--primary" href="/forge" data-link>Launch Forge</a>
            <a class="btn btn--ghost" href="/registry" data-link>Registry</a>
          </div>
          <span class="nexus__foot">SYNC 0.4s · 2 ENGINES ONLINE</span>
        </div>

        <a class="gate__side gate__side--build" href="/plinth" data-link data-side="build">
          <span class="side__index">02 / structure engine</span>
          <h2 class="side__title">Bloxd<span>Builder</span></h2>
          <p class="side__copy">
            Stack terrain, structures and props in an immersive studio. Check the build,
            then deploy it straight into your Bloxd world.
          </p>
          <dl class="side__specs">
            <div><dt>Layers</dt><dd>05</dd></div>
            <div><dt>Block library</dt><dd>1.2M</dd></div>
            <div><dt>Export</dt><dd>.bb · deploy</dd></div>
          </dl>
          <span class="side__cta">Enter the Plinth <i aria-hidden="true">→</i></span>
        </a>
      </div>
    </section>

    <section class="section" data-reveal>
      <div class="section__head">
        <span class="eyebrow">Signal summary</span>
        <h2 class="section__title">Station readouts</h2>
      </div>
      <div class="stats">
        <div class="stat"><span class="stat__num">03</span><span class="stat__label">Featured drops</span></div>
        <div class="stat"><span class="stat__num">01</span><span class="stat__label">Community script</span></div>
        <div class="stat"><span class="stat__num">04</span><span class="stat__label">Content categories</span></div>
        <div class="stat"><span class="stat__num">100%</span><span class="stat__label">Free to join</span></div>
      </div>
    </section>

    <section class="section" data-reveal>
      <div class="section__head section__head--row">
        <div>
          <span class="eyebrow">Featured content</span>
          <h2 class="section__title">Drops from the grid</h2>
        </div>
        <a class="link-arrow" href="/registry?type=asset" data-link>View registry <span aria-hidden="true">→</span></a>
      </div>
      <div class="cards">
        ${FEATURED_DROPS.map(featuredCard).join("")}
      </div>
    </section>

    <section class="section" data-reveal>
      <div class="section__head">
        <span class="eyebrow">Content categories</span>
        <h2 class="section__title">Choose your layer</h2>
      </div>
      <div class="categories">
        ${CATEGORIES.map(
    (category, index) => `
          <a class="cat" href="/registry?type=${category.type}" data-link>
            <span class="cat__index">0${index + 1}</span>
            <span class="cat__name">${category.name}</span>
            <span class="cat__note">${category.note}</span>
            <span class="cat__count">${category.count} records <i aria-hidden="true">→</i></span>
          </a>`
  ).join("")}
      </div>
    </section>

    <section class="cta" data-reveal>
      <div class="cta__grid" aria-hidden="true"></div>
      <div class="cta__inner">
        <span class="eyebrow">Deployment ready</span>
        <h2 class="cta__title">Ready to build something?</h2>
        <p class="cta__copy">
          Open a live editor, wire your first event, and ship a world that runs on its
          own logic.
        </p>
        <div class="cta__actions">
          <a class="btn btn--primary" href="${TOOLS.blocks.url}" target="_blank" rel="noopener">
            Open BloxdBlocks <span aria-hidden="true">↗</span>
          </a>
          <a class="btn btn--ghost" href="/plinth" data-link>Open BloxdBuilder</a>
        </div>
      </div>
    </section>
  `;
  mount.querySelectorAll("[data-counter]").forEach((node) => {
    const index = Number(node.dataset.counter ?? 0);
    const stat = HERO_STATS[index];
    if (stat) startCounter(node, stat.value);
  });
  const gate = mount.querySelector("[data-gate]");
  if (gate) {
    gate.querySelectorAll("[data-side]").forEach((side) => {
      side.addEventListener("pointerenter", () => {
        gate.dataset.hover = side.dataset.side ?? "";
      });
      side.addEventListener("focus", () => {
        gate.dataset.hover = side.dataset.side ?? "";
      });
      side.addEventListener("pointerleave", () => {
        delete gate.dataset.hover;
      });
      side.addEventListener("blur", () => {
        delete gate.dataset.hover;
      });
    });
  }
}
let hideTimer;
document.addEventListener("route:change", () => {
  var _a;
  (_a = document.getElementById("toast")) == null ? void 0 : _a.classList.remove("is-visible");
  if (hideTimer) window.clearTimeout(hideTimer);
});
function toast(message) {
  const node = document.getElementById("toast");
  if (!node) return;
  node.textContent = message;
  node.classList.add("is-visible");
  if (hideTimer) window.clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => node.classList.remove("is-visible"), 2400);
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
function renderForge(mount) {
  mount.innerHTML = `
    <section class="page page--forge">
      <header class="page__head" data-reveal>
        <div class="page__titles">
          <span class="eyebrow">View B / logic forge</span>
          <h1 class="page__title">The Logic Forge</h1>
          <p class="page__lede">
            A three-pane workbench: pull a logic cartridge from the rail, wire it in the
            live BloxdBlocks workspace, then lift the exact JavaScript out of the
            terminal.
          </p>
        </div>
        <div class="page__meta">
          <span class="chip chip--teal"><span class="dot"></span>Engine online</span>
          <a class="btn btn--ghost btn--sm" href="${TOOLS.blocks.url}" target="_blank" rel="noopener">
            Open full editor <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <div class="workbench" data-reveal>
        <aside class="rail" aria-label="Logic nodes">
          <div class="rail__head">
            <span>Logic nodes</span>
            <span class="rail__count">${String(LOGIC_NODES.length).padStart(2, "0")}</span>
          </div>
          <div class="rail__list">
            ${LOGIC_NODES.map(
    (node) => `
              <button class="node" type="button" data-node="${node.id}">
                <span class="node__cat node__cat--${node.category.toLowerCase()}">${node.category}</span>
                <span class="node__name">${node.name}</span>
                <span class="node__detail">${node.detail}</span>
                <span class="node__action">Insert &amp; copy</span>
              </button>`
  ).join("")}
          </div>
        </aside>

        <section class="frame" aria-label="BloxdBlocks workspace">
          <div class="frame__bar">
            <span class="frame__dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="frame__url">christynege4-creator.github.io/bloxdblocks2/bloxdcodetool.html</span>
            <a class="frame__open" href="${TOOLS.blocks.url}" target="_blank" rel="noopener" aria-label="Open BloxdBlocks in a new tab">↗</a>
          </div>
          <div class="frame__viewport">
            <iframe
              title="BloxdBlocks visual code editor"
              src="${TOOLS.blocks.url}"
              loading="lazy"
              referrerpolicy="no-referrer"
            ></iframe>
          </div>
          <div class="frame__foot">
            <span>EMBEDDED · LIVE</span>
            <span>BLOCKSDOCS v7.0</span>
            <span>${TOOLS.blocks.docs.replace("https://", "")}</span>
          </div>
        </section>

        <aside class="terminal" aria-label="Documentation terminal">
          <div class="rail__head">
            <span>Documentation</span>
            <span class="rail__count">REF</span>
          </div>
          <p class="terminal__hint">
            Click a command to copy it. Snippets are reference shapes — confirm
            signatures in the
            <a href="${TOOLS.blocks.docs}" target="_blank" rel="noopener">BloxdBlocks docs</a>.
          </p>
          <div class="terminal__list">
            ${TERMINAL_COMMANDS.map(
    (command) => `
              <button class="command" type="button" data-copy-id="${command.id}">
                <span class="command__row">
                  <span class="command__name">${command.name}</span>
                  <span class="command__copy" aria-hidden="true">copy</span>
                </span>
                <code class="command__sig">${command.signature}</code>
                <span class="command__note">${command.note}</span>
              </button>`
  ).join("")}
          </div>
          <div class="console" aria-live="polite" aria-label="Terminal output">
            <div class="console__head"><span>Console</span><span class="dot"></span></div>
            <div class="console__body" data-console></div>
          </div>
        </aside>
      </div>
    </section>
  `;
  const consoleBody = mount.querySelector("[data-console]");
  const pushLine = (label, code) => {
    var _a;
    if (!consoleBody) return;
    const line = document.createElement("div");
    line.className = "console__line";
    const time = document.createElement("span");
    time.className = "console__time";
    time.textContent = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-GB", { hour12: false });
    const arrow = document.createElement("span");
    arrow.className = "console__arrow";
    arrow.textContent = "›";
    const text = document.createElement("span");
    text.className = "console__text";
    text.textContent = label;
    line.append(time, arrow, text);
    if (code) {
      const codeNode = document.createElement("code");
      codeNode.className = "console__code";
      codeNode.textContent = code;
      line.append(codeNode);
    }
    consoleBody.prepend(line);
    while (consoleBody.children.length > 4) (_a = consoleBody.lastElementChild) == null ? void 0 : _a.remove();
  };
  mount.querySelectorAll("[data-node]").forEach((button) => {
    button.addEventListener("click", async () => {
      const node = LOGIC_NODES.find((item) => item.id === button.dataset.node);
      if (!node) return;
      const copied = await copyText(node.snippet);
      button.classList.add("is-copied");
      window.setTimeout(() => button.classList.remove("is-copied"), 1e3);
      if (copied) {
        pushLine(`${node.name} → snippet copied to clipboard`);
        toast(`${node.name} copied to clipboard`);
      } else {
        pushLine(`${node.name} → clipboard unavailable · manual copy:`, node.snippet);
        toast("Clipboard blocked — snippet printed in the console");
      }
    });
  });
  mount.querySelectorAll("[data-copy-id]").forEach((button) => {
    button.addEventListener("click", async () => {
      const command = TERMINAL_COMMANDS.find((item) => item.id === button.dataset.copyId);
      if (!command) return;
      const copied = await copyText(command.signature);
      button.classList.add("is-copied");
      window.setTimeout(() => button.classList.remove("is-copied"), 1e3);
      if (copied) {
        pushLine(`${command.name} → copied to clipboard`);
        toast(`${command.name} copied`);
      } else {
        pushLine(`${command.name} → clipboard unavailable · manual copy:`, command.signature);
        toast("Clipboard blocked — signature printed in the console");
      }
    });
  });
  pushLine("terminal initialised · bloxdblocks bridge ready");
}
const PALETTE = {
  terrain: { top: "#1B2231", left: "#141A27", right: "#0E131D", stroke: "rgba(0,255,194,0.16)" },
  structures: { top: "#FF9A54", left: "#FF5C00", right: "#A93900", stroke: "rgba(255,92,0,0.35)" },
  props: { top: "#F4F4F9", left: "#C9CEDF", right: "#7E8598", stroke: "rgba(244,244,249,0.22)" }
};
const TILE_W = 44;
const TILE_H = 22;
const BLOCK_H = 28;
const CENTER_X = 310;
const BASE_Y = 150;
function buildBlocks() {
  const blocks = [];
  const size = 7;
  for (let i = 0; i < size; i += 1) {
    for (let j = 0; j < size; j += 1) {
      blocks.push({ i, j, z: 0, layer: "terrain" });
    }
  }
  const towers = [
    [2, 2, 4],
    [3, 2, 2],
    [2, 3, 3],
    [4, 4, 2],
    [1, 4, 1]
  ];
  towers.forEach(([i, j, height]) => {
    for (let z = 1; z <= height; z += 1) blocks.push({ i, j, z, layer: "structures" });
  });
  const props = [
    [5, 1],
    [1, 6],
    [6, 5],
    [5, 6]
  ];
  props.forEach(([i, j]) => blocks.push({ i, j, z: 1, layer: "props" }));
  return blocks;
}
function face(cx, cy, layer) {
  const p = PALETTE[layer];
  const w = TILE_W / 2;
  const h = TILE_H / 2;
  return [
    `<polygon points="${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h} ${cx - w},${cy}" fill="${p.top}" stroke="${p.stroke}" stroke-width="0.6"/>`,
    `<polygon points="${cx - w},${cy} ${cx},${cy + h} ${cx},${cy + h + BLOCK_H} ${cx - w},${cy + BLOCK_H}" fill="${p.left}" stroke="${p.stroke}" stroke-width="0.6"/>`,
    `<polygon points="${cx},${cy + h} ${cx + w},${cy} ${cx + w},${cy + BLOCK_H} ${cx},${cy + h + BLOCK_H}" fill="${p.right}" stroke="${p.stroke}" stroke-width="0.6"/>`
  ].join("");
}
function isoScene() {
  const blocks = buildBlocks().sort((a, b) => {
    if (a.i + a.j !== b.i + b.j) return a.i + a.j - (b.i + b.j);
    return b.z - a.z;
  });
  const groups = { terrain: [], structures: [], props: [] };
  blocks.forEach((block) => {
    const cx = CENTER_X + (block.i - block.j) * (TILE_W / 2);
    const cy = BASE_Y + (block.i + block.j) * (TILE_H / 2) - block.z * BLOCK_H;
    groups[block.layer].push(face(cx, cy, block.layer));
  });
  return `<svg class="iso" viewBox="0 0 620 400" role="img" aria-label="Isometric voxel build preview">
    <g class="iso__float">
      ${Object.keys(groups).map(
    (layer) => `<g data-layer-group="${layer}" class="iso__layer iso__layer--${layer}">${groups[layer].join("")}</g>`
  ).join("")}
    </g>
  </svg>`;
}
function renderPlinth(mount) {
  mount.innerHTML = `
    <section class="page page--plinth">
      <header class="page__head" data-reveal>
        <div class="page__titles">
          <span class="eyebrow">View C / architect's plinth</span>
          <h1 class="page__title">The Architect's Plinth</h1>
          <p class="page__lede">
            A full-bleed construction stage. Toggle the layer stack, switch between
            blueprint and render, then deploy a validated build into BloxdBuilder.
          </p>
        </div>
        <div class="page__meta">
          <span class="chip chip--orange"><span class="dot"></span>Grid 1:1</span>
          <a class="btn btn--ghost btn--sm" href="${TOOLS.builder.url}" target="_blank" rel="noopener">
            Open BloxdBuilder <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <div class="studio" data-studio data-mode="render" data-reveal>
        <aside class="layers" aria-label="Layer stack">
          <div class="rail__head">
            <span>Layer stack</span>
            <span class="rail__count">05</span>
          </div>
          <div class="layers__list">
            ${LAYERS.map(
    (layer) => `
              <label class="layer">
                <input type="checkbox" data-layer="${layer.id}" ${layer.id === "scripts" ? "" : "checked"} />
                <span class="layer__switch" aria-hidden="true"><i></i></span>
                <span class="layer__text">
                  <strong>${layer.name}</strong>
                  <em>${layer.note}</em>
                </span>
              </label>`
  ).join("")}
          </div>
          <div class="layers__foot">
            <span class="layers__label">Build integrity</span>
            <span class="layers__status" data-deploy-status>BUILD VALID · DEPLOY READY</span>
          </div>
        </aside>

        <div class="stage">
          <div class="stage__toolbar">
            <div class="mode" role="group" aria-label="Viewport mode">
              <button type="button" class="mode__btn" data-mode-btn="blueprint" aria-pressed="false">Blueprint</button>
              <button type="button" class="mode__btn is-active" data-mode-btn="render" aria-pressed="true">Render</button>
            </div>
            <div class="stage__readout">
              <span>SEED 0x2F4A</span>
              <span>49 TILES</span>
              <span>ISO 30°</span>
            </div>
          </div>

          <div class="stage__scene" data-scene>
            <div class="stage__glow" aria-hidden="true"></div>
            <div class="stage__scan" aria-hidden="true"></div>
            <div class="stage__art" data-art></div>
          </div>

          <div class="stage__hud">
            <span>X 0.00 · Y 0.00 · Z 0.00</span>
            <span class="stage__hud-live"><span class="dot"></span>Viewport live</span>
          </div>

          <a class="deploy" data-deploy href="${TOOLS.builder.url}" target="_blank" rel="noopener">
            <span class="deploy__label">Deploy to Bloxd</span>
            <span class="deploy__meta">export · .bb build</span>
          </a>
        </div>
      </div>
    </section>
  `;
  const studio = mount.querySelector("[data-studio]");
  const art = mount.querySelector("[data-art]");
  const deploy = mount.querySelector("[data-deploy]");
  const status = mount.querySelector("[data-deploy-status]");
  if (!studio || !art || !deploy || !status) return;
  art.innerHTML = isoScene();
  let valid = true;
  const sync = () => {
    const enabled = new Set(
      Array.from(studio.querySelectorAll("[data-layer]")).filter((input) => input.checked).map((input) => input.dataset.layer ?? "")
    );
    studio.querySelectorAll("[data-layer-group]").forEach((group) => {
      group.style.display = enabled.has(group.dataset.layerGroup ?? "") ? "" : "none";
    });
    studio.classList.toggle("is-unlit", !enabled.has("lighting"));
    studio.classList.toggle("is-scripted", enabled.has("scripts"));
    valid = enabled.has("terrain") && enabled.has("structures");
    deploy.classList.toggle("is-valid", valid);
    deploy.classList.toggle("is-blocked", !valid);
    deploy.setAttribute("aria-disabled", String(!valid));
    status.textContent = valid ? "BUILD VALID · DEPLOY READY" : "INVALID · ENABLE TERRAIN + STRUCTURES";
    status.classList.toggle("is-invalid", !valid);
  };
  studio.querySelectorAll("[data-layer]").forEach((input) => {
    input.addEventListener("change", sync);
  });
  studio.querySelectorAll("[data-mode-btn]").forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.modeBtn ?? "render";
      studio.dataset.mode = mode;
      studio.querySelectorAll("[data-mode-btn]").forEach((other) => {
        const active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
    });
  });
  deploy.addEventListener("click", (event) => {
    if (valid) return;
    event.preventDefault();
    toast("Build invalid — enable terrain and structures first");
  });
  sync();
}
const FILTERS = [
  { id: "all", label: "All" },
  { id: "logic", label: "Logic" },
  { id: "structure", label: "Structure" },
  { id: "asset", label: "Asset" },
  { id: "core", label: "Core" }
];
function renderRegistry(mount) {
  const initial = new URLSearchParams(location.search).get("type") ?? "all";
  const validInitial = FILTERS.some((filter2) => filter2.id === initial) ? initial : "all";
  mount.innerHTML = `
    <section class="page page--registry">
      <header class="page__head" data-reveal>
        <div class="page__titles">
          <span class="eyebrow">View D / global registry</span>
          <h1 class="page__title">The Global Registry</h1>
          <p class="page__lede">
            Every external node in the BloxdBase grid — editors, studios, libraries and
            source — indexed in one searchable matrix.
          </p>
        </div>
        <div class="page__meta">
          <span class="chip"><span class="dot"></span>${RESOURCES.length} records indexed</span>
        </div>
      </header>

      <div class="registry">
        <div class="registry__bar" data-reveal>
          <span class="registry__prompt" aria-hidden="true">›</span>
          <label class="visually-hidden" for="registry-search">Search resources</label>
          <input
            id="registry-search"
            class="registry__input"
            type="search"
            placeholder="grep resources — try &quot;builder&quot;, &quot;docs&quot;, &quot;schematic&quot;"
            autocomplete="off"
            spellcheck="false"
            data-search
          />
          <span class="registry__count" data-count>${String(RESOURCES.length).padStart(2, "0")} / ${String(RESOURCES.length).padStart(2, "0")} RECORDS</span>
        </div>

        <div class="registry__chips" role="group" aria-label="Filter by type">
          ${FILTERS.map(
    (filter2) => `
            <button type="button" class="chip-btn${filter2.id === validInitial ? " is-active" : ""}" data-filter="${filter2.id}" aria-pressed="${filter2.id === validInitial}">
              ${filter2.label}
            </button>`
  ).join("")}
        </div>

        <div class="matrix">
          <div class="matrix__head" aria-hidden="true">
            <span>Resource</span><span>Type</span><span>Source</span><span>Action</span>
          </div>
          <div class="matrix__body">
            ${RESOURCES.map((resource) => {
    const external = resource.url.startsWith("http");
    return `
              <a
                class="row"
                href="${resource.url}"
                ${external ? 'target="_blank" rel="noopener"' : "data-link"}
                data-row
                data-type="${resource.type}"
                data-hay="${`${resource.name} ${resource.kind} ${resource.note} ${resource.tags} ${resource.source}`.toLowerCase()}"
              >
                <span class="row__main">
                  <span class="row__name">${resource.name}</span>
                  <span class="row__note">${resource.note}</span>
                </span>
                <span class="row__type"><i class="type-dot type-dot--${resource.type}"></i>${resource.type}</span>
                <span class="row__source">${resource.source}</span>
                <span class="row__action">${external ? "Open ↗" : "Enter →"}</span>
              </a>`;
  }).join("")}
          </div>
          <div class="matrix__empty" data-empty hidden>
            <span>NO RECORDS MATCH</span>
            <p>Adjust the query or clear the type filter to widen the scan.</p>
          </div>
        </div>
      </div>
    </section>
  `;
  const search = mount.querySelector("[data-search]");
  const count = mount.querySelector("[data-count]");
  const empty = mount.querySelector("[data-empty]");
  const chips = Array.from(mount.querySelectorAll("[data-filter]"));
  const rows = Array.from(mount.querySelectorAll("[data-row]"));
  if (!search || !count || !empty) return;
  let filter = validInitial;
  const apply = () => {
    const query = search.value.trim().toLowerCase();
    let shown = 0;
    rows.forEach((row) => {
      const matchesType = filter === "all" || row.dataset.type === filter;
      const matchesQuery = !query || (row.dataset.hay ?? "").includes(query);
      const visible = matchesType && matchesQuery;
      row.hidden = !visible;
      if (visible) shown += 1;
    });
    count.textContent = `${String(shown).padStart(2, "0")} / ${String(rows.length).padStart(2, "0")} RECORDS`;
    empty.hidden = shown > 0;
    chips.forEach((chip) => {
      const active = chip.dataset.filter === filter;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
  };
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      filter = chip.dataset.filter ?? "all";
      apply();
    });
  });
  search.addEventListener("input", apply);
  apply();
}
const header = document.getElementById("site-header");
const footer = document.getElementById("site-footer");
if (header) mountHeader(header);
if (footer) mountFooter(footer);
function renderNotFound(mount) {
  mount.innerHTML = `
    <section class="page page--missing">
      <span class="eyebrow">Signal lost</span>
      <h1 class="page__title">404 / No node at this address</h1>
      <p class="page__lede">The grid has no record of this route. Re-enter through the nexus.</p>
      <div class="cta__actions">
        <a class="btn btn--primary" href="/" data-link>Return to Nexus</a>
        <a class="btn btn--ghost" href="/registry" data-link>Open Registry</a>
      </div>
    </section>
  `;
}
const router = createRouter(
  [
    { path: "/", title: "BloxdBase — Bloxd.io Creator Command Center", render: renderHome },
    { path: "/forge", title: "The Logic Forge — BloxdBase", render: renderForge },
    { path: "/plinth", title: "The Architect's Plinth — BloxdBase", render: renderPlinth },
    { path: "/registry", title: "The Global Registry — BloxdBase", render: renderRegistry }
  ],
  { path: "*", title: "Signal lost — BloxdBase", render: renderNotFound }
);
initEffects();
router.init();
router.start();
