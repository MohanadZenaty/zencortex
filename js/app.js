// Shared tools: living loops, smooth scroll, reveals, pointer feedback.
window.Z = (() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;          // people who asked for less motion get none
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches && !calm; // mouse or trackpad
const wide = matchMedia("(min-width:900px)");
root.classList.toggle("calm", calm);
const fit = window.fitRow || (() => root.style.setProperty("--W", document.body.clientWidth + "px"));                  // see the top of index.html
new ResizeObserver(fit).observe(document.body); addEventListener("resize", fit);

/* ---------- Living loops: a film downloads when it reaches the screen, plays while it is there and rests otherwise ---------- */
let off = calm;
const hold = { page: false, case: false }, all = new Set();
const tick = v => {
  const go = v._in && !v._wait && !off && !document.hidden && !hold[v._g ??= v.closest("dialog") ? "case" : "page"];
  if (!go) { if (!v.paused) v.pause(); return; }
  if (v._src !== v.dataset.src) { v._src = v.src = v.dataset.src; v.muted = true; }
  if (v.paused) v.play().catch(e => e.name === "NotAllowedError" && ask());
};
const sync = () => all.forEach(tick);
// Phones in power saving mode and some in-app browsers refuse to start a film before the first touch: start everything on that touch
let asked = false;
const ask = () => { if (asked) return; asked = true; ["touchend", "pointerup", "click", "keydown"].forEach(n => addEventListener(n, sync, { passive: true, capture: true })); };
const io = new IntersectionObserver(es => es.forEach(e => { e.target._in = e.isIntersecting; tick(e.target); }), { rootMargin: "10% 0px" });
const live = v => {
  if (all.has(v)) return v;
  all.add(v); io.observe(v);
  v.addEventListener("playing", () => v.classList.add("is-live"));
  return v;
};
const rest = v => { all.delete(v); io.unobserve(v); v.pause(); };
document.addEventListener("visibilitychange", sync);
// posters further down arrive one screen ahead
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.poster = e.target.dataset.poster; near.unobserve(e.target); } }), { rootMargin: "100% 0px" });
const lazy = v => near.observe(v);
addEventListener("load", () => $$("video[data-poster]").forEach(lazy));

// big screens get the sharper cut of the widescreen loops
const xl = innerWidth * Math.min(devicePixelRatio, 1.5) >= 1800, file = n => `media/${n}${xl && n.startsWith("wide/") ? "-xl" : ""}.mp4`;
const reelLoop = $(".reel__v video"); reelLoop.dataset.src = file("wide/reel-c");

const btn = $("#motion"), setMotion = on => {
  off = !on;
  btn.setAttribute("aria-pressed", !on);
  btn.setAttribute("aria-label", on ? "Pause motion" : "Play motion"); btn.title = on ? "Pause motion" : "Play motion";
  root.classList.toggle("is-paused", !on);
  sync(); dispatchEvent(new Event("motion"));
};
btn.addEventListener("click", () => setMotion(off));
if (off) setMotion(false);

/* ---------- Smooth scroll, driven by the same clock as the animation ---------- */
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.ticker.lagSmoothing(0);
const lenis = fine ? new Lenis({ lerp: .115, autoRaf: false }) : null;                 // touch screens already scroll smoothly on their own
const Z = { sub: null };
if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(t => { lenis.raf(t * 1000); Z.sub?.raf(t * 1000); });
}
const top = el => typeof el === "number" ? el : Math.max(0, el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(el).scrollMarginTop || 0));
const go = (el, now) => {
  const y = top(el), far = Math.abs(y - scrollY) / innerHeight;
  if (!lenis) { scrollTo({ top: y, behavior: now || calm ? "instant" : "smooth" }); ScrollTrigger.update(); return; }
  lenis.resize();                                                                     // the page may have grown since it was last measured
  if (now) { lenis.scrollTo(y, { immediate: true, force: true }); ScrollTrigger.update(); return; }
  lenis.scrollTo(y, { duration: Math.min(2.2, .9 + far * .22), easing: k => k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2, force: true });
};

/* ---------- Reveals: a class goes on once, CSS does the moving ---------- */
const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); eye.unobserve(e.target); } }), { threshold: .14, rootMargin: "0px 0px -5% 0px" });
const reveal = el => eye.observe(el);

// Wrap every word so it can move on its own. Screen readers get the plain sentence.
const split = (el, cls = "w") => {
  const text = el.textContent.replace(/\s+/g, " ").trim(), box = document.createElement("span"), sr = document.createElement("span");
  let i = 0;
  box.setAttribute("aria-hidden", "true"); box.append(...el.childNodes);
  sr.className = "sr"; sr.textContent = text;
  const texts = e => [...e.childNodes].flatMap(n => n.nodeType === 3 ? [n] : n.matches(".nb") ? texts(n) : []);
  texts(box).forEach(n => {
    const f = document.createDocumentFragment();
    n.data.split(/(\s+)/).forEach(t => {
      if (!t) return;
      if (!t.trim()) return f.append(" ");
      const w = document.createElement("span"); w.className = cls;
      if (cls === "w") { const s = document.createElement("span"); s.style.setProperty("--i", i++); s.textContent = t; w.append(s); } else w.textContent = t;
      f.append(w);
    });
    n.replaceWith(f);
  });
  el.append(sr, box);
  return el;
};
$$("[data-rise]").forEach(h => { split(h); reveal(h); });

/* ---------- Pointer: a ring that trails the cursor and names the action; buttons that lean towards it ---------- */
const cur = $("#cur");
let last;
// The follower lives in whatever layer is on top, and forgets its label when the scene changes
const cursorTo = el => { el.append(cur); cur.classList.remove("is-tag", "is-link"); last = null; };
if (fine) {
  const tag = $("b", cur), x = gsap.quickTo(cur, "x", { duration: .3, ease: "power3" }), y = gsap.quickTo(cur, "y", { duration: .3, ease: "power3" });
  const look = t => {
    if (t === last || !t?.closest) return;
    last = t;
    const d = t.closest("[data-cursor]");
    if (d) tag.textContent = d.dataset.cursor;
    cur.classList.toggle("is-tag", !!d);
    cur.classList.toggle("is-link", !d && !!t.closest("a,button,input,label,textarea"));
  };
  addEventListener("pointermove", e => {
    if (!cur.classList.contains("is-on")) gsap.set(cur, { x: e.clientX, y: e.clientY });
    x(e.clientX); y(e.clientY); cur.classList.add("is-on"); look(e.target);
  }, { passive: true });
  root.addEventListener("pointerleave", () => cur.classList.remove("is-on"));
}
const magnet = el => {
  if (!fine) return;
  const x = gsap.quickTo(el, "x", { duration: .6, ease: "elastic.out(1,.55)" }), y = gsap.quickTo(el, "y", { duration: .6, ease: "elastic.out(1,.55)" });
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect(), k = .3;
    x((e.clientX - r.left - r.width / 2 + +gsap.getProperty(el, "x")) * k); y((e.clientY - r.top - r.height / 2 + +gsap.getProperty(el, "y")) * k);
  });
  el.addEventListener("pointerleave", () => { x(0); y(0); });
};
$$("[data-magnet]").forEach(magnet);

return Object.assign(Z, { $, $$, root, calm, fine, wide, file, hold, live, lazy, rest, tick, sync, go, lenis, reveal, split, magnet, cursorTo, off: () => off });
})();
