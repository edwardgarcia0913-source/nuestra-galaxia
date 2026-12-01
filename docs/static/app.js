/* Galaxia romántica - Three.js r128 */
(async () => {
const cfg = await (await fetch('datos.json')).json();   // datos desde app.py
document.getElementById('titulo').textContent = cfg.titulo;
document.getElementById('tituloInicio').textContent = cfg.titulo;
document.title = cfg.titulo;

/* ---------- Contador ---------- */
const inicio = new Date(cfg.fecha);                      // (a) fecha: se edita en app.py
const cd = document.getElementById('cd');
const tick = () => {
  let s = Math.max(0, Math.floor((Date.now() - inicio) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  cd.textContent = `${d} días · ${h}h ${String(m).padStart(2,'0')}m ${String(s % 60).padStart(2,'0')}s juntos`;
};
tick(); setInterval(tick, 1000);

/* ---------- Música ---------- */
const audio = new Audio(cfg.cancion || '');             // (c) canción: se edita en app.py
audio.loop = true; audio.volume = 0.7;
const btnPlay = document.getElementById('btnPlay');
const setIcon = () => btnPlay.textContent = audio.paused ? '▶' : '❚❚';
btnPlay.onclick = () => { audio.paused ? audio.play() : audio.pause(); };
audio.onplay = audio.onpause = setIcon;
document.getElementById('vol').oninput = e => audio.volume = e.target.value;
document.getElementById('btnAbrir').onclick = () => {
  if (cfg.cancion) audio.play().catch(() => {});
  setIcon();
  document.getElementById('inicio').classList.add('oculto');
};
if (!cfg.cancion) document.getElementById('controles').style.display = 'none';

/* ---------- Escena ---------- */
const movil = matchMedia('(max-width:700px)').matches;
const canvas = document.getElementById('escena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.5 : 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
const galaxy = new THREE.Group(); scene.add(galaxy);

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'#fff'); gr.addColorStop(.25,'rgba(255,255,255,.6)'); gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c);
}
const tex = glowTex();
const aditivo = { map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

/* Galaxia espiral */
const N = movil ? 9000 : 20000, RAMAS = 4, RADIO = 16;
const pos = new Float32Array(N*3), col = new Float32Array(N*3);
const paleta = ['#ff7eb6','#b79cff','#ffd98a','#ffffff','#ff9ed2'].map(c => new THREE.Color(c));
for (let i = 0; i < N; i++) {
  const r = Math.pow(Math.random(), 1.6) * RADIO;
  const ang = (i % RAMAS) / RAMAS * Math.PI * 2 + r * 0.45;
  const rnd = () => Math.pow(Math.random(), 3) * (Math.random() < .5 ? 1 : -1) * (0.25 + r * 0.06);
  pos.set([Math.cos(ang)*r + rnd(), rnd() * 0.9, Math.sin(ang)*r + rnd()], i*3);
  const c = paleta[(Math.random()*paleta.length)|0].clone().lerp(new THREE.Color('#ffffff'), Math.random()*.3);
  c.multiplyScalar(1 - r / RADIO * 0.45);
  col.set([c.r, c.g, c.b], i*3);
}
const gg = new THREE.BufferGeometry();
gg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
gg.setAttribute('color', new THREE.BufferAttribute(col, 3));
galaxy.add(new THREE.Points(gg, new THREE.PointsMaterial({ ...aditivo, size: movil ? 0.28 : 0.2, vertexColors: true })));

/* Estrellas lejanas */
const fp = new Float32Array(1200*3);
for (let i = 0; i < 1200; i++) {
  const th = Math.random()*Math.PI*2, ph = Math.acos(2*Math.random()-1), r = 70 + Math.random()*40;
  fp.set([r*Math.sin(ph)*Math.cos(th), r*Math.cos(ph), r*Math.sin(ph)*Math.sin(th)], i*3);
}
const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
scene.add(new THREE.Points(fg, new THREE.PointsMaterial({ ...aditivo, size: 0.6, color: 0xcdbbff })));

/* Corazón luminoso central */
const NH = movil ? 1500 : 3000, hp = new Float32Array(NH*3), hc = new Float32Array(NH*3);
for (let i = 0; i < NH; i++) {
  const t = Math.random()*Math.PI*2, k = Math.sqrt(Math.random());
  const x = 16*Math.pow(Math.sin(t),3), y = 13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);
  hp.set([x*k*0.09, y*k*0.09 + 0.1, (Math.random()-.5)*1.6*k], i*3);
  const c = new THREE.Color('#ff4f9a').lerp(new THREE.Color('#ffd0e6'), Math.random()*.6);
  hc.set([c.r, c.g, c.b], i*3);
}
const hg = new THREE.BufferGeometry();
hg.setAttribute('position', new THREE.BufferAttribute(hp, 3));
hg.setAttribute('color', new THREE.BufferAttribute(hc, 3));
const corazon = new THREE.Points(hg, new THREE.PointsMaterial({ ...aditivo, size: 0.16, vertexColors: true }));
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ ...aditivo, color: 0xff5fa8, opacity: .55 }));
halo.scale.set(6, 6, 1);
galaxy.add(corazon, halo);

