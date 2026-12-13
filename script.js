// AFTERNOTE, a fictional perfume house. A Compass Digital portfolio concept.
// Contacts below are Compass Digital's own (from compassdigital.space); every request goes to them.

const CONFIG = {
  brand: 'AFTERNOTE',
  whatsapp: '94763651998',
  whatsappDisplay: '+94 76 365 1998',
  email: 'info@compassdigital.space',
  phone: '+94 76 365 1998',
  address: 'Colombo, Sri Lanka',
};

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const isSmall = () => innerWidth < 900;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Story position (shared by nav, wear clock and 3D) ---------- */

const storySections = ['#hero', '#top-notes', '#heart-notes', '#base-notes', '#dry-down'].map((s) => $(s));
const afterSections = ['#collection', '#studio', '#find', '#visit'].map((s) => $(s));
// minutes worn at t = 0..5 (hero, top, heart, base, dry-down, end)
const WEAR_AT = [0, 5, 95, 250, 750, 780];

function storyT() {
  let t = 0;
  storySections.forEach((sec, k) => {
    const r = sec.getBoundingClientRect();
    if (r.top <= 1) {
      const span = Math.max(1, r.height - innerHeight);
      t = k + clamp(-r.top / span);
    }
  });
  return t;
}

function wearText(t) {
  const k = Math.min(4, Math.floor(t));
  const m = Math.round(lerp(WEAR_AT[k], WEAR_AT[k + 1], t - k));
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
}

/* ---------- Pyramid nav ---------- */

const pyrToggle = $('.pyr-toggle');
const pyrMap = $('#pyr-map');
const miniBands = $$('.pyr-mini .band');
const mapLinks = $$('.pyr-map [data-band]');
const wearOut = $('[data-wear]');

function setMap(open) {
  pyrToggle.setAttribute('aria-expanded', String(open));
  pyrMap.hidden = !open;
  if (open) mapLinks.find((a) => a.classList.contains('on'))?.focus() ?? mapLinks[0].focus();
}
pyrToggle.addEventListener('click', () => setMap(pyrMap.hidden));
pyrMap.addEventListener('click', (e) => { if (e.target.closest('a')) setMap(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pyrMap.hidden) { setMap(false); pyrToggle.focus(); } });
document.addEventListener('pointerdown', (e) => { if (!pyrMap.hidden && !e.target.closest('.pyramid')) setMap(false); });

let lastBand = -1;
function updateNav(t) {
  wearOut.textContent = wearText(t);
  let band = t >= 1 && t < 5 ? Math.floor(t) : 0;
  afterSections.forEach((sec, i) => { if (sec.getBoundingClientRect().top < innerHeight * 0.5) band = 5 + i; });
  if (band === lastBand) return;
  lastBand = band;
  miniBands.forEach((b, i) => { b.classList.toggle('on', i + 1 === band); b.classList.toggle('past', band > i + 1); });
  mapLinks.forEach((a) => { const on = Number(a.dataset.band) === band; a.classList.toggle('on', on); a.toggleAttribute('aria-current', on); });
}

/* ---------- Collection fan ---------- */

const fan = $('.fan');
const added = new Set();
const addedOut = $('[data-added]');
$$('.strip .add').forEach((btn) => {
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? 'Added to my samples' : 'Add to my samples';
    on ? added.add(btn.dataset.name) : added.delete(btn.dataset.name);
    addedOut.textContent = added.size ? [...added].join(', ') : 'none yet';
  });
});
if (!reduceMotion && 'IntersectionObserver' in window) {
  fan.classList.add('closed');
  const io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) { fan.classList.remove('closed'); io.disconnect(); }
  }, { threshold: 0.35 });
  io.observe(fan);
}

/* ---------- Find your scent: swipe deck ---------- */

const SCENTS = $$('.strip').map((s) => ({ name: $('h3', s).textContent, notes: s.dataset.notes.split(' ') }));
const deck = $('[data-deck]');
const cards = $$('.note-card', deck);
const likeBtn = $('[data-like]');
const skipBtn = $('[data-skip]');
const undoBtn = $('[data-undo]');
const countOut = $('[data-count]');
const matchOut = $('[data-match]');
const decisions = [];
const noteName = (c) => $('h3', c).textContent;

