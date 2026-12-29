// The taco: a real 3D scene that is a pure function of how far the page has scrolled.
import * as T from './vendor/three.js';

const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const R = 1.9; // tortilla radius
const CARNES = { // light, middle, charred
  asada: ['#a0603a', '#6e3a22', '#2c140c'], pastor: ['#e8692a', '#bd3f16', '#5a1709'],
  cabeza: ['#c08a64', '#94603f', '#5c3423'], pollo: ['#f0c78a', '#d39a52', '#86491c'],
};
const SALSAS = { roja: '#b3140c', verde: '#8fae2c' };
// Bites: where (x, z) and how big, in the order they are taken.
const BITES = [[0.1, 1.95, 1.05], [-0.95, 1.05, 0.95], [0.85, 0.8, 1.05], [-0.1, 0.05, 1.15], [0.95, -0.75, 1.1], [-0.95, -0.75, 1.1], [0, -1.6, 1.25]];

export function createTaco(canvas, base) {
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.08; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.5, 60), max = gl.capabilities.getMaxAnisotropy();

  // soft studio light for the shine on salsa and enamel
  { const s = new T.Scene(), m = (c) => new T.MeshBasicMaterial({ color: c, side: T.BackSide });
    s.add(new T.Mesh(new T.SphereGeometry(20, 24, 12), m('#8d8078')));
    const box = (x, y, z, w, h, k) => { const b = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color('#fff3dc').multiplyScalar(k), side: T.DoubleSide })); b.position.set(x, y, z); b.lookAt(0, 0, 0); s.add(b); };
    box(-6, 11, -5, 9, 5, 9); box(9, 7, 3, 3, 9, 4); box(0, 4, 13, 14, 2, 1.6);
    const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(s, 0.03).texture; scene.environmentIntensity = 0.62; p.dispose(); }
  const sun = new T.DirectionalLight('#fff1d8', 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -4.2, right: 4.2, top: 4.2, bottom: -4.2, near: 1, far: 22 });
  scene.add(sun, sun.target, new T.HemisphereLight('#fff4e2', '#7a4a34', 0.55));

  const tex = (f, srgb) => { const t = new T.TextureLoader().load(base + f); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = max; return t; };
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = max; return t; };
  const bump = tex('images/bump.webp');

  // everything on the table
  const table = new T.Group(); scene.add(table);
  const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.34, color: '#1c0505' })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.12; floor.receiveShadow = true; scene.add(floor);

  // peltre plate: blue enamel, white flecks, dark rim
  const fleck = paint(1536, 1536, (g, w, h) => {
    g.fillStyle = '#143a94'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3600; i++) { g.fillStyle = `rgba(236,243,255,${0.35 + rnd() * 0.6})`; g.beginPath(); const r = rnd() ** 4 * 6 + 1; g.ellipse(rnd() * w, rnd() * h, r, r * (0.6 + rnd() * 0.5), rnd() * 3, 0, TAU); g.fill(); }
  });
  const prof = [[0, 0], [1.2, 0], [2.1, 0.005], [2.3, 0.04], [2.42, 0.13], [2.52, 0.24], [2.7, 0.29], [2.95, 0.33], [3.02, 0.345], [3.055, 0.33], [3.05, 0.3], [2.9, 0.26], [2.55, 0.17], [2.35, -0.04], [2.1, -0.1], [0, -0.1]];
  const plateGeo = new T.LatheGeometry(new T.CatmullRomCurve3(prof.map(([x, y]) => new T.Vector3(x, y, 0))).getPoints(110).map((p) => new T.Vector2(Math.max(0, p.x), p.y)), 128);
  { const p = plateGeo.attributes.position, u = plateGeo.attributes.uv, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = Math.hypot(x, z) > 2.97 ? 0.1 : 1; u.setXY(i, 0.5 + x / 6.2, 0.5 + z / 6.2); c.set([k, k, k * 1.2], i * 3); } plateGeo.setAttribute('color', new T.BufferAttribute(c, 3)); }
  const plate = new T.Mesh(plateGeo, new T.MeshPhysicalMaterial({ map: fleck, vertexColors: true, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12, side: T.DoubleSide })); plate.receiveShadow = plate.castShadow = true; table.add(plate);

  // ---- bites are cut in the shader, the same way for every material that needs it
  const uB = { value: BITES.map(([x, z]) => new T.Vector3(x, z, 0)) };
  function edible(m, off) {
    m.onBeforeCompile = (s) => {
      s.uniforms.uB = uB; s.uniforms.uOff = { value: off || new T.Vector2() };
      s.vertexShader = 'varying vec2 vT; uniform vec2 uOff;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = position.xz + uOff;');
      s.fragmentShader = `varying vec2 vT; uniform vec3 uB[${BITES.length}];\n` + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        for (int i = 0; i < ${BITES.length}; i++) { vec2 d = vT - uB[i].xy; float r = uB[i].z; if (r > 0. && length(d) < r + .055 * abs(sin(atan(d.y, d.x) * 5.)) * r) discard; }`);
    };
    m.customProgramCacheKey = () => 'edible'; return m;
  }
  const eaten = (x, z) => uB.value.some((b) => b.z > 0 && Math.hypot(x - b.x, z - b.y) < b.z);

  // ---- two tortillas
  const skin = tex('images/tortilla.webp', true);
  const lift = (x, z) => 0.085 * x * x + 0.018 * Math.sin(x * 2.1 + z * 1.4) + 0.014 * Math.sin(z * 3.1 - x);
  const torts = [[0.2, -0.14, 0.7, 0], [-0.04, 0.03, 2.6, 0.075]].map(([ox, oz, turn, y]) => {
    const g = new T.RingGeometry(0.0001, R, 96, 26); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, u = g.attributes.uv, c = Math.cos(turn), s = Math.sin(turn);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, lift(x + ox, z + oz)); u.setXY(i, 0.5 + (c * x - s * z) / R / 2, 0.5 + (s * x + c * z) / R / 2); }
    g.computeVertexNormals();
    const m = new T.Mesh(g, edible(new T.MeshStandardMaterial({ map: skin, alphaTest: 0.5, bumpMap: bump, bumpScale: 1.6, roughness: 0.86, side: T.DoubleSide }), new T.Vector2(ox, oz)));
    m.receiveShadow = true; m.userData.rest = new T.Vector3(ox, 0.035 + y, oz); scene.add(m); return m;
  });

  // ---- fillings
  const A = 0.86, B = 1.52, mound = (x, z) => 0.4 * Math.max(0, 1 - (x / A) ** 2 - (z / B) ** 2);
  const top = (x, z) => 0.13 + lift(x, z) + mound(x, z);
  const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), C = new T.Color(), C2 = new T.Color();
  function shower(geo, mat, n, place, o = {}) {
    const mesh = new T.InstancedMesh(geo, mat, n); mesh.castShadow = o.cast !== false; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); table.add(mesh);
    const it = Array.from({ length: n }, (_, i) => { const p = place(i, n), ax = new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); return { ...p, q: p.q || new T.Quaternion().setFromEuler(new T.Euler(rnd() * 0.9 - 0.45, rnd() * TAU, rnd() * 0.9 - 0.45)), ax, sp: 3 + rnd() * 5, d: (o.order ? o.order(p, i / n) : rnd()) * 0.62, H: 4.2 + rnd() * 2.5, jx: (rnd() - 0.5) * 1.4, jz: (rnd() - 0.5) * 1.4, crumb: o.crumbs && rnd() < o.crumbs }; });
    let last = '';
    return { mesh, it, set(p, show = 1, bites = 0) {
      const key = `${p.toFixed(4)}|${show.toFixed(3)}|${bites.toFixed(3)}`; if (key === last) return; last = key; mesh.visible = p > 0 && show > 0.001; if (!mesh.visible) return;
      for (let i = 0; i < n; i++) {
        const a = it[i], t = clamp((p - a.d) / 0.38); let k = t > 0 ? a.s * show : 0, f = clamp(t / 0.8), y = (1 - f * f) * a.H + (t > 0.8 ? Math.sin(((t - 0.8) / 0.2) * Math.PI) * 0.07 : 0);
        let py = a.y; if (bites > 0 && eaten(a.x, a.z)) { if (a.crumb) py = 0.06; else k = 0; }
        V.set(a.x + a.jx * (1 - f), py + y, a.z + a.jz * (1 - f)); Q.setFromAxisAngle(a.ax, (1 - f) * a.sp).multiply(a.q); S.setScalar(k); mesh.setMatrixAt(i, M.compose(V, Q, S));
      }
      mesh.instanceMatrix.needsUpdate = true;
    } };
  }
  const inMound = (e = 1) => { const a = rnd() * TAU, r = Math.sqrt(rnd()) * e; return [Math.cos(a) * r * A, Math.sin(a) * r * B]; };

  // chopped meat: rough little blocks, darker at the corners
  const chunk = (w, h, d) => { const g = new T.BoxGeometry(w, h, d, 4, 3, 3), p = g.attributes.position, c = new Float32Array(p.count * 3), k = rnd() * 9;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 21 + k) * Math.cos(z * 17 + k * 2) + Math.sin(y * 26 + x * 13 + k * 3) * 0.7, e = (Math.abs(x) / w + Math.abs(y) / h + Math.abs(z) / d) * 0.667, r = 1 - 0.2 * e * e + n * 0.09;
      p.setXYZ(i, x * r, y * r + n * 0.012, z * r); const v = clamp(1.16 - e * e * 0.62 + n * 0.16, 0.3, 1.25); c.set([v, v * 0.97, v * 0.94], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
  const meatMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.56, bumpMap: bump, bumpScale: 1.2 });
  const meats = [[0.3, 0.13, 0.2], [0.23, 0.15, 0.18], [0.37, 0.1, 0.14]].map((d) => shower(chunk(...d), meatMat, 84, () => { const [x, z] = inMound(1.02), u = rnd(); return { x, z, y: 0.12 + lift(x, z) + mound(x, z) * u + 0.05, u, s: 0.8 + rnd() * 0.45, tone: rnd() }; }, { order: (p, i) => p.u * 0.75 + rnd() * 0.25 }));
  const pina = shower(chunk(0.24, 0.1, 0.19), new T.MeshPhysicalMaterial({ color: '#ffc62e', vertexColors: true, roughness: 0.35, clearcoat: 0.4 }), 20, () => { const [x, z] = inMound(0.85); return { x, z, y: top(x, z) + 0.03, s: 0.8 + rnd() * 0.5 }; });

  // onion: small curved dice
  const oni = new T.BoxGeometry(0.125, 0.05, 0.115, 3, 1, 2); { const p = oni.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - p.getX(i) ** 2 * 3.4 + Math.sin(p.getZ(i) * 30) * 0.004); oni.computeVertexNormals(); }
  const onion = shower(oni, new T.MeshPhysicalMaterial({ color: '#fffaf0', roughness: 0.28, clearcoat: 0.5, transmission: 0 }), 118, () => { const far = rnd() < 0.2, [x, z] = inMound(far ? 1.35 : 0.98); return { x, z, y: top(x, z) + 0.035 + rnd() * 0.05, s: 0.65 + rnd() * 0.6 }; }, { crumbs: 0.1 });

  // cilantro: three-lobed leaves with a curl
  const leaf = (k) => { const s = new T.Shape(), n = 54; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, lobe = 0.52 + 0.48 * Math.abs(Math.cos(a * 1.5 + 0.02)) ** 0.8, nick = 1 - 0.16 * Math.abs(Math.sin(a * 7.5 + k)), r = 0.19 * lobe * nick, x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); }
    const g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, (p.getX(i) ** 2 * 2.6 - p.getZ(i) ** 2 * 1.8) * (k ? 1 : -1)); g.computeVertexNormals(); return g; };
  const green = new T.MeshStandardMaterial({ color: '#2f8a2c', roughness: 0.6, side: T.DoubleSide });
  const cil = [0, 1].map((k) => shower(leaf(k), green, 25, () => { const far = rnd() < 0.22, [x, z] = inMound(far ? 1.32 : 0.95); return { x, z, y: top(x, z) + 0.07 + rnd() * 0.05, s: 0.62 + rnd() * 0.5 }; }, { crumbs: 0.1 }));
  cil.forEach((c) => { c.it.forEach((a, i) => c.mesh.setColorAt(i, C.setHSL(0.29 + rnd() * 0.04, 0.55 + rnd() * 0.2, 0.62 + rnd() * 0.3))); });

  // limes and radish at the side of the plate
  const limeFace = paint(256, 256, (g) => { g.translate(128, 128); const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); }; disc(128, '#3f8f22'); disc(119, '#eef6c4');
    for (let i = 0; i < 10; i++) { g.save(); g.rotate((i / 10) * TAU); g.fillStyle = '#b4d64a'; g.beginPath(); g.moveTo(12, 0); g.quadraticCurveTo(60, -36, 106, -29); g.quadraticCurveTo(116, 0, 106, 29); g.quadraticCurveTo(60, 36, 12, 0); g.fill(); g.strokeStyle = '#d6ec8c'; g.lineWidth = 2; for (let j = 0; j < 7; j++) { g.beginPath(); g.moveTo(24, 0); g.lineTo(100, (j - 3) * 8); g.stroke(); } g.restore(); } disc(8, '#eef6c4'); });
  const rind = new T.MeshPhysicalMaterial({ color: '#4c9a26', roughness: 0.45, bumpMap: bump, bumpScale: 0.8, clearcoat: 0.3 }), pulp = new T.MeshPhysicalMaterial({ map: limeFace, emissiveMap: limeFace, emissive: '#ffffff', emissiveIntensity: 0.22, roughness: 0.25, clearcoat: 0.8, side: T.DoubleSide });
  const lime = () => { const g = new T.Group(), w = TAU / 5, r = 0.5; g.add(new T.Mesh(new T.SphereGeometry(r, 20, 20, 0, w), rind)); for (const a of [0, w]) { const f = new T.Mesh(new T.CircleGeometry(r, 28, Math.PI / 2, Math.PI), pulp); f.rotation.y = a; g.add(f); } g.scale.set(1, 1.18, 1); const o = new T.Group(); g.rotation.set(0, -w / 2 - Math.PI / 2 + Math.PI, 0); const h = new T.Group(); h.add(g); h.rotation.set(Math.PI / 2 - 0.5, 0, 0); o.add(h); return o; };
  const radFace = paint(128, 128, (g) => { g.fillStyle = '#d61f55'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff6f4'; g.beginPath(); g.arc(64, 64, 55, 0, TAU); g.fill(); g.strokeStyle = '#f3d3d6'; g.lineWidth = 2; for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(i) * 46, 64 + Math.sin(i) * 46); g.stroke(); } });
  const radM = new T.MeshPhysicalMaterial({ map: radFace, roughness: 0.3, clearcoat: 0.5 }), radS = new T.MeshStandardMaterial({ color: '#d61f55', roughness: 0.4 });
  const radish = () => new T.Mesh(new T.CylinderGeometry(0.33, 0.33, 0.05, 36), [radS, radM, radM]);
  const sides = [[lime, 2.0, 0.42, 1.0, 0.5, 0], [lime, 1.55, 0.4, 1.66, 1.35, 0], [radish, -1.96, 0.25, -1.12, 0, -0.26], [radish, -1.6, 0.27, -1.62, 1, -0.18], [radish, -2.1, 0.33, -0.6, 2, -0.36]].map(([f, x, y, z, ry, tilt], i) => { const o = f(); o.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); table.add(o); return { o, x, y, z, ry, tilt, d: i * 0.12 }; });

  // salsa: a squeeze-bottle zigzag that follows the bumps underneath
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, z = lerp(-1.24, 1.24, u), w = A * 0.8 * Math.sqrt(Math.max(0.12, 1 - (z / B) ** 2)), x = Math.sin(u * TAU * 4.5) * w; pts.push(new T.Vector3(x, top(x, z) + 0.115 + Math.sin(i * 2.3) * 0.02, z)); }
  const tube = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 520, 0.062, 9); { const p = tube.attributes.position; for (let i = 0; i < p.count; i++) { const s = Math.floor(i / 10); p.setX(i, p.getX(i) + Math.sin(s * 0.41) * 0.012); p.setZ(i, p.getZ(i) + Math.cos(s * 0.33) * 0.014); } tube.computeVertexNormals(); }
  const sauce = edible(new T.MeshPhysicalMaterial({ color: SALSAS.verde, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 }));
  const drizzle = new T.Mesh(tube, sauce); drizzle.castShadow = drizzle.receiveShadow = true; table.add(drizzle); const total = tube.index.count;
  const dropG = new T.SphereGeometry(0.075, 12, 8); dropG.scale(1.15, 0.26, 1);
  const drops = shower(dropG, new T.MeshPhysicalMaterial({ color: SALSAS.verde, roughness: 0.16, clearcoat: 1 }), 22, () => { const [x, z] = inMound(1.2); return { x, z, y: top(x, z) + 0.035, s: 0.45 + rnd() * 0.85, q: new T.Quaternion() }; });

  // ---- choices
  const now = { meat: null, from: null, mix: 1, onion: 1, cil: 1, pina: 0, salsa: 1 }, want = { meat: 'asada', onion: 1, cil: 1, salsa: 'verde' };
  function tint() {
    const a = CARNES[now.from || now.meat], b = CARNES[now.meat];
    for (const s of meats) { s.it.forEach((it, i) => { const pick = (p) => (it.tone < 0.5 ? C.set(p[2]).lerp(C2.set(p[1]), it.tone * 2) : C.set(p[1]).lerp(C2.set(p[0]), it.tone * 2 - 1)).clone(); s.mesh.setColorAt(i, pick(a).lerp(pick(b), now.mix)); }); s.mesh.instanceColor.needsUpdate = true; }
  }
  const eyes = new T.Vector3(), fwd = new T.Vector3(), up = new T.Vector3(0, 1, 0), face = new T.Quaternion(), qr = new T.Quaternion(), flip = new T.Quaternion(), P0 = new T.Vector3(), P1 = new T.Vector3(), X = new T.Vector3(1, 0, 0);
  let W = 1, H = 1, dpr = 1, tall = false, unit = 1, dist = 12, cx = 0.5, cy = 0.5;
  const tilt = 0.56;

  const api = {
    lost: false,
    size(w, h, ratio) {
      W = w; H = h; dpr = ratio || dpr; tall = w < 860 || w / h < 0.95; gl.setPixelRatio(dpr); gl.setSize(w, h, false);
      const span = tall ? Math.min(w * 1.02, h * 0.5) : Math.min(h * 0.96, w * 0.53); // plate width on screen, in px
      cx = tall ? 0.5 : 0.728; cy = tall ? 0.09 + (span * 0.45) / h : 0.545;
      dist = (h * 6.11) / (2 * Math.tan((cam.fov * Math.PI) / 360) * span); unit = h / (2 * Math.tan((cam.fov * Math.PI) / 360) * dist);
      cam.aspect = w / h; cam.position.set(0, Math.cos(tilt) * dist, Math.sin(tilt) * dist); cam.lookAt(0, 0, 0); cam.near = dist * 0.3; cam.far = dist * 2.2;
      cam.setViewOffset(w, h, (0.5 - cx) * w, (0.5 - cy) * h, w, h); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    },
    choose(c) { Object.assign(want, c); },
    center: () => [cx * 100, cy * 100],
    // s: os (screen boxes of the two O's), land, meat, veg, salsa, eat (all 0..1), dt
    frame(s) {
      const k = s.still ? 1 : 1 - Math.exp(-s.dt * 9);
      if (now.meat !== want.meat) { now.from = now.meat; now.meat = want.meat; now.mix = s.still || !now.from ? 1 : 0; tint(); }
      if (now.mix < 1) { now.mix = Math.min(1, now.mix + s.dt * 3); tint(); }
      now.onion += (want.onion - now.onion) * k; now.cil += (want.cil - now.cil) * k; now.pina += ((want.meat === 'pastor' ? 1 : 0) - now.pina) * k;
      now.salsa += ((want.salsa === 'verde' ? 1 : 0) - now.salsa) * k;
      sauce.color.set(SALSAS.roja).lerp(C.set(SALSAS.verde), now.salsa); drops.mesh.material.color.copy(sauce.color);

      const come = ss(0.05, 0.85, s.land), turn = -0.62 + s.meat * 0.16 + s.veg * 0.16 + s.salsa * 0.16 + s.eat * 0.24;
      const away = (1 - come) * (tall ? H * 0.62 : H * 0.6) / (unit * Math.cos(tilt));
      table.position.set(0, 0, away); table.rotation.y = turn; sun.target.position.set(0, 0, away); sun.position.set(-4.6, 9.4, away - 4.4);
      // tortillas: from the letters to the plate
      cam.getWorldPosition(eyes); cam.getWorldDirection(fwd); face.setFromUnitVectors(up, P0.copy(fwd).negate());
      torts.forEach((m, i) => {
        const o = s.os[i], a = clamp((s.land - i * 0.13) / 0.87), q = a * a * (3 - 2 * a), d = dist * 0.72, u = (unit * dist) / d;
        P0.set((o.x / W) * 2 - 1, 1 - (o.y / H) * 2, 0.5).unproject(cam).sub(eyes).normalize(); P0.multiplyScalar(d / P0.dot(fwd)).add(eyes);
        P1.copy(m.userData.rest).applyAxisAngle(up, turn).add(table.position);
        m.position.lerpVectors(P0, P1, q); m.position.y += Math.sin(q * Math.PI) * 1.5;
        const hop = a > 0.93 ? Math.sin(((a - 0.93) / 0.07) * Math.PI) * 0.04 : 0; m.position.y += hop;
        qr.setFromAxisAngle(up, turn); m.quaternion.copy(face).multiply(flip.setFromAxisAngle(up, i ? -0.3 : 0.4)).slerp(qr, q).multiply(flip.setFromAxisAngle(X, Math.sin(q * Math.PI * 0.5) * TAU * (q < 1 ? 1 : 0)));
        const r = lerp(o.r / u / R, 1, q); m.scale.set(r, r * lerp(0.2, 1, q), r); m.castShadow = q > 0.3 && s.eat <= 0;
      });
      uB.value.forEach((b, i) => { b.z = BITES[i][2] * ss(0, 0.055, s.eat - 0.06 - i * 0.125); });
      const e = s.eat;
      meats.forEach((m) => m.set(s.meat, 1, e)); pina.set(clamp(s.meat * 1.25 - 0.25), now.pina, e);
      onion.set(s.veg, now.onion, e); cil.forEach((c) => c.set(s.veg, now.cil, e));
      drizzle.visible = s.salsa > 0.05; tube.setDrawRange(0, Math.floor((total * ss(0.05, 0.86, s.salsa)) / 54) * 54); drops.set(clamp(s.salsa * 1.15 - 0.15), 1, e); drizzle.castShadow = e <= 0;
      for (const q of sides) { const t = clamp((s.veg - 0.1 - q.d) / 0.4), f = clamp(t / 0.85), y = (1 - f * f) * 5; q.o.visible = t > 0; q.o.position.set(q.x, q.y + y, q.z); q.o.rotation.set((1 - f) * 3, q.ry, q.tilt + (1 - f) * 4); }
      gl.render(scene, cam);
    },
  };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); api.lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { api.lost = false; });
  return api;
}
