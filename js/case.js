// Project pages, film player and image viewer. Everything opens out of the picture that was clicked and folds back into it.
{
const { $, $$, root, calm, fine, wide, live, rest, sync, split, hold, cursorTo } = Z;
const P = window.PROJECTS, byId = Object.fromEntries(P.map(p => [p.id, p])), HOME = document.title;
const swift = k => { const s = k * k * (3 - 2 * k); return s + (1 - (1 - k) ** 4 - s) * k; };      // answers the click at once, lands softly
const mix = (a, b, k) => a + (b - a) * k, rad = a => Math.tan(a * Math.PI / 180);
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- Tools ---------- */
// A still of what a video or image shows right now, at the size and crop it has on screen
Z.snap = box => {
  const m = $$("video", box).find(v => v.classList.contains("is-live") && v.readyState > 1 && getComputedStyle(v).display !== "none") || $$("img", box).find(i => i.complete && i.naturalWidth);
  if (!m) return null;
  const w = m.offsetWidth, h = m.offsetHeight, vw = m.videoWidth || m.naturalWidth, vh = m.videoHeight || m.naturalHeight, d = Math.min(devicePixelRatio, 1.5), cs = getComputedStyle(m);
  const c = document.createElement("canvas"), x = c.getContext("2d"), s = cs.objectFit === "contain" ? Math.min(w / vw, h / vh) : Math.max(w / vw, h / vh), [ox, oy] = cs.objectPosition.split(" ").map(v => parseFloat(v) / 100);
  c.width = w * d; c.height = h * d; c.style.width = w + "px"; c.style.height = h + "px";
  if (cs.objectFit === "contain") { x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height); }
  try { x.drawImage(m, (w - vw * s) * ox * d, (h - vh * s) * oy * d, vw * s * d, vh * s * d); } catch { return null; }
  const b = m.getBoundingClientRect(), r = box.getBoundingClientRect();
  return { el: c, cw: w, ch: h, file: m.dataset.src, t: m.currentTime, at: performance.now(), ox: b.left + b.width / 2 - r.left - r.width / 2, oy: b.top + b.height / 2 - r.top - r.height / 2 };
};
// Where a clicked link's picture stands on screen: centre, size and lean
const grab = a => {
  const box = $(a.matches(".next.is-whole") && wide.matches && innerWidth > innerHeight * .95 ? ".next__p" : ".strip__m,.tile__m,.next__m", a);
  if (!box) return null;
  if (a.closest(".tile")) gsap.set(a, { rotationX: 0, rotationY: 0 });
  const r = box.getBoundingClientRect(), at = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, a: 0 };
  const pic = Z.snap(box);
  if (pic) { pic.w = at.w + at.h * rad(at.a); pic.h = at.h; }
  return { el: a, at, pic };
};
// A window that changes place, size and lean while the picture inside keeps its proportions
const frame = (outer, inner, W, H, pic) => { outer.style.transform = ""; const q = outer.getBoundingClientRect(), X = q.left + W / 2, Y = q.top + H / 2; return r => {
  const w = Math.max(r.w, 1.5), h = Math.max(r.h, 1.5), b = w + h * rad(r.a), sx = w / W, sy = h / H, k = Math.max(b / W, h / H);
  outer.style.transform = `translate3d(${r.x - X}px,${r.y - Y}px,0) skewX(${-r.a}deg) scale(${sx},${sy})`;
  inner.style.transform = `scale(${1 / sx},${1 / sy}) skewX(${r.a}deg) scale(${k})`;
  if (pic) { const s = Math.max(b / pic.w, h / pic.h) / k; pic.el.style.transform = `translate(${pic.ox * s}px,${pic.oy * s}px) scale(${s})`; }
}; };
const middle = el => { const q = el.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width, h: q.height, a: 0 }; };
const between = (a, b, k) => Object.fromEntries(Object.keys(b).map(n => [n, mix(a[n], b[n], k)]));