cards.forEach((c) => {
  const yes = document.createElement('span'); yes.className = 'stamp yes'; yes.textContent = 'Like'; yes.setAttribute('aria-hidden', 'true');
  const no = document.createElement('span'); no.className = 'stamp no'; no.textContent = 'Skip'; no.setAttribute('aria-hidden', 'true');
  c.append(yes, no);
});
const doneBox = document.createElement('div');
doneBox.className = 'deck-done';
doneBox.hidden = true;
doneBox.innerHTML = '<h3>All ten notes sorted</h3><p>Your pyramid is on the right. Add your details to send it.</p><button class="text-btn" type="button" data-restart>Start the cards again</button>';
deck.append(doneBox);

function layoutDeck() {
  const i = decisions.length;
  cards.forEach((c, n) => {
    const depth = n - i;
    c.classList.toggle('gone', depth < 0);
    c.setAttribute('aria-hidden', String(depth !== 0));
    c.style.zIndex = String(cards.length - n);
    c.style.transition = reduceMotion ? 'none' : 'transform 0.45s cubic-bezier(0.16,1,0.3,1), opacity 0.3s';
    if (depth >= 0) {
      const d = Math.min(depth, 3);
      c.style.transform = `translateY(${d * 12}px) scale(${1 - d * 0.05}) rotate(${d % 2 ? 2 : -2 * Math.sign(d)}deg)`;
      c.style.opacity = depth > 3 ? '0' : '1';
    }
    $$('.stamp', c).forEach((s) => { s.style.opacity = '0'; });
  });
  const done = i >= cards.length;
  doneBox.hidden = !done;
  likeBtn.disabled = skipBtn.disabled = done;
  undoBtn.disabled = i === 0;
  countOut.textContent = done ? 'All 10 sorted' : `Card ${i + 1} of ${cards.length}`;
  if (!done) {
    likeBtn.setAttribute('aria-label', `Like ${noteName(cards[i])}`);
    skipBtn.setAttribute('aria-label', `Skip ${noteName(cards[i])}`);
  }
  renderProfile();
}

function decide(liked) {
  const i = decisions.length;
  if (i >= cards.length) return;
  const c = cards[i];
  decisions.push({ note: c.dataset.note, name: noteName(c), tier: c.dataset.tier, liked });
  c.style.transform = `translateX(${liked ? 130 : -130}%) rotate(${liked ? 18 : -18}deg)`;
  c.style.opacity = '0';
  setTimeout(layoutDeck, reduceMotion ? 0 : 260);
}

function renderProfile() {
  ['top', 'heart', 'base'].forEach((tier) => {
    const names = decisions.filter((d) => d.liked && d.tier === tier).map((d) => d.name);
    $(`[data-tier-out="${tier}"]`).textContent = names.length ? names.join(', ') : 'no notes yet';
  });
  const liked = new Set(decisions.filter((d) => d.liked).map((d) => d.note));
  const ranked = SCENTS.map((s) => ({ ...s, score: s.notes.filter((n) => liked.has(n)).length }))
    .filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, 2);
  matchOut.textContent = ranked.length ? ranked.map((s) => s.name).join(' and ') : 'like a few notes to see';
}

likeBtn.addEventListener('click', () => decide(true));
skipBtn.addEventListener('click', () => decide(false));
undoBtn.addEventListener('click', () => { decisions.pop(); layoutDeck(); deck.focus(); });
deck.addEventListener('click', (e) => { if (e.target.closest('[data-restart]')) { decisions.length = 0; layoutDeck(); deck.focus(); } });
deck.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') { e.preventDefault(); decide(true); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); decide(false); }
});

// Drag or swipe the top card
let drag = null;
deck.addEventListener('pointerdown', (e) => {
  const c = cards[decisions.length];
  if (!c || !e.target.closest('.note-card') || e.target.closest('.note-card') !== c) return;
  drag = { c, x: e.clientX, id: e.pointerId, dx: 0 };
  c.setPointerCapture(e.pointerId);
  c.style.transition = 'none';
});
deck.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  drag.dx = e.clientX - drag.x;
  drag.c.style.transform = `translateX(${drag.dx}px) rotate(${drag.dx / 18}deg)`;
  $('.stamp.yes', drag.c).style.opacity = String(clamp(drag.dx / 100));
  $('.stamp.no', drag.c).style.opacity = String(clamp(-drag.dx / 100));
});
const endDrag = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const { dx } = drag;
  drag = null;
  if (Math.abs(dx) > 100) decide(dx > 0); else layoutDeck();
};
deck.addEventListener('pointerup', endDrag);
deck.addEventListener('pointercancel', endDrag);