/* ---------- Fotos y mensajes flotantes ---------- */
const items = [];
function colocar(sprite, datos, i, total) {
  const a = (i / total) * Math.PI * 2 + Math.random()*0.5, r = 4.5 + Math.random()*8;
  sprite.position.set(Math.cos(a)*r, (Math.random()-.5)*4, Math.sin(a)*r);
  sprite.userData = { ...datos, base: sprite.position.y, fase: Math.random()*6 };
  galaxy.add(sprite); items.push(sprite);
}
function cajaRedonda(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath();
}
function spriteTexto(texto) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  cajaRedonda(g, 6, 6, 500, 244, 34); g.fillStyle = 'rgba(40,14,70,.78)'; g.fill();
  g.lineWidth = 4; g.strokeStyle = '#ff9ed2'; g.stroke();
  g.fillStyle = '#ffe9f4'; g.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center';
  const corto = texto.length > 90 ? texto.slice(0, 87) + '…' : texto, lineas = []; let linea = '';
  corto.split(' ').forEach(p => { if (g.measureText(linea + p).width > 440) { lineas.push(linea); linea = ''; } linea += p + ' '; });
  lineas.push(linea);
  const y = 128 - (lineas.length - 1) * 22;
  lineas.forEach((l, k) => g.fillText(l.trim(), 256, y + k * 44));
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  s.scale.set(3.4, 1.7, 1); return s;
}
function spriteFoto(src, fn) {                          // miniatura de 256px (ligera para el móvil)
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const m = Math.min(img.width, img.height);
    g.save(); cajaRedonda(g, 8, 8, 240, 240, 26); g.clip();
    g.drawImage(img, (img.width-m)/2, (img.height-m)/2, m, m, 8, 8, 240, 240); g.restore();
    cajaRedonda(g, 8, 8, 240, 240, 26); g.lineWidth = 7; g.strokeStyle = '#ffd98a'; g.stroke();
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    s.scale.set(2.6, 2.6, 1); fn(s);
  };
  img.src = src;
}
const total = cfg.fotos.length + cfg.mensajes.length; let idx = 0;
cfg.mensajes.forEach(m => colocar(spriteTexto(m), { texto: m, foto: null }, idx++, total));
cfg.fotos.forEach(f => { const k = idx++; spriteFoto(f.src, s => colocar(s, { texto: f.texto, foto: f.src }, k, total)); });

/* ---------- Modal ---------- */
const modal = document.getElementById('modal'), mFoto = document.getElementById('mFoto');
function abrir(d) {
  if (d.foto) { mFoto.src = d.foto; mFoto.style.display = ''; } else { mFoto.removeAttribute('src'); mFoto.style.display = 'none'; }
  document.getElementById('mTexto').textContent = d.texto; modal.hidden = false;
}
const cerrar = () => modal.hidden = true;
document.getElementById('mCerrar').onclick = cerrar;
modal.onclick = e => { if (e.target === modal) cerrar(); };
addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });

/* ---------- Cámara: arrastrar, rueda, pellizco ---------- */
let theta = 0.6, phi = 1.2, dist = movil ? 30 : 24;
const ptrs = new Map(); let pinch = 0, down = null;
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, e);
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
});
canvas.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return;
  const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, e);
  if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY);
    if (pinch) dist = Math.min(50, Math.max(8, dist - (d - pinch) * 0.05)); pinch = d; return;
  }
  theta -= (e.clientX - prev.clientX) * 0.005;
  phi = Math.min(2.6, Math.max(0.4, phi - (e.clientY - prev.clientY) * 0.005));
});
const soltar = e => { ptrs.delete(e.pointerId); pinch = 0; };
canvas.addEventListener('pointerup', e => {
  soltar(e);
  if (down && Math.hypot(e.clientX-down.x, e.clientY-down.y) < 8 && performance.now()-down.t < 450) tocar(e);
  down = null;
});
canvas.addEventListener('pointercancel', soltar);
canvas.addEventListener('wheel', e => { e.preventDefault(); dist = Math.min(50, Math.max(8, dist + e.deltaY * 0.02)); }, { passive: false });

const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
function tocar(e) {
  nd.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(nd, camera);
  const hit = ray.intersectObjects(items)[0];
  if (hit) abrir(hit.object.userData);
}

/* ---------- Animación ---------- */
const reloj = new THREE.Clock();
(function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(reloj.getDelta(), 0.05), t = reloj.elapsedTime;
  galaxy.rotation.y += dt * 0.06;                       // rotación automática continua
  corazon.rotation.y = Math.sin(t * 0.5) * 0.5;
  const lat = 1 + 0.06 * Math.sin(t * 3.2) + 0.03 * Math.sin(t * 6.4);
  corazon.scale.setScalar(lat); halo.scale.setScalar(6 * lat);
  items.forEach(s => s.position.y = s.userData.base + Math.sin(t + s.userData.fase) * 0.25);
  camera.position.set(dist*Math.sin(phi)*Math.sin(theta), dist*Math.cos(phi), dist*Math.sin(phi)*Math.cos(theta));
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
})();
})();
