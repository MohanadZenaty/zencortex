// Contact: the name that crosses the line, and a message that writes itself.
{
const { $, $$, root } = Z;
const C = window.CONTACT || {}, wa = (C.whatsapp || "").replace(/\D/g, ""), mail = (C.email || "").trim();
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- The sign ---------- */
const sign = $("#sign"), input = $("#f-name"), ink = $(".sign__ink"), lit = $(".sign__lit b");
const fit = () => {
  const t = input.value || "Your business";
  const probe = ink.cloneNode(); Object.assign(probe.style, { display: "inline-block", inset: "auto", visibility: "hidden", fontSize: "100px" }); probe.textContent = t; sign.append(probe);
  const w = probe.offsetWidth / 100; probe.remove();
  sign.style.setProperty("--fs", `${Math.min(sign.clientHeight * .82, root.clientWidth * .92 / Math.max(w, 1), root.clientWidth * .135)}px`);
  ink.textContent = lit.textContent = t;
};
let last = 0;
input.addEventListener("input", () => {
  fit();
  if (performance.now() - last > 900 && input.value) { sign.classList.remove("is-new"); sign.offsetWidth; sign.classList.add("is-new"); }   // the tube flickers on
  last = performance.now();
});
fit(); addEventListener("resize", fit); document.fonts?.ready.then(fit);

/* ---------- The message ---------- */
const sendWa = $("#send-wa"), sendMail = $("#send-mail"), hint = $("#hint");
const compose = () => {
  const name = input.value.trim(), need = $$(".chips input:checked").map(i => i.value), note = $("#f-note").value.trim();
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
$("#brief").addEventListener("input", compose); input.addEventListener("input", compose);
$("#brief").addEventListener("submit", e => e.preventDefault());
compose();
const social = (n, h, u) => ({ n, h: (h || "").replace(/^@/, ""), u });
const S = [social("Instagram", C.instagram, "https://www.instagram.com/"), social("TikTok", C.tiktok, "https://www.tiktok.com/@")];
const rows = [
  ["WhatsApp", wa ? C.whatsapp.trim().replace(/^(?!\+)/, "+") : "+000 00 000 0000", wa && `https://wa.me/${wa}`],
  ["Email", mail || "hello@your-domain.com", mail && `mailto:${mail}`],
  ...S.filter((s, i) => s.h || i === 0).map(s => [s.n, s.h ? `@${s.h}` : "@your-handle", s.h && s.u + s.h])
];
$("#direct").innerHTML = rows.map(([n, v, u]) => `<li>${u ? `<a href="${esc(u)}" ${u.startsWith("http") ? `target="_blank" rel="noopener"` : ""}><b>${n}</b><span>${esc(v)}</span></a>` : `<div><b>${n}</b><span>${esc(v)}</span></div>`}</li>`).join("");
}