/* ---------- Project pages, opened by hash so every project has its own link ---------- */
const dlg = $("#case"), scroller = $("#case-s"), inn = $("#case-in"), veil = $(".case__veil");
const loops = (src, extra = "") => `<img src="media/${src}.webp" alt=""${extra}><video data-src="${Z.file(src)}" muted loop playsinline preload="none"></video>`;
const heroOf = p => p.hero[(p.mark ? wide.matches : innerWidth > innerHeight * .95) ? 0 : 1];
const ico = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>`;
const piece = m => m.t === "img"
  ? `<button class="shot cut${m.r < .8 ? " half" : ""}" type="button" style="--r:${m.r}" data-zoom="${m.id}" data-cursor="Enlarge" aria-label="Enlarge: ${esc(m.alt)}"><img src="media/img/${m.id}.webp" srcset="media/img/${m.id}-s.webp ${m.r < 1 ? 620 : 820}w, media/img/${m.id}.webp ${m.r < 1 ? 940 : 1500}w" sizes="(min-width:900px) ${Math.round(m.r * 38)}vw, ${m.r < .8 ? 50 : 100}vw" alt="${esc(m.alt)}" loading="lazy"></button>`
  : `<button class="film cut" type="button" style="--r:${m.r}" data-film="${m.id}" data-title="${esc(m.title)}" data-sound="${m.sound ? 1 : ""}" data-cursor="${m.sound ? "Sound on" : "Full screen"}" aria-label="Watch ${esc(m.title)} full screen${m.sound ? ", with sound" : ""}"><img src="media/poster/${m.id}.webp" alt="" loading="lazy"><video data-src="media/live/${m.id}.mp4" muted loop playsinline preload="none"></video><span class="tag glass">${m.sound ? ico : ""}<span>${esc(m.title)}</span></span></button>`;
const page = p => {
  const next = P[(P.indexOf(p) + 1) % P.length];
  return `<header class="chero${p.mark ? " is-mark" : ""}${p.whole ? " is-whole" : ""}" style="--at:${p.at || "50% 50%"}"><div class="chero__win"><div class="chero__in"><div class="chero__p">${loops(heroOf(p))}</div></div></div><i class="chero__s"></i>
    <div class="chero__c"><h2 id="case-title" tabindex="-1">${esc(p.title)}</h2><dl class="facts glass"><div><dt>Client</dt><dd>${esc(p.client)}</dd></div><div><dt>What we made</dt><dd><ul>${p.made.map(m => `<li>${esc(m)}</li>`).join("")}</ul></dd></div></dl></div></header>
    <div class="case__b"><p class="lead">${esc(p.brief)}</p>${p.note ? `<p class="note">${esc(p.note)}</p>` : ""}
    ${p.sections.map(s => `<section>${s.title ? `<h3 data-rise>${esc(s.title)}</h3>` : ""}${s.text ? `<p>${esc(s.text)}</p>` : ""}${s.rows.map(r => `<div class="row">${r.map(piece).join("")}</div>`).join("")}</section>`).join("")}</div>
    <div class="more"><p>Want something like this for your business?</p><a class="btn" href="#contact" data-from data-magnet>Start a project like this</a></div>
    <a class="next${next.mark ? " is-mark" : ""}${next.whole ? " is-whole" : ""}" href="#${next.id}" data-cursor="Next"${next.at ? ` style="--at:${next.at}"` : ""}><div class="next__m"><div class="next__p">${loops(heroOf(next), ' loading="lazy"')}</div></div><span class="next__t"><small>Next project</small><b>${esc(next.title)}</b></span></a>`;
};
let cur = null, origin = null, pending = null, tl = null, ctx = null, eye = null, from = "";
const hidden = [];
const hide = el => { if (el) { el.style.visibility = "hidden"; hidden.push(el); } };
const unhide = () => hidden.splice(0).forEach(e => e.style.visibility = "");
const picOf = el => el && $(".strip__m,.tile__m", el);

// Scroll life inside an open project
const wake = () => {
  $(".chero", inn).classList.add("is-set");
  if (!calm) {
    if (fine) { Z.sub = new Lenis({ wrapper: scroller, content: inn, lerp: .115, autoRaf: false }); Z.sub.on("scroll", ScrollTrigger.update); }
    ctx = gsap.context(() => {
      const st = o => ({ scroller, scrub: true, ...o }), hero = $(".chero", inn);
      gsap.fromTo($(".chero__win", inn), { y: 0, opacity: 1 }, { y: () => hero.offsetHeight * .26, opacity: .25, ease: "none", scrollTrigger: st({ trigger: hero, start: "top top", end: "bottom top" }) });
      gsap.fromTo($(".next__p", inn), { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: st({ trigger: $(".next", inn), start: "top bottom", end: "bottom top" }) });
    });
  }
  ScrollTrigger.refresh();
};
const sleep = () => { ctx?.revert(); ctx = null; Z.sub?.destroy(); Z.sub = null; };
const progress = () => { const m = scroller.scrollHeight - scroller.clientHeight; $("#case-p").style.transform = `scaleX(${m > 0 ? Math.min(1, scroller.scrollTop / m) : 0})`; };
scroller.addEventListener("scroll", progress, { passive: true });

const fill = p => {
  $$("video", inn).forEach(rest); eye?.disconnect();
  inn.innerHTML = page(p); scroller.scrollTop = 0; progress();
  from = p.title; document.title = `${p.title} | ZENCORTEX`;
  split($("#case-title")); $$("[data-rise]", inn).forEach(h => split(h)); $$("[data-magnet]", inn).forEach(Z.magnet);
  $$("video", inn).forEach(live);
  eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); eye.unobserve(e.target); } }), { root: scroller, threshold: .12 });
  $$(".cut,[data-rise]", inn).forEach(e => eye.observe(e));
  const h = $(".chero__p", inn);
  if (p.lamp && fine) Z.lamp($(".chero__win", inn), () => h, p.lamp[0]);
};
const show = async (p, src) => {
  const first = !dlg.open;
  tl?.progress(1); tl = null;
  if (!first && !calm) { sleep(); await gsap.to($$(".case__b,.chero,.more", inn), { opacity: 0, duration: .2 }); }
  cur = p;
  if (first) {
    origin = src?.el || null; hide(picOf(origin));
    hold.page = true; sync(); Z.lenis?.stop();
    dlg.showModal();
  } else sleep();
  fill(p); sync();
  const hero = $(".chero", inn), win = $(".chero__win", inn), W = win.offsetWidth, H = win.offsetHeight;
  const film = $(".chero__p video", inn), same = src?.pic?.file === film.dataset.src;
  if (same) film.addEventListener("loadedmetadata", () => { film.currentTime = (src.pic.t + .12) % film.duration; }, { once: true });
  $("#case-title").focus({ preventScroll: true }); cursorTo(dlg);
  if (calm) { hero.classList.add("is-ready"); veil.style.opacity = 1; wake(); return; }
  const pic = src?.pic, box = $(".chero__in", win), extra = $$(".chero__s,.case__b,.more,.next", inn);
  if (pic) { Object.assign(pic.el.style, { left: `${(W - pic.cw) / 2}px`, top: `${(H - pic.ch) / 2}px` }); box.append(pic.el); }
  const set = frame(win, box, W, H, pic), b = middle(win), a = src?.at || { ...b, w: 2, a: 20 }, o = { k: 0 };
  set(a);
  gsap.set(extra, { opacity: 0 });
  tl = gsap.timeline({ onComplete() { win.style.transform = box.style.transform = ""; if (pic) { const z = Math.max(W / pic.w, H / pic.h); pic.el.style.transform = `translate(${pic.ox * z}px,${pic.oy * z}px) scale(${z})`; if (!same) pic.el.remove(); } gsap.set(extra, { clearProps: "opacity" }); tl = null; wake(); } })
    .fromTo(veil, { opacity: first ? 0 : 1 }, { opacity: 1, duration: .5, ease: "power1.out" }, .06)
    .fromTo(".case__bar", { opacity: first ? 0 : 1 }, { opacity: 1, duration: .4 }, .5)
    .to(o, { k: 1, duration: .95, ease: swift, onUpdate: () => set(between(a, b, o.k)) }, 0)
    .to(extra, { opacity: 1, duration: .5 }, .45)
    .add(() => hero.classList.add("is-ready"), .46);
  if (!pic) return;
  if (!same) { tl.to(pic.el, { opacity: 0, duration: .4 }, .26); return; }
  const drop = () => { film.style.transition = "none"; film.classList.add("is-live"); gsap.to(pic.el, { opacity: 0, duration: .2, onComplete: () => pic.el.remove() }); };      // same film: swap only once it is really running
  film.addEventListener("seeked", () => film.requestVideoFrameCallback ? film.requestVideoFrameCallback(drop) : setTimeout(drop, 60), { once: true });
  setTimeout(() => pic.el.isConnected && drop(), 1800);
};
const leave = () => {                                                       // back to the page, whatever happened before
  sleep(); tl?.kill(); tl = null;
  cursorTo(document.body); if (dlg.open) dlg.close();
  $$("video", inn).forEach(rest); eye?.disconnect(); inn.innerHTML = ""; unhide();
  gsap.set([dlg, veil, ".case__bar", inn], { clearProps: "opacity" });
  hold.page = false; Z.lenis?.start(); sync(); ScrollTrigger.refresh();
};
const close = async () => {
  if (!dlg.open || !cur) return;
  tl?.progress(1); tl = null;
  const p = cur; cur = null; document.title = HOME;
  if (calm) return leave();
  sleep();
  // home is the picture it came from, or the project's tile if the visitor has moved on to another project
  let el = origin?.isConnected && origin.hash === "#" + p.id && picOf(origin).getClientRects().length ? origin : null;
  unhide();
  if (!el) { let t = Z.tileOf(p.id); if (t.hidden) Z.setFilter("all", true); el = $("a", t); }
  const hero = $(".chero", inn), win = $(".chero__win", inn), box = $(".chero__in", win), W = win.offsetWidth, H = win.offsetHeight;
  if (scroller.scrollTop > 4) { await gsap.to(inn, { opacity: 0, duration: .2 }); scroller.scrollTop = 0; }
  hero.classList.remove("is-ready", "is-set");
  gsap.set($$(".chero__s,.case__b,.more,.next,.chero__c", inn), { opacity: 0 });
  let r = picOf(el).getBoundingClientRect();
  if (r.bottom < 90 || r.top > innerHeight - 90) { Z.go(scrollY + r.top - Math.max(80, (innerHeight - r.height) / 2), true); }
  picOf(el).classList.add("is-in");
  const film = $(".chero__p video", inn), loop = $("video", picOf(el)), same = film.dataset.src === loop.dataset.src && film.readyState > 1;
  if (same) loop.currentTime = film.currentTime;
  const g = grab(el), pic = g.pic, a = middle(win), o = { k: 0 };
  if (pic) { Object.assign(pic.el.style, { left: `${(W - pic.cw) / 2}px`, top: `${(H - pic.ch) / 2}px`, opacity: 0 }); box.append(pic.el); }
  const set = frame(win, box, W, H, pic); set(a);
  hide(picOf(el));
  tl = gsap.timeline({ onComplete: leave })
    .to(inn, { opacity: 1, duration: .15 }, 0)
    .to(".case__bar", { opacity: 0, duration: .2 }, 0)
    .to(o, { k: 1, duration: .8, ease: swift, onUpdate: () => set(between(a, g.at, o.k)) }, 0)
    .to(veil, { opacity: 0, duration: .5, ease: "power1.in" }, .16);
  if (pic && !same) tl.to(pic.el, { opacity: 1, duration: .3 }, .38);
};
const route = () => { const p = byId[location.hash.slice(1)], src = pending; pending = null; if (p) { if (p !== cur) show(p, src); } else close(); };
const clearHash = () => { try { history.replaceState(null, "", location.pathname + location.search); } catch { /* sandboxed frame */ } };
const back = () => { close(); clearHash(); };
addEventListener("hashchange", route);
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = a.hash.slice(1);
  if (byId[id]) {
    pending = grab(a);
    if (location.hash === a.hash) { e.preventDefault(); route(); }           // same project again: the hash does not change, so open it by hand
    return;
  }
  const t = id === "top" ? 0 : document.getElementById(id);
  if (t === null) return;
  e.preventDefault();
  if (a.dataset.from !== undefined) {                                        // "Start a project like this": close and go to the form
    const note = $("#f-note");
    if (!note.value) { note.value = `I liked what you did for ${from}.`; note.dispatchEvent(new Event("input", { bubbles: true })); }
    cur = null; document.title = HOME; Z.go(t, true); clearHash();
    if (calm) leave(); else { sleep(); gsap.to(dlg, { opacity: 0, duration: .45, onComplete: leave }); }
    return;
  }
  Z.go(t);
  if (id === "work" && a.classList.contains("skip")) $("#filters button").focus({ preventScroll: true });
});
$("#case-x").addEventListener("click", back);
dlg.addEventListener("cancel", e => { e.preventDefault(); back(); });

/* ---------- Cinema: full sound, own controls, and the film carries on from where the loop was ---------- */
const cine = $("#cine"), stage = $("#cine-w"), box = $("#cine-f"), v = $("#cine-v"), glow = $("#cine-glow").getContext("2d", { alpha: false }), seek = $("#cine-seek"), bar = $("#cine-b");
let src = null, ratio = 1, still = null, idle = 0, lit = 0, busy = null, drag = false;
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const fit = () => { const w = Math.min(stage.clientWidth, stage.clientHeight * ratio), h = w / ratio, x = (stage.clientWidth - w) / 2, y = (stage.clientHeight - h) / 2; Object.assign(box.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" }); return { x, y, w }; };
const spot = () => { const r = src.v.getBoundingClientRect(), w = Math.max(r.width, r.height * ratio), h = w / ratio; return { x: r.left + (r.width - w) / 2, y: r.top + (r.height - h) / 2, w }; };   // the film's true place, even where its frame crops it
const place = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, scale: a.w / b.w });
let opening = false;
const awake = () => { if (opening) return; cine.classList.remove("is-idle"); clearTimeout(idle); idle = setTimeout(() => !v.paused && !drag && !$(".cine__hud:has(:focus-visible)") && cine.classList.add("is-idle"), 2600); };
const paint = () => { if (v.readyState > 1) glow.drawImage(v, 0, 0, 32, 18); };
const time = () => { const d = v.duration || 0; if (!drag) { bar.style.transform = `scaleX(${d ? v.currentTime / d : 0})`; seek.value = d ? v.currentTime / d * 1000 : 0; } $("#cine-time").textContent = `${clock(v.currentTime)} / ${clock(d)}`; seek.setAttribute("aria-valuetext", `${clock(v.currentTime)} of ${clock(d)}`); };
const openFilm = f => {                                                       // f: id, title, sound, r (width / height), v (the loop on the page)
  src = f; ratio = f.r;
  const t0 = f.v.currentTime || 0, pic = Z.snap(f.v.parentElement);
  hold.case = hold.page = true; sync(); if (!dlg.open) Z.lenis?.stop();
  v.src = `media/film/${f.id}-${Math.min(innerWidth, innerHeight) < 700 ? 720 : 1080}.mp4`;
  v.muted = false; v.volume = 1; v.loop = false;
  v.addEventListener("loadedmetadata", () => { v.currentTime = Math.min(t0, v.duration - .3); v.loop = v.duration < 16; }, { once: true });
  v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  $("#cine-t").textContent = f.title;
  $("#cine-mute").hidden = !f.sound; $("#cine-no").hidden = !!f.sound; $("#cine-full").hidden = !(stage.requestFullscreen && document.fullscreenEnabled) && !v.webkitEnterFullscreen;
  opening = !calm; cine.classList.toggle("is-idle", opening); cine.showModal(); cursorTo(cine); awake();
  const b = fit();
  still?.remove(); still = pic?.el || null;
  if (still) { Object.assign(still.style, { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover" }); box.append(still); v.addEventListener("seeked", () => gsap.to(still, { opacity: 0, duration: .25 }), { once: true }); }
  lit = setInterval(paint, 90); Object.assign($("#cine-glow").style, { opacity: .5, transform: `scale(${Math.max(innerWidth / 290, innerHeight / 155)})` });
  $("#cine-play").focus({ preventScroll: true });
  if (calm) return;
  f.v.style.visibility = "hidden";
  busy = gsap.timeline().fromTo(box, place(spot(), b), { x: 0, y: 0, scale: 1, duration: .85, ease: swift, clearProps: "transform" }, 0).fromTo(".cine__veil", { opacity: 0 }, { opacity: 1, duration: .5 }, 0).add(() => { opening = false; awake(); }, .5);
};
const closeFilm = async () => {
  if (!src || !cine.open) return;
  const f = src; src = null;
  busy?.progress(1); clearTimeout(idle); clearInterval(lit);
  if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
  const b = fit(), end = () => { v.pause(); v.removeAttribute("src"); v.load(); still?.remove(); still = null; f.v.style.visibility = ""; cine.close(); cine.classList.remove("is-idle"); cursorTo(dlg.open ? dlg : document.body); hold.case = false; hold.page = dlg.open; if (!dlg.open) Z.lenis?.start(); gsap.set([box, ".cine__veil"], { clearProps: "transform,opacity" }); sync(); };
  if (f.v.readyState && v.duration) f.v.currentTime = v.ended ? 0 : v.currentTime % v.duration;
  $("#cine-glow").style.opacity = 0;
  if (calm) return end();
  src = f; const s = spot(); src = null;
  gsap.timeline({ onComplete: end }).to(v, { volume: 0, duration: .35 }, 0).add(() => cine.classList.add("is-idle"), 0).to(box, { ...place(s, b), duration: .7, ease: swift }, 0).to(".cine__veil", { opacity: 0, duration: .45 }, .2);
};
const toggle = () => v.paused ? (v.ended && (v.currentTime = 0), v.play()) : v.pause();
const mute = () => { v.muted = !v.muted; };
const jump = s => { v.currentTime = Math.max(0, Math.min((v.duration || 0) - .05, v.currentTime + s)); time(); };
const full = () => stage.requestFullscreen && document.fullscreenEnabled ? (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen()).catch(() => {}) : v.webkitEnterFullscreen?.();
const face = () => { const b = $("#cine-play"); b.setAttribute("aria-pressed", v.paused); b.setAttribute("aria-label", v.paused ? "Play" : "Pause"); const m = $("#cine-mute"); m.setAttribute("aria-pressed", v.muted); m.setAttribute("aria-label", v.muted ? "Turn sound on" : "Mute"); awake(); };
["play", "pause", "volumechange", "ended"].forEach(n => v.addEventListener(n, face));
["timeupdate", "durationchange"].forEach(n => v.addEventListener(n, time));
gsap.ticker.add(() => { if (cine.open && !v.paused && !drag && v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`; });
seek.addEventListener("input", () => { drag = true; const k = seek.value / 1000; bar.style.transform = `scaleX(${k})`; if (v.duration) v.currentTime = k * v.duration; });
seek.addEventListener("change", () => { drag = false; awake(); });
box.addEventListener("click", toggle);
$("#cine-play").addEventListener("click", toggle); $("#cine-mute").addEventListener("click", mute); $("#cine-full").addEventListener("click", full); $("#cine-x").addEventListener("click", closeFilm);
cine.addEventListener("cancel", e => { e.preventDefault(); closeFilm(); });
cine.addEventListener("pointermove", awake, { passive: true }); cine.addEventListener("pointerdown", awake, { passive: true });
$(".cine__veil").addEventListener("click", closeFilm);
cine.addEventListener("keydown", e => {
  const k = e.key.toLowerCase(), onButton = e.target.matches("button");
  if (k === " " && !onButton || k === "k") { e.preventDefault(); toggle(); }
  else if (k === "arrowright") { e.preventDefault(); jump(5); } else if (k === "arrowleft") { e.preventDefault(); jump(-5); }
  else if (k === "m") mute(); else if (k === "f") full(); else return;
  awake();
});
addEventListener("resize", () => cine.open && fit()); document.addEventListener("fullscreenchange", () => cine.open && fit());
$("#reel-go").addEventListener("click", () => openFilm({ id: "showreel-c", title: "Showreel", sound: true, r: 16 / 9, v: $(".reel__v video") }));

