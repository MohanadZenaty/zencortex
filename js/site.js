{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const wide = matchMedia("(min-width:900px)");
const hover = matchMedia("(hover:hover)").matches;
let paused = calm || !!navigator.connection?.saveData;   // no looping video for people who asked for less

/* ---------- Loop videos: nothing downloads until it is about to play ---------- */
const play = v => {
  if (paused || !v) return;
  if (!v.src) v.src = v.dataset.src;
  v.muted = true;
  v.play().catch(() => {});
};
const stop = v => v && !v.paused && v.pause();

/* ---------- Header ---------- */
const bar = $(".bar");
addEventListener("scroll", () => bar.classList.toggle("is-solid", scrollY > innerHeight * .6), { passive: true });

/* ---------- Hero wall: four films side by side on desktop, one full-screen film at a time on phones ---------- */
const panes = $$(".pane"), line = $(".wall__line"), motion = $("#motion");
let at = 0, heroSeen = true, timer = 0;

const swap = () => {
  if (paused || !heroSeen || wide.matches || document.hidden) return;
  const a = panes[at], b = panes[at = (at + 1) % panes.length], v = $("video", b);
  if (v.src) v.currentTime = 0;
  play(v);
  const wipe = () => {
    b.classList.add("is-in"); line.classList.add("is-in");
    setTimeout(() => {
      b.classList.add("is-on"); b.classList.remove("is-in"); line.classList.remove("is-in");
      a.classList.remove("is-on"); stop($("video", a));
    }, 1020);
  };
  v.readyState > 2 ? wipe() : (v.addEventListener("playing", wipe, { once: true }));
};
const runHero = () => {
  clearInterval(timer);
  const live = heroSeen && !paused;
  if (wide.matches) panes.forEach(p => live ? play($("video", p)) : stop($("video", p)));
  else {
    panes.forEach((p, i) => i === at && live ? play($("video", p)) : stop($("video", p)));
    if (live) timer = setInterval(swap, 4900);
  }
};
new IntersectionObserver(([e]) => { heroSeen = e.isIntersecting; runHero(); }, { threshold: .15 }).observe($("#wall"));
wide.addEventListener("change", () => {
  panes.forEach((p, i) => p.classList.toggle("is-on", i === at));
  runHero();
});
if (paused) motion.hidden = calm;
const setMotion = off => {
  paused = off;
  motion.setAttribute("aria-pressed", off);
  motion.textContent = off ? "Play motion" : "Pause motion";
  if (off) $$(".tile video").forEach(stop);
  runHero();
};
if (paused && !calm) setMotion(true);
motion.addEventListener("click", () => setMotion(!paused));

/* ---------- Project grid ---------- */
const P = window.PROJECTS, byId = Object.fromEntries(P.map(p => [p.id, p]));
const tiles = $$(".tile"), count = $("#count");
const live = (t, on) => {
  const v = $("video", t);
  if (!v || (on && paused)) return;
  if (!on) { t.classList.remove("is-live"); stop(v); return; }
  play(v);
  v.readyState > 2 ? t.classList.add("is-live") : v.addEventListener("playing", () => t.dataset.want && t.classList.add("is-live"), { once: true });
};
tiles.forEach(t => {
  const on = () => { t.dataset.want = 1; live(t, true); }, off = () => { delete t.dataset.want; live(t, false); };
  if (hover) { t.addEventListener("mouseenter", on); t.addEventListener("mouseleave", off); }
  t.addEventListener("focusin", on); t.addEventListener("focusout", off);
});
if (!hover) {
  // Touch screens have no hover: preview the tile that sits in the middle of the screen
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.dataset.want = 1; live(e.target, true); } else { delete e.target.dataset.want; live(e.target, false); }
  }), { rootMargin: "-32% 0px -32% 0px", threshold: .2 });
  tiles.forEach(t => $("video", t) && io.observe(t));
}

