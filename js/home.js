// The page itself: pinned opening scene, project grid, before and after, services, status strip.
{
const { $, $$, root, calm, fine, wide, live, tick, sync, reveal, split, lenis } = Z;
const P = window.PROJECTS, byId = Object.fromEntries(P.map(p => [p.id, p]));
const swift = k => { const s = k * k * (3 - 2 * k); return s + (1 - (1 - k) ** 4 - s) * k; };
const TAN = .364, mix = (a, b, k) => a + (b - a) * k;

/* ---------- Opening scene ---------- */
const open = $("#open"), strips = $$(".strip"), films = strips.map(s => live($("video", s))), reelV = live($(".reel__v video")), wins = $$(".win");
split($("#say-t"), "wd");
const words = $$("#say-t .wd, #say-t .win");
wins.forEach(w => live($("video", w)));
// a small window in the sentence opens from its middle; the film inside keeps its width
const openWin = (w, k) => { w.style.transform = `skewX(-20deg) scaleX(${k})`; $("video", w).style.transform = `scaleX(${1 / k}) skewX(20deg)`; };
reelV.addEventListener("loadedmetadata", () => { reelV.currentTime = 2.1; }, { once: true });    // first sight of the reel: the sketch turning into the neon sign

const label = $("#hud-s");
let place = "";
const say = t => { if (t !== place) { place = t; label.textContent = t; } };

const mm = gsap.matchMedia();
if (!calm) mm.add("(min-width:900px)", () => {
  root.classList.add("pinned");
  const W = () => document.body.clientWidth, L = () => open.offsetHeight * .182, half = () => W() / 2 + L() + 34;
  const wall = $("#wall"), reel = $("#reel"), line = $("#say");
  let step = "";
  const state = s => {
    const t = s.progress * 400;
    films.forEach((v, i) => v._wait = t > 166 || (i < 3 && t < 1));
    reelV._wait = t < 82 || t > 288;
    wins.forEach(w => $("video", w)._wait = t < 236);
    const now = [t > 166, t > 78 && t < 288, t > 203].join();
    if (now !== step) { step = now; open.style.visibility = t > 166 ? "hidden" : ""; reel.style.visibility = t > 78 && t < 288 ? "visible" : ""; line.style.visibility = t > 203 ? "visible" : ""; }
    sync();
  };
  const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: "#top", start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true, onUpdate: state, onRefresh: state } });
  // 1. the dark half leaves with the line and the rest of the wall appears
  tl.to("#cover", { x: () => -half(), duration: 74, ease: "power1.inOut" }, 0)
    .to("#h1 .w", { x: () => -W() * .56, duration: 50, stagger: 1.5, ease: "power2.in" }, 0)
    .to(".hero__copy>p", { x: () => -W() * .5, duration: 52, stagger: 4, ease: "power2.in" }, 2);
  // 2. the wall parts, outer films first, and the showreel comes through the gaps
  [0, 1, 2].forEach(i => tl.to(strips[i], { x: () => -half() * 1.04, duration: 62, ease: "power2.inOut" }, 80 + i * 9).to(strips[5 - i], { x: () => half() * 1.04, duration: 62, ease: "power2.inOut" }, 80 + i * 9));
  tl.fromTo(".reel__v", { scale: 1.24 }, { scale: 1, duration: 88, ease: "power1.out" }, 78)
    .fromTo(".reel__s", { opacity: .7 }, { opacity: 0, duration: 62 }, 82)
    .fromTo(".reel__t", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 26, ease: "power2.out", immediateRender: true }, 146);
  // 3. the line comes back from the right and brings the statement
  tl.fromTo(".say__b", { x: () => W() + L() * 2 + 90 }, { x: 0, duration: 74, ease: "power1.inOut" }, 204)
    .to(".reel__v", { x: () => -W() * .14, duration: 74, ease: "power1.inOut" }, 204)
    .to(".reel__t", { x: () => -W() * .3, duration: 60, ease: "power1.in" }, 204)
    .fromTo("#say-t", { x: () => W() * .3 }, { x: 0, duration: 92, ease: "power2.out" }, 214)
    .to(words, { opacity: 1, duration: 9, stagger: 5.2 }, 246);
  gsap.set(words, { opacity: 0 });
  wins.forEach((w, i) => { const o = { k: .001 }, n = words.indexOf(w); openWin(w, .001); tl.to(o, { k: 1, duration: 22, ease: "power2.out", onUpdate: () => openWin(w, Math.max(.001, o.k)) }, 246 + n * 5.2); });
  tl.to({}, { duration: Math.max(0, 400 - tl.duration()) });
  return () => { root.classList.remove("pinned"); [open, reel, line].forEach(e => e.style.visibility = ""); wins.forEach(w => { w.style.transform = $("video", w).style.transform = ""; }); [...films, reelV, ...wins.map(w => $("video", w))].forEach(v => v._wait = false); };
});

