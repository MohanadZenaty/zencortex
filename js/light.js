// Two small WebGL pictures.
// 1. The glow the neon line throws on the dark panels. It drifts, follows the pointer and flares a little with scroll speed.
// 2. A lamp for the logo projects: the pointer carries the light, and the artwork answers with relief and highlights.
{
const { $$, calm, fine, root } = Z;
const program = (gl, frag) => {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"], [gl.FRAGMENT_SHADER, frag]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); });
  gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return n => gl.getUniformLocation(p, n);
};

/* ---------- 1. Glow ---------- */
// One canvas serves every dark panel: it moves into whichever one is on screen, so there is never more than one to draw.
const W = fine ? 360 : 200, src = document.createElement("canvas");
const gl = src.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
// where the line stands in each panel (0 = left edge, 1 = right edge) and how strong it glows
const LOOK = { cover: { k: 1, l: r => 1 - r.lean / r.w }, say: { k: .9, l: () => .02 }, services: { k: .42, l: () => .86 } };
if (gl) {
  const u = program(gl, `precision highp float;uniform vec2 r,p;uniform float t,k,l,v;
float h(vec2 a){return fract(sin(dot(a,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float m(vec2 a){return n(a)*.5+n(a*2.03+7.)*.3+n(a*4.1+3.)*.2;}
void main(){vec2 c=gl_FragCoord.xy/r;c.y=1.-c.y;float s=r.x/r.y;vec2 q=vec2(c.x*s,c.y);
float d=(q.x-l*s)+(c.y-.5)*.364,g=m(vec2(d*2.4-t*.09,(q.y+q.x*.364)*1.4+t*.05)),e=m(vec2(d*1.1+t*.04,q.y*.8-t*.06)+9.);
vec3 a=mix(vec3(.18,.83,.9),vec3(.60,.34,1.),smoothstep(.05,.95,c.y+.4*(e-.5)));
float b=exp(-abs(d)*2.7)*(.25+1.15*g*g*2.),o=exp(-length(q-vec2(p.x*s,p.y))*2.6)*(.25+g);
vec3 z=vec3(.0275,.0314,.0431)+a*(b*.42*(1.+v)+o*.16)*k;z+=(h(gl_FragCoord.xy+fract(t))-.5)/200.;gl_FragColor=vec4(z,1.);}`);
  const U = Object.fromEntries("r p t k l v".split(" ").map(n => [n, u(n)]));
  let host = null, px = innerWidth * .4, py = innerHeight * .4, lastY = scrollY, v = 0, n = 0;
  const p = [.5, .5];
  const enter = el => {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    host = { el, w, lean: h * .182, look: LOOK[el.dataset.light] };
    src.width = W; src.height = Math.min(W * 1.4, Math.round(W * h / w)); el.append(src); draw(performance.now() / 1000);
  };
  const draw = t => {
    const b = host.el.getBoundingClientRect();
    p[0] += ((px - b.left) / b.width - p[0]) * .09; p[1] += ((py - b.top) / b.height - p[1]) * .09;
    gl.viewport(0, 0, src.width, src.height);
    gl.uniform2f(U.r, src.width, src.height); gl.uniform2f(U.p, ...p); gl.uniform1f(U.t, t); gl.uniform1f(U.k, host.look.k); gl.uniform1f(U.l, host.look.l(host)); gl.uniform1f(U.v, v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  addEventListener("pointermove", e => { px = e.clientX; py = e.clientY; }, { passive: true });
  addEventListener("resize", () => host && enter(host.el));
  const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) enter(e.target); else if (host?.el === e.target) host = null; }));
  $$(".light").forEach(el => eye.observe(el));
  if (!calm) gsap.ticker.add(t => {
    if (!host || ++n % (fine ? 2 : 4) || Z.off() || Z.hold.page || document.hidden) return;      // a glow does not need every frame
    v += (Math.min(1.2, Math.abs(scrollY - lastY) / 70) - v) * .12; lastY = scrollY;
    draw(t);
  });
}