// Row patterns that always fill twelve columns, whatever the filter leaves
const PATTERN = { 1: [7], 2: [7, 5], 3: [4, 4, 4], 4: [7, 5, 5, 7], 5: [7, 5, 4, 4, 4], 6: [4, 4, 4, 4, 4, 4], 7: [4, 4, 4, 3, 3, 3, 3], 8: [7, 5, 7, 5, 3, 3, 3, 3], 9: [7, 5, 4, 4, 4, 3, 3, 3, 3] };
// Covers that need their own framing: [fit, position, field colour]
const FIT = { "k-cast": ["contain", "50% 55%", "#D3DADF"], "k-logo": ["contain", "50% 50%", "#000"], "k-window": ["cover", "50% 78%"], "f-char": ["cover", "50% 9%"], "f-2026": ["cover", "50% 28%"], "j-sale": ["cover", "50% 12%"] };
const arrange = f => {
  const shown = tiles.filter(t => f === "all" || t.dataset.cats.split(" ").includes(f));
  tiles.forEach(t => { t.hidden = !shown.includes(t); t.classList.remove("is-wide"); });
  shown.forEach((t, i) => {
    t.dataset.s = PATTERN[shown.length]?.[i] || 4;
    if (i === 0 || (i === shown.length - 1 && shown.length % 2 === 0)) t.classList.add("is-wide");
    // Show the piece that matches the filter: the bag under Packaging, the cast under 3D
    const c = byId[t.dataset.id].covers, id = c[f] || c.all, im = $("img", t);
    if (im.dataset.id !== id) {
      im.dataset.id = id;
      im.removeAttribute("srcset");
      im.src = `media/img/${id}${t.dataset.s >= 5 ? "" : "-s"}.webp`;
      const [fit, at, field] = FIT[id] || ["cover", "50% 50%"];
      im.style.objectFit = fit; im.style.objectPosition = at; im.style.background = field || "";
    }
  });
  count.textContent = `${shown.length} projects shown`;
};
tiles.forEach(t => $("img", t).dataset.id = byId[t.dataset.id].covers.all);
$$("#grid .tile").forEach((t, i) => t.classList.toggle("is-wide", i === 0));
const setFilter = f => {
  $$("#filters button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === f));
  const go = () => arrange(f);
  document.startViewTransition && !calm ? document.startViewTransition(go) : go();
};
$("#filters").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  setFilter(b.dataset.f);
  b.scrollIntoView({ block: "nearest", inline: "center", behavior: calm ? "auto" : "smooth" });
});
$$("[data-go]").forEach(a => {
  const n = P.filter((p, i) => tiles[i].dataset.cats.split(" ").includes(a.dataset.go)).length;
  a.textContent = `See ${n} projects`;
  a.addEventListener("click", () => setFilter(a.dataset.go));
});

/* ---------- Rough idea to finished brand ---------- */
// i = where the drawing sits, n = where the name sits, so both land on the finished piece
const BA = [
  { id: "mr-kumpiro", name: "Mr. Kumpiro", ink: "sk-kumpiro", after: "k-till-sq", i: [50, 36, 38], n: [50, 80], rest: 46 },
  { id: "amr-gonim", name: "Amr Gonim", ink: "sk-gonim", after: "a-sign", i: [51, 48, 30], n: [51, 80], rest: 50 },
  { id: "shaymaa", name: "Shaymaa Photography", ink: "sk-shaymaa", after: "s-sign", i: [50, 38, 36], n: [50, 66], rest: 50 },
  { id: "nafas-om-ibrahim", name: "Nafas Om Ibrahim", ink: "sk-nafas", after: "n-logo", i: [76, 78, 27], n: [46, 44], rest: 64 }
];
const stage = $("#stage"), range = $("#ba-range"), tabs = $("#ba-tabs");
let pos = 100, touched = false, raf = 0;
const setPos = p => { pos = p; stage.style.setProperty("--p", p.toFixed(2)); };
const glide = (to, ms) => {
  cancelAnimationFrame(raf);
  if (calm) { setPos(to); range.value = to; return; }
  const from = pos, t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3;
    setPos(from + (to - from) * e);
    if (k < 1) raf = requestAnimationFrame(step); else range.value = to;
  };
  raf = requestAnimationFrame(step);
};
const pick = (n, first) => {
  const b = BA[n], after = $("#ba-after");
  $$("button", tabs).forEach((t, i) => t.setAttribute("aria-pressed", i === n));
  const show = () => {
    $("#ba-ink").src = `media/img/${b.ink}.webp`;
    $("#ba-name").textContent = b.name;
    after.src = `media/img/${b.after}.webp`;
    after.alt = `${b.name}, finished brand`;
    ["--ix", "--iy", "--iw"].forEach((k, j) => stage.style.setProperty(k, b.i[j] + "%"));
    ["--nx", "--ny"].forEach((k, j) => stage.style.setProperty(k, b.n[j] + "%"));
  };
  show();
  const link = $("#ba-link");
  link.href = "#" + b.id; link.textContent = `Open the ${b.name} project`;
  if (!first) { setPos(118); after.decode().catch(() => {}).then(() => glide(b.rest, 1300)); }
};
tabs.innerHTML = BA.map(b => `<button type="button">${b.name}</button>`).join("");
$$("button", tabs).forEach((t, i) => t.addEventListener("click", () => pick(i)));
pick(0, true); setPos(118);
new IntersectionObserver((es, o) => es.forEach(e => {
  if (e.isIntersecting) { o.disconnect(); if (!touched) glide(BA[0].rest, 1500); }
}), { threshold: .45 }).observe(stage);
const drag = e => { const r = stage.getBoundingClientRect(); touched = true; cancelAnimationFrame(raf); setPos(Math.max(-19, Math.min(119, (e.clientX - r.left) / r.width * 100))); range.value = pos; };
stage.addEventListener("pointerdown", e => { stage.setPointerCapture(e.pointerId); drag(e); });
stage.addEventListener("pointermove", e => stage.hasPointerCapture(e.pointerId) && drag(e));
range.addEventListener("input", () => { touched = true; cancelAnimationFrame(raf); setPos(+range.value); });