/* ---------- Sample request form ---------- */

const form = $('[data-form]');
const dayIn = $('#f-day');
const today = new Date();
dayIn.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const sentBox = $('[data-sent]');
const statusOut = $('[data-status]');

function fieldError(input, errId, bad) {
  const err = $('#' + errId);
  err.hidden = !bad;
  input.setAttribute('aria-invalid', String(bad));
  if (bad) input.setAttribute('aria-describedby', errId); else input.removeAttribute('aria-describedby');
  return bad;
}

function buildSummary(data) {
  const byTier = (tier) => decisions.filter((d) => d.liked && d.tier === tier).map((d) => d.name).join(', ') || 'none';
  const skipped = decisions.filter((d) => !d.liked).map((d) => d.name).join(', ') || 'none';
  const day = data.get('day')
    ? new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(data.get('day') + 'T12:00:00'))
    : 'any day';
  return [
    `Sample request for ${CONFIG.brand} (Compass Digital concept page)`,
    `Name: ${data.get('name').trim()}`,
    `Phone: ${data.get('phone').trim()}`,
    `Top notes I like: ${byTier('top')}`,
    `Heart notes I like: ${byTier('heart')}`,
    `Base notes I like: ${byTier('base')}`,
    `Skipped: ${skipped}`,
    `Closest sample scents: ${matchOut.textContent}`,
    `Added from the collection: ${added.size ? [...added].join(', ') : 'none'}`,
    `Samples: ${data.get('count')}, ${data.get('how')}`,
    `Preferred day: ${day}`,
    data.get('note').trim() ? `Note: ${data.get('note').trim()}` : '',
    'This is a request, not an order. Nothing is booked or paid.',
  ].filter(Boolean).join('\n');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const via = e.submitter?.dataset.send || 'whatsapp';
  const name = $('#f-name');
  const phone = $('#f-phone');
  const badName = fieldError(name, 'e-name', name.value.trim().length < 2);
  const badPhone = fieldError(phone, 'e-phone', phone.value.replace(/\D/g, '').length < 9);
  if (badName || badPhone) { (badName ? name : phone).focus(); statusOut.textContent = 'Please check the highlighted fields.'; return; }
  const text = buildSummary(new FormData(form));
  if (via === 'email') {
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(CONFIG.brand + ' sample request')}&body=${encodeURIComponent(text)}`;
    $('[data-sent-where]').textContent = `Your email app should open with this message to ${CONFIG.email}. Check it, then send.`;
  } else {
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    $('[data-sent-where]').textContent = `WhatsApp should open with this message to ${CONFIG.whatsappDisplay}. Check it, then send.`;
  }
  $('[data-sent-text]').textContent = text;
  sentBox.hidden = false;
  sentBox.focus();
  statusOut.textContent = 'Request prepared. Nothing has been sent until you press send in your own app.';
});

/* ---------- Fallback flacon tilt (no WebGL) ---------- */

if (finePointer && !reduceMotion) {
  $$('.flacon-still').forEach((f) => {
    const img = $('img', f);
    f.addEventListener('pointermove', (e) => {
      const r = f.getBoundingClientRect();
      img.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
      img.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 12}deg`);
    });
    f.addEventListener('pointerleave', () => { img.style.setProperty('--ry', '0deg'); img.style.setProperty('--rx', '0deg'); });
  });
}

/* ---------- 3D: a glass flacon that turns one face per note ---------- */