// Phones and tablets: one film fills the screen, the next is cut in along the line
mm.add("(max-width:899px)", () => {
  const order = [3, 4, 5, 2, 0];
  let at = 0, timer = 0;
  strips.forEach((s, i) => { s.classList.toggle("is-on", i === 3); films[i]._wait = i !== 3; });
  sync();
  const cut = () => {
    const i = order[at], j = order[(at + 1) % order.length], a = strips[i], b = strips[j], v = films[j];
    if (!films[i]._in || Z.off() || Z.hold.page || document.hidden) return;
    v._wait = false; tick(v);
    const run = () => {
      if (wide.matches) return;
      at = (at + 1) % order.length;
      const d = root.clientWidth + open.offsetHeight * TAN, t = { duration: 1200, easing: "cubic-bezier(.76,0,.18,1)" };
      b.classList.add("is-in");
      $(".strip__m", b).animate([{ transform: `translateX(${d}px) skewX(-20deg)` }, { transform: "translateX(0px) skewX(-20deg)" }], t);
      v.animate([{ transform: `translateX(-50%) translateX(${-d}px) skewX(20deg)` }, { transform: "translateX(-50%) translateX(0px) skewX(20deg)" }], t).onfinish = () => {
        b.classList.add("is-on"); b.classList.remove("is-in"); a.classList.remove("is-on"); films[i]._wait = true; tick(films[i]);
      };
    };
    v.readyState > 2 ? run() : v.addEventListener("playing", run, { once: true });
  };
  if (!calm) timer = setInterval(cut, 4600);
  if (!calm) {
    gsap.fromTo(words, { opacity: .14 }, { opacity: 1, ease: "none", duration: 1, stagger: .5, scrollTrigger: { trigger: "#say", start: "top 58%", end: "bottom 84%", scrub: true } });
    wins.forEach(w => { const o = { k: .001 }; openWin(w, .001); gsap.to(o, { k: 1, ease: "power2.out", onUpdate: () => openWin(w, Math.max(.001, o.k)), scrollTrigger: { trigger: w, start: "top 84%", end: "top 54%", scrub: true } }); });
    gsap.fromTo(".reel__v", { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: "#reel", start: "top bottom", end: "center center", scrub: true } });
  }
  return () => { clearInterval(timer); strips.forEach(s => s.classList.remove("is-on", "is-in")); films.forEach(v => v._wait = false); wins.forEach(w => { w.style.transform = $("video", w).style.transform = ""; }); };
});

if (fine) {
  const lean = strips.map(s => gsap.quickTo($(".strip__p", s), "x", { duration: 1.2, ease: "power3" }));
  open.addEventListener("pointermove", e => { const k = e.clientX / innerWidth - .5; lean.forEach((f, i) => f(-k * (14 + (i % 3) * 6))); }, { passive: true });
}

