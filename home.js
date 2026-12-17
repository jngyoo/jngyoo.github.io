class Home {
  constructor() {
    this.state = { leak: false };
    this.el = {};
    document.querySelectorAll('[data-ref]').forEach((n) => { this.el[n.dataset.ref] = n; });
    const on = {
      toggleLeak: () => this.setState({ leak: !this.state.leak }), jarKey: (e) => this.jarKey(e),
      throwBall: (e) => this.throwBall(e), aim: (e) => this.aim(e), unaim: () => this.unaim()
    };
    for (const type of ['keydown', 'click', 'pointermove', 'pointerleave'])
      document.querySelectorAll(`[data-${type}]`).forEach((n) => n.addEventListener(type, on[n.dataset[type]]));
    this.start();
  }
  setState(next) {
    Object.assign(this.state, next);
    const { leak, play, hint } = this.state, el = this.el;
    if (play && el.play.textContent !== play) el.play.textContent = play;
    if (hint) el.hint.textContent = hint;
    el.leak.className = leak ? 'leak on' : 'leak';
    el.spare.className = leak ? 'leak' : 'leak on';
    el.seal.className = leak ? 'seal on' : 'seal';
    el.leakLabel.textContent = leak ? 'Reset' : 'Add the discount to Rachel’s email';
    document.querySelector('[data-show="ask"]').style.visibility = leak ? 'hidden' : 'visible';
    document.querySelector('[data-show="flag"]').style.visibility = leak ? 'visible' : 'hidden';
  }
  start() {
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.matchMedia('(pointer: coarse)').matches) this.setState({ hint: 'Swipe to rotate' });
    this.onScroll = () => { if (this.el.bar) this.el.bar.classList.toggle('on', window.scrollY > 8); };
    window.addEventListener('scroll', this.onScroll, { passive: true }); this.onScroll();
    this.startJar();
    this.startField();
  }

  /* The jar: a painted band wrapped on a turned form, multiplied by its studio light */
  startJar() {
    const el = this.el.jar; if (!el) return;
    const j = this.j = { a: 0, v: 0, drag: false, x: 0, t: 0, idle: 0 };
    const load = (id) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'images/home/' + id + '.webp'; });
    Promise.all([load('jar-paint'), load('jar-light')]).then(([t, s]) => this.setupGL(t, s)).catch(() => this.setupFrames(load)).then(() => { j.ready = true; j.dirty = true; this.kickJar(); });
    el.addEventListener('pointerdown', (e) => { j.drag = true; j.x = e.clientX; j.v = 0; try { el.setPointerCapture(e.pointerId); } catch (_) {} el.style.cursor = 'grabbing'; this.kickJar(); });
    el.addEventListener('pointermove', (e) => { if (!j.drag) return; const d = (e.clientX - j.x) / el.clientWidth * 2.3; j.x = e.clientX; j.a += d; j.v = j.v * .5 + d * .5; j.dirty = true; this.kickJar(); });
    const up = () => { j.drag = false; j.idle = performance.now(); el.style.cursor = 'grab'; this.kickJar(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    this.jro = new ResizeObserver(() => { j.dirty = true; this.kickJar(); }); this.jro.observe(el);
    this.jio = new IntersectionObserver(([x]) => { j.seen = x.isIntersecting; j.dirty = true; this.kickJar(); }); this.jio.observe(el);
  }
  jarKey(e) {
    const d = { ArrowLeft: -.2, ArrowRight: .2 }[e.key]; if (!d || !this.j) return;
    e.preventDefault(); this.j.a += d; this.j.idle = performance.now(); this.j.dirty = true; this.kickJar();
  }
  kickJar() { if (!this.jarFrame) this.jarFrame = requestAnimationFrame((t) => this.tickJar(t)); }
  tickJar(t) {
    this.jarFrame = 0; const j = this.j; if (!j || !j.ready || !j.seen) return;
    const dt = Math.min(.05, (t - j.t) / 1000 || 0); j.t = t;
    if (!j.drag) {
      if (Math.abs(j.v) > .0004) { j.a += j.v; j.v *= .955; j.dirty = true; }
      else if (!this.calm && t - j.idle > 2500) { j.a -= dt * .11; j.dirty = true; }
    }
    if (j.dirty) {
      j.dirty = false; this.paintJar(j.a);
      const deg = Math.round((((j.a * 57.2958) % 360) + 360) % 360); if (deg !== j.deg) { j.deg = deg; this.el.jar.setAttribute('aria-valuenow', deg); }
    }
    if (!this.calm || j.drag || Math.abs(j.v) > .0004) this.kickJar();
  }
  fit(c) { const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(this.el.jar.clientWidth * d), h = Math.round(this.el.jar.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
  setupGL(tex, shade) {
    const c = this.el.gl, g = c.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!g) throw new Error('no webgl');
    const prof = [0.66,-1.47,0.667,-1.42,0.699,-1.38,0.739,-1.347,0.779,-1.315,0.818,-1.282,0.858,-1.249,0.898,-1.217,0.939,-1.185,0.979,-1.154,1.019,-1.121,1.059,-1.088,1.098,-1.055,1.135,-1.019,1.171,-0.983,1.205,-0.944,1.237,-0.904,1.268,-0.863,1.297,-0.821,1.326,-0.778,1.353,-0.734,1.379,-0.69,1.403,-0.644,1.426,-0.599,1.448,-0.552,1.468,-0.505,1.486,-0.457,1.503,-0.408,1.518,-0.359,1.531,-0.309,1.543,-0.259,1.553,-0.209,1.562,-0.158,1.57,-0.107,1.575,-0.056,1.58,-0.005,1.582,0.047,1.583,0.098,1.582,0.149,1.579,0.201,1.573,0.252,1.566,0.302,1.556,0.353,1.543,0.403,1.529,0.452,1.513,0.501,1.496,0.549,1.476,0.597,1.456,0.644,1.434,0.691,1.411,0.737,1.387,0.782,1.361,0.827,1.334,0.87,1.305,0.913,1.274,0.953,1.239,0.992,1.202,1.027,1.163,1.061,1.123,1.093,1.082,1.125,1.041,1.155,1,1.185,0.958,1.216,0.916,1.245,0.871,1.271,0.826,1.294,0.781,1.32,0.738,1.347,0.706,1.387,0.7,1.438,0.707,1.489,0.735,1.53], n = prof.length / 2, S = 160, pos = [], idx = [];
    for (let i = 0; i <= S; i++) for (let k = 0; k < n; k++) pos.push(i / S, k / (n - 1), prof[k * 2], prof[k * 2 + 1]);
    for (let i = 0; i < S; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
    const p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, `#version 300 es
in vec4 q; uniform float a; out vec2 uv; out vec2 sc;
void main(){ float f=q.x*6.2831853+a; vec3 w=vec3(q.z*sin(f),q.w,q.z*cos(f))-vec3(0.,1.5,9.6);
float y=dot(vec3(0.,.98832,-.15237),w), d=dot(vec3(0.,-.15237,-.98832),w); vec2 n=vec2(w.x,y)*5.1446/d; n=vec2(n.x*1.17493,n.y*1.18812+.0363);
uv=q.xy; sc=n*.5+.5; gl_Position=vec4(n*d,(d-9.)/4.*d,d); }`));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `#version 300 es
precision highp float; in vec2 uv; in vec2 sc; uniform sampler2D t; uniform sampler2D s; out vec4 o;
void main(){ vec3 paint=texture(t,uv).rgb/vec3(.98,.984,.98); vec4 l=texture(s,sc); vec3 c=min(paint,vec3(1.))*l.rgb; o=vec4(c,1.); }`));
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('link'); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(pos), g.STATIC_DRAW);
    const q = g.getAttribLocation(p, 'q'); g.enableVertexAttribArray(q); g.vertexAttribPointer(q, 4, g.FLOAT, false, 0, 0);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), g.STATIC_DRAW);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    const ext = g.getExtension('EXT_texture_filter_anisotropic');
    [tex, shade].forEach((im, k) => {
      g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
      g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, k ? g.CLAMP_TO_EDGE : g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      if (ext && !k) g.texParameterf(g.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    });
    g.uniform1i(g.getUniformLocation(p, 't'), 0); g.uniform1i(g.getUniformLocation(p, 's'), 1); g.enable(g.DEPTH_TEST);
    const ua = g.getUniformLocation(p, 'a');
    this.paintJar = (a) => { this.fit(c); g.viewport(0, 0, c.width, c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.uniform1f(ua, 4.5124 + a); g.drawElements(g.TRIANGLES, idx.length, g.UNSIGNED_SHORT, 0); };
  }
  /* The same jar from 72 pre-rendered views, for browsers without WebGL */
  setupFrames(load) {
    const c = this.el.flat, x = c.getContext('2d'), sheets = [];
    this.el.gl.style.display = 'none'; c.style.display = 'block';
    this.paintJar = (a) => { this.fit(c); const f = ((Math.round(a * 36 / Math.PI) % 72) + 72) % 72, s = sheets[Math.floor(f / 12)]; if (!s) return; const i = f % 12; x.clearRect(0, 0, c.width, c.height); x.drawImage(s, i % 4 * 720, Math.floor(i / 4) * 712, 720, 712, 0, 0, c.width, c.height); };
    return Promise.all(['jar-frames-1', 'jar-frames-2', 'jar-frames-3', 'jar-frames-4', 'jar-frames-5', 'jar-frames-6'].map((id, k) => load(id).then((i) => { sheets[k] = i; }).catch(() => {})));
  }

  /* Throw, run, catch. Ten yards teaches you a first down. */
  pct(y) { return 12 + y * 76 / 30; }
  startField() {
    this.g = { yard: 0, from: 0, to: 0, down: 1, need: 10, mode: 'idle', ball: false, t0: 0, over: false, look: 3 };
    this.setHodu(0);
    this.fio = new IntersectionObserver(([x]) => { this.seen = x.isIntersecting; if (this.seen && !this.fieldFrame) this.fieldFrame = requestAnimationFrame((t) => this.tickField(t)); });
    if (this.el.field) this.fio.observe(this.el.field);
  }
  setHodu(y) { const l = this.pct(y) + '%'; if (this.el.hodu) this.el.hodu.style.left = l; if (this.el.shadow) this.el.shadow.style.left = l; }
  frame(col, row, flip) {
    const h = this.el.hodu; if (!h) return;
    h.style.backgroundPosition = `${col / 11 * 100}% ${row / 4 * 100}%`; h.style.transform = `translateX(-50%) scaleX(${flip ? -1 : 1})`;
  }
  yardAt(e) {
    const r = this.el.field.getBoundingClientRect(), g = this.g, y = ((e.clientX - r.left) / r.width * 100 - 12) / 76 * 30;
    return Math.round(Math.max(0, g.yard - 5, Math.min(g.yard + 8, 31, y)));
  }
  aim(e) {
    const g = this.g; if (!g || g.mode === 'run') return;
    const r = this.el.field.getBoundingClientRect(), at = (e.clientX - r.left) / r.width * 100, d = at - this.pct(g.yard);
    g.look = d < -14 ? 0 : d < -4 ? 1 : d < 4 ? 2 : d < 22 ? 3 : 4;
    if (this.el.ring && e.pointerType !== 'touch') { this.el.ring.style.opacity = g.over ? 0 : 1; this.el.ring.style.left = this.pct(this.yardAt(e)) + '%'; }
  }
  unaim() { if (this.g) this.g.look = 3; if (this.el.ring) this.el.ring.style.opacity = 0; }
  throwBall(e) {
    const g = this.g; if (!g || g.mode === 'run') return;
    if (g.over) { Object.assign(g, { yard: 0, down: 1, need: 10, over: false, ball: false, mode: 'idle' }); this.setHodu(0); this.el.line.style.left = this.pct(10) + '%'; this.el.line.style.opacity = 1; this.setState({ play: 'New drive. Four tries to reach the red line.' }); return; }
    const to = e.detail === 0 ? Math.min(31, g.yard + 4 + Math.floor(Math.random() * 5)) : this.yardAt(e);
    Object.assign(g, { from: g.yard, to, t0: performance.now(), mode: 'run', ball: false });
    if (this.el.ring) { this.el.ring.style.left = this.pct(to) + '%'; this.el.ring.style.opacity = 1; }
    if (this.calm) this.caught();
  }
  caught() {
    const g = this.g, gain = g.to - g.from, s = (n) => n + (n === 1 ? ' yard' : ' yards');
    g.yard = g.to; g.ball = true; g.mode = 'idle'; this.setHodu(g.yard);
    if (this.el.ball) this.el.ball.style.opacity = 0; if (this.el.ring) this.el.ring.style.opacity = 0;
    let play;
    if (g.yard >= 30) { g.mode = 'cheer'; g.over = true; play = 'Touchdown! Six points. You now know more football than I did when I started.'; }
    else if (g.yard >= g.need) { g.down = 1; g.need = g.yard + 10; if (g.need >= 30) { g.need = 30; this.el.line.style.opacity = 0; } this.el.line.style.left = this.pct(g.need) + '%'; play = 'That’s a first down. Move ten yards and you get four fresh tries.' + (g.need === 30 ? ' Next stop, the end zone.' : ''); }
    else if (g.down === 4) { g.over = true; play = 'Four tries, still short. The other team gets the ball. Throw again for a new drive.'; }
    else { g.down++; const left = 5 - g.down; play = `${gain > 0 ? s(gain) + '.' : gain < 0 ? 'Lost ' + s(-gain) + '.' : 'No gain.'} ${s(g.need - g.yard)} to go, ${left} ${left === 1 ? 'try' : 'tries'} left.`; }
    this.setState({ play });
  }
  tickField(t) {
    this.fieldFrame = 0; const g = this.g; if (!this.el.field) return;
    if (g.mode === 'run') {
      const k = Math.min(1, (t - g.t0) / 1000), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, y = g.from + (g.to - g.from) * e;
      this.setHodu(y); this.frame(Math.floor(t / 52) % 12, 1, g.to < g.from);
      const b = this.el.ball, r = this.el.field.getBoundingClientRect(), tx = this.pct(g.to) / 100 * r.width, x = -60 + (tx + 60) * k, yy = r.height * (.74 - Math.sin(Math.PI * k) * .5);
      if (b) { b.style.opacity = k < .97 ? 1 : 0; b.style.transform = `translate(${x - 23}px,${yy - 23}px) rotate(${k * 720}deg)`; }
      if (k >= 1) this.caught();
    } else if (g.mode === 'cheer') this.frame(this.calm ? 0 : Math.floor(t / 110) % 10, 4);
    else { const blink = !this.calm && t % 4200 < 130; this.frame(blink && g.look === 3 ? 5 : g.look, g.ball ? 3 : 2); }
    if (this.seen) this.fieldFrame = requestAnimationFrame((n) => this.tickField(n));
  }

}

new Home();
