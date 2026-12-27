// The page itself: pinned opening scene, project grid, before and after, services, status strip.
{
const { $, $$, root, calm, fine, wide, live, tick, sync, reveal, split, lenis } = Z;
const P = window.PROJECTS, byId = Object.fromEntries(P.map(p => [p.id, p]));
const swift = k => { const s = k * k * (3 - 2 * k); return s + (1 - (1 - k) ** 4 - s) * k; };
const TAN = .364, mix = (a, b, k) => a + (b - a) * k;

/* ---------- Opening scene ---------- */
const open = $("#open"), wall = $("#wall"), strips = $$(".strip"), films = strips.map(s => live($("video", s))), reelV = live($(".reel__v video")), wins = $$(".win");
split($("#say-t"), "wd");
const words = $$("#say-t .wd, #say-t .win");
wins.forEach(w => live($("video", w)));
// a small window in the sentence opens from its middle; the film inside keeps its width
const openWin = (w, k) => { w.style.transform = `skewX(-20deg) scaleX(${k})`; $("video", w).style.transform = `scaleX(${1 / k}) skewX(20deg)`; };
reelV.addEventListener("loadedmetadata", () => { reelV.currentTime = 3.6; }, { once: true });    // first sight of the reel: the neon sign, the same picture as its poster
// the films further along the row get their first picture as soon as the page has loaded
addEventListener("load", () => films.forEach(v => { if (v.dataset.poster) v.poster = v.dataset.poster; }));

const label = $("#hud-s");
let place = "";
const say = t => { if (t !== place) { place = t; label.textContent = t; } };

const mm = gsap.matchMedia();
if (!calm) mm.add("(min-width:900px)", () => {
  root.classList.add("pinned");
  const W = () => document.body.clientWidth, L = () => open.offsetHeight * .182;
  const reel = $("#reel"), last = $("#reel-go"), line = $("#say"), END = 440, PAN = 196, GROW = 44;
  // the showreel is the last picture in the row: same height as the films, and it grows once it stands in the middle
  const size = () => $(".strip__m").offsetHeight / last.offsetHeight;
  const travel = () => { const s = strips[5]; return wall.offsetLeft + s.offsetLeft + s.offsetWidth + (strips[1].offsetLeft - strips[0].offsetLeft - strips[0].offsetWidth) + last.offsetWidth * size() / 2 - W() / 2; };
  const drop = () => wall.offsetTop + $(".strip__m").offsetHeight / 2 - open.offsetHeight / 2;                                   // in squarer windows the row stands below the middle
  const seen = () => { const w = W() - wall.offsetLeft; strips.forEach(s => s.tabIndex = s.offsetLeft + s.offsetWidth <= w + 2 ? 0 : -1); };
  let step = "", warm = false;
  const state = s => {
    const t = s.progress * END;
    if (t > 1 && !warm) { warm = true; films.forEach(v => { if (!v._src) { v.preload = "auto"; v._src = v.src = v.dataset.src; } }); }      // the rest of the row loads with the first scroll
    films.forEach(v => v._wait = t > PAN + GROW);
    reelV._wait = t < 70 || t > 346;
    wins.forEach(w => $("video", w)._wait = t < 294);
    const now = [t > PAN + GROW, t > 60 && t < 346, t > 261].join();
    if (now !== step) { step = now; open.style.visibility = t > PAN + GROW ? "hidden" : ""; reel.style.visibility = t > 60 && t < 346 ? "visible" : ""; line.style.visibility = t > 261 ? "visible" : ""; }
    sync();
  };
  const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: "#top", start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true, onUpdate: state, onRefresh: s => { seen(); state(s); } } });
  // 1. the row travels, every film passes whole; the words and the line leave with it
  tl.to(wall, { x: () => -travel(), duration: PAN }, 0)
    .to("#cover", { x: () => -travel(), duration: PAN }, 0)
    .to(".hero__copy", { x: () => -travel(), duration: PAN }, 0)
    .to("#h1 .w", { x: () => -W() * .3, duration: 34, stagger: 1.2, ease: "power2.in" }, 0)
    .to(".hero__copy>p", { x: () => -W() * .26, duration: 36, stagger: 3, ease: "power2.in" }, 1)
    .fromTo(last, { x: () => travel() }, { x: 0, duration: PAN }, 0);
  // 2. the showreel grows out of the row and pushes the films away
  tl.fromTo(last, { scale: () => size(), y: () => drop() }, { scale: 1, y: 0, duration: GROW, ease: "power2.inOut" }, PAN - 6)
    .to(wall, { x: () => -travel() - W() * .5, duration: GROW, ease: "power2.inOut" }, PAN)
    .fromTo(".reel__t", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 24, ease: "power2.out", immediateRender: true }, PAN + GROW - 12);
  // 3. the line comes back from the right and brings the statement
  tl.fromTo(".say__b", { x: () => W() + L() * 2 + 90 }, { x: 0, duration: 74, ease: "power1.inOut" }, 262)
    .to(".reel__v", { x: () => -W() * .14, duration: 74, ease: "power1.inOut" }, 262)
    .to(".reel__t", { x: () => -W() * .3, duration: 60, ease: "power1.in" }, 262)
    .fromTo("#say-t", { x: () => W() * .3 }, { x: 0, duration: 92, ease: "power2.out" }, 272)
    .to(words, { opacity: 1, duration: 9, stagger: 5.2 }, 304);
  gsap.set(words, { opacity: 0 });
  wins.forEach((w, i) => { const o = { k: .001 }, n = words.indexOf(w); openWin(w, .001); tl.to(o, { k: 1, duration: 22, ease: "power2.out", onUpdate: () => openWin(w, Math.max(.001, o.k)) }, 304 + n * 5.2); });
  tl.to({}, { duration: Math.max(0, END - tl.duration()) });
  return () => { root.classList.remove("pinned"); strips.forEach(s => s.removeAttribute("tabindex")); [open, reel, line].forEach(e => e.style.visibility = ""); wins.forEach(w => { w.style.transform = $("video", w).style.transform = ""; }); [...films, reelV, ...wins.map(w => $("video", w))].forEach(v => v._wait = false); };
});