/* ---------- Project grid: every tile is alive while it is on screen ---------- */
const grid = $("#grid"), tiles = $$(".tile"), count = $("#count");
const PATTERN = { 4: [7, 5, 5, 7], 5: [12, 7, 5, 5, 7], 11: [12, 7, 5, 5, 7, 4, 4, 4, 4, 4, 4] };   // everything else sits three to a row; always fills twelve columns
const FIT = { "k-logo": ["contain", "50% 50%", "#000"], "f-2026": ["cover", "50% 28%"], "j-sale": ["cover", "50% 12%"] };             // stills that need their own framing
const part = t => t._p ??= { a: $("a", t), m: $(".tile__m", t), n: $(".tile__in", t), p: $(".tile__p", t), v: live($("video", t)), i: $("img", t), c: $(".tile__c", t), k: byId[t.dataset.id].covers };
tiles.forEach(t => { const { m, a } = part(t), s = document.createElement("i"); s.className = "sheen"; m.append(s); m.classList.add("cut"); reveal(m); part(t).s = s; t.classList.toggle("is-mark", !!byId[t.dataset.id].mark); });
let filter = "all";
const picks = f => tiles.filter(t => part(t).k[f]);
const arrange = f => {
  const shown = picks(f), phone = !wide.matches;
  grid.dataset.f = f;
  tiles.forEach(t => t.hidden = !shown.includes(t));
  shown.forEach((t, i) => {
    const s = t.dataset.s = PATTERN[shown.length]?.[i] || 4, { k, v, i: im, n } = part(t), c = k[f];
    // phones: films get the full width, logos sit in pairs
    t.classList.toggle("is-wide", f === "film" || f === "mascots" || i === 0 || (f === "all" && i < 5));
    const still = typeof c === "string", n0 = still ? c : c[!phone && s >= 7 ? 0 : 1], src = still ? `media/img/${c}.webp` : `media/${n0}`;
    t.classList.toggle("is-still", still);
    im.classList.toggle("drift", still);
    if (t._src === src) return;
    t._src = src;
    im.previousElementSibling?.remove();                         // the phone poster chosen in the markup
    im.src = still ? src : src + ".webp";
    const [fit, at, field] = still && FIT[c] || ["cover", "50% 50%"];
    im.style.objectFit = fit; im.style.objectPosition = still ? at : ""; n.style.background = field || "";
    t.style.setProperty("--at", s >= 7 && byId[t.dataset.id].at || "50% 50%");
    v.classList.remove("is-live"); v._wait = still;
    if (!still) v.dataset.src = Z.file(n0);
    tick(v);
  });
};
arrange("all");
wide.addEventListener("change", () => arrange(filter));