const PHOTO = (id) => `https://images.unsplash.com/${id}?w=1600&h=1000&q=70&auto=format&fit=crop`;
const CHAPTER_PHOTOS = [
  PHOTO('photo-1569442130407-8d2d49e741db'), // top: oranges
  PHOTO('photo-1781707538246-61b5e9e18642'), // heart: jasmine
  PHOTO('photo-1702001145743-094b0b7ead51'), // base: sandalwood
  PHOTO('photo-1760920250029-36af9369a0bb'), // dry-down: bottle on white fur
];
// per story stop: hero, top, heart, base, dry-down (sRGB)
const GROUND = [
  ['#FF3D8B', '#FF5A74', '#FF8A3D'],
  ['#FF6A3D', '#FF8A3D', '#FFB13D'],
  ['#FF3D8B', '#FF6FA6', '#FFA0C0'],
  ['#B3125A', '#D2304A', '#E2561F'],
  ['#FF8FB8', '#FFA39A', '#FFB78A'],
];
const LIQUID = ['#FF9EBC', '#FFC23D', '#FFE4EE', '#A8502A', '#F2C3AE'];
const MOTES = ['#FFFFFF', '#FFE45C', '#FFFFFF', '#4A1026', '#FFE3EE'];
const WORDMARK_TEXT = 'AFTERNOTE';
const SCENE_FOV = 35;
const CAM_Z = 7.5;
const PLANE_Z = -6;

function canWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch { return false; }
}

