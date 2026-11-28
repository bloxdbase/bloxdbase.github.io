const LOG_SOURCE = "BloxdBase homepage";

/**
 * Initialize optional homepage enhancements.
 */
function initializeHomepage(): void {
  const brandLink = document.querySelector<HTMLAnchorElement>(".brand");
  const editorLink = document.querySelector<HTMLAnchorElement>(".editor-cta");
  const projectLinks = document.querySelectorAll<HTMLAnchorElement>(".project-link");

  if (brandLink) {
    brandLink.setAttribute("aria-label", "BloxdBase home");
  }

  if (editorLink) {
    editorLink.addEventListener("click", () => {
      console.log(`${LOG_SOURCE}: opening code editor`);
    });
  }

  projectLinks.forEach((link) => {
    link.addEventListener("click", () => {
      console.log(`${LOG_SOURCE}: opening ${link.textContent?.trim() ?? "project"}`);
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeHomepage, { once: true });
} else {
  initializeHomepage();
}