// Filtering: what leaves folds away, what stays travels to its new place and shape, what arrives is cut in
let run = null;
const still = m => Z.snap?.(m);
const setFilter = async (f, now) => {
  if (f === filter && !now) return;
  filter = f;
  $$("#filters button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === f));
  count.textContent = `${picks(f).length} projects shown`;
  run?.progress(1); run = null;
  const next = picks(f);
  if (calm || now) { arrange(f); ScrollTrigger.refresh(); return; }
  const here = tiles.filter(t => !t.hidden), g0 = grid.getBoundingClientRect(), y0 = scrollY;
  const at = (e, g) => { const r = e.getBoundingClientRect(); return { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height }; };
  const from = new Map(here.map(t => { const q = part(t); gsap.set(q.a, { rotationX: 0, rotationY: 0 }); return [t, { m: at(q.m, g0), c: at(q.c, g0), pic: next.includes(t) && still(q.m) }]; }));
  const gone = here.filter(t => !next.includes(t));
  if (gone.length) await gsap.to(gone, { opacity: 0, y: 18, duration: .24, stagger: .018, ease: "power2.in" });
  if (filter !== f) { gsap.set(gone, { clearProps: "opacity,transform" }); return; }
  arrange(f);
  gsap.set(gone, { clearProps: "opacity,transform" });
  const g1 = grid.getBoundingClientRect(), dy = g0.height - g1.height, view = innerHeight * 1.4;
  const moves = next.filter(t => from.has(t)).map(t => {
    const q = part(t), a = from.get(t), b = { m: at(q.m, g1), c: at(q.c, g1) };
    q.m.classList.add("is-in", "is-open");
    if (a.pic) { a.pic.el.classList.add("ghost"); Object.assign(a.pic.el.style, { position: "absolute", zIndex: 1, left: `${(b.m.w - a.pic.cw) / 2}px`, top: `${(b.m.h - a.pic.ch) / 2}px` }); q.n.append(a.pic.el); }
    return { q, a, b, near: g1.top + Math.min(a.m.y, b.m.y) < view };
  });
  next.filter(t => !from.has(t)).forEach((t, i) => { const { m } = part(t); m.classList.remove("is-in", "is-open"); m.offsetWidth; setTimeout(() => m.classList.add("is-in"), 120 + i * 90); gsap.fromTo(part(t).c, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .7, delay: .45 + i * .09, clearProps: "all" }); });
  const o = { k: 0 }, set = k => moves.forEach(({ q, a, b, near }) => {
    if (!near && k < 1) k = 1;
    const w = mix(a.m.w, b.m.w, k), h = mix(a.m.h, b.m.h, k), sx = w / b.m.w, sy = h / b.m.h, z = Math.max(sx, sy);
    q.m.style.transform = `translate3d(${mix(a.m.x + a.m.w / 2, b.m.x + b.m.w / 2, k) - b.m.x - b.m.w / 2}px,${mix(a.m.y + a.m.h / 2, b.m.y + b.m.h / 2, k) - b.m.y - b.m.h / 2}px,0) scale(${sx},${sy})`;
    q.n.style.transform = `scale(${z / sx},${z / sy})`;
    q.c.style.transform = `translate3d(${mix(a.c.x, b.c.x, k) - b.c.x}px,${mix(a.c.y, b.c.y, k) - b.c.y}px,0)`;
    if (a.pic) a.pic.el.style.transform = `scale(${Math.max(w / a.m.w, h / a.m.h) / z})`;
  });
  set(0);
  const after = $$("#work~section,.foot");
  if (Math.abs(dy) > 2 && g1.bottom < innerHeight * 1.3) gsap.fromTo(after, { y: dy }, { y: 0, duration: .85, ease: swift, clearProps: "transform" });
  run = gsap.timeline({ onComplete() { moves.forEach(({ q, a }) => { q.m.style.transform = q.n.style.transform = q.c.style.transform = ""; a.pic?.el.remove(); }); ScrollTrigger.refresh(); } })
    .to(o, { k: 1, duration: .85, ease: swift, onUpdate: () => set(o.k) }, 0)
    .to(moves.map(m => m.a.pic?.el).filter(Boolean), { opacity: 0, duration: .4 }, .3);
};
Z.setFilter = setFilter; Z.tileOf = id => tiles.find(t => t.dataset.id === id);
$("#filters").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  setFilter(b.dataset.f);
  const f = $("#filters"); f.scrollTo({ left: b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
});
$$("[data-go]").forEach(a => {
  a.textContent = `See ${picks(a.dataset.go).length} projects`;
  a.addEventListener("click", () => setFilter(a.dataset.go));
});

// Depth: the picture moves slower than its frame, and the tile leans a little towards the pointer
if (fine) tiles.forEach(t => {
  const { a, p, s, m, k } = part(t);
  gsap.fromTo(p, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: true } });
  gsap.set(a, { transformPerspective: 1100 });
  const rx = gsap.quickTo(a, "rotationX", { duration: .7, ease: "power3" }), ry = gsap.quickTo(a, "rotationY", { duration: .7, ease: "power3" }), sx = gsap.quickTo(s, "x", { duration: .35, ease: "power3" }), sy = gsap.quickTo(s, "y", { duration: .35, ease: "power3" });
  a.addEventListener("pointermove", e => {
    if (run?.isActive()) return;
    const r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, f = 900 / Math.max(500, r.width);
    ry(x * 3.2 * f); rx(-y * 2.6 * f); sx(e.clientX - r.left); sy(e.clientY - r.top);
  }, { passive: true });
  a.addEventListener("pointerleave", () => { rx(0); ry(0); });
  const id = byId[t.dataset.id].lamp;
  if (id) Z.lamp(a, () => p, id[1]);
});