/* ---------- 2. Lamp ---------- */
let lamp;
const make = () => {
  const c = document.createElement("canvas"), g = c.getContext("webgl2", { antialias: false, alpha: false });
  if (!g) return false;
  c.className = "lamp";
  const u = program(g, `precision highp float;uniform sampler2D s;uniform vec2 r,c,p;uniform float q;
float L(vec2 a,float b){return dot(texture2D(s,a,b).rgb,vec3(.299,.587,.114));}
void main(){vec2 f=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y),a=(f-.5*r)/r*c+.5;vec3 t=texture2D(s,a).rgb;
vec2 e=1.4*c/r,w=e*3.2;vec2 n=vec2(L(a-vec2(e.x,0),0.)-L(a+vec2(e.x,0),0.),L(a-vec2(0,e.y),0.)-L(a+vec2(0,e.y),0.))*1.05+vec2(L(a-vec2(w.x,0),2.)-L(a+vec2(w.x,0),2.),L(a-vec2(0,w.y),2.)-L(a+vec2(0,w.y),2.))*1.7;
vec3 N=normalize(vec3(n,1.)),d=vec3(p-f,.32*r.y),l=normalize(d);float o=1./(1.+dot(d.xy,d.xy)/(r.y*r.y*.34)),i=max(dot(N,l),0.)*o,b=pow(max(dot(N,normalize(l+vec3(0,0,1))),0.),26.)*o*smoothstep(.02,.35,length(n));
float m=smoothstep(.9,.99,L(a,1.5));vec3 z=mix(mix(t,t*t*1.12,.55)*.62+t*.98*i,t,m)+b*.5*(1.-m);z=mix(z,1.-exp(-(z-.8)*5.)*.2,step(.8,z));gl_FragColor=vec4(z*q,1.);}`);
  const U = Object.fromEntries("r c p q".split(" ").map(n => [n, u(n)])), tex = new Map();
  let img, host, on = false, x = 0, y = 0, tx = 0, ty = 0;
  const load = id => tex.get(id) || tex.set(id, new Promise((ok, no) => {
    const i = new Image(); i.onerror = no;
    i.onload = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); ok({ t, r: i.width / i.height }); };
    i.src = `media/img/${id}.webp`;
  })).get(id);
  const frame = () => {
    if (!on) return;
    x += (tx - x) * .12; y += (ty - y) * .12;
    const k = c.width / c.offsetWidth, a = c.width / c.height;
    g.viewport(0, 0, c.width, c.height); g.bindTexture(g.TEXTURE_2D, img.t);
    g.uniform2f(U.r, c.width, c.height); g.uniform2f(U.c, a > img.r ? 1 : a / img.r, a > img.r ? img.r / a : 1); g.uniform2f(U.p, x * k, y * k); g.uniform1f(U.q, 1);
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  gsap.ticker.add(frame);
  return {
    async on(el, id, e) {
      host = el;
      const i = await load(id).catch(() => 0);
      if (!i || host !== el) return;
      img = i; el.append(c);
      const k = Math.min(devicePixelRatio, 1.5); c.width = Math.min(1800, c.offsetWidth * k); c.height = c.width * c.offsetHeight / c.offsetWidth;
      this.move(e); x = tx; y = ty; on = true; frame(); c.classList.add("is-on");
    },
    move(e) { const b = c.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width * c.offsetWidth; ty = (e.clientY - b.top) / b.height * c.offsetHeight; },
    out() { host = null; c.classList.remove("is-on"); setTimeout(() => { if (!host) on = false; }, 460); }
  };
};
Z.lamp = (area, el, id) => {
  if (!fine) return;
  area.addEventListener("pointerenter", e => { if (Z.off() || el().closest(".is-still")) return; lamp ??= make(); lamp && lamp.on(el(), id, e); });
  area.addEventListener("pointermove", e => lamp && lamp.move(e));
  area.addEventListener("pointerleave", () => lamp && lamp.out());
};
}