/* ---------- Project pages: opened by hash, so every project has its own link ---------- */
const dlg = $("#case"), body = $("#case-body"), zoom = $("#zoom");
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const piece = m => m.t === "img"
  ? `<button class="shot${m.r < .8 ? " half" : ""}" type="button" style="--r:${m.r}" data-zoom="${m.id}" aria-label="Enlarge: ${esc(m.alt)}"><img src="media/img/${m.id}.webp" srcset="media/img/${m.id}-s.webp ${m.r < 1 ? 620 : 820}w, media/img/${m.id}.webp ${m.r < 1 ? 940 : 1500}w" sizes="(min-width:900px) ${Math.round(m.r * 38)}vw, ${m.r < .8 ? 50 : 100}vw" alt="${esc(m.alt)}" loading="lazy"></button>`
  : `<figure class="film" style="--r:${m.r}"><div class="film__v"><img src="media/poster/${m.id}.webp" alt="" loading="lazy"><button class="film__play" type="button" data-film="${m.id}" aria-label="Play ${esc(m.title)}"><i>${esc(m.title)}</i></button></div></figure>`;
let from = "";
const openCase = p => {
  const next = P[(P.indexOf(p) + 1) % P.length];
  from = p.title;
  body.innerHTML = `<header class="case__top"><div><h2 id="case-title" tabindex="-1">${esc(p.title)}</h2><p>${esc(p.brief)}</p>${p.note ? `<p class="note">${esc(p.note)}</p>` : ""}</div>
    <dl><div><dt>Client</dt><dd>${esc(p.client)}</dd></div><div><dt>What we made</dt><dd><ul>${p.made.map(m => `<li>${esc(m)}</li>`).join("")}</ul></dd></div></dl></header>
    ${p.sections.map(s => `<section>${s.title ? `<h3>${esc(s.title)}</h3>` : ""}${s.text ? `<p>${esc(s.text)}</p>` : ""}${s.rows.map(r => `<div class="row">${r.map(piece).join("")}</div>`).join("")}</section>`).join("")}
    <footer class="case__end"><a class="btn" href="#contact" data-from>Start a project like this</a><a class="next" href="#${next.id}"><small>Next project</small><b>${esc(next.title)}</b></a></footer>`;
  if (!dlg.open) dlg.showModal();
  body.scrollTop = 0;
  $("#case-title").focus({ preventScroll: true });
  document.title = `${p.title} | ZENCORTEX`;
  $$(".pane video,.tile video").forEach(stop); clearInterval(timer);
};
const closeCase = () => {
  if (!dlg.open) return;
  dlg.close(); body.innerHTML = "";
  document.title = "ZENCORTEX | Branding, 3D characters and promo films";
  runHero();
};
const route = () => { const p = byId[location.hash.slice(1)]; p ? openCase(p) : closeCase(); };
const clearHash = () => { try { history.replaceState(null, "", "#work"); } catch { /* sandboxed frame */ } };
addEventListener("hashchange", route);
document.addEventListener("click", e => {          // same project twice in a row: the hash does not change, so open it by hand
  const a = e.target.closest('a[href^="#"]');
  if (a && !dlg.open && a.hash === location.hash && byId[a.hash.slice(1)]) { e.preventDefault(); route(); }
});
$("#case-close").addEventListener("click", () => { closeCase(); clearHash(); });
dlg.addEventListener("cancel", e => { e.preventDefault(); closeCase(); clearHash(); });
body.addEventListener("click", e => {
  const f = e.target.closest("[data-film]"), z = e.target.closest("[data-zoom]"), c = e.target.closest("[data-from]"), n = e.target.closest(".next");
  if (f) startFilm(f);
  if (z) openZoom(z.dataset.zoom);
  if (n && n.hash === location.hash) route();
  if (c) {
    const note = $("#f-note");
    if (!note.value) { note.value = `I liked what you did for ${from}.`; note.dispatchEvent(new Event("input", { bubbles: true })); }
    e.preventDefault(); closeCase(); location.hash = "contact";
    $("#contact").scrollIntoView();
  }
});