/* ---------- Image viewer ---------- */
const zoom = $("#zoom"), big = $("#zoom-img"), cap = $("#zoom-cap");
let set = [], zi = 0, thumb = null;
const area = () => { const m = set[zi], w = Math.min(innerWidth - (innerWidth < 900 ? 0 : 80), (innerHeight - 150) * m.r), h = w / m.r; return { x: (innerWidth - w) / 2, y: Math.max(16, (innerHeight - 110 - h) / 2), w, h }; };
const lay = () => { const a = area(); Object.assign(big.style, { left: a.x + "px", top: a.y + "px", width: a.w + "px", height: a.h + "px" }); return a; };
const load = () => { const m = set[zi], n = zi, file = `media/img/${m.id}.webp`, small = $(`[data-zoom="${m.id}"] img`, inn);
  if (small?.complete && small.naturalWidth) { big.src = small.currentSrc; const hi = new Image(); hi.src = file; hi.decode().then(() => { if (zi === n) big.src = file; }).catch(() => {}); } else big.src = file;
  big.alt = m.alt; cap.textContent = m.alt; return lay(); };
const thumbOf = () => $(`[data-zoom="${set[zi].id}"]`, inn);
const openZoom = b => {
  set = byId[location.hash.slice(1)].sections.flatMap(s => s.rows.flat()).filter(m => m.t === "img");
  zi = set.findIndex(m => m.id === b.dataset.zoom); thumb = b;
  hold.case = true; sync();
  const r = b.getBoundingClientRect(), a = load();
  zoom.showModal(); cursorTo(zoom);
  if (calm) return;
  b.style.visibility = "hidden";
  gsap.fromTo(big, { x: r.left - a.x, y: r.top - a.y, scale: r.width / a.w, opacity: 1 }, { x: 0, y: 0, scale: 1, duration: .65, ease: swift });
  gsap.fromTo(".zoom__v", { opacity: 0 }, { opacity: 1, duration: .4 }); gsap.fromTo([cap, ".zoom__ctl"], { opacity: 0 }, { opacity: 1, duration: .35, delay: .35 });
};
const turn = d => {
  const go = () => { if (thumb) thumb.style.visibility = ""; zi = (zi + d + set.length) % set.length; load(); };
  if (calm) return go();
  gsap.killTweensOf(big);
  gsap.to(big, { x: -d * 70, opacity: 0, duration: .18, ease: "power2.in", onComplete() { go(); big.decode().catch(() => {}).then(() => gsap.fromTo(big, { x: d * 90, opacity: 0, scale: 1, y: 0 }, { x: 0, opacity: 1, duration: .45, ease: "power3.out" })); } });
};
const closeZoom = () => {
  const end = () => { if (thumb) thumb.style.visibility = ""; $$("[data-zoom]", inn).forEach(b => b.style.visibility = ""); zoom.close(); cursorTo(dlg); hold.case = false; sync(); gsap.set([big, cap, ".zoom__v", ".zoom__ctl"], { clearProps: "transform,opacity" }); };
  const t = thumbOf(), r = t.getBoundingClientRect(), a = area();
  if (calm) return end();
  if (thumb && thumb !== t) thumb.style.visibility = "";
  const seen = r.bottom > 40 && r.top < innerHeight - 40;
  if (seen) t.style.visibility = "hidden";
  t.classList.add("is-in");
  gsap.to([cap, ".zoom__ctl"], { opacity: 0, duration: .15 }); gsap.to(".zoom__v", { opacity: 0, duration: .45, delay: .08 });
  gsap.to(big, { ...(seen ? { x: r.left - a.x, y: r.top - a.y, scale: r.width / a.w } : { opacity: 0, y: 40 }), duration: .55, ease: swift, onComplete: end });
};
$("#zoom-prev").addEventListener("click", () => turn(-1)); $("#zoom-next").addEventListener("click", () => turn(1)); $("#zoom-x").addEventListener("click", closeZoom);
$(".zoom__v").addEventListener("click", closeZoom); zoom.addEventListener("cancel", e => { e.preventDefault(); closeZoom(); });
zoom.addEventListener("keydown", e => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); });
let sx = null;
big.addEventListener("pointerdown", e => { sx = e.clientX; }); big.addEventListener("dragstart", e => e.preventDefault());
big.addEventListener("pointerup", e => { if (sx !== null && Math.abs(e.clientX - sx) > 45) turn(e.clientX < sx ? 1 : -1); sx = null; });
addEventListener("resize", () => zoom.open && lay());

inn.addEventListener("click", e => {
  const f = e.target.closest("[data-film]"), z = e.target.closest("[data-zoom]");
  if (f) openFilm({ id: f.dataset.film, title: f.dataset.title, sound: f.dataset.sound, r: +f.style.getPropertyValue("--r"), v: $("video", f) });
  if (z) openZoom(z);
});
route();
}