// Phones and tablets: the row is swiped by hand, and moves along by itself until somebody touches it
mm.add("(max-width:899px)", () => {
  if (calm) return;
  let way = 1, mine = false;
  const take = () => { mine = true; }, touch = ["touchstart", "pointerdown", "wheel", "focusin"];
  touch.forEach(e => wall.addEventListener(e, take, { passive: true }));
  const timer = setInterval(() => {
    if (mine || Z.off() || Z.hold.page || document.hidden || wall.getBoundingClientRect().bottom < 120) return;
    const max = wall.scrollWidth - wall.clientWidth, x = wall.scrollLeft;
    way = x >= max - 4 ? -1 : x <= 4 ? 1 : way;
    wall.scrollTo({ left: x + way * (strips[1].offsetLeft - strips[0].offsetLeft), behavior: "smooth" });
  }, 4200);
  gsap.fromTo(words, { opacity: .14 }, { opacity: 1, ease: "none", duration: 1, stagger: .5, scrollTrigger: { trigger: "#say", start: "top 58%", end: "bottom 84%", scrub: true } });
  wins.forEach(w => { const o = { k: .001 }; openWin(w, .001); gsap.to(o, { k: 1, ease: "power2.out", onUpdate: () => openWin(w, Math.max(.001, o.k)), scrollTrigger: { trigger: w, start: "top 84%", end: "top 54%", scrub: true } }); });
  gsap.fromTo(".reel__v", { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: "#reel", start: "top bottom", end: "center center", scrub: true } });
  return () => { clearInterval(timer); touch.forEach(e => wall.removeEventListener(e, take)); wall.scrollLeft = 0; wins.forEach(w => { w.style.transform = $("video", w).style.transform = ""; }); };
});