// Click a film: real player controls, full frame, one film at a time, 720p on small screens
const startFilm = b => {
  const box = b.parentElement, v = document.createElement("video"), id = b.dataset.film;
  $$("video", body).forEach(o => o.pause());
  v.src = `media/film/${id}-${innerWidth < 900 ? 720 : 1080}.mp4`;
  v.poster = `media/poster/${id}.webp`;
  v.controls = v.playsInline = true;
  v.setAttribute("aria-label", b.getAttribute("aria-label").replace("Play ", ""));
  v.addEventListener("play", () => $$("video", body).forEach(o => o !== v && o.pause()));
  box.classList.add("is-on"); box.replaceChildren(v);
  v.play().catch(() => {}); v.focus();
};

let set = [], zi = 0;
const showZoom = () => { const m = set[zi]; $("#zoom-img").src = `media/img/${m.id}.webp`; $("#zoom-img").alt = m.alt; $("#zoom-cap").textContent = m.alt; };
const openZoom = id => {
  const p = byId[location.hash.slice(1)];
  set = p.sections.flatMap(s => s.rows.flat()).filter(m => m.t === "img");
  zi = set.findIndex(m => m.id === id);
  showZoom(); zoom.showModal();
};
const step = d => { zi = (zi + d + set.length) % set.length; showZoom(); };
$("#zoom-prev").addEventListener("click", () => step(-1));
$("#zoom-next").addEventListener("click", () => step(1));
$("#zoom-close").addEventListener("click", () => zoom.close());
zoom.addEventListener("click", e => e.target === zoom && zoom.close());
zoom.addEventListener("keydown", e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });

/* ---------- Contact ---------- */
const C = window.CONTACT || {}, wa = (C.whatsapp || "").replace(/\D/g, ""), mail = (C.email || "").trim();
const social = (n, h, u) => ({ n, h: (h || "").replace(/^@/, ""), u });
const S = [social("Instagram", C.instagram, "https://www.instagram.com/"), social("TikTok", C.tiktok, "https://www.tiktok.com/@")];
const sendWa = $("#send-wa"), sendMail = $("#send-mail"), hint = $("#hint");
const compose = () => {
  const name = $("#f-name").value.trim(), need = $$(".chips input:checked").map(i => i.value), note = $("#f-note").value.trim();
  const msg = ["Hi ZENCORTEX, I'd like to start a project.", name && `Business: ${name}`, need.length && `I need: ${need.join(", ")}`, note].filter(Boolean).join("\n");
  if (wa) sendWa.href = `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
  if (mail) sendMail.href = `mailto:${mail}?subject=${encodeURIComponent(name ? `New project: ${name}` : "New project")}&body=${encodeURIComponent(msg)}`;
};
const missing = (el, what) => {
  el.setAttribute("role", "button"); el.setAttribute("aria-disabled", "true"); el.tabIndex = 0;
  el.addEventListener("click", e => { e.preventDefault(); hint.textContent = `${what} is not connected yet. Add it in js/contact.js.`; });
};
if (!wa) missing(sendWa, "The WhatsApp number");
if (!mail) missing(sendMail, "The email address");
$("#brief").addEventListener("input", compose);
$("#f-name").addEventListener("input", compose);
$("#brief").addEventListener("submit", e => e.preventDefault());
compose();
const rowsOut = [
  ["WhatsApp", wa ? `+${wa}` : "+000 00 000 0000", wa && `https://wa.me/${wa}`],
  ["Email", mail || "hello@your-domain.com", mail && `mailto:${mail}`],
  ...S.filter((s, i) => s.h || i === 0).map(s => [s.n, s.h ? `@${s.h}` : "@your-handle", s.h && s.u + s.h])
];
$("#direct").innerHTML = rowsOut.map(([n, v, u]) => `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener"><b>${n}</b><span>${esc(v)}</span></a>` : `<div><b>${n}</b><span>${esc(v)}</span></div>`}</li>`).join("");

route();
}