/* ---------- Rough idea to finished brand ---------- */
// i = where the drawing sits, n = where the name sits, so both land on the finished piece
const BA = [
  { id: "mr-kumpiro", name: "Mr. Kumpiro", ink: "sk-kumpiro", after: "k-till-sq", i: [50, 36, 38], n: [50, 80], rest: 46 },
  { id: "amr-gonim", name: "Amr Gonim", ink: "sk-gonim", after: "a-sign", i: [51, 48, 30], n: [51, 80], rest: 50 },
  { id: "shaymaa", name: "Shaymaa Photography", ink: "sk-shaymaa", after: "s-sign", i: [50, 38, 36], n: [50, 66], rest: 50 },
  { id: "nafas-om-ibrahim", name: "Nafas Om Ibrahim", ink: "sk-nafas", after: "n-logo", i: [76, 78, 27], n: [46, 44], rest: 64 }
];
const stage = $("#stage"), range = $("#ba-range"), tabs = $("#ba-tabs"), pane = $(".stage__a"), back = $(".stage__n"), grip = $(".stage__grip");
let touched = false;
const pos = { p: 118 }, put = () => {
  const x = pos.p / 100 * stage.clientWidth;
  pane.style.transform = `translate3d(${x}px,0,0) skewX(-20deg)`; back.style.transform = `skewX(20deg) translate3d(${-x}px,0,0)`; grip.style.transform = `translate3d(${x}px,0,0) skewX(-20deg)`;
};
const glide = (to, sec) => { gsap.killTweensOf(pos); if (calm) { pos.p = to; put(); } else gsap.to(pos, { p: to, duration: sec, ease: "power3.inOut", onUpdate: put }); range.value = to; };
const pick = (n, first) => {
  const b = BA[n], after = $("#ba-after"), link = $("#ba-link");
  $$("button", tabs).forEach((t, i) => t.setAttribute("aria-pressed", i === n));
  link.href = "#" + b.id; link.textContent = `Open the ${b.name} project`;
  const show = () => {
    $("#ba-ink").src = `media/img/${b.ink}.webp`; $("#ba-name").textContent = b.name;
    after.src = `media/img/${b.after}.webp`; after.alt = `${b.name}, finished brand`;
    ["--ix", "--iy", "--iw"].forEach((k, j) => stage.style.setProperty(k, b.i[j] + "%"));
    ["--nx", "--ny"].forEach((k, j) => stage.style.setProperty(k, b.n[j] + "%"));
  };
  if (first) return show();
  touched = true;
  const reveal = () => after.decode().catch(() => {}).then(() => glide(b.rest, 1.25));
  if (calm) { show(); return reveal(); }
  gsap.killTweensOf(pos);
  gsap.to(pos, { p: 119, duration: .5, ease: "power2.in", onUpdate: put, onComplete() { show(); gsap.fromTo(".stage__before", { opacity: 0 }, { opacity: 1, duration: .3 }); reveal(); } });
};
tabs.innerHTML = BA.map(b => `<button type="button"><span>${b.name}</span></button>`).join("");
$$("button", tabs).forEach((t, i) => t.addEventListener("click", () => pick(i)));
pick(0, true); if (calm) pos.p = BA[0].rest; put(); addEventListener("resize", put);
if (!calm) ScrollTrigger.create({ trigger: stage, start: "top 82%", end: "center 52%", onUpdate: s => { if (touched) return; const k = 1 - (1 - s.progress) ** 2; pos.p = mix(118, BA[0].rest, k); put(); range.value = pos.p; } });
const drag = e => { const r = stage.getBoundingClientRect(); touched = true; gsap.killTweensOf(pos); pos.p = Math.max(-19, Math.min(119, (e.clientX - r.left) / r.width * 100)); put(); range.value = pos.p; };
stage.addEventListener("pointerdown", e => { stage.setPointerCapture(e.pointerId); drag(e); });
stage.addEventListener("pointermove", e => stage.hasPointerCapture(e.pointerId) && drag(e));
range.addEventListener("input", () => { touched = true; gsap.killTweensOf(pos); pos.p = +range.value; put(); });