/* ---------- Project grid: every tile is alive while it is on screen ---------- */
const grid = $("#grid"), tiles = $$(".tile"), count = $("#count");
const PATTERN = { 4: [12, 6, 6, 12], 5: [12, 6, 6, 6, 6], 11: [12, 6, 6, 6, 6, 4, 4, 4, 4, 4, 4] };   // everything else sits three to a row; always fills twelve columns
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
    const still = typeof c === "string", n0 = still ? c : c[phone ? 1 : s === 12 ? 0 : s === 6 ? 2 : 1] || c[1], src = still ? `media/img/${c}.webp` : `media/${n0}`;
    t.classList.toggle("is-still", still);
    t.classList.toggle("is-whole", !still && !byId[t.dataset.id].mark && (s >= 6 || f === "product" || t.classList.contains("is-wide")));      // films are never cropped
    im.classList.toggle("drift", still);
    if (t._src === src) return;
    t._src = src;
    im.previousElementSibling?.remove();                         // the phone poster chosen in the markup
    im.src = still ? src : src + ".webp";
    const [fit, at, field] = still && FIT[c] || ["cover", "50% 50%"];
    im.style.objectFit = fit; im.style.objectPosition = still ? at : ""; n.style.background = field || "";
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
const shape = n => ({ "tile-amr-gonim": 1, "tile-packs": .8 })[n] || .5625;       // the preview takes the proportions of its film, so nothing is cut off
rows.forEach(li => {
  reveal(li);
  const h = $("h3", li); h.dataset.rise = ""; split(h); reveal(h);
  const b = document.createElement("span"); b.className = "svc__v"; b.setAttribute("aria-hidden", "true"); b.style.aspectRatio = shape(li.dataset.loop);
  b.innerHTML = `<video data-src="media/loop/${li.dataset.loop}.mp4" data-poster="media/loop/${li.dataset.loop}.webp" muted loop playsinline preload="none"></video>`;
  if (!fine) { li.append(b); Z.lazy(live($("video", b))); }
});
if (fine) {
  peek.innerHTML = `<div class="peek__m"><div class="peek__n">${rows.map(li => `<video data-src="media/loop/${li.dataset.loop}.mp4" muted loop playsinline preload="none"></video>`).join("")}</div></div>`;
  const vs = $$("video", peek).map(live), m = $(".peek__m", peek), n = $(".peek__n", peek), o = { k: .001 };
  const x = gsap.quickTo(peek, "x", { duration: .55, ease: "power3" }), y = gsap.quickTo(peek, "y", { duration: .55, ease: "power3" }), turn = gsap.quickTo(peek, "rotation", { duration: .6, ease: "power3" });
  const set = () => { const a = 20 * (1 - o.k); m.style.transform = `skewX(${-a}deg) scaleX(${o.k})`; n.style.transform = `scaleX(${1 / o.k}) skewX(${a}deg)`; };      // the line opens into an upright picture
  vs.forEach(v => v._wait = true); set();
  const show = i => { if (i >= 0) { const r = shape(rows[i].dataset.loop), h = Math.sqrt(104000 / r); peek.style.width = h * r + "px"; peek.style.height = h + "px"; peek.style.marginTop = -h * .55 + "px"; } vs.forEach((v, j) => { v._wait = j !== i; v.classList.toggle("is-now", j === i); tick(v); }); };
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
  bar.classList.toggle("is-top", y < 8);
  if (Math.abs(y - last) > 6) { bar.classList.toggle("is-up", y > last && y > innerHeight * .5); last = y; }
  const at = parts.filter(p => p.el.getBoundingClientRect().top < innerHeight * .55).pop() || null;
  const pinned = root.classList.contains("pinned"), t = y / innerHeight;
  say(at ? at.n : pinned ? (t < .06 ? "Scroll" : t < 1.6 ? "Films" : t < 2.95 ? "Showreel" : "The idea") : "Scroll");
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
