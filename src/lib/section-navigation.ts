const scrollKeys = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
  "Tab",
]);

let cancelActiveScroll: (() => void) | undefined;

export function cancelSectionScroll() {
  cancelActiveScroll?.();
}

function findSection(hash: string) {
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    // Let the browser handle malformed fragment identifiers.
    return null;
  }
}

function focusSection(section: HTMLElement) {
  if (section.tabIndex < 0 && !section.hasAttribute("tabindex")) {
    section.tabIndex = -1;
    section.addEventListener("blur", () => section.removeAttribute("tabindex"), { once: true });
  }
  section.focus({ preventScroll: true });
}

export function focusCurrentSection() {
  if (!location.hash) return;
  const section = findSection(location.hash);
  if (section) focusSection(section);
}

export function scrollToSection(href: string): boolean {
  const url = new URL(href, location.href);
  if (
    !url.hash ||
    url.origin !== location.origin ||
    url.search !== location.search ||
    url.pathname.replace(/\/$/, "") !== location.pathname.replace(/\/$/, "")
  )
    return false;

  const section = findSection(url.hash);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!section) return false;

  cancelSectionScroll();

  const root = document.scrollingElement ?? document.documentElement;
  const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
  const start = window.scrollY;
  const target = Math.max(
    0,
    Math.min(
      start + section.getBoundingClientRect().top - padding - margin,
      root.scrollHeight - root.clientHeight,
    ),
  );
  const distance = target - start;

  if (location.hash !== url.hash) {
    const oldURL = location.href;
    history.pushState(history.state, "", url.hash);
    window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL, newURL: location.href }));
  }

  if (motion.matches) {
    window.scrollTo({ top: target, behavior: "instant" });
    focusSection(section);
    return true;
  }

  if (Math.abs(distance) < 1) {
    focusSection(section);
    return true;
  }

  const duration = Math.min(650, 280 + Math.abs(distance) * 0.18);
  const controller = new AbortController();
  const options = { passive: true, signal: controller.signal };
  let started: number | undefined;
  let frame = 0;

  function stop() {
    cancelAnimationFrame(frame);
    controller.abort();
    cancelActiveScroll = undefined;
  }

  const tick = (now: number) => {
    started ??= now;
    const progress = Math.min((now - started) / duration, 1);
    const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2;
    window.scrollTo({ top: start + distance * eased, behavior: "instant" });

    if (progress < 1) {
      frame = requestAnimationFrame(tick);
    } else {
      stop();
      focusSection(section);
    }
  };

  cancelActiveScroll = stop;
  for (const type of ["wheel", "pointerdown", "touchstart", "popstate", "pagehide", "resize"]) {
    window.addEventListener(type, stop, options);
  }
  window.addEventListener(
    "keydown",
    (event) => {
      if (scrollKeys.has(event.key)) stop();
    },
    options,
  );
  motion.addEventListener("change", stop, options);
  frame = requestAnimationFrame(tick);
  return true;
}

export function initSectionNavigation() {
  function handleClick(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;

    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (
      !(link instanceof HTMLAnchorElement) ||
      !link.hash ||
      link.hasAttribute("download") ||
      (link.target && link.target !== "_self")
    )
      return;

    if (scrollToSection(link.href)) event.preventDefault();
  }

  document.addEventListener("click", handleClick);
  return () => {
    document.removeEventListener("click", handleClick);
    cancelSectionScroll();
  };
}