/* ---------- Services: each line shows what it means ---------- */
const rows = $$("#svc li"), peek = $("#peek");
rows.forEach(li => {
  reveal(li);
  const h = $("h3", li); h.dataset.rise = ""; split(h); reveal(h);
  const b = document.createElement("span"); b.className = "svc__v"; b.setAttribute("aria-hidden", "true");
  b.innerHTML = `<video data-src="media/loop/${li.dataset.loop}.mp4" data-poster="media/loop/${li.dataset.loop}.webp" muted loop playsinline preload="none"></video>`;
  if (!fine) { li.append(b); Z.lazy(live($("video", b))); }
});
if (fine) {
  peek.innerHTML = `<div class="peek__m"><div class="peek__n">${rows.map(li => `<video data-src="media/loop/${li.dataset.loop}.mp4" muted loop playsinline preload="none"></video>`).join("")}</div></div>`;
  const vs = $$("video", peek).map(live), m = $(".peek__m", peek), n = $(".peek__n", peek), o = { k: .001 };
  const x = gsap.quickTo(peek, "x", { duration: .55, ease: "power3" }), y = gsap.quickTo(peek, "y", { duration: .55, ease: "power3" }), turn = gsap.quickTo(peek, "rotation", { duration: .6, ease: "power3" });
  const set = () => { m.style.transform = `skewX(-20deg) scaleX(${o.k})`; n.style.transform = `scaleX(${1 / o.k}) skewX(20deg)`; };
  vs.forEach(v => v._wait = true); set();
  const show = i => { vs.forEach((v, j) => { v._wait = j !== i; v.classList.toggle("is-now", j === i); tick(v); }); };
  let px = 0;
  rows.forEach((li, i) => li.addEventListener("pointerenter", e => {
    if (peek.style.visibility !== "visible") { gsap.set(peek, { x: e.clientX, y: e.clientY }); x(e.clientX, e.clientX); y(e.clientY, e.clientY); px = e.clientX; }
    peek.style.visibility = "visible"; show(i); gsap.to(o, { k: 1, duration: .6, ease: "expo.out", overwrite: true, onUpdate: set });
  }));
  $("#svc").addEventListener("pointermove", e => { x(Math.min(e.clientX, innerWidth - 400)); y(e.clientY); turn(gsap.utils.clamp(-7, 7, (e.clientX - px) * .5)); px = e.clientX; }, { passive: true });
  $("#svc").addEventListener("pointerleave", () => gsap.to(o, { k: .001, duration: .35, ease: "power3.in", overwrite: true, onUpdate: set, onComplete: () => { peek.style.visibility = "hidden"; show(-1); } }));
}

/* ---------- Footer ---------- */
if (!calm) gsap.fromTo(".foot__w img", { yPercent: 62 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".foot", start: "top bottom", end: "bottom bottom", scrub: true } });

/* ---------- Status strip and header ---------- */
const bar = $("#bar"), hud = $("#hud"), prog = $("#hud-p"), nav = $$(".bar nav a"), mark = $(".bar nav i");
const parts = [["#work", "Selected work"], ["#before-after", "Before and after"], ["#services", "What we make"], ["#contact", "Your turn"]].map(([s, n]) => ({ s, n, el: $(s) }));
let last = 0, now = null, slim = 0;
const look = () => {
  hud.classList.remove("is-slim"); clearTimeout(slim); if (scrollY > 40) slim = setTimeout(() => hud.classList.add("is-slim"), 1500);      // it speaks while the page moves, then steps aside
  const y = scrollY, max = root.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  if (Math.abs(y - last) > 6) { bar.classList.toggle("is-up", y > last && y > innerHeight * .5); last = y; }
  const at = parts.filter(p => p.el.getBoundingClientRect().top < innerHeight * .55).pop() || null;
  const pinned = root.classList.contains("pinned"), t = y / innerHeight;
  say(at ? at.n : pinned ? (t < .1 ? "Scroll" : t < 1.1 ? "Films" : t < 2.5 ? "Showreel" : "The idea") : "Scroll");
  hud.classList.toggle("is-off", at?.s === "#contact");
  if (at !== now) {
    now = at;
    const a = nav.find(a => at && a.hash === at.s);
    nav.forEach(n => n === a ? n.setAttribute("aria-current", "true") : n.removeAttribute("aria-current"));
    mark.style.transform = a ? `translateX(${a.offsetLeft + 16}px) scaleX(${(a.offsetWidth - 32) / 100})` : "scaleX(0)";
  }
};
addEventListener("scroll", look, { passive: true }); addEventListener("resize", look); look();
addEventListener("load", () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