async function createScene(T) {
  const canvas = $('#stage');
  const small = isSmall();
  const renderer = new T.WebGLRenderer({ canvas, antialias: !small, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(SCENE_FOV, innerWidth / innerHeight, 0.1, 60);
  camera.position.set(0, 0, CAM_Z);

  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
  const key = new T.DirectionalLight('#ffffff', 2.2);
  key.position.set(-3, 5, 4);
  scene.add(key);
  scene.add(new T.AmbientLight('#ffd6e4', 0.35));

  // Photo / gradient ground: one plane far behind, revealed radially from the bottle
  const loader = new T.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const blank = new T.CanvasTexture(document.createElement('canvas'));
  const textures = CHAPTER_PHOTOS.map(() => null);
  CHAPTER_PHOTOS.forEach((url, i) => {
    loader.load(url, (tex) => { tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; textures[i] = tex; });
  });
  const groundMat = new T.ShaderMaterial({
    toneMapped: false,
    uniforms: {
      uA: { value: blank }, uB: { value: blank }, uHasA: { value: 0 }, uHasB: { value: 0 },
      uMix: { value: 0 }, uCenter: { value: new T.Vector2(0.7, 0.5) }, uAspect: { value: 1.6 },
      uTexAspect: { value: 1.6 }, uZoom: { value: 1 },
      uG1: { value: new T.Color() }, uG2: { value: new T.Color() }, uG3: { value: new T.Color() },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform sampler2D uA; uniform sampler2D uB; uniform float uHasA; uniform float uHasB; uniform float uMix;
      uniform vec2 uCenter; uniform float uAspect; uniform float uTexAspect; uniform float uZoom;
      uniform vec3 uG1; uniform vec3 uG2; uniform vec3 uG3; varying vec2 vUv;
      vec2 cover(vec2 uv){
        vec2 s = uAspect > uTexAspect ? vec2(1.0, uTexAspect / uAspect) : vec2(uAspect / uTexAspect, 1.0);
        return (uv - 0.5) * s / uZoom + 0.5;
      }
      vec3 ground(vec2 uv){
        float g = clamp(dot(uv - vec2(0.0, 1.0), normalize(vec2(1.0, -1.0))) / 1.414, 0.0, 1.0);
        return g < 0.45 ? mix(uG1, uG2, g / 0.45) : mix(uG2, uG3, (g - 0.45) / 0.55);
      }
      vec3 photo(sampler2D t, float has, vec2 uv){
        vec3 c = texture2D(t, cover(uv)).rgb;
        c = mix(c, c * vec3(1.0, 0.9, 0.93), 0.18);
        return mix(ground(uv), c, has);
      }
      void main(){
        vec3 a = uHasA > 0.5 ? photo(uA, 1.0, vUv) : ground(vUv);
        vec3 b = photo(uB, uHasB, vUv);
        float d = length((vUv - uCenter) * vec2(uAspect, 1.0));
        float r = uMix * (length(vec2(uAspect, 1.0)) + 0.35);
        float m = 1.0 - smoothstep(r - 0.35, r, d);
        gl_FragColor = vec4(mix(a, b, m), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const ground = new T.Mesh(new T.PlaneGeometry(1, 1), groundMat);
  ground.position.z = PLANE_Z;
  scene.add(ground);

  // Wordmark plane (opaque cut-out so the glass refracts it)
  await document.fonts.load('800 200px "Syne"').catch(() => {});
  const wc = document.createElement('canvas');
  wc.width = 2400; wc.height = 420;
  const wx = wc.getContext('2d');
  wx.fillStyle = '#ffffff';
  wx.font = '800 220px "Syne", sans-serif';
  wx.textAlign = 'center'; wx.textBaseline = 'middle';
  wx.fillText(WORDMARK_TEXT, 1200, 220);
  const wordTex = new T.CanvasTexture(wc);
  wordTex.colorSpace = T.SRGBColorSpace;
  const word = new T.Mesh(new T.PlaneGeometry(10, 1.75), new T.MeshBasicMaterial({ map: wordTex, alphaTest: 0.5, toneMapped: false }));
  word.position.set(0, -1.55, -2.2);
  scene.add(word);

  // The flacon
  const bottle = new T.Group();
  const roundRect = (w, h, r) => {
    const s = new T.Shape(); const x = -w / 2; const y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const bodyGeo = new T.ExtrudeGeometry(roundRect(1.5, 1.8, 0.24), { depth: 0.72, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 6, curveSegments: 18 });
  bodyGeo.center();
  const glass = new T.MeshPhysicalMaterial({
    color: '#ffffff', roughness: 0.035, metalness: 0, transmission: 1, thickness: 1.1, ior: 1.5,
    clearcoat: 1, clearcoatRoughness: 0.03, attenuationColor: new T.Color('#FFD3E2'), attenuationDistance: 4, envMapIntensity: 1.25,
  });
  const body = new T.Mesh(bodyGeo, glass);
  bottle.add(body);

  const liqGeo = new T.ExtrudeGeometry(roundRect(1.22, 1.5, 0.15), { depth: 0.46, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 12 });
  liqGeo.computeBoundingBox();
  const bb = liqGeo.boundingBox;
  liqGeo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  const liquidMat = new T.MeshPhysicalMaterial({ color: LIQUID[0], roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, emissive: new T.Color(LIQUID[0]), emissiveIntensity: 0.12 });
  const liquid = new T.Mesh(liqGeo, liquidMat);
  liquid.position.y = -0.86;
  liquid.scale.y = 0.82;
  bottle.add(liquid);

  const neck = new T.Mesh(new T.CylinderGeometry(0.19, 0.24, 0.24, 40), glass);
  neck.position.y = 1.08;
  bottle.add(neck);
  const collar = new T.Mesh(new T.CylinderGeometry(0.31, 0.31, 0.12, 48), new T.MeshStandardMaterial({ color: '#F1D4DE', metalness: 1, roughness: 0.16 }));
  collar.position.y = 1.24;
  bottle.add(collar);
  const capMat = new T.MeshPhysicalMaterial({ color: '#170A10', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, flatShading: true });
  const cap = new T.Mesh(new T.CylinderGeometry(0.4, 0.44, 0.86, 8), capMat);
  cap.position.y = 1.73;
  bottle.add(cap);
  const nozzleTip = new T.Vector3(0, 2.2, 0);
  scene.add(bottle);

  // Scent motes rising from the spray
  const count = small ? 700 : 1600;
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    seeds[i * 4] = Math.random(); seeds[i * 4 + 1] = Math.random();
    seeds[i * 4 + 2] = Math.random(); seeds[i * 4 + 3] = 0.5 + Math.random();
  }
  const pGeo = new T.BufferGeometry();
  pGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3));
  pGeo.setAttribute('seed', new T.BufferAttribute(seeds, 4));
  const pMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { uTime: { value: 0 }, uOrigin: { value: new T.Vector3() }, uColor: { value: new T.Color('#ffffff') }, uScale: { value: renderer.getPixelRatio() * innerHeight * 0.06 }, uSpread: { value: 1 }, uDrift: { value: 0 } },
    vertexShader: `
      attribute vec4 seed; uniform float uTime; uniform vec3 uOrigin; uniform float uScale; uniform float uSpread; uniform float uDrift;
      varying float vA;
      void main(){
        float life = fract(seed.x + uTime * 0.07 * seed.w);
        float ang = seed.y * 6.2831 + life * 2.4 + uTime * 0.15;
        float rad = (0.15 + life * 2.6 * seed.z) * uSpread;
        vec3 p = uOrigin + vec3(cos(ang) * rad + life * uDrift, life * 3.6 + sin(uTime * 0.6 + seed.x * 9.0) * 0.12, sin(ang) * rad * 0.7);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uScale * (0.35 + seed.z * 0.65) / -mv.z;
        vA = smoothstep(0.0, 0.12, life) * (1.0 - smoothstep(0.55, 1.0, life));
      }`,
    fragmentShader: `
      uniform vec3 uColor; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.1, d) * vA * 0.85;
        if (a < 0.01) discard;
        gl_FragColor = vec4(uColor, a);
        #include <colorspace_fragment>
      }`,
  });
  const motes = new T.Points(pGeo, pMat);
  motes.frustumCulled = false;
  scene.add(motes);

  // State and layout
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let layout = {};
  function resize() {
    const w = innerWidth; const h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dist = CAM_Z - PLANE_Z;
    const ph = 2 * Math.tan(T.MathUtils.degToRad(SCENE_FOV / 2)) * dist * 1.12;
    ground.scale.set(ph * camera.aspect, ph, 1);
    groundMat.uniforms.uAspect.value = camera.aspect;
    pMat.uniforms.uScale.value = renderer.getPixelRatio() * h * 0.06;
    const narrow = camera.aspect < 0.85;
    const wordDist = CAM_Z + 2.2;
    const wordFit = Math.min(1, (2 * Math.tan(T.MathUtils.degToRad(SCENE_FOV / 2)) * wordDist * camera.aspect * 0.92) / 10);
    layout = narrow
      ? { x: 0, y: 0.95, s: 0.62, wordY: 0.15, wordS: wordFit }
      : { x: Math.min(1.9, 0.9 + camera.aspect * 0.6), y: -0.15, s: 1, wordY: -1.55, wordS: wordFit };
    word.scale.setScalar(layout.wordS);
  }
  resize();
  addEventListener('resize', resize);
  if (finePointer) addEventListener('pointermove', (e) => { pointer.tx = e.clientX / innerWidth - 0.5; pointer.ty = e.clientY / innerHeight - 0.5; });

  const cA = new T.Color(); const cB = new T.Color(); const tmp = new T.Vector3();
  const lerpColor = (out, list, t) => {
    const k = Math.min(list.length - 2, Math.floor(t)); const f = clamp(t - k);
    cA.set(list[k]); cB.set(list[k + 1]);
    return out.copy(cA).lerp(cB, f);
  };
  const lerpGround = (t) => {
    const k = Math.min(GROUND.length - 2, Math.floor(t)); const f = clamp(t - k);
    ['uG1', 'uG2', 'uG3'].forEach((u, j) => { cA.set(GROUND[k][j]); cB.set(GROUND[k + 1][j]); groundMat.uniforms[u].value.copy(cA).lerp(cB, f); });
  };
  const setPhotos = (aIdx, bIdx, mix) => {
    const u = groundMat.uniforms;
    const a = aIdx >= 0 ? textures[aIdx] : null; const b = bIdx >= 0 ? textures[bIdx] : null;
    u.uA.value = a || blank; u.uHasA.value = a ? 1 : 0;
    u.uB.value = b || blank; u.uHasB.value = b ? 1 : 0;
    u.uMix.value = mix;
  };

  let elapsed = 0; let last = performance.now(); let paused = false;

  function frame(t) {
    const now = performance.now();
    if (!paused) elapsed += Math.min(0.05, (now - last) / 1000);
    last = now;
    const k = Math.min(4, Math.floor(t)); const p = t - k;
    const tt = Math.min(t, 4.999);

    // push into the photo at the end of each note, back out at the start of the next
    const pushOf = (kk, pp) => (kk === 0 ? smooth(0.7, 1, pp) * 0.5 : kk <= 3 ? smooth(0.62, 1, pp) : 0);
    const prevEnd = k === 0 ? 0 : (k === 1 ? 0.5 : 1);
    const e = Math.max(pushOf(k, p), prevEnd * (1 - smooth(0, 0.3, p)));
    const sink = k === 4 ? smooth(0.5, 1, p) : 0;

    // photos
    if (k === 0) setPhotos(-1, 0, smooth(0.45, 1, p));
    else if (k === 1) setPhotos(0, 0, 1);
    else setPhotos(k - 2, k - 1, smooth(0, 0.35, p));
    groundMat.uniforms.uZoom.value = 1 + e * 0.5;
    lerpGround(tt);

    pointer.x += (pointer.tx - pointer.x) * 0.06; pointer.y += (pointer.ty - pointer.y) * 0.06;
    const bob = paused ? 0 : Math.sin(elapsed * 0.9) * 0.05;
    bottle.position.set(layout.x + e * 3.4, layout.y + bob - sink * 4.5, e * 1.2);
    bottle.scale.setScalar(layout.s);
    bottle.rotation.set(pointer.y * 0.25 + 0.08, tt * Math.PI / 2 + pointer.x * 0.5 - 0.35 + e * 0.9, Math.sin(elapsed * 0.6) * 0.02);
    camera.position.set(pointer.x * 0.35, -pointer.y * 0.2, CAM_Z - e * 5.6);
    camera.lookAt(0, 0, PLANE_Z * 0.2);
    camera.updateMatrixWorld();

    word.position.y = layout.wordY - smooth(0.15, 0.6, k === 0 ? p : 1) * 4;
    word.visible = t < 1;

    // reveal centre follows the bottle on screen
    tmp.copy(bottle.position).project(camera);
    groundMat.uniforms.uCenter.value.set(clamp(tmp.x * 0.5 + 0.5, -0.2, 1.2), clamp(tmp.y * 0.5 + 0.5, -0.2, 1.2));

    const liq = lerpColor(cA.clone(), LIQUID, tt);
    liquidMat.color.copy(liq); liquidMat.emissive.copy(liq);
    lerpColor(pMat.uniforms.uColor.value, MOTES, tt);
    bottle.updateMatrixWorld();
    pMat.uniforms.uOrigin.value.copy(nozzleTip).applyMatrix4(bottle.matrixWorld);
    pMat.uniforms.uTime.value = elapsed;
    pMat.uniforms.uSpread.value = 0.8 + (k === 2 ? 0.5 : 0) + e * 0.6;
    pMat.uniforms.uDrift.value = -e * 1.5;

    renderer.render(scene, camera);
  }

  return {
    frame,
    setPaused(v) { paused = v; },
    dispose() { renderer.dispose(); pmrem.dispose(); },
  };
}

/* ---------- Boot ---------- */

const stage = $('#stage');
const motionBtn = $('.motion-toggle');
let scene3d = null;
let needsFrame = true;

function tick() {
  const t = storyT();
  updateNav(t);
  if (scene3d) {
    const inStory = storySections[4].getBoundingClientRect().bottom > innerHeight * 0.15;
    stage.classList.toggle('off', !inStory);
    stage.style.opacity = inStory ? String(1 - smooth(4.75, 5, t)) : '';
    motionBtn.hidden = !inStory;
    if (inStory && !document.hidden) scene3d.frame(t);
  }
  needsFrame = true;
}

function loop() {
  tick();
  requestAnimationFrame(loop);
}

async function start3D() {
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 && innerWidth < 700;
  if (reduceMotion || lowPower || !canWebGL()) return;
  try {
    const T = await import('three');
    root.classList.add('has-3d');
    scene3d = await createScene(T);
    motionBtn.addEventListener('click', () => {
      const on = motionBtn.getAttribute('aria-pressed') !== 'true';
      motionBtn.setAttribute('aria-pressed', String(on));
      motionBtn.textContent = on ? 'Play scent' : 'Pause scent';
      scene3d.setPaused(on);
    });
  } catch (err) {
    console.warn('3D unavailable, showing the still layout', err);
    root.classList.remove('has-3d');
    scene3d = null;
  }
}

function startMotion() {
  const gsap = window.gsap;
  if (!gsap || reduceMotion) return;
  gsap.registerPlugin(window.ScrollTrigger);
  gsap.from('.hero-copy > *', { y: 28, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08 });
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    [['.dp1', -40], ['.dp2', -110], ['.dp3', -180]].forEach(([sel, y]) => {
      gsap.fromTo(sel, { y: -y / 2 }, { y, ease: 'none', scrollTrigger: { trigger: '.studio-depth', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
  });
}

async function boot() {
  layoutDeck();
  updateNav(storyT());
  startMotion();
  await start3D();
  window.ScrollTrigger?.refresh();
  if (!scene3d) {
    addEventListener('scroll', () => { if (needsFrame) { needsFrame = false; requestAnimationFrame(tick); } }, { passive: true });
    return;
  }
  loop();
}

boot();
