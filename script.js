(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile navigation (closes on link, Esc, outside click and when the layout switches to desktop).
  const menuButton = $(".menu-toggle");
  const nav = $(".desktop-nav");
  const setMenu = open => {
    if (!nav || !menuButton) return;
    nav.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  };
  menuButton?.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  $$(".desktop-nav a").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav?.classList.contains("open")) { setMenu(false); menuButton?.focus(); }
  });
  document.addEventListener("click", event => {
    if (nav?.classList.contains("open") && !nav.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
  });
  window.matchMedia("(min-width: 651px)").addEventListener?.("change", event => { if (event.matches) setMenu(false); });

  // Scroll reveal. Content is only hidden while JavaScript runs (html.js), so it never gets stuck invisible.
  const revealItems = $$(".reveal");
  $$(".principle").forEach((el, i) => { el.style.transitionDelay = `${i * 80}ms`; });
  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(el => observer.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add("visible"));
  }

  // Reading progress bar (one CSS variable, passive listener).
  if (!reducedMotion) {
    const setProgress = () => { const max = document.documentElement.scrollHeight - innerHeight; document.documentElement.style.setProperty("--sp", max > 0 ? (scrollY / max).toFixed(4) : "0"); };
    addEventListener("scroll", setProgress, { passive: true }); setProgress();
  }

  // Scroll-linked motion of the hero object (replaces the former GSAP ScrollTrigger; one passive listener + rAF).
  const hero = $(".hero");
  if (hero && !reducedMotion) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight)));
      document.documentElement.style.setProperty("--hp", progress.toFixed(3));
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // Infinite animations pause while their section is off-screen (saves battery and GPU).
  if ("IntersectionObserver" in window) {
    const watcher = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle("is-off", !entry.isIntersecting));
    }, { rootMargin: "120px 0px" });
    $$(".hero, .ticker, .release").forEach(el => watcher.observe(el));
  }

  // Subtle pointer ambience, only on devices with a precise pointer (transform only, no layout work).
  const glow = $(".cursor-glow");
  if (glow && matchMedia("(hover:hover) and (pointer:fine)").matches && !reducedMotion) {
    let x = 0, y = 0, queued = false;
    window.addEventListener("pointermove", event => {
      x = event.clientX; y = event.clientY;
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => { glow.style.transform = `translate3d(${x}px, ${y}px, 0)`; queued = false; });
      }
    }, { passive: true });
  }

  // Footer year.
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
