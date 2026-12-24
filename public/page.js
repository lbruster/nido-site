const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");
$$("[data-version]").forEach((e) => (e.textContent = RELEASE.version));
$$("[data-sha]").forEach((e) => (e.textContent = RELEASE.windowsSha256));

// The Mac button turns on by itself once the file is in the downloads folder.
const macFile = "downloads/Nido-Mac-Intel.zip";
fetch(macFile, { method: "HEAD" })
  .then((r) => {
    // Some hosts answer missing files with a normal web page.
    if (!r.ok || (r.headers.get("content-type") || "").includes("html")) return;
    $$('[data-os="mac"]').forEach((a) => {
      a.href = macFile;
      a.download = "";
      a.removeAttribute("aria-disabled");
      a.querySelector("span").textContent = "Download for Intel Mac";
    });
  })
  .catch(() => {});

const tabs = $$('[role="tab"]');
function show(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => show(t));
  t.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = tabs[(i + 1) % tabs.length];
    show(next);
    next.focus();
  });
});
if (/Mac/.test(navigator.platform) && navigator.maxTouchPoints < 2) show(tabs[1]);

$$("[data-copy]").forEach((b) =>
  b.addEventListener("click", async () => {
    const code = b.previousElementSibling;
    try {
      await navigator.clipboard.writeText(code.textContent);
      b.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(code);
      b.textContent = "Selected";
    }
    setTimeout(() => (b.textContent = "Copy"), 2000);
  }),
);

const nav = document.querySelector("nav"), toggle = document.querySelector(".toggle");
function menu(open) {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", open);
}
toggle.addEventListener("click", () => menu(!nav.classList.contains("open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => menu(false)));
addEventListener("keydown", (e) => e.key === "Escape" && menu(false));

const seen = new IntersectionObserver((list) => list.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("seen"); seen.unobserve(e.target); }
}), { threshold: 0.05 });
$$(".reveal").forEach((e) => seen.observe(e));

const current = new IntersectionObserver((list) => list.forEach((e) => {
  const link = document.querySelector(`#menu a[href="#${e.target.id}"]`);
  if (e.isIntersecting) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
}), { rootMargin: "-45% 0px -50% 0px" });
$$("section[id]").forEach((e) => current.observe(e));

// Each word lights up in turn as the line scrolls up the screen.
const words = $$(".tagline span"), box = document.querySelector(".tagline");
let queued = false;
function light() {
  queued = false;
  const r = box.getBoundingClientRect(), h = innerHeight;
  const done = calm ? 1 : (h * 0.85 - r.top) / (h * 0.45);
  words.forEach((w, i) => w.classList.toggle("on", i < done * words.length));
}
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(light); } }, { passive: true });
light();
