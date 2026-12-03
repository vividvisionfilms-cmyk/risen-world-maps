/* RISEN WORLD MAPS — the shared map system for the RISEN games (master copy: Vivid Games/RISEN/5 Docs/RISEN WORLD MAPS · 9180 + 8080/)
   Two time periods are the foundation the stories build on:
     · 9180 — the Earth globe and the Mid City Realm map (where RISEN 8080 Part One and Mystery of the Ring City happen)
     · 8080 — the Seven Kingdoms: floating colonies over the cracked Earth
   Event pins come from pins.js (window.RISEN_PINS); a game says who it is with window.RISEN_MAPS_HOST (see the end of this file).
   Build 1.34: the planets with their zodiac signs (number, glyph, element), the zodiac wheel, the zodiac trinity (wave / grid / current) on 8080,
   and the same solar system on 9180, cut off from its networks (the sun the same as 8080's since Build 1.35); the Tower World model on the 9180 globe (1.35). F cycles Earth → Sun → Solar system.
   Build 1.33: the Sun and the solar clock (day/night + shortened seasons) on the 8080 Seven Kingdoms view — the start of the solar system.
   History: RISEN 8080 Build 1.29 (maps) and 1.30 (seven kingdoms); generalised in 1.31; 1.32 adds detail to the 8080 Seven Kingdoms (crystal clusters, hanging shards,
   light beams, orbit rings, emblem labels, lava veins, jagged mountains) — same shapes, sizes and rotation.
   ---- original notes ----
   RISEN 8080 — Build 1.29 · THE MAPS
   World design only (from Mystery of the Ring City's map art), not its story.
   1) OPENING MAP FLIGHT: under the narrator lines a globe of Earth 9180 turns to the Mid City Realm, closes in,
      then dissolves into the realm map and pushes in on where Level 1 starts (the red-rock outskirts).
   2) MAP SCREEN: Tab (or the controller's touchpad / Create button) opens it. Two views: GLOBE (drag or arrows to turn)
      and REALM (the RISEN 8080 world map with a YOU ARE HERE pin for the current part of the story). Q/E or L1/R1 switch,
      Tab / Esc / ○ close. The game pauses while it is open.
   The globe is a new design (made up for 1.29): one continent is the Mid City Realm with the white mountain and the
   Sky Ring; the rest of the planet is half green, half burned — "an energy that would change our whole ecosystem".
   Pin spots on the realm map are a first guess and are listed in PLACES below so they are easy to move. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  // where each part of the story sits on the realm map (fractions of the map image: x right, y down)
  const PLACES = {
    badlands: { x: 0.80, y: 0.57, name: 'Red-rock badlands · south-east outskirts', lvl: 'LEVEL 1' },
    museum: { x: 0.86, y: 0.52, name: 'The Forbidden Museum · in the sunken ruins', lvl: 'LEVEL 1' },
    sky: { x: 0.62, y: 0.16, name: 'Above the Sky Ring · the Burn Boot chase', lvl: 'LEVEL 1' },
    outskirts: { x: 0.40, y: 0.20, name: 'Mid-City outskirts', lvl: 'LEVEL 1' },
    flat: { x: 0.17, y: 0.25, name: 'Treeline Flats · western forest', lvl: 'LEVEL 1' },
  };
  const BEAT_PLACE = { narrator: 'badlands', title: 'badlands', landing: 'badlands', badlands: 'badlands', separator: 'badlands', probe: 'badlands',
    ruins: 'museum', gallery: 'museum', hall: 'museum', nova: 'museum', hologram: 'museum', ambush: 'museum', pinned: 'museum', fight: 'museum', escape: 'museum',
    chase: 'sky', rooftop: 'sky', house: 'outskirts', flat: 'flat', end: 'flat' };
  // ---- the host game: RISEN 8080 by default; another game (Mystery of the Ring City) sets window.RISEN_MAPS_HOST before or after loading this file
  const R8080_HOST = {
    game: '8080',
    place() { const S = window.R8080 && R8080.S; const k = BEAT_PLACE[(S && S.beat) || 'badlands'] || 'badlands'; return PLACES[k]; },
    blocked() { const S = window.R8080 && R8080.S; return !!(S && S.lab); },
    pause() { const S = window.R8080 && R8080.S; const was = S ? !!S.paused : false; if (S) S.paused = true; return () => { if (S) S.paused = was; }; },
    titleAnchor() { return document.getElementById('polybtn') || document.getElementById('start'); },
    opening: true,
  };
  const HOST = () => Object.assign({}, R8080_HOST, window.RISEN_MAPS_HOST || {});
  const PIN_COL = { story: '#ff4a3a', event: '#ffc23a', 'open-world': '#5aff8a', kingdom: '#c69bff', note: '#9ad8ff' };
  const pinsFor = (era) => { const all = (window.RISEN_PINS && window.RISEN_PINS[era]) || [], g = HOST().game; return g === 'all' ? all : all.filter(p => !p.games || p.games.includes('all') || p.games.includes(g)); };
  // the realm on the globe (texture u, v)
  const REALM = { u: 0.5, v: 0.36 };

  // ---------- THE SOLAR CLOCK (Build 1.33) ----------
  // Re-engineered from the Ring City 3D lighting clock (lighting.js): 1 real second = 1 game minute, so a full day lasts 24 real minutes,
  // with the same phase names. Seasons are shortened for the game: one year is YEAR_DAYS game days (24 → a solstice every 12 days,
  // about 4.8 real hours apart). The axial tilt swings the sun 23.4° north and south across the year. Change the numbers here.
  const SOLAR = { MINUTES_PER_REAL_SECOND: 1, YEAR_DAYS: 24, TILT: 23.4 * Math.PI / 180, START_HOUR: 7.5, START_DAY: 1 };
  const PHASES = [[0, 'LATE NIGHT'], [5, 'DAWN'], [7, 'MORNING'], [11, 'MIDDAY'], [14, 'AFTERNOON'], [17, 'EVENING'], [20, 'NIGHT']];
  const CLOCK = window.RISEN_CLOCK = window.RISEN_CLOCK || {
    hours: SOLAR.START_HOUR, day: SOLAR.START_DAY,
    tick(dt) { this.hours += dt * SOLAR.MINUTES_PER_REAL_SECOND / 60; while (this.hours >= 24) { this.hours -= 24; this.day++; } },
    phase() { let n = PHASES[0][1]; for (const [h, name] of PHASES) if (this.hours >= h) n = name; return n; },
    clock() { const m = Math.floor(this.hours * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
    yearFrac() { return (((this.day - 1) + this.hours / 24) % SOLAR.YEAR_DAYS) / SOLAR.YEAR_DAYS; },
    declination() { return SOLAR.TILT * Math.sin(this.yearFrac() * Math.PI * 2); },   // 0 = spring equinox, 0.25 = summer solstice
    season() { const f = this.yearFrac(); return f < 0.125 || f >= 0.875 ? 'SPRING EQUINOX' : f < 0.375 ? 'SUMMER SOLSTICE' : f < 0.625 ? 'AUTUMN EQUINOX' : 'WINTER SOLSTICE'; },
    label() { return 'DAY ' + this.day + ' · ' + this.phase() + ' ' + this.clock() + ' · ' + this.season().split(' ')[0]; },
  };
  let amb = null, keyL = null, pivot9 = null, sys9 = null, sys9At = 0;
  // Build 1.35b: phones get lighter textures, a lower pixel ratio, and the heavy parts built after the first frame
  const LITE = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
  const mapFail = why => { window.RISEN_MAPS_STATUS = why; try { window.dispatchEvent(new CustomEvent('risenmaps:fail', { detail: why })); } catch (e) {} };
  let THREE = null, ren = null, scene = null, cam = null, tilt = null, globe = null, clouds = null, glow = null, ringMark = null, canvas = null, raf = 0;
  let mode = null, spin = { y: 0, x: 0, vy: 0.05, dist: 3.4 }, target = null;

  // ---------- globe texture (procedural) ----------
  function makeNoise(seed) {
    const P = new Uint8Array(512); let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const p = []; for (let i = 0; i < 256; i++) p[i] = i; for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) P[i] = p[i & 255]; const G = []; for (let i = 0; i < 256; i++) G.push(r() * 2 - 1);
    const f = t => t * t * (3 - 2 * t);
    const n2 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const h = (a, b) => G[P[(P[(a & 255)] + (b & 255)) & 511]];
      const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1), u = f(xf), v = f(yf); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
    return (x, y, oct) => { let t = 0, a = 1, fr = 1, n = 0; for (let i = 0; i < (oct || 5); i++) { t += n2(x * fr, y * fr) * a; n += a; a *= 0.5; fr *= 2; } return t / n; };
  }
  function globeTexture() {
    const W = LITE ? 512 : 1024, H = W / 2, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); if (!x || !x.createImageData) return null;
    const N = makeNoise(9180), N2 = makeNoise(8080), img = x.createImageData(W, H), d = img.data;
    const blobs = [[0.5, 0.37, 0.13, 0.16, 1], [0.17, 0.3, 0.1, 0.14, 0.7], [0.82, 0.27, 0.11, 0.12, 0.6], [0.72, 0.66, 0.09, 0.12, 0.8], [0.3, 0.7, 0.1, 0.1, 0.6], [0.95, 0.55, 0.06, 0.1, 0.5], [0.05, 0.6, 0.05, 0.08, 0.5]];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const u = i / W, v = j / H, lat = (0.5 - v) * Math.PI;
      const sx = Math.cos(lat) * Math.cos(u * TAU), sy = Math.sin(lat), sz = Math.cos(lat) * Math.sin(u * TAU);   // seamless noise on the sphere
      let land = -0.55; for (const [bu, bv, ru, rv, k] of blobs) { let du = Math.abs(u - bu); du = Math.min(du, 1 - du); const e = (du / ru) ** 2 + ((v - bv) / rv) ** 2; land = Math.max(land, k * (1 - e)); }
      land += N(sx * 3 + 7, sy * 3 + sz * 2, 5) * 0.75;
      const burn = N2(sx * 2.2 + 3, sy * 2.2 - sz * 1.7, 4);   // the burned half of the world
      let r, g, b;
      if (land < 0) { const deep = Math.min(1, -land * 2.2); r = 18 + 20 * (1 - deep); g = 60 + 50 * (1 - deep); b = 120 + 60 * (1 - deep); }
      else if (land < 0.05) { r = 196; g = 178; b = 128; }
      else {
        const h = N(sx * 9, sy * 9 + sz * 5, 4);
        r = 52 + h * 30; g = 104 + h * 40; b = 48 + h * 16;   // forest green
        if (h > 0.25) { r = 112; g = 116; b = 104; }        // high ground
        if (burn > 0.12) { const t = Math.min(1, (burn - 0.12) * 4); r = r + (150 - r) * t; g = g + (66 - g) * t; b = b + (38 - b) * t; }   // rust badlands
        if (burn > 0.32) { r = 90; g = 82; b = 80; }        // ash
      }
      if (Math.abs(lat) > 1.32) { r = 236; g = 242; b = 246; }   // ice caps
      const k = (j * W + i) * 4; d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    // the Mid City Realm: the white mountain, the Sky Ring, red rocks to the south-east, the forest to the west
    const RX = REALM.u * W, RY = REALM.v * H;
    x.fillStyle = 'rgba(52,108,50,0.85)'; x.beginPath(); x.ellipse(RX, RY + 8, 70, 46, 0, 0, TAU); x.fill();
    x.fillStyle = 'rgba(160,70,36,0.9)'; x.beginPath(); x.ellipse(RX + 38, RY + 30, 22, 14, 0.4, 0, TAU); x.fill();
    // (Build 1.35: the painted mountain and Sky Ring are gone; the Tower World model stands here)
    // energy veins over the land
    let s = 5; const rr = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let n = 0; n < 60; n++) { let px = rr() * W, py = H * (0.15 + rr() * 0.7); x.strokeStyle = ['rgba(110,240,255,0.35)', 'rgba(120,255,150,0.3)', 'rgba(255,90,70,0.3)'][n % 3]; x.lineWidth = 1 + rr(); x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 14; k++) { px += (rr() - 0.5) * 34; py += (rr() - 0.5) * 18; x.lineTo(px, py); } x.stroke(); }
    const t = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function cloudTexture() {
    const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); if (!x || !x.createImageData) return null;
    const N = makeNoise(42), img = x.createImageData(W, H), d = img.data;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = i / W, lat = (0.5 - j / H) * Math.PI; const sx = Math.cos(lat) * Math.cos(u * TAU), sy = Math.sin(lat), sz = Math.cos(lat) * Math.sin(u * TAU);
      const n = N(sx * 4 + 1, sy * 4 + sz * 3, 5); const a = Math.max(0, Math.min(1, (n - 0.05) * 3)); const k = (j * W + i) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = a * 200; }
    x.putImageData(img, 0, 0); return new THREE.CanvasTexture(c);
  }
  function setup() {
    if (ren) return true; THREE = window.THREE; if (!THREE) return false;
    canvas = document.createElement('canvas'); canvas.id = 'r8map3d'; Object.assign(canvas.style, { touchAction: 'none', position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '14', display: 'none', pointerEvents: 'none' });
    document.body.appendChild(canvas);
    try { ren = new THREE.WebGLRenderer({ canvas, antialias: !LITE, alpha: true, powerPreference: 'low-power' }); } catch (e) { ren = null; mapFail('no-webgl'); return false; }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); mapFail('context-lost'); }, false);
    ren.setPixelRatio(Math.min(LITE ? 1.5 : 2, window.devicePixelRatio || 1)); if (THREE.SRGBColorSpace) ren.outputColorSpace = THREE.SRGBColorSpace;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(35, 1, 0.1, 220); cam.position.set(0, 0, 3.4);
    amb = new THREE.AmbientLight(0x8899bb, 0.6); scene.add(amb); const sun = keyL = new THREE.DirectionalLight(0xfff2dd, 2.4); sun.position.set(3, 1.5, 4); scene.add(sun);
    tilt = new THREE.Group(); scene.add(tilt);
    pivot9 = new THREE.Group(); tilt.add(pivot9); sys9At = performance.now() + (LITE ? 1800 : 80);   /* 1.35b: the 9180 solar system is built a moment after the first frame */   // Build 1.34: the 9180 solar system, dead and cut off
    globe = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshStandardMaterial({ map: globeTexture(), roughness: 0.85, metalness: 0.05 })); tilt.add(globe);
    clouds = new THREE.Mesh(new THREE.SphereGeometry(1.015, 64, 48), new THREE.MeshStandardMaterial({ map: cloudTexture(), transparent: true, depthWrite: false, roughness: 1 })); tilt.add(clouds);
    glow = new THREE.Mesh(new THREE.SphereGeometry(1.08, 48, 32), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'varying vec3 vN; void main(){ float i = pow(0.75 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(0.35,0.65,1.0,1.0) * i; }' })); scene.add(glow);
    // a pulsing marker on the realm
    ringMark = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 8, 32), new THREE.MeshBasicMaterial({ color: 0xc69bff })); globe.add(ringMark);
    { const lat = (0.5 - REALM.v) * Math.PI, phi = REALM.u * TAU, th = Math.PI / 2 - lat; const p = new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)).multiplyScalar(1.01);
      ringMark.position.copy(p); ringMark.lookAt(p.clone().multiplyScalar(2)); ringMark.visible = false;   // Build 1.35: the Tower World model stands here now
      setTimeout(() => { try { towerWorld = buildTowerWorld(); towerWorld.position.copy(p).multiplyScalar(0.995 / 1.01); towerWorld.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize()); globe.add(towerWorld); towerTribes.push(towerWorld);
        TRIBES_9180.forEach((TR, k) => setTimeout(() => { try { const t = buildTowerWorld(TR), lat = (0.5 - TR.v) * Math.PI, phi = TR.u * TAU, th = Math.PI / 2 - lat, q = new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
          t.position.copy(q).multiplyScalar(0.993); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q); t.rotateY(TR.spin || 0); globe.add(t); towerTribes.push(t); } catch (e) { console.error(e); } }, (k + 1) * (LITE ? 260 : 40)));
      } catch (e) { console.error(e); } }, LITE ? 700 : 50); }   // 1.35b: after the first frame
    // stars
    { const g = new THREE.BufferGeometry(), n = 900, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(30 + Math.random() * 20); a.set([v.x, v.y, v.z], i * 3); }
      g.setAttribute('position', new THREE.BufferAttribute(a, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.08 }))); }
    window.addEventListener('resize', size); size(); return true;
  }
  // ---------- THE TOWER WORLD (Build 1.35) ----------
  // A model of the Ring City 3D Tower World, set on the 9180 globe where the Mid City Realm is. Proportions follow world.js
  // (rim 23.2 km = 1): the upper landmass is a floating disc held up by THE TOWER over the round Lower City; on top, from the
  // middle out — the white mountain with the Mountain Ring City round its foot and the Sky Ring above, the island sea, Mid City's
  // walled ring on the shore, the forests, the jungle ring with the four mech temples, the red-rock badlands to the south-east,
  // and the eight Outer Ring cities (the tower tribes) near the rim.
  const TW_SCALE = 0.15; let towerWorld = null; const towerTribes = [];
  // Build 1.36: the six other tower tribes of 9180, one on each other land mass. Only three tribes remain in this period — the Mid City
  // Tower World and two more; the other four were destroyed in the war. Names are placeholders (TOWER TRIBE II–VII) until Shore names them.
  const TRIBES_9180 = [
    { name: 'TOWER TRIBE II', u: 0.17, v: 0.30, spin: 0.8 }, { name: 'TOWER TRIBE III', u: 0.82, v: 0.27, spin: 2.1 },
    { name: 'TOWER TRIBE IV', u: 0.72, v: 0.66, ruined: true, spin: 1.3 }, { name: 'TOWER TRIBE V', u: 0.30, v: 0.70, ruined: true, spin: 4.0 },
    { name: 'TOWER TRIBE VI', u: 0.955, v: 0.55, ruined: true, spin: 2.9 }, { name: 'TOWER TRIBE VII', u: 0.05, v: 0.62, ruined: true, spin: 5.2 },
  ];
  const TW_TEX = {};
  function twTex(ruined) { const k = ruined ? 'r' : 'n'; if (!(k in TW_TEX)) TW_TEX[k] = twTopTexture(ruined); return TW_TEX[k]; }
  function twTopTexture(ruined) {
    const W = LITE ? 512 : 1024, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'); if (!x || !x.createImageData) return null;
    const N = makeNoise(2320), img = x.createImageData(W, W), d = img.data, H = W / 2;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      const px = (i - H) / H, pz = (j - H) / H, r = Math.hypot(px, pz), a = Math.atan2(pz, px), n = N(px * 6 + 3, pz * 6 - 2, 4), n2 = N(px * 22, pz * 22, 3);
      let R = 0, G = 0, B = 0;
      if (r > 1) { const k = (j * W + i) * 4; d[k + 3] = 0; continue; }
      if (r < 0.255) { R = 70 + n * 30; G = 130 + n * 40; B = 60 + n * 20; if (r > 0.235) { R = 206; G = 190; B = 140; } }              // the central island (beach round it)
      else if (r < 0.505) { const sh = Math.max(0, 1 - Math.min(Math.abs(r - 0.255), Math.abs(r - 0.505)) / 0.05); R = 20 + sh * 40; G = 80 + sh * 70; B = 140 + sh * 50; }   // the island sea
      else if (r < 0.54) { R = 150 + n2 * 30; G = 146 + n2 * 28; B = 138 + n2 * 24; }                                              // Mid City
      else { const jg = Math.max(0, Math.min(1, (r - 0.62) / 0.04)) * (1 - Math.max(0, Math.min(1, (r - 0.84) / 0.03)));
        R = 56 + n * 26 - jg * 26; G = 112 + n * 34 - jg * 30; B = 50 + n * 14 - jg * 14;                                       // forests, darker in the jungle ring
        const sw = N(px * 9 - 5, pz * 9 + 4, 3); if (jg > 0.5 && sw > 0.28) { R = 52; G = 64; B = 40; }                         // swamps
        const da = Math.atan2(Math.sin(a - 0.75), Math.cos(a - 0.75)); if (Math.abs(da) < 0.42 && r > 0.6 && r < 0.97) { const t = Math.min(1, (0.42 - Math.abs(da)) * 6) * Math.min(1, (0.97 - r) * 14); R += (168 - R) * t; G += (78 - G) * t; B += (40 - B) * t; }   // the red-rock badlands, south-east
        if (r > 0.955) { R = 120 + n2 * 30; G = 100 + n2 * 24; B = 80 + n2 * 20; } }                                              // the rim
      const k = (j * W + i) * 4; d[k] = R; d[k + 1] = G; d[k + 2] = B; d[k + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    x.strokeStyle = 'rgba(214,196,150,.85)'; x.lineWidth = 3;   // the roads out of Mid City's gates to the temples and the outer cities
    for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4; x.beginPath(); x.moveTo(H + Math.cos(a) * H * 0.54, H + Math.sin(a) * H * 0.54); x.lineTo(H + Math.cos(a) * H * 0.93, H + Math.sin(a) * H * 0.93); x.stroke(); }
    x.strokeStyle = 'rgba(214,196,150,.7)'; x.lineWidth = 2; x.beginPath(); x.arc(H, H, H * 0.522, 0, TAU); x.stroke();          // Mid City's ring road
    x.fillStyle = 'rgba(40,40,46,.55)'; for (let q = 0; q < 900; q++) { const a = Math.random() * TAU, r = 0.508 + Math.random() * 0.028; x.fillRect(H + Math.cos(a) * r * H - 2, H + Math.sin(a) * r * H - 2, 4, 4); }   // city blocks
    let s = 77; const rr = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let q = 0; q < 14; q++) { const a = rr() * TAU, r = 0.3 + rr() * 0.17, w = 8 + rr() * 16; x.fillStyle = '#cfc09a'; x.beginPath(); x.ellipse(H + Math.cos(a) * r * H, H + Math.sin(a) * r * H, w + 2, w * 0.7 + 2, a, 0, TAU); x.fill(); x.fillStyle = '#4f8f44'; x.beginPath(); x.ellipse(H + Math.cos(a) * r * H, H + Math.sin(a) * r * H, w, w * 0.7, a, 0, TAU); x.fill(); }   // the islands
    if (ruined) {   // Build 1.36: scorched by the war — ash, burn scars, cracks, a dried, muddy sea
      x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(150,138,128)'; x.fillRect(0, 0, W, W); x.globalCompositeOperation = 'source-over';
      for (let q = 0; q < 46; q++) { const a = rr() * TAU, r = rr() * 0.95, R2 = W * (0.03 + rr() * 0.09), cx = H + Math.cos(a) * r * H, cy = H + Math.sin(a) * r * H; const g = x.createRadialGradient(cx, cy, 0, cx, cy, R2); g.addColorStop(0, 'rgba(18,14,12,.85)'); g.addColorStop(0.6, 'rgba(60,44,34,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R2, 0, TAU); x.fill(); }
      x.strokeStyle = 'rgba(12,8,6,.9)'; x.lineWidth = W / 300; for (let q = 0; q < 26; q++) { let px = H + (rr() - 0.5) * W * 0.9, py = H + (rr() - 0.5) * W * 0.9; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 9; k++) { px += (rr() - 0.5) * W * 0.08; py += (rr() - 0.5) * W * 0.08; x.lineTo(px, py); } x.stroke(); }
      x.fillStyle = 'rgba(255,90,30,.5)'; for (let q = 0; q < 40; q++) { const a = rr() * TAU, r = rr() * 0.9; x.fillRect(H + Math.cos(a) * r * H, H + Math.sin(a) * r * H, W / 260, W / 260); }   // embers
    }
    const t = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function stripeTex(base, lit, rows) {   // tower / building walls: dark panels with rows of lit windows
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); if (!x || !x.fillRect) return null;
    x.fillStyle = base; x.fillRect(0, 0, 64, 256); for (let r = 0; r < rows; r++) for (let q = 0; q < 8; q++) if (Math.random() < 0.7) { x.fillStyle = lit; x.globalAlpha = 0.5 + Math.random() * 0.5; x.fillRect(q * 8 + 2, r * (256 / rows) + 3, 4, 256 / rows * 0.35); }
    x.globalAlpha = 1; const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  // opts: { name, ruined } — no opts = THE Tower World of the Mid City Realm; with a name = another tower tribe (Build 1.36)
  function buildTowerWorld(opts) {
    opts = opts || {}; const RU = !!opts.ruined, OTHER = !!opts.name, GAP = 1.1;   // the ruins lost a wedge of their land in the war
    const inGap = (x, z) => RU && ((Math.atan2(x, z) + TAU) % TAU) > TAU - GAP;
    const T = new THREE.Group(); T.name = OTHER ? 'tower-tribe-' + opts.name : 'tower-world-9180'; const labels = [], glows = [], lows = [], smokes = [];
    const std = (col, o) => new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.85, metalness: 0.05 }, o || {}));
    const DY = 0.72, TH = 0.05;   // the disc's underside height above the ground, its thickness
    // THE TOWER: the shaft that holds the upper world up, with lit window bands and four buttresses
    const towerTex = stripeTex('#22232c', '#ffd890', 40); if (towerTex) towerTex.repeat.set(6, 1);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, DY, 32), std(0xffffff, { map: towerTex, metalness: 0.5, roughness: 0.5, emissive: 0x302010, emissiveMap: towerTex, emissiveIntensity: 0.9 })); shaft.position.y = DY / 2; T.add(shaft); lows.push(shaft);
    for (let q = 0; q < 4; q++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.025, DY * 0.5, 0.09), std(0x3a3c48, { metalness: 0.4 })); const a = q * Math.PI / 2 + Math.PI / 4; b.position.set(Math.cos(a) * 0.12, DY * 0.25, Math.sin(a) * 0.12); b.rotation.y = -a; T.add(b); lows.push(b); }
    // the hanging rock under the disc (layered strata) the tower runs up into
    { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); let tex = null;
      if (x && x.fillRect) { for (let r = 0; r < 256; r += 8) { const v = 70 + Math.random() * 50; x.fillStyle = 'rgb(' + (v + 30 | 0) + ',' + (v + 10 | 0) + ',' + (v - 10 | 0) + ')'; x.fillRect(0, r, 64, 8); } tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(10, 1); }
      const g = RU ? new THREE.ConeGeometry(1, 0.42, 72, 6, true, Math.PI + GAP, TAU - GAP) : new THREE.ConeGeometry(1, 0.42, 72, 6, true); const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y < 0.2) { const f = 1 + (Math.random() - 0.5) * 0.12; pa.setX(i, pa.getX(i) * f); pa.setZ(i, pa.getZ(i) * f); } } g.computeVertexNormals();
      const under = new THREE.Mesh(g, std(0xffffff, { map: tex, side: THREE.DoubleSide, roughness: 1 })); under.rotation.x = Math.PI; under.position.y = DY - 0.21; T.add(under); }
    // the upper landmass
    const disc = new THREE.Mesh(RU ? new THREE.CylinderGeometry(1, 0.99, TH, 128, 1, false, 0, TAU - GAP) : new THREE.CylinderGeometry(1, 0.99, TH, 128), [std(0x6a5440, { roughness: 1 }), std(0xffffff, { map: twTex(RU) }), std(0x4a3a2c)]); disc.position.y = DY + TH / 2; T.add(disc);
    const TOP = DY + TH;
    const sea = new THREE.Mesh(RU ? new THREE.RingGeometry(0.255, 0.505, 96, 1, 3 * Math.PI / 2, TAU - GAP) : new THREE.RingGeometry(0.255, 0.505, 96), new THREE.MeshStandardMaterial({ color: RU ? 0x4a5a50 :0x3a8ad0, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.55 })); sea.rotation.x = -Math.PI / 2; sea.position.y = TOP + 0.002; T.add(sea);
    // the central island: the white mountain, the Mountain Ring City round its foot, the Sky Ring above
    { const g = new THREE.ConeGeometry(0.15, 0.34, 40, 8); const pa = g.attributes.position, cols = []; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y < 0.16) { const f = 1 + (Math.random() - 0.5) * 0.22; pa.setX(i, pa.getX(i) * f); pa.setZ(i, pa.getZ(i) * f); } const w = (y + 0.17) / 0.34; cols.push(0.55 + w * 0.43, 0.56 + w * 0.42, 0.6 + w * 0.39); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, std(0xffffff, { vertexColors: true, flatShading: true })); m.position.y = TOP + 0.17; T.add(m);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.026, 10, 96), std(0xd8d2c4)); ring.rotation.x = Math.PI / 2; ring.scale.z = 0.6; ring.position.y = TOP + 0.01; T.add(ring);
      const sky = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.006, 8, 96), new THREE.MeshBasicMaterial({ color: 0xc69bff })); sky.rotation.x = Math.PI / 2; sky.position.y = TOP + 0.16; T.add(sky); glows.push(sky); }
    // instanced buildings: the Mountain Ring City, Mid City, the Lower City, island villages
    const dummy = new THREE.Object3D();
    function blocks(n, place, mat) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, n); for (let i = 0; i < n; i++) { place(i, dummy); if (RU && dummy.position.y > 0.1) { if (inGap(dummy.position.x, dummy.position.z)) dummy.scale.set(0, 0, 0); else { const h = dummy.scale.y, base = dummy.position.y - h / 2, k = 0.18 + Math.random() * 0.45; dummy.scale.y = h * k; dummy.position.y = base + h * k / 2; dummy.rotation.z = (Math.random() - 0.5) * 0.5; } } dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); } T.add(im); return im; }   // ruins: broken, leaning stubs
    const cityMat = std(0xffffff, { map: stripeTex('#b8b0a2', '#ffe6a8', 10), emissive: 0x201810, roughness: 0.7 });
    blocks(140, (i, o) => { const a = i / 140 * TAU, r = 0.18 + Math.random() * 0.03, h = 0.008 + Math.random() * 0.022; o.position.set(Math.cos(a) * r, TOP + 0.02 + h / 2, Math.sin(a) * r); o.scale.set(0.009, h, 0.009); o.rotation.set(0, -a, 0); }, cityMat);
    blocks(420, (i, o) => { const a = Math.random() * TAU, r = 0.509 + Math.random() * 0.026, h = 0.006 + Math.random() ** 2 * 0.035; o.position.set(Math.cos(a) * r, TOP + h / 2, Math.sin(a) * r); o.scale.set(0.007, h, 0.007); o.rotation.set(0, -a, 0); }, cityMat);
    const lowMat = std(0xffffff, { map: stripeTex('#3a3640', '#ffb860', 12), emissive: RU ? 0x000000 : 0x402410, emissiveIntensity: 1.2 });
    lows.push(blocks(360, (i, o) => { const a = Math.random() * TAU, r = 0.15 + Math.random() * 0.33, h = 0.006 + Math.random() * 0.028; o.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r); o.scale.set(0.012, h, 0.012); o.rotation.set(0, -a, 0); }, lowMat));
    { const base = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.5, 64), std(0x4a4650, { side: THREE.DoubleSide })); base.rotation.x = -Math.PI / 2; base.position.y = 0.002; T.add(base); lows.push(base);
      const lg = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.48, 64), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); lg.rotation.x = -Math.PI / 2; lg.position.y = 0.04; T.add(lg); lows.push(lg); if (RU) lg.visible = false; }
    // Mid City's wall, with gate towers
    { const wall = new THREE.Mesh(RU ? new THREE.CylinderGeometry(0.542, 0.542, 0.022, 160, 1, true, 0, TAU - GAP) : new THREE.CylinderGeometry(0.542, 0.542, 0.022, 160, 1, true), std(0xd0c6ae, { side: THREE.DoubleSide })); wall.position.y = TOP + 0.011; T.add(wall);
      for (let q = 0; q < 16; q++) { const a = q * TAU / 16, g = new THREE.Mesh(new THREE.BoxGeometry(0.014, q % 2 ? 0.03 : 0.045, 0.014), std(0xe0d6be)); g.position.set(Math.cos(a) * 0.542, TOP + (q % 2 ? 0.015 : 0.0225), Math.sin(a) * 0.542); if (RU && (inGap(g.position.x, g.position.z) || q % 3 === 0)) continue; T.add(g); } }
    // the island villages
    blocks(40, (i, o) => { const a = (i % 14) / 14 * TAU + 0.2, r = 0.33 + ((i * 37) % 13) / 13 * 0.14; o.position.set(Math.cos(a) * r, TOP + 0.006, Math.sin(a) * r); o.scale.set(0.008, 0.01, 0.008); }, cityMat);
    // forest tufts over the outer lands
    { const im = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 2.4, 6), std(RU ? 0x3a3428 : 0x2f6a30, { flatShading: true }), 700); let n = 0;
      for (let i = 0; i < 2000 && n < 700; i++) { const a = Math.random() * TAU, r = 0.56 + Math.random() * 0.39; const da = Math.atan2(Math.sin(a - 0.75), Math.cos(a - 0.75)); if (Math.abs(da) < 0.45 && r > 0.6) continue; if (Math.abs(r - 0.767) < 0.04 && [0, Math.PI / 2, Math.PI, -Math.PI / 2].some(t => Math.abs(Math.atan2(Math.sin(a - t), Math.cos(a - t))) < 0.08)) continue;
        if (inGap(Math.cos(a) * r, Math.sin(a) * r) || (RU && Math.random() < 0.5)) continue; const s2 = 0.006 + Math.random() * 0.006 + (r > 0.62 && r < 0.86 ? 0.004 : 0); dummy.position.set(Math.cos(a) * r, TOP + s2 * 1.2, Math.sin(a) * r); dummy.scale.set(s2, s2, s2); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); im.setMatrixAt(n++, dummy.matrix); }
      im.count = n; T.add(im); }
    // the red rocks (south-east)
    for (let q = 0; q < 26; q++) { const a = 0.75 + (Math.random() - 0.5) * 0.7, r = 0.63 + Math.random() * 0.3, h = 0.01 + Math.random() * 0.03; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.012, h, 5), std(0xa8502a, { flatShading: true })); m.position.set(Math.cos(a) * r, TOP + h / 2, Math.sin(a) * r); if (!inGap(m.position.x, m.position.z)) T.add(m); }
    // the four mech temples in the jungle ring (from world.js: Frost Stag east, Iron Dragon, Verdant Wolf, Earth Bear)
    const TEMPLES_TW = [['TEMPLE OF THE FROST STAG', 0, 0xbfe8ff, '#9ad8ff'], ['TEMPLE OF THE IRON DRAGON', -Math.PI / 2, 0xff5a3a, '#ff8a6a'], ['TEMPLE OF THE VERDANT WOLF', Math.PI / 2, 0x5aff8a, '#7aff9a'], ['TEMPLE OF THE EARTH BEAR', Math.PI, 0xd0a060, '#e0b070']];
    for (const [nm, a, col, css] of TEMPLES_TW) { const g = new THREE.Group(); g.position.set(Math.cos(a) * 0.767, TOP, Math.sin(a) * 0.767);
      [0.05, 0.036, 0.022].forEach((w, k) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, w), std(0x8a8678)); b.position.y = 0.006 + k * 0.012; g.add(b); });
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.009), new THREE.MeshBasicMaterial({ color: col })); core.position.y = 0.05; g.add(core); glows.push(core);
      if (!OTHER) { const lb = label([[nm, 22, css]], css, 420, 44, 0.34); lb.position.set(0, 0.1, 0); g.add(lb); labels.push(lb); } if (RU) core.visible = false; if (!inGap(g.position.x, g.position.z)) T.add(g); }
    // the eight Outer Ring cities near the rim: the tower tribes
    const tribeMat = std(0xffffff, { map: stripeTex('#2a2c36', '#9ad8ff', 30), emissive: 0x0a1420, metalness: 0.4, roughness: 0.5 });
    for (let c8 = 0; c8 < 8; c8++) { const a0 = c8 * TAU / 8 + TAU / 16;
      blocks(11, (i, o) => { const a = a0 + (Math.random() - 0.5) * 0.14, r = 0.9 + Math.random() * 0.05, h = i === 0 ? 0.16 : 0.04 + Math.random() * 0.09; o.position.set(Math.cos(a) * r, TOP + h / 2, Math.sin(a) * r); o.scale.set(i === 0 ? 0.016 : 0.01, h, i === 0 ? 0.016 : 0.01); o.rotation.set(0, Math.random() * 3, 0); }, tribeMat);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9ad8ff })); beacon.position.set(Math.cos(a0) * 0.925, TOP + 0.175, Math.sin(a0) * 0.925); if (!RU) { T.add(beacon); glows.push(beacon); } }
    // Build 1.36: the ruins — the upper land sags and tilts on a broken tower, a wedge of it lies on the ground, smoke still rises
    if (RU) {
      const up = new THREE.Group(); [...T.children].forEach(ch => { if (!lows.includes(ch)) up.add(ch); }); T.add(up);
      up.traverse(o => { if (o.material && !Array.isArray(o.material) && o.material.color && o.material.type !== 'MeshBasicMaterial') { o.material = o.material.clone(); o.material.color.multiplyScalar(0.62); if (o.material.emissive) o.material.emissive.setHex(0); } });
      up.rotation.set(-0.12, 0, 0.17); up.position.y = -0.2;
      for (const sky of glows.splice(0)) sky.visible = false;
      shaft.scale.y = 0.72; shaft.position.y = DY * 0.36; shaft.material = shaft.material.clone(); shaft.material.emissive.setHex(0x120804);
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.3, 16), shaft.material); stump.rotation.set(0, 0.6, Math.PI / 2 - 0.15); stump.position.set(0.42, 0.04, 0.3); T.add(stump);
      const chunk = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.99, TH, 24, 1, false, TAU - GAP, GAP), [std(0x4a3a2c), std(0xffffff, { map: twTex(true) }), std(0x3a2c22)]); chunk.rotation.set(0.5, 0, -0.35); chunk.position.set(-0.32, 0.12, 0.42); T.add(chunk);
      const st = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); if (!x || !x.createRadialGradient) return null; const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(70,64,60,.75)'); g.addColorStop(1, 'rgba(40,36,34,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
      for (let q = 0; q < 7; q++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false })); const a = Math.random() * TAU, r = 0.2 + Math.random() * 0.6; sp.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r, ph: Math.random() }; T.add(sp); smokes.push(sp); }
    }
    const L = (lines, col, w, h, sc, x, y, z) => { const l = label(lines, col, w, h, sc); l.position.set(x, y, z); T.add(l); labels.push(l); return l; };
    if (OTHER) { L([[opts.name, 28, '#fff'], [RU ? 'ruins · destroyed in the war · 9180' : 'still standing · 9180', 20, RU ? '#ff8a6a' : '#9ad8ff']], RU ? '#a8502a' : '#9ad8ff', 460, 86, 0.8, 0, TOP + 0.6, 0); T.scale.setScalar(TW_SCALE * 0.75); T.userData = { labels, glows, smokes }; return T; }
    L([['THE TOWER WORLD', 30, '#fff'], ['the Mid City Realm · 9180', 20, '#c69bff']], '#c69bff', 460, 90, 0.62, 0, TOP + 0.55, 0);
    L([['MOUNTAIN RING CITY · the Sky Ring', 20, '#e8e0ff']], '#c69bff', 440, 40, 0.36, 0, TOP + 0.3, 0.12);
    L([['MID CITY', 22, '#fff']], '#d0c6ae', 180, 44, 0.2, 0, TOP + 0.08, 0.54);
    L([['THE ISLAND SEA', 20, '#9ad8ff']], '#3a8ad0', 240, 40, 0.24, -0.38, TOP + 0.05, 0.05);
    L([['RED-ROCK BADLANDS', 20, '#ff9a6a']], '#a8502a', 280, 40, 0.28, Math.cos(0.75) * 0.8, TOP + 0.07, Math.sin(0.75) * 0.8);
    L([['OUTER RING CITIES · the tower tribes', 20, '#9ad8ff']], '#9ad8ff', 460, 40, 0.42, Math.cos(TAU / 16) * 0.92, TOP + 0.24, Math.sin(TAU / 16) * 0.92);
    L([['THE TOWER', 22, '#ffd890']], '#ffd890', 200, 44, 0.22, 0.2, DY * 0.3, 0.2);
    L([['THE LOWER CITY', 20, '#ffb860']], '#ffb860', 240, 40, 0.26, 0.3, 0.06, 0.3);
    T.scale.setScalar(TW_SCALE); T.userData = { labels, glows, smokes };
    return T;
  }
  // ---------- THE SOLAR SYSTEM + ZODIAC (Build 1.34) ----------
  // The planets, each with its zodiac sign (modern rulerships), the sign's number in the wheel (Aries 1 … Pisces 12, Ophiuchus 13)
  // and its element. 8080 shows it alive with the zodiac trinity (WAVE = circular ripples, GRID = straight lines, CURRENT = squares);
  // 9180 shows the same system dead and cut off: a dim red sun, grey cracked planets, broken orbits and a severed band past Mars.
  const ELEM = { FIRE: '#ff5a3a', EARTH: '#5ad05a', AIR: '#f2e07a', WATER: '#3aa8ff', AETHER: '#c69bff' };
  const SIGNS = [ // number, name, glyph, element
    [1, 'ARIES', '♈', 'FIRE'], [2, 'TAURUS', '♉', 'EARTH'], [3, 'GEMINI', '♊', 'AIR'], [4, 'CANCER', '♋', 'WATER'], [5, 'LEO', '♌', 'FIRE'], [6, 'VIRGO', '♍', 'EARTH'],
    [7, 'LIBRA', '♎', 'AIR'], [8, 'SCORPIO', '♏', 'WATER'], [13, 'OPHIUCHUS', '⛎', 'AETHER'], [9, 'SAGITTARIUS', '♐', 'FIRE'], [10, 'CAPRICORN', '♑', 'EARTH'], [11, 'AQUARIUS', '♒', 'AIR'], [12, 'PISCES', '♓', 'WATER']];
  const SIGN = Object.fromEntries(SIGNS.map(s => [s[1], s]));
  // techniques the story names, by sign (sign + number + name), shown in the legend
  const MOVES = { ARIES: ['17 Heat Wave', '19 Blast Flame', '20 Bravebuster', '21 Flame Push', '22 Lava Melt', '29 Emerald First', '35 Rebirth Phoenix'], TAURUS: ['14 Vibrate Stone', '15 Iron Stone', '31 Emerald', '33 Rockwave'],
    LEO: ['31 Gold Fist'], CANCER: ['33 Water Stitch'], SAGITTARIUS: ['19 Flame Spread', '21 Quickshot'], AQUARIUS: ['13 Shadow Water'] };
  // n = order from the sun, r = orbit radius, s = size, p = orbital period in Earth years, signs = ruled signs
  const PLANETS = [
    { n: 1, name: 'MERCURY', sym: '☿', r: 3.0, s: 0.22, p: 0.24, col: 0xa89c90, signs: ['GEMINI', 'VIRGO'] },
    { n: 2, name: 'VENUS', sym: '♀', r: 5.0, s: 0.4, p: 0.62, col: 0xe8c890, signs: ['TAURUS', 'LIBRA'] },
    { n: 3, name: 'EARTH', sym: '⊕', r: 7.0, s: 0, p: 1, col: 0, signs: [], earth: true },
    { n: 4, name: 'MARS', sym: '♂', r: 9.5, s: 0.32, p: 1.88, col: 0xc8502e, signs: ['ARIES'] },
    { n: 5, name: 'JUPITER', sym: '♃', r: 13.5, s: 1.15, p: 11.9, col: 0xd8a878, bands: 0x9a6a48, signs: ['SAGITTARIUS'] },
    { n: 6, name: 'SATURN', sym: '♄', r: 18, s: 0.95, p: 29.5, col: 0xe6d098, bands: 0xb89a60, signs: ['CAPRICORN'], ring: true },
    { n: 7, name: 'URANUS', sym: '♅', r: 22.5, s: 0.62, p: 84, col: 0x9ae0e8, signs: ['AQUARIUS'] },
    { n: 8, name: 'NEPTUNE', sym: '♆', r: 26.5, s: 0.6, p: 165, col: 0x4a78e8, signs: ['PISCES'] },
    { n: 9, name: 'PLUTO', sym: '♇', r: 30, s: 0.14, p: 248, col: 0xc8b8a8, signs: ['SCORPIO'] },
  ];
  function label(lines, color, w, h, scale) {   // a dark plate with a coloured edge; lines = [[text, px, colour]]
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (!x || !x.fillText) return new THREE.Object3D();
    x.fillStyle = 'rgba(8,8,16,.78)'; x.fillRect(4, 4, w - 8, h - 8); x.fillStyle = color; x.fillRect(4, 4, 8, h - 8); let y = 0;
    for (const [t, px, col] of lines) { y += px + 6; x.font = 'bold ' + px + 'px system-ui,"Apple Symbols","Segoe UI Symbol",sans-serif'; x.fillStyle = col || '#fff'; x.fillText(t, 22, y); }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); sp.scale.set(scale, scale * h / w, 1); return sp;
  }
  function planetTex(col, bands, dead) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); if (!x || !x.createImageData) return null; const N = makeNoise(col % 997), im = x.createImageData(256, 128), d = im.data;
    const a = new THREE.Color(col), b = new THREE.Color(bands || col).multiplyScalar(bands ? 1 : 0.75), g = new THREE.Color(0x5a5650);
    for (let j = 0; j < 128; j++) for (let i = 0; i < 256; i++) { const u = i / 256, lat = (0.5 - j / 128) * Math.PI; const sx = Math.cos(lat) * Math.cos(u * TAU), sy = Math.sin(lat), sz = Math.cos(lat) * Math.sin(u * TAU);
      const n = bands ? Math.sin(sy * 14 + N(sx * 3, sy * 3, 3) * 3) * 0.5 + 0.5 : N(sx * 4, sy * 4 + sz * 3, 4) * 0.5 + 0.5; const cc = a.clone().lerp(b, n); if (dead) cc.lerp(g, 0.6);
      const k = (j * 256 + i) * 4; d[k] = cc.r * 255; d[k + 1] = cc.g * 255; d[k + 2] = cc.b * 255; d[k + 3] = 255; }
    x.putImageData(im, 0, 0);
    if (dead) { x.strokeStyle = 'rgba(20,10,8,.9)'; x.lineWidth = 2; for (let k = 0; k < 6; k++) { x.beginPath(); let px = Math.random() * 256, py = 20 + Math.random() * 88; x.moveTo(px, py); for (let q = 0; q < 8; q++) { px += (Math.random() - 0.5) * 30; py += (Math.random() - 0.5) * 16; x.lineTo(px, py); } x.stroke(); } }
    const t = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function ringLine(r, col, op, arcFrac, start) {   // a circle (or a broken arc) in the orbit plane
    const pts = [], n = 160, A = (arcFrac || 1) * TAU, s0 = start || 0; for (let i = 0; i <= n; i++) { const a = s0 + A * i / n; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false }));
  }
  function buildSolar(opts) {
    const dead = !!opts.dead, G = new THREE.Group(); G.name = dead ? 'solar-9180-dead' : 'solar-8080'; const labels = [], movers = [], fx = [];
    // the sun (9180 only — the 8080 sun is the one built with the Seven Kingdoms)
    if (opts.sun) { const sd = false;   // Build 1.35: the 9180 sun burns the same as 8080's; only its networks are cut const sb = new THREE.Mesh(new THREE.SphereGeometry(1.4, 48, 32), new THREE.MeshBasicMaterial({ color: sd ? 0x9a3a1a : 0xffc040 })); G.add(sb);
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); if (x && x.createRadialGradient) { const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, sd ? 'rgba(200,90,50,.8)' : 'rgba(255,240,200,1)'); gr.addColorStop(0.35, sd ? 'rgba(120,40,20,.35)' : 'rgba(255,160,60,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.set(7, 7, 1); G.add(sp); }
      const lb = label([['THE SUN  ☉  ♌ LEO 5 · FIRE', 30, '#fff'], [dead ? '9180 · not connected to its networks' : '8080', 22, dead ? '#9ad8ff' : '#ffe2a0']], ELEM.FIRE, 560, 110, 6); lb.position.y = 3.4; G.add(lb); labels.push(lb); }
    else { const lb = label([['THE SUN  ☉  ♌ LEO 5 · FIRE', 30, '#fff']], ELEM.FIRE, 560, 70, 3.6); lb.position.y = 2.6; G.add(lb); labels.push(lb); }
    // orbits and planets
    for (const P of PLANETS) {
      const outer = dead && P.r > 10, col = P.earth ? 0x7fd0ff : (P.signs[0] ? new THREE.Color(ELEM[SIGN[P.signs[0]][3]]).getHex() : 0xffffff);
      G.add(dead ? ringLine(P.r, 0x8a6a5a, outer ? 0.12 : 0.3, 0.45 + (P.n % 3) * 0.12, P.n * 1.3) : ringLine(P.r, col, 0.28));
      if (P.earth) {   // Earth is the planet at the centre of the view; give it its Moon (Cancer 4 · Water)
        const moon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), new THREE.MeshStandardMaterial({ map: planetTex(0xcfcfd4, 0, dead), roughness: 0.9 })); G.add(moon);
        const ml = label([['☽ MOON', 26], ['♋ CANCER 4 · WATER', 20, ELEM.WATER]], ELEM.WATER, 380, 90, 3.2); G.add(ml); labels.push(ml);
        movers.push({ mesh: moon, lab: ml, moon: true, P }); continue; }
      const m = new THREE.Mesh(new THREE.SphereGeometry(P.s, 32, 24), new THREE.MeshStandardMaterial({ map: planetTex(P.col, P.bands, dead), roughness: 0.85, transparent: outer, opacity: outer ? 0.35 : 1 }));
      if (P.ring) { const rg = new THREE.Mesh(new THREE.RingGeometry(P.s * 1.35, P.s * 2.2, 64), new THREE.MeshBasicMaterial({ color: dead ? 0x6a6050 : 0xe6d0a0, side: THREE.DoubleSide, transparent: true, opacity: dead ? 0.25 : 0.6 })); rg.rotation.x = Math.PI / 2 - 0.4; m.add(rg); }
      const grp = new THREE.Group(); grp.add(m); G.add(grp);
      if (dead && P.name === 'MARS') { m.visible = false; for (let k = 0; k < 4; k++) { const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(P.s * (0.5 - k * 0.08), 0), new THREE.MeshStandardMaterial({ map: planetTex(P.col, 0, true), flatShading: true })); ch.position.set((k - 1.5) * P.s * 0.9, (k % 2 - 0.5) * P.s * 0.6, (k % 3 - 1) * P.s * 0.5); grp.add(ch); } }   // Mars broken apart
      const lines = [[P.sym + '  ' + P.n + ' · ' + P.name, 28]]; for (const sn of P.signs) { const S2 = SIGN[sn]; lines.push([S2[2] + ' ' + S2[1] + ' ' + S2[0] + ' · ' + S2[3], 22, dead ? '#9a8a80' : ELEM[S2[3]]]); }
      const lb = label(lines, dead ? '#6a5a50' : ELEM[SIGN[P.signs[0]][3]], 460, 40 + lines.length * 30, 4.6); G.add(lb); labels.push(lb);
      movers.push({ mesh: grp, lab: lb, P, phase: P.n * 1.7, outer });
    }
    // the severed band (9180): a dark broken shell past Mars that cuts the outer system off
    if (dead) { const band = new THREE.Mesh(new THREE.TorusGeometry(11, 0.35, 8, 120), new THREE.MeshBasicMaterial({ color: 0x1a0c0a, transparent: true, opacity: 0.8 })); band.rotation.x = Math.PI / 2; G.add(band);
      G.add(ringLine(11.4, 0xff4a2a, 0.5)); const bl = label([['THE CUT-OFF · 9180', 26, '#ff8a6a'], ['the outer planets lie beyond the broken band', 18, '#c8a898']], '#ff4a2a', 520, 90, 5.6); bl.position.set(0, 1.6, -11.4); G.add(bl); labels.push(bl); }
    // the zodiac wheel round the whole system: 13 signs with number, glyph and element colour
    { const R = 33.5; G.add(ringLine(R, dead ? 0x5a4a44 : 0xc69bff, dead ? 0.15 : 0.35));
      SIGNS.forEach(([n, nm, gl, el], i) => { const a = i / SIGNS.length * TAU; const lb = label([[gl + '  ' + n, 34, dead ? '#8a7a70' : ELEM[el]], [nm + ' · ' + el, 20, dead ? '#7a6a64' : '#fff']], dead ? '#5a4a44' : ELEM[el], 360, 100, 5.6);
        lb.position.set(Math.cos(a) * R, 0.8, Math.sin(a) * R); if (dead) lb.material.opacity = 0.45; G.add(lb); labels.push(lb);
        const tick = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: dead ? 0x5a4a44 : new THREE.Color(ELEM[el]).getHex() })); tick.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); G.add(tick); }); }
    // the zodiac trinity (8080): WAVE = circular ripples, GRID = straight lines, CURRENT = squares — each with numbers
    const tri = { wave: new THREE.Group(), grid: new THREE.Group(), current: new THREE.Group() };
    if (opts.trinity) {
      const WC = 0x4ae0ff, GC = 0xffd23a, CC = 0xff4a8a;
      for (let k = 0; k < 7; k++) { const rg = ringLine(1, WC, 0.6); rg.userData.k = k; tri.wave.add(rg); const nl = label([['WAVE ' + (k + 1), 26, '#4ae0ff']], '#4ae0ff', 200, 52, 3); nl.userData.k = k; tri.wave.add(nl); fx.push({ wave: rg, lab: nl, k }); }
      const L = 32, step = 4; let idx = 0;
      for (let v = -L; v <= L; v += step) { idx++; for (const ax of [0, 1]) { const pts = ax ? [new THREE.Vector3(v, -0.05, -L), new THREE.Vector3(v, -0.05, L)] : [new THREE.Vector3(-L, -0.05, v), new THREE.Vector3(L, -0.05, v)];
          tri.grid.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: GC, transparent: true, opacity: v === 0 ? 0.45 : 0.16, depthWrite: false })));
          if (idx % 2 === 1) { const nl = label([[(ax ? 'G' : 'L') + idx, 24, '#ffd23a']], '#ffd23a', 120, 48, 2.2); nl.position.set(ax ? v : -L - 1.2, 0.3, ax ? -L - 1.2 : v); tri.grid.add(nl); } } }
      for (let k = 1; k <= 4; k++) { const h = k * 7.5, sq = new THREE.Line(new THREE.BufferGeometry().setFromPoints([[-h, -h], [h, -h], [h, h], [-h, h], [-h, -h]].map(([a, b]) => new THREE.Vector3(a, 0.05, b))), new THREE.LineBasicMaterial({ color: CC, transparent: true, opacity: 0.55, depthWrite: false }));
        const sg = new THREE.Group(); sg.add(sq); const nl = label([['CURRENT ' + k, 24, '#ff4a8a']], '#ff4a8a', 220, 50, 3.2); nl.position.set(h, 0.6, h); sg.add(nl);
        const pulse = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), new THREE.MeshBasicMaterial({ color: 0xffa0c8 })); sg.add(pulse); tri.current.add(sg); fx.push({ square: sg, pulse, h, k }); }
      const triRoot = new THREE.Group(); triRoot.add(tri.wave, tri.grid, tri.current); G.add(triRoot); tri.root = triRoot;
    }
    if (dead) {   // Build 1.35: 9180 — the same wave, grid and current, but cut loose from the sun: broken, dim, still, and reading 0
      const off = new THREE.Group(); off.name = 'networks-disconnected';
      for (let k = 0; k < 4; k++) for (let q = 0; q < 3; q++) off.add(ringLine(3 + k * 4.5, 0x4ae0ff, 0.16, 0.07 + (q % 2) * 0.05, k * 1.1 + q * 2.1));   // WAVE: ripple arcs that never close
      for (let i = 0; i < 9; i++) { const v = -16 + i * 4, a0 = -30 + ((i * 7) % 11) * 4, len = 3 + (i % 3) * 2, ax = i % 2;   // GRID: severed straight pieces
        const pts = ax ? [new THREE.Vector3(v, -0.05, a0), new THREE.Vector3(v, -0.05, a0 + len)] : [new THREE.Vector3(a0, -0.05, v), new THREE.Vector3(a0 + len, -0.05, v)];
        off.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.18, depthWrite: false }))); }
      for (let k = 1; k <= 3; k++) { const h = k * 7.5, c = 1.6 + k * 0.4;   // CURRENT: only the corners of the squares are left
        for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) off.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(sx * h, 0.05, sz * (h - c)), new THREE.Vector3(sx * h, 0.05, sz * h), new THREE.Vector3(sx * (h - c), 0.05, sz * h)]), new THREE.LineBasicMaterial({ color: 0xff4a8a, transparent: true, opacity: 0.3, depthWrite: false }))); }
      const tag = (t, sub, col, x, z) => { const l = label([[t, 24, col], [sub, 18, '#9a9aa8']], col, 300, 74, 3.4); l.position.set(x, 0.5, z); l.material.opacity = 0.75; off.add(l); };
      tag('WAVE 0 / 7', 'not connected', '#4ae0ff', 10, 3); tag('GRID 0 / 17', 'not connected', '#ffd23a', -14, -18); tag('CURRENT 0 / 4', 'not connected', '#ff4a8a', 15, 15);
      const nl = label([['THE NETWORKS · NOT CONNECTED', 26, '#9ad8ff'], ['the sun still burns — the wave, grid and current do not reach 9180', 17, '#c8c8d8']], '#4ae0ff', 620, 86, 7); nl.position.set(-4, 7.2, -4); off.add(nl);
      G.add(off); tri.root = off;
    }
    G.userData = { labels, tri,
      update(t, days, dist) {
        const show = dist > 9; labels.forEach(l => { l.visible = show; }); if (tri.root) tri.root.visible = show;
        for (const M of movers) { if (M.moon) { const a = days / 27.3 * TAU, e = new THREE.Vector3(7, 0, 0); M.mesh.position.set(e.x + Math.cos(a) * 1.9, 0.1, Math.sin(a) * 1.9); M.lab.position.copy(M.mesh.position).add(new THREE.Vector3(0, 0.6, 0)); M.lab.visible = show; continue; }
          const a = M.phase + days / (SOLAR.YEAR_DAYS * M.P.p) * TAU; M.mesh.position.set(Math.cos(a) * M.P.r, 0, Math.sin(a) * M.P.r); M.mesh.rotation.y = t * 0.0003; M.lab.position.copy(M.mesh.position).add(new THREE.Vector3(0, M.P.s + 1.6, 0)); }
        for (const F of fx) {
          if (F.wave) { const f = ((t * 0.00006) + F.k / 7) % 1, r = 1.5 + f * 32; F.wave.scale.setScalar(r); F.wave.material.opacity = 0.65 * (1 - f); F.lab.position.set(r * 0.7071, 0.4, r * 0.7071); F.lab.material.opacity = 1 - f; }
          if (F.square) { F.square.rotation.y = t * 0.00005 * (F.k % 2 ? 1 : -1); const per = 8 * F.h, s = ((t * 0.004 + F.k * 13) % per), side = Math.floor(s / (2 * F.h)), u = (s % (2 * F.h)) - F.h; const P2 = [[u, -F.h], [F.h, u], [-u, F.h], [-F.h, -u]][side]; F.pulse.position.set(P2[0], 0.05, P2[1]); }
        }
      } };
    return G;
  }

  // ---------- THE CELESTIAL PLANES (Build 1.36) ----------
  // From Shore's drawing (2026-12-01): a core with rings and a branching figure of small circles; nested diamond curves going out
  // (the dimensions, Oasis outermost); a chain of circles going up and down and another going left to right; a curved grid behind;
  // four vortexes in the corners. The realms sit on the frequencies of the chakras (colour + solfeggio Hz). The same three patterns as
  // the 8080 trinity are used — WAVE = the circle chains, GRID = the curved grids, CURRENT = the diamond (square) shells — but each realm's
  // shells turn a different way, so the planes go every which way when the view is turned.
  // DRAFT ORDER (Claude's guess, to be corrected by Shore): edit REALMS_X below — dims are the dimension shells each realm holds.
  // Build 1.40 · THE REALM NAVIGATOR: the places inside each realm, waiting for Shore's names. Put a name in a slot and it shows on
  // the map (and is read out). Empty = "unnamed". The places themselves are Claude's placeholders: 3 worlds per realm.
  const REALM_PLACES = { human: [], magic: ['', '', ''], spiritual: ['', '', ''], celestial: ['', '', ''], oasis: ['', '', ''], demonic: ['', '', ''] };
  const REALMS_X = [
    { id: 'demonic', name: 'THE DEMONIC REALM', chakra: 'Root', hz: 396, col: '#ff3a3a', dims: null, under: true },
    { id: 'human', name: 'THE HUMAN REALM · Earth 9180 / 8080', law: 'the realm of matter', chakra: 'Sacral', hz: 417, col: '#ff8a2a', dims: [1, 3] },
    { id: 'magic', name: 'THE MAGIC REALM', law: 'the realm of light', chakra: 'Solar Plexus', hz: 528, col: '#ffd23a', dims: [4, 5] },
    { id: 'spiritual', name: 'THE SPIRITUAL REALM', law: 'the realm of twilight', chakra: 'Heart', hz: 639, col: '#4aff7a', dims: [6, 7] },
    { id: 'celestial', name: 'THE CELESTIAL REALM', chakra: 'Throat', hz: 741, col: '#3ab0ff', dims: [8, 11] },
    { id: 'chrono', name: 'CHRONO · HEAVEN', law: 'holds every realm, even the Celestial Planes', chakra: 'Third Eye', hz: 852, col: '#b8a8ff', dims: null, container: true },   // Build 1.39 (Shore): Chrono is heaven — everything is inside it; outside it there is only God. NOT Chronos, the earth sin of greed (Ch 16–17)
    { id: 'oasis', name: 'THE OASIS REALM', chakra: 'Crown', hz: 963, col: '#d89bff', dims: [12, 12] },
  ];
  const DIM_R = d => 1.6 + d * 1.0;                 // radius of dimension shell d (1–12) on the axes
  const DIM_P = d => 1.7 - (d - 1) * 0.09;          // curve shape: round near the core, sharp concave diamonds outside
  const realmOfDim = d => REALMS_X.find(R => R.dims && d >= R.dims[0] && d <= R.dims[1]);
  let planes = null;
  function buildPlanes() {
    const P = new THREE.Group(); P.name = 'celestial-planes'; const labels = [], anim = [], orbs = [];
    const lineMat = (col, op) => new THREE.LineBasicMaterial({ color: new THREE.Color(col), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });
    const ringPts = (r, n) => { const a = []; for (let i = 0; i <= (n || 64); i++) { const t = i / (n || 64) * TAU; a.push(new THREE.Vector3(Math.cos(t) * r, Math.sin(t) * r, 0)); } return a; };
    const ring = (r, col, op, dashed) => { const g = new THREE.BufferGeometry().setFromPoints(ringPts(r, 48)); const m = dashed ? new THREE.LineDashedMaterial({ color: new THREE.Color(col), dashSize: r * 0.5, gapSize: r * 0.28, transparent: true, opacity: op, depthWrite: false }) : lineMat(col, op); const l = new THREE.Line(g, m); if (dashed) l.computeLineDistances(); return l; };
    // 1) the dimension shells: concave diamonds (the CURRENT, bent), one per dimension; each realm's shells turned a different way
    for (let d = 1; d <= 12; d++) { const R = realmOfDim(d), r = DIM_R(d), p = DIM_P(d), pts = [];
      for (let i = 0; i <= 200; i++) { const t = i / 200 * TAU, c = Math.cos(t), sn = Math.sin(t); pts.push(new THREE.Vector3(Math.sign(c) * r * Math.abs(c) ** (2 / p), Math.sign(sn) * r * Math.abs(sn) ** (2 / p), 0)); }
      const g = new THREE.BufferGeometry().setFromPoints(pts), ri = REALMS_X.indexOf(R);
      const front = new THREE.Line(g, lineMat(R.col, 0.85)); P.add(front);                                      // facing you, as drawn
      const turned = new THREE.Group(); [1, 2].forEach(k => { const l = new THREE.Line(g, lineMat(R.col, 0.3)); l.rotation.y = k * Math.PI / 3 + ri * 0.35; l.rotation.x = (ri % 2 ? 1 : -1) * k * 0.18; turned.add(l); }); { const l = new THREE.Line(g, lineMat(R.col, 0.26)); l.rotation.x = Math.PI / 2 + (ri - 3) * 0.12; l.rotation.z = ri * 0.3; turned.add(l); } P.add(turned);   // up, then left to right, then lying flat   // the same shell, every which way
      anim.push({ shell: front, turned, d, p });
      const nl = label([['D' + d, 26, R.col]], R.col, 96, 46, 1.5); nl.position.set(r + 0.5, -0.75, 0); P.add(nl); labels.push(nl);
      const nl2 = label([['D' + d, 26, R.col]], R.col, 96, 46, 1.5); nl2.position.set(-r - 0.5, -0.75, 0); P.add(nl2); labels.push(nl2); }
    // 2) the chains of circles (the WAVE): up / down and left / right, bigger toward the middle distance, small at the ends; a faint third chain toward you
    const chain = (dir, n, col, under) => { const G = new THREE.Group(); for (let k = 0; k < n; k++) { const t = k / (n - 1), d = 2.4 + k * 1.05, r = 0.28 + Math.sin(Math.min(1, t * 1.6) * Math.PI) * 0.42 + (1 - t) * 0.08;
        const c = ring(r, typeof col === 'function' ? col(k) : col, t > 0.75 ? 0.35 : 0.8, k < n * 0.72); c.position.copy(dir).multiplyScalar(d); if (dir.z) c.rotation.y = Math.PI / 2; G.add(c); anim.push({ bead: c, k, n }); } P.add(G); return G; };
    const dimCol = k => (realmOfDim(Math.min(12, k + 1)) || REALMS_X[1]).col;
    chain(new THREE.Vector3(0, 1, 0), 14, dimCol); chain(new THREE.Vector3(0, -1, 0), 14, () => REALMS_X[0].col, true);
    chain(new THREE.Vector3(1, 0, 0), 14, dimCol); chain(new THREE.Vector3(-1, 0, 0), 14, dimCol);
    const zc = chain(new THREE.Vector3(0, 0, 1), 10, '#9ad8ff'); zc.children.forEach(c => { c.material.opacity *= 0.4; });
    const zc2 = chain(new THREE.Vector3(0, 0, -1), 10, '#9ad8ff'); zc2.children.forEach(c => { c.material.opacity *= 0.4; });
    // 3) the core: rings with tick marks, the Earth, and the branching figure of small circles (the chakras)
    { const core = new THREE.Group(); P.add(core);
      [1.2, 1.75, 2.35].forEach((r, k) => core.add(ring(r, '#ffb070', 0.75 - k * 0.15)));
      const tk = []; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; tk.push(new THREE.Vector3(Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0), new THREE.Vector3(Math.cos(a) * 2.15, Math.sin(a) * 2.15, 0)); }
      core.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(tk), lineMat('#ffb070', 0.45)));
      const earth = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 20), new THREE.MeshBasicMaterial({ color: 0x2a6ad0 })); core.add(earth);
      const land = new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 20, 0.4, 2.2, 0.6, 1.4), new THREE.MeshBasicMaterial({ color: 0x3f9a44 })); core.add(land); anim.push({ earth: [earth, land] });
      const CH = ['#ff3a3a', '#ff8a2a', '#ffd23a', '#4aff7a', '#3ab0ff', '#7a6aff', '#d89bff'];
      const arm = (pts, cols) => { const g = new THREE.Group(); for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i], c = ring(0.13, cols[i % cols.length], 0.95); c.position.set(x, y, 0.05); g.add(c); if (i) { const [a, b] = pts[i - 1]; g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a, b, 0.05), new THREE.Vector3(x, y, 0.05)]), lineMat('#ffffff', 0.4))); } } core.add(g); };
      const up = []; for (let i = 0; i < 7; i++) up.push([0.08 * Math.sin(i), -1.7 + i * 0.52]); arm(up, CH);                          // the seven chakras, root to crown
      arm([[0.15, 0.9], [0.55, 0.55], [0.9, 0.2], [1.25, -0.05], [1.55, 0.1]], CH.slice(2)); arm([[-0.15, 0.9], [-0.55, 0.55], [-0.9, 0.2], [-1.25, -0.05], [-1.55, 0.1]], CH.slice(2));
      arm([[0.12, -0.2], [0.45, -0.55], [0.6, -0.95], [0.75, -1.35]], CH); arm([[-0.12, -0.2], [-0.45, -0.55], [-0.6, -0.95], [-0.75, -1.35]], CH);
      anim.push({ core }); }
    // 4) the curved grid behind and under (the GRID), bending toward the middle like the paper
    const warpGrid = (place) => { const G = new THREE.Group(), L = 22, n = 22, pts = [];
      for (let i = 0; i <= n; i++) for (const ax of [0, 1]) { const line = []; for (let j = 0; j <= 40; j++) { const u = -L + 2 * L * i / n, v = -L + 2 * L * j / 40, x = ax ? u : v, y = ax ? v : u, rr = Math.hypot(x, y), sag = -6 * Math.exp(-rr * rr / 160); line.push(place(x, y, sag)); } G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(line), lineMat('#8a90b8', 0.14))); }
      P.add(G); return G; };
    warpGrid((x, y, s) => new THREE.Vector3(x, y, -10 - s)); warpGrid((x, y, s) => new THREE.Vector3(x, -17 + s * 0.5, y));
    // 5) the four corner vortexes
    for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const v = new THREE.Group(); for (let arm2 = 0; arm2 < 3; arm2++) { const pts = []; for (let i = 0; i <= 80; i++) { const t = i / 80, a = arm2 * TAU / 3 + t * 9, r = 0.2 + t * 3.6; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, -t * 2)); } v.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat('#c8c0ff', 0.4))); }
      v.position.set(sx * 15.5, sy * 15.5, -4); P.add(v); anim.push({ vortex: v, dir: sx * sy }); }
    // 6) the realms: a marker on the up chain where each realm's shells cross it (Demonic under the planes, on the down chain)
    // Build 1.39 — CHRONO (heaven) holds everything: every realm and the planes themselves. Outside Chrono there is only God.
    // The general law: compared to God, everything is physical. (Chrono is not Chronos, the earth sin of greed in Ch 16–17.)
    { const CR = 19.5, ch = new THREE.Group(); P.add(ch);
      const edge = ring(CR, '#d8ccff', 0.9); ch.add(edge); anim.push({ realm: edge, i: 0 });
      for (let k = 1; k <= 5; k++) { const r2 = ring(CR, '#b8a8ff', 0.22); r2.rotation.y = k * Math.PI / 6; ch.add(r2); }                         // a sphere of rings: heaven all the way round
      { const r3 = ring(CR, '#b8a8ff', 0.22); r3.rotation.x = Math.PI / 2; ch.add(r3); }
      const glowC = document.createElement('canvas'); glowC.width = glowC.height = 256; const gx = glowC.getContext('2d');
      if (gx && gx.createRadialGradient) { const g = gx.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.72, 'rgba(255,255,255,0)'); g.addColorStop(0.78, 'rgba(255,246,220,.55)'); g.addColorStop(0.9, 'rgba(255,240,200,.22)'); g.addColorStop(1, 'rgba(255,240,200,0)'); gx.fillStyle = g; gx.fillRect(0, 0, 256, 256);
        const god = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glowC), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); god.scale.setScalar(CR * 2 / 0.75); ch.add(god); }   // beyond the edge: light
      const cl = label([['CHRONO · HEAVEN', 34, '#d8ccff'], ['every realm is inside it — even the Celestial Planes', 20, '#fff'], ['(not Chronos, the earth sin of greed — a legend on Earth)', 16, '#a8a0c8']], '#b8a8ff', 660, 120, 11); cl.position.set(-10, CR - 0.6, 0); ch.add(cl); labels.push(cl);
      const gl = label([['GOD', 40, '#fff6dc'], ['beyond Chrono there is only God', 22, '#fff']], '#fff0c8', 520, 96, 9); gl.position.set(13.5, 16, 0); ch.add(gl); labels.push(gl);
      const law = label([['THE GENERAL LAW', 26, '#fff6dc'], ['compared to God, everything is physical', 22, '#fff']], '#fff0c8', 560, 86, 9); law.position.set(10, -CR - 2.6, 0); ch.add(law); labels.push(law); }
    REALMS_X.filter(R => !R.container).forEach((R, i) => { const y = R.under ? -DIM_R(7) : R.dims[0] === 1 ? 0 : DIM_R(R.dims[0]);
      const glowRing = ring(R.under ? 1.1 : 0.85, R.col, 0.9); glowRing.position.set(0, y, 0); P.add(glowRing); anim.push({ realm: glowRing, i });
      // Build 1.40: the realm itself as a glowing body, with its places (worlds) circling it — for close-ups and naming
      if (R.id !== 'human') { const orb = new THREE.Group(); orb.position.set(0, y, 0); orb.userData.id = R.id; P.add(orb);
        orb.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(R.col) })));
        const halo = ring(0.42, '#ffffff', 0.5); orb.add(halo);
        const sys = new THREE.Group(); sys.rotation.x = 0.35; orb.add(sys);
        (REALM_PLACES[R.id] || []).forEach((nm, k) => { const r = 0.75 + k * 0.38, path = ring(r, R.col, 0.35); path.rotation.x = Math.PI / 2; sys.add(path);
          const pl = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.07 + 0.03 * ((k + 1) % 3), 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(R.col).lerp(new THREE.Color('#ffffff'), 0.25 + k * 0.2) }));
          pl.add(ball); const pll = label([[nm || ('unnamed world ' + (k + 1)), 22, nm ? '#fff' : '#c8c8d8']], R.col, 300, 44, 0.9); pll.position.set(0, 0.22, 0); pl.add(pll); labels.push(pll);
          sys.add(pl); anim.push({ planet: pl, r, k, a0: k * 2.1 }); });
        anim.push({ orb, halo }); orbs.push(orb); }
      const lines = [[R.name, 24, R.col]].concat(R.law ? [[R.law, 20, '#ffffff']] : []).concat([[R.chakra + ' chakra · ' + R.hz + ' Hz' + (R.dims ? ' · D' + R.dims[0] + (R.dims[1] !== R.dims[0] ? '–' + R.dims[1] : '') : ' · under the planes'), 18, '#e8e8f8']]);
      const lb = label(lines, R.col, 560, R.law ? 104 : 78, 7.4 * (R.law ? 1 : 1)); lb.position.set(i % 2 ? -5.6 : 5.6, y + (R.dims && R.dims[0] === 1 ? -3.2 : 0.4), 0.2); P.add(lb); labels.push(lb); });
    // the compass (Build 1.36): which way is which in the planes — turns with the view
    { const C = new THREE.Group(); C.position.set(-12.5, -10.5, 3);
      const D = [[[0, 1, 0], '#d89bff', '↑ ASCEND', 'up the wave · toward Oasis'], [[0, -1, 0], '#ff3a3a', '↓ DESCEND', 'down the chain · toward the Demonic'],
        [[1, 0, 0], '#ffd23a', '→ ACROSS', 'the grid · D1 → D12'], [[-1, 0, 0], '#ffd23a', '← ACROSS', 'the grid · D1 → D12'], [[0, 0, 1], '#ff4a8a', '⊙ DEPTH', 'the current · in and out']];
      for (const [v, col, nm, sub] of D) { const dir = new THREE.Vector3(...v); C.add(new THREE.ArrowHelper(dir, new THREE.Vector3(), 3.2, new THREE.Color(col).getHex(), 0.8, 0.45)); const l = label([[nm, 26, col], [sub, 16, '#e8e8f8']], col, 330, 66, 3.3); l.position.copy(dir).multiplyScalar(4.4); C.add(l); labels.push(l); }
      C.add(ring(1.2, '#ffffff', 0.5)); { const r2 = ring(1.2, '#ffffff', 0.3); r2.rotation.x = Math.PI / 2; C.add(r2); }
      const cl = label([['THE COMPASS', 22, '#fff']], '#c69bff', 230, 44, 2.3); cl.position.set(0, -1.6, 0); C.add(cl); labels.push(cl); P.add(C); }
    { const t1 = label([['THE CELESTIAL PLANES', 34, '#fff'], ['dimensions 1–12 · the realms on the chakra frequencies', 18, '#c8c0ff']], '#c69bff', 640, 96, 11); t1.position.set(9, 14.6, 0); P.add(t1); labels.push(t1);
      const t2 = label([['OASIS', 30, '#d89bff']], '#d89bff', 200, 52, 3.4); t2.position.set(-8.6, 9.4, 0); P.add(t2); labels.push(t2); }
    P.userData = { labels, anim, orbs,
      update(t) { for (const A of anim) {
        if (A.shell) { const s = 1 + Math.sin(t * 0.0012 - A.d * 0.55) * 0.012; A.shell.scale.setScalar(s); A.shell.material.opacity = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.002 - A.d * 0.6)); A.turned.rotation.y = t * 0.00004 * (A.d % 2 ? 1 : -1); }
        else if (A.bead) { const w = 0.5 + 0.5 * Math.sin(t * 0.004 - A.k * 0.7); A.bead.scale.setScalar(0.85 + w * 0.3); }
        else if (A.vortex) A.vortex.rotation.z = t * 0.0006 * A.dir;
        else if (A.realm) A.realm.scale.setScalar(1 + Math.sin(t * 0.003 + A.i) * 0.12);
        else if (A.earth) A.earth.forEach(m => { m.rotation.y = t * 0.0004; });
        else if (A.planet) { const a = A.a0 + t * 0.00018 / (1 + A.k * 0.5); A.planet.position.set(Math.cos(a) * A.r, 0, Math.sin(a) * A.r); }
        else if (A.orb) A.halo.scale.setScalar(1 + Math.sin(t * 0.003) * 0.08);
      } } };
    return P;
  }
  function ensurePlanes() { if (!planes && scene) { planes = buildPlanes(); planes.visible = false; scene.add(planes); } return planes; }

  // ---------- THE QUANTUM MAP over 8080 (Build 1.38) ----------
  // Shore (2026-12-01): on 8080, a setting that lays the Quantum Map (the Celestial Planes) over the solar system, to check that
  // everything fits inside it. The planes are larger than the galaxies and even the clusters, so the map is centred on our system:
  // our solar system → our galaxy → the galaxy cluster → the supercluster, all inside the Human realm's shells (D1–3), and the
  // planes reaching far past them. The Magic, Spiritual, Demonic and Chrono realms (Chrono = the heaven realm in our world) are each
  // IDENTICAL to our realm: the same cosmos again, as a layer above (or, for the Demonic, below) ours.
  // Build 1.39: Chrono is heaven and holds ALL of it (it is the edge of the planes page, drawn 300× here); outside it, only God.
  // NOT TO SCALE — each step out is really thousands of times bigger; the sizes here only keep the order right.
  const QM_S = 300;   // the Celestial Planes are drawn this many times bigger than on their own page
  let quantum = null, quantumOn = false;
  function galaxyTex() {
    const c = document.createElement('canvas'), W = LITE ? 256 : 512; c.width = c.height = W; const x = c.getContext('2d'); if (!x || !x.createRadialGradient) return null; const H = W / 2;
    const g = x.createRadialGradient(H, H, 0, H, H, H); g.addColorStop(0, 'rgba(255,240,210,1)'); g.addColorStop(0.12, 'rgba(255,210,160,.6)'); g.addColorStop(0.5, 'rgba(120,140,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W);
    for (let i = 0; i < (LITE ? 1800 : 4200); i++) { const arm = i % 2, t = Math.random(), a = arm * Math.PI + t * 3.4 * Math.PI / 2 * 1.9 + (Math.random() - 0.5) * 0.5, r = (0.06 + t * 0.9) * H;
      x.fillStyle = Math.random() < 0.3 ? 'rgba(255,200,230,.7)' : 'rgba(180,210,255,.65)'; x.fillRect(H + Math.cos(a) * r, H + Math.sin(a) * r, Math.random() * 2 + 0.6, Math.random() * 2 + 0.6); }
    return new THREE.CanvasTexture(c);
  }
  function buildQuantum() {
    const Q = new THREE.Group(); Q.name = 'quantum-map-8080'; const labels = [], spinners = [], gal = galaxyTex();
    const hl = (r, col, op) => ringLine(r, new THREE.Color(col).getHex(), op);
    const tag = (lines, col, sc, x, y, z, parent) => { const l = label(lines, col, 620, 30 + lines.length * 32, sc); l.position.set(x, y, z); (parent || Q).add(l); labels.push(l); return l; };
    function cosmos(tint, ours) {   // one realm's whole cosmos: galaxy, cluster, supercluster (and, for ours, the scale ladder)
      const C = new THREE.Group(), col = new THREE.Color(tint || '#ffffff');
      const disk = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshBasicMaterial({ map: gal, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); disk.rotation.x = -Math.PI / 2; C.add(disk); spinners.push(disk);
      for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, r = 300 + Math.random() * 230, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: gal, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sp.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 120, Math.sin(a) * r); sp.scale.setScalar(26 + Math.random() * 48); C.add(sp); }
      { const n = LITE ? 700 : 1600, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = i % 9, a = f / 9 * TAU + (Math.random() - 0.5) * 0.35, r = 650 + Math.random() * 520; arr.set([Math.cos(a) * r, (Math.random() - 0.5) * 260, Math.sin(a) * r], i * 3); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); C.add(new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: 7, transparent: true, opacity: 0.55, depthWrite: false }))); }
      if (ours) { [[36, '#ffc23a', ['OUR SOLAR SYSTEM', 'the 8080 sun and its planets']], [150, '#c8d8ff', ['OUR GALAXY', '≈ 100,000 light-years across']], [530, '#c69bff', ['THE GALAXY CLUSTER', '≈ 10 million light-years']], [1170, '#9ad8ff', ['THE SUPERCLUSTER', '≈ 500 million light-years']]].forEach(([r, c2, t]) => {
          C.add(hl(r, c2, 0.55)); tag([[t[0], 30, c2], [t[1], 20, '#e8e8f8']], c2, r * 0.42 + 14, r * 0.72, r * 0.08 + 8, r * 0.72, C); }); }
      else { const sun = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffc040 })); C.add(sun); [14, 22, 30].forEach(r => C.add(hl(r, tint, 0.5))); [150, 530, 1170].forEach(r => C.add(hl(r, tint, 0.25))); }
      return C; }
    // our realm (the Human realm) at the centre — the live solar system sits in the middle of it
    Q.add(cosmos(null, true));
    tag([['THE HUMAN REALM · our universe', 34, '#ff8a2a'], ['the realm of matter · D1–3 of the Quantum Map', 22, '#fff']], '#ff8a2a', 560, 0, -260, 1320);
    // the realms that are identical to ours, layered above (and the Demonic below)
    const yOf = id => { const R = REALMS_X.find(r => r.id === id); return R.under ? -DIM_R(7) * QM_S : DIM_R(R.dims[0]) * QM_S; };
    [['magic', '#ffd23a', 'THE MAGIC REALM', 'the realm of light · identical to ours'], ['spiritual', '#4aff7a', 'THE SPIRITUAL REALM', 'the realm of twilight · identical to ours'],
     ['demonic', '#ff3a3a', 'THE DEMONIC REALM', 'identical to ours · under it']].forEach(([id, col, nm, sub]) => {
      const C = cosmos(col, false), y = yOf(id); C.position.y = y; Q.add(C);
      (REALM_PLACES[id] || []).forEach((nm, k) => { const r = [14, 22, 30][k], a = k * 2.1 + 0.6, b = new THREE.Mesh(new THREE.SphereGeometry(1.6 + k * 0.5, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).lerp(new THREE.Color('#ffffff'), 0.3) }));
        b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); C.add(b); tag([[nm || ('unnamed world ' + (k + 1)), 26, nm ? '#fff' : '#c8c8d8']], col, 16, b.position.x, 5, b.position.z, C); });   // Build 1.40
      tag([[nm, 34, col], [sub, 22, '#fff']], col, 560, 0, y + 200, 1250); });
    // the Quantum Map itself: the Celestial Planes, centred on our system, far bigger than all of it
    const P = buildPlanes(); P.scale.setScalar(QM_S); Q.add(P); Q.userData.planes = P; P.userData.anim.forEach(A => { if (A.core) A.core.visible = false; }); P.userData.orbs.forEach(o => { if (['magic', 'spiritual', 'demonic'].includes(o.userData.id)) o.visible = false; });   // (1.40: the cosmos copies stand in for those orbs) · our real system sits at the centre instead of the page's small Earth
    tag([['ALL OF IT IS INSIDE CHRONO · HEAVEN', 40, '#d8ccff'], ['our realm, the Magic, Spiritual and Demonic realms, and the Celestial Planes', 22, '#fff'], ['beyond Chrono there is only God · compared to God, everything is physical', 20, '#fff6dc']], '#b8a8ff', 2000, -2600, 4900, 0);
    tag([['THE QUANTUM MAP · the Celestial Planes', 40, '#fff'], ['larger than the galaxies and the clusters — centred on our system', 22, '#c8c0ff'], ['not to scale: each step out is really thousands of times bigger', 18, '#9a9ab0']], '#c69bff', 1500, 2600, 4300, 0);
    Q.userData.labels = labels; Q.userData.update = t => { P.userData.update(t); spinners.forEach((d, k) => { d.rotation.z = t * 0.00002 * (k % 2 ? 1 : -1); }); };
    return Q;
  }
  function setQuantum(on) {
    if (view !== 'seven' || !seven) return; quantumOn = on;
    if (on && !quantum) { quantum = buildQuantum(); seven.userData.solar.add(quantum); }
    if (quantum) quantum.visible = on;
    cam.near = on ? 2 : 0.1; cam.far = on ? 90000 : 220; cam.updateProjectionMatrix();
    if (on) { focus = 'quantum'; spin.vy = 0; target = { y: Math.PI + 0.35, x: 0.3, dist: 17000, cx: 0, rate: 1.1 }; } else focusSolar('system');
    if (ui) ui.querySelectorAll('[data-f=quantum]').forEach(b => b.classList.toggle('on', on));
    if (ui) ui.querySelector('.legend').hidden = on;   // Build 1.40: the kingdoms list would cover the close-ups
    try { window.dispatchEvent(new CustomEvent('risenmaps:quantum', { detail: on })); } catch (e) {}
  }
  // ---------- THE SEVEN KINGDOMS (saved for a later, bigger part of the story) ----------
  // From the story (Chapter 04 note): seven Superior Eco cores were made for seven societies to create a new Earth; each colony was
  // raised into the sky with a core and a titanium chrysalis aloi being at its centre, and the gravity currents keep the Earth from
  // falling out into space. Below them the Earth (Ground Zero) is uninhabitable: metallic plants and hazardous fumes.
  // Here: the cracked Earth with six connected land masses, the seven floating colonies just above its atmosphere (one over each land
  // mass, Ophiuchus apart and half-hidden), and gravity vortexes between the kingdoms and down on the land.
  const SEVEN = [
    { n: 1, name: 'SKY KINGDOM', core: 'Tri Core', titan: 'Star Rim', power: 'wanting to know all', top: 0xe8f0f8, rock: 0x8a96a8, glow: 0xffe8a0, lon: 0.0, lat: 0.32 },
    { n: 2, name: 'LIFE KINGDOM', core: 'Soul Core', titan: 'Asuma of the Red Vibro', power: 'ascending and awakening', top: 0xd8582e, rock: 0x6a2a1c, glow: 0xff7a3a, lon: 1.047, lat: 0.12 },
    { n: 3, name: 'EARTH KINGDOM', core: 'Matter Core', titan: 'Ozoku of green Fauna and Flora', power: 'binds and stabilizes', top: 0x4f9a3c, rock: 0x5e4a36, glow: 0x7aff6a, lon: 2.094, lat: -0.18 },
    { n: 4, name: 'CRYSTAL KINGDOM', core: 'Heliotrope Core', titan: 'Meona Ecton of the Heliotrope', power: 'barriers and defense', top: 0x3fae94, rock: 0x2e4a48, glow: 0xc86aff, lon: 3.142, lat: 0.25 },
    { n: 5, name: 'SOLAR KINGDOM', core: 'Power Core', titan: 'Solar Plex', power: 'power', top: 0xe8b23a, rock: 0x7a5420, glow: 0xffd23a, lon: 4.189, lat: -0.1 },
    { n: 6, name: 'SIGHT KINGDOM', core: 'Knowledge Core', titan: 'Ghost', power: 'shrouded in darkness, shining through', top: 0x3a3450, rock: 0x1c1826, glow: 0x9ad8ff, lon: 5.236, lat: 0.2 },
    { n: 7, name: 'OPHIUCHUS / INFINITY KINGDOM', core: 'Quantum Core', titan: '— (lost)', power: 'time and space', top: 0xdfe6f2, rock: 0x6a7088, glow: 0xb48cff, lon: 2.6, lat: 0.78, lost: true },
  ];
  const LAND_LON = [0.0, 1.047, 2.094, 3.142, 4.189, 5.236];   // the six connected land masses sit under kingdoms 1–6
  let seven = null;
  function ensureSeven() { if (!seven && scene) { seven = buildSeven(); seven.visible = false; scene.add(seven); } return seven; }
  function earthTextures() {
    const W = 1024, H = 512, c = document.createElement('canvas'), e = document.createElement('canvas'); c.width = e.width = W; c.height = e.height = H;
    const x = c.getContext('2d'), y = e.getContext('2d'); if (!x || !x.createImageData) return {};
    const N = makeNoise(7777), N2 = makeNoise(4321), img = x.createImageData(W, H), d = img.data, LAND = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const u = i / W, lat = (0.5 - j / H) * Math.PI, lon = u * TAU;
      const sx = Math.cos(lat) * Math.cos(lon), sy = Math.sin(lat), sz = Math.cos(lat) * Math.sin(lon);
      let land = -0.6;
      SEVEN.slice(0, 6).forEach((K, k) => { let dl = Math.abs(lon - LAND_LON[k]); dl = Math.min(dl, TAU - dl); const e2 = (dl / 0.42) ** 2 + ((lat - K.lat * 0.8) / 0.5) ** 2; land = Math.max(land, 1 - e2); });
      land = Math.max(land, 0.35 - Math.abs(lat - 0.05 * Math.sin(lon * 3)) * 3.2);   // land bridges joining the six into one chain
      land += N(sx * 3 + 2, sy * 3 + sz * 2, 5) * 0.55;
      let r, g, b;
      if (land < 0) { const dp = Math.min(1, -land * 2); r = 22 + 18 * (1 - dp); g = 48 + 40 * (1 - dp); b = 78 + 50 * (1 - dp); }   // a dull, murky sea
      else if (land < 0.04) { r = 120; g = 118; b = 100; }
      else { const h = N2(sx * 10, sy * 10 + sz * 6, 4);
        r = 48 + h * 50; g = 92 + h * 70; b = 34 + h * 24;                   // Build 1.32: deep moss-green iron forest
        if (h > 0.18) { r = 120 + h * 80; g = 170 + h * 60; b = 40; }        // toxic yellow-green growth catching the light
        if (h < -0.22) { r = 22; g = 40; b = 30; }                           // dark jagged ridges
        if (h < -0.4) { r = 70; g = 48; b = 30; }                            // scorched ground
        const fume = N(sx * 5 + 9, sy * 5, 3); if (fume > 0.22) { r += 40; g += 55; b += 5; } }   // hazardous fume haze
      if (Math.abs(lat) > 1.36) { r = 210; g = 218; b = 224; }
      LAND[j * W + i] = land; const k4 = (j * W + i) * 4; d[k4] = r; d[k4 + 1] = g; d[k4 + 2] = b; d[k4 + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    // the crack: a jagged split running down one side of the world, glowing from inside
    y.fillStyle = '#000'; y.fillRect(0, 0, W, H);
    let s = 31; const rr = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const pts = []; let px = W * 0.58, py = H * 0.08; while (py < H * 0.92) { pts.push([px, py]); py += 10 + rr() * 16; px += (rr() - 0.5) * 34; }
    for (const [ctx, col, w] of [[x, '#120a08', 3.5], [y, 'rgba(255,120,40,0.75)', 2.6], [y, 'rgba(255,230,160,0.9)', 1]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([a, b2], k) => k ? ctx.lineTo(a, b2) : ctx.moveTo(a, b2)); ctx.stroke();
      for (let k = 3; k < pts.length; k += 5) { ctx.beginPath(); ctx.moveTo(pts[k][0], pts[k][1]); ctx.lineTo(pts[k][0] + (rr() - 0.5) * 60, pts[k][1] + rr() * 26); ctx.stroke(); } }
    // lava veins: thin glowing orange cracks wandering over the land (only where there is land)
    for (let n = 0; n < 110; n++) { let px = rr() * W, py = H * (0.12 + rr() * 0.76); if (LAND[(py | 0) * W + (px | 0)] < 0.08) continue;
      const pts2 = [[px, py]]; for (let k = 0; k < 10 + rr() * 14; k++) { px += (rr() - 0.5) * 18; py += (rr() - 0.5) * 12; if (px < 0 || px >= W || py < 0 || py >= H || LAND[(py | 0) * W + (px | 0)] < 0.05) break; pts2.push([px, py]); }
      for (const [ctx, col, w] of [[x, '#1a0c06', 2.2], [y, 'rgba(255,110,30,0.85)', 1.8], [y, 'rgba(255,220,150,0.9)', 0.6]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts2.forEach(([a, b2], k) => k ? ctx.lineTo(a, b2) : ctx.moveTo(a, b2)); ctx.stroke(); } }
    const landAt = (lat, lon) => { const i = ((((lon / TAU) % 1) + 1) % 1 * W) | 0, j = Math.min(H - 1, Math.max(0, ((0.5 - lat / Math.PI) * H) | 0)); return LAND[j * W + i]; };
    const map = new THREE.CanvasTexture(c), emissiveMap = new THREE.CanvasTexture(e); if (THREE.SRGBColorSpace) { map.colorSpace = THREE.SRGBColorSpace; emissiveMap.colorSpace = THREE.SRGBColorSpace; }
    return { map, emissiveMap, landAt };
  }
  function radial(lat, lon) { return new THREE.Vector3(-Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)).normalize(); }   // matches the sphere texture's u (lon) and v (lat)
  function vortex(color, height, radius, turns) {   // a swirling funnel of particles
    const n = 260, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), seed = [];
    for (let i = 0; i < n; i++) seed.push(Math.random(), Math.random());
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 0.012, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.userData.tick = (t) => { for (let i = 0; i < n; i++) { const f = (seed[i * 2] + t * 0.00012) % 1, a = f * turns * TAU + seed[i * 2 + 1] * TAU * 0.15 + t * 0.002; const rad = radius * (0.25 + 0.75 * f);
      pos[i * 3] = Math.cos(a) * rad; pos[i * 3 + 1] = f * height; pos[i * 3 + 2] = Math.sin(a) * rad; } g.attributes.position.needsUpdate = true; };
    return pts;
  }
  // a round emblem badge per kingdom (wings, phoenix flame, leaf, crystal, sun, eye, infinity)
  function emblem(x, K, cx, cy, r) {
    const col = '#' + K.glow.toString(16).padStart(6, '0'); x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = 'rgba(10,8,20,.95)'; x.fill(); x.lineWidth = 3; x.strokeStyle = col; x.stroke();
    x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 2.5; x.translate(cx, cy); const s = r / 30;
    if (K.n === 1) { for (const sg of [-1, 1]) { x.beginPath(); x.moveTo(0, 6 * s); x.quadraticCurveTo(sg * 10 * s, -16 * s, sg * 22 * s, -10 * s); x.quadraticCurveTo(sg * 14 * s, -2 * s, sg * 20 * s, 2 * s); x.quadraticCurveTo(sg * 10 * s, 4 * s, 0, 12 * s); x.fill(); } }
    else if (K.n === 2) { x.beginPath(); x.moveTo(0, 18 * s); x.bezierCurveTo(-16 * s, 8 * s, -10 * s, -10 * s, -2 * s, -20 * s); x.bezierCurveTo(0, -8 * s, 8 * s, -12 * s, 6 * s, -18 * s); x.bezierCurveTo(18 * s, -2 * s, 14 * s, 12 * s, 0, 18 * s); x.fill(); }
    else if (K.n === 3) { x.beginPath(); x.moveTo(0, 18 * s); x.bezierCurveTo(-20 * s, 4 * s, -12 * s, -16 * s, 0, -20 * s); x.bezierCurveTo(12 * s, -16 * s, 20 * s, 4 * s, 0, 18 * s); x.fill(); x.strokeStyle = 'rgba(10,8,20,.9)'; x.beginPath(); x.moveTo(0, 16 * s); x.lineTo(0, -14 * s); x.stroke(); }
    else if (K.n === 4) { x.beginPath(); x.moveTo(0, -20 * s); x.lineTo(14 * s, -4 * s); x.lineTo(0, 20 * s); x.lineTo(-14 * s, -4 * s); x.closePath(); x.fill(); x.strokeStyle = 'rgba(10,8,20,.8)'; x.beginPath(); x.moveTo(-14 * s, -4 * s); x.lineTo(14 * s, -4 * s); x.moveTo(0, -20 * s); x.lineTo(0, 20 * s); x.stroke(); }
    else if (K.n === 5) { x.beginPath(); x.arc(0, 0, 8 * s, 0, TAU); x.fill(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; x.beginPath(); x.moveTo(Math.cos(a) * 11 * s, Math.sin(a) * 11 * s); x.lineTo(Math.cos(a) * 19 * s, Math.sin(a) * 19 * s); x.stroke(); } }
    else if (K.n === 6) { x.beginPath(); x.moveTo(-20 * s, 0); x.quadraticCurveTo(0, -16 * s, 20 * s, 0); x.quadraticCurveTo(0, 16 * s, -20 * s, 0); x.stroke(); x.beginPath(); x.arc(0, 0, 6 * s, 0, TAU); x.fill(); }
    else { x.lineWidth = 3.5; x.beginPath(); for (let k = 0; k <= 64; k++) { const t = k / 64 * TAU, d = 1 + Math.sin(t) ** 2; const px = 18 * s * Math.cos(t) / d, py = 18 * s * Math.sin(t) * Math.cos(t) / d; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    x.restore();
  }
  function buildSeven() {
    const g = new THREE.Group(); g.name = 'seven-kingdoms'; const ticks = [];
    const tex = earthTextures();
    const earth = new THREE.Mesh(new THREE.SphereGeometry(0.9, 96, 64), new THREE.MeshStandardMaterial({ map: tex.map, color: tex.map ? 0xffffff : 0x6a7468, emissiveMap: tex.emissiveMap || null, emissive: tex.emissiveMap ? 0xffffff : 0x000000, emissiveIntensity: 0.9, roughness: 0.75, metalness: 0.25 }));
    g.add(earth); g.userData.earth = earth;
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.97, 48, 32), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'varying vec3 vN; void main(){ float i = pow(0.8 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(0.4,0.75,1.0,1.0) * i; }' })));   // atmosphere rim (Build 1.32: bluer, like the reference)
    if (tex.landAt) {   // dark jagged mountain spikes standing on the land masses
      const n = 520, mg = new THREE.ConeGeometry(1, 1, 4); mg.translate(0, 0.5, 0); const mt = new THREE.InstancedMesh(mg, new THREE.MeshStandardMaterial({ color: 0x1f3a24, roughness: 0.9, flatShading: true }), n); let k = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); let tries = 0;
      while (k < n && tries++ < 20000) { const lat = Math.asin(Math.random() * 1.6 - 0.8), lon = Math.random() * TAU, L = tex.landAt(lat, lon); if (L < 0.2) continue; const dir = radial(lat, lon), h = 0.016 + Math.random() * 0.04 * Math.min(1, L);
        q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); sc.set(0.008 + Math.random() * 0.01, h, 0.008 + Math.random() * 0.01); m4.compose(dir.clone().multiplyScalar(0.898), q, sc); mt.setMatrixAt(k++, m4); }
      mt.count = k; earth.add(mt); }
    const colonies = [];
    SEVEN.forEach((K, idx) => {
      const isle = new THREE.Group(), N = makeNoise(200 + idx), sz = K.lost ? 0.15 : 0.19;
      const topG = new THREE.CylinderGeometry(sz, sz * 0.92, 0.025, 28, 1); const tp = topG.attributes.position;
      for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i); if (Math.hypot(x, z) > 0.01) { const k = 1 + N(x * 12, z * 12, 3) * 0.3; tp.setX(i, x * k); tp.setZ(i, z * k); } }
      topG.computeVertexNormals();
      const topM = new THREE.MeshStandardMaterial({ color: K.top, roughness: 0.85, flatShading: true, transparent: !!K.lost, opacity: K.lost ? 0.55 : 1 });
      isle.add(new THREE.Mesh(topG, topM));
      const botG = new THREE.ConeGeometry(sz * 0.95, sz * 1.5, 14, 4); const bp = botG.attributes.position;
      for (let i = 0; i < bp.count; i++) { const k = 1 + N(bp.getX(i) * 14, bp.getY(i) * 14 + bp.getZ(i) * 9, 3) * 0.4; bp.setX(i, bp.getX(i) * k); bp.setZ(i, bp.getZ(i) * k); }
      botG.computeVertexNormals(); const bot = new THREE.Mesh(botG, new THREE.MeshStandardMaterial({ color: K.rock, roughness: 1, flatShading: true, transparent: !!K.lost, opacity: K.lost ? 0.5 : 1 })); bot.rotation.x = Math.PI; bot.position.y = -sz * 0.76; isle.add(bot);
      // Build 1.32 detail: a crystal cluster on top (tallest in the middle), shards hanging under the rock
      { const cm = new THREE.MeshStandardMaterial({ color: new THREE.Color(K.top).lerp(new THREE.Color(0xffffff), 0.25), emissive: K.glow, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.2, flatShading: true, transparent: !!K.lost, opacity: K.lost ? 0.85 : 1 });
        for (let c = 0; c < 14; c++) { const a = c * 2.4 + idx, rr2 = c === 0 ? 0 : sz * (0.15 + (c % 5) * 0.13), hgt = sz * (c === 0 ? 1.15 : 0.25 + (1 - rr2 / sz) * 0.6 + (c % 3) * 0.08);
          const cr = new THREE.Mesh(new THREE.ConeGeometry(sz * (0.05 + (c % 4) * 0.022), hgt, 5), cm); cr.position.set(Math.cos(a) * rr2, 0.012 + hgt / 2, Math.sin(a) * rr2); cr.rotation.set((c % 3 - 1) * 0.15, a, (c % 2 ? 1 : -1) * 0.12); isle.add(cr); }
        const sm = new THREE.MeshStandardMaterial({ color: K.glow, emissive: K.glow, emissiveIntensity: 0.6, roughness: 0.3, flatShading: true, transparent: true, opacity: K.lost ? 0.8 : 0.95 });
        for (let c = 0; c < 9; c++) { const a = c * 0.7 + idx, rr2 = sz * (0.35 + (c % 3) * 0.18), hgt = sz * (0.35 + (c % 4) * 0.18); const sh = new THREE.Mesh(new THREE.ConeGeometry(sz * 0.05, hgt, 5), sm); sh.rotation.x = Math.PI; sh.position.set(Math.cos(a) * rr2, -sz * 0.25 - hgt / 2 - (1 - rr2 / sz) * sz * 0.5, Math.sin(a) * rr2); isle.add(sh); } }
      // swirling orbit rings round each colony
      const rings = []; for (let rI = 0; rI < 2; rI++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(sz * (1.25 + rI * 0.3), 0.0035, 6, 64), new THREE.MeshBasicMaterial({ color: K.glow, transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending }));
        ring.rotation.set(Math.PI / 2 + (rI ? 0.35 : -0.2), 0, rI * 0.5); ring.position.y = -sz * (0.1 + rI * 0.2); isle.add(ring); rings.push(ring); }
      // the Superior Eco core glowing under the colony
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(sz * 0.22, 0), new THREE.MeshBasicMaterial({ color: K.glow })); core.position.y = -sz * 1.6; isle.add(core);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(sz * 0.42, 16, 12), new THREE.MeshBasicMaterial({ color: K.glow, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.copy(core.position); isle.add(halo);
      // label
      { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); if (x && x.fillText) { x.fillStyle = 'rgba(8,8,16,.72)'; x.fillRect(8, 8, 496, 80); x.strokeStyle = '#' + K.glow.toString(16).padStart(6, '0'); x.lineWidth = 3; x.strokeRect(8, 8, 496, 80);
        emblem(x, K, 52, 48, 30); x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = 'bold 28px system-ui,sans-serif'; x.fillText(K.n + '  ' + K.name, 96, 44); x.font = '20px system-ui,sans-serif'; x.fillStyle = '#d8d0ff'; x.fillText(K.core + ' · ' + K.power, 96, 74);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); sp.scale.set(0.42, 0.079, 1); sp.position.y = 0.16; isle.add(sp); } }
      // just above the atmosphere, over its land mass; Ophiuchus high and apart, faint
      const dir = radial(K.lat, K.lon), alt = K.lost ? 1.3 : 1.15;
      isle.position.copy(dir).multiplyScalar(alt); isle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      isle.userData = { base: isle.position.clone(), dir, phase: idx * 0.9, core, halo, rings }; g.add(isle); colonies.push(isle);
      // a gravity column from each colony down to its land mass
      // a beam of light from the core straight down to the land (Build 1.32)
      if (!K.lost) { const top = alt - sz * 1.6, len = top - 0.9; for (const [rad, op] of [[0.005, 0.95], [0.016, 0.28]]) { const bm = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.4, len, 10, 1, true), new THREE.MeshBasicMaterial({ color: K.glow, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
          bm.position.copy(dir).multiplyScalar(0.9 + len / 2); bm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); g.add(bm); }
        const pool = new THREE.Mesh(new THREE.CircleGeometry(0.035, 24), new THREE.MeshBasicMaterial({ color: K.glow, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); pool.position.copy(dir).multiplyScalar(0.903); pool.lookAt(dir.clone().multiplyScalar(2)); g.add(pool); }
      if (!K.lost) { const col = vortex(K.glow, alt - 0.9, 0.035, 5); col.position.copy(dir).multiplyScalar(0.9); col.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); g.add(col); ticks.push(col.userData.tick); }
    });
    // gravity vortexes between neighbouring kingdoms (swirling sideways in the gaps) and down on the land between the land masses
    for (let k = 0; k < 6; k++) {
      const a = colonies[k].userData.base, b = colonies[(k + 1) % 6].userData.base, mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(1.12);
      const v = vortex(0xb8a8ff, 0.14, 0.06, 4); v.position.copy(mid); v.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); v.position.addScaledVector(b.clone().sub(a).normalize(), -0.07); g.add(v); ticks.push(v.userData.tick);
      const lonMid = (LAND_LON[k] + 0.524), dirL = radial(0.05 * Math.sin(lonMid * 3), lonMid);
      const w = vortex(0x9affc8, 0.09, 0.05, 3); w.position.copy(dirL).multiplyScalar(0.9); w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirL); g.add(w); ticks.push(w.userData.tick);
    }
    { const v = vortex(0xffffff, 0.3, 0.05, 6); const d7 = colonies[6].userData.dir; v.position.copy(d7).multiplyScalar(1.02); v.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d7); g.add(v); ticks.push(v.userData.tick); }   // a faint thread up to the lost kingdom
    g.userData.isles = colonies; g.userData.ticks = ticks;
    // ---------- THE SUN (Build 1.33 · the start of the solar system) ----------
    const space = new THREE.Group(); space.name = 'solar-system-8080'; space.add(g);
    const SUN_DIST = 7, SUN_R = 1.6, sunG = new THREE.Group(); space.add(sunG);
    const sunTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); if (!x || !x.createImageData) return null; const N = makeNoise(1111), im = x.createImageData(512, 256), d = im.data;
      for (let j = 0; j < 256; j++) for (let i = 0; i < 512; i++) { const u = i / 512, lat = (0.5 - j / 256) * Math.PI; const sx = Math.cos(lat) * Math.cos(u * TAU), sy = Math.sin(lat), sz = Math.cos(lat) * Math.sin(u * TAU);
        const n = N(sx * 9, sy * 9 + sz * 7, 4), f = N(sx * 3 + 5, sy * 3, 3); const k = (j * 512 + i) * 4; d[k] = 255; d[k + 1] = Math.max(0, Math.min(255, 170 + n * 120 - Math.max(0, f) * 90)); d[k + 2] = Math.max(0, Math.min(255, 40 + n * 90)); d[k + 3] = 255; }
      x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const sunBall = new THREE.Mesh(new THREE.SphereGeometry(SUN_R, 64, 48), new THREE.MeshBasicMaterial({ map: sunTex, color: sunTex ? 0xffffff : 0xffc040 })); sunG.add(sunBall);
    const glowTex = (inner, outer, a) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); if (!x || !x.createRadialGradient) return null; const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, inner); gr.addColorStop(0.35, outer); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); };
    const corona = [];
    for (const [sc, inner, outer] of [[SUN_R * 3.2, 'rgba(255,250,220,1)', 'rgba(255,170,60,0.55)'], [SUN_R * 6.5, 'rgba(255,200,120,0.5)', 'rgba(255,120,40,0.18)']]) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(inner, outer), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.set(sc, sc, 1); sunG.add(sp); corona.push(sp); }
    { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); if (x && x.fillRect) { x.translate(128, 128); for (let k = 0; k < 12; k++) { x.rotate(TAU / 12); const gr = x.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(255,220,150,0.5)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = gr; x.fillRect(0, -1.5 - (k % 2) * 1.5, 128, 3 + (k % 2) * 3); }
      const rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); rays.scale.set(SUN_R * 8, SUN_R * 8, 1); sunG.add(rays); corona.push(rays); } }
    { const lb = label([['THE SUN  \u2609  \u264C LEO 5 · FIRE', 30, '#fff'], ['8080 · the living system', 22, '#ffe2a0']], ELEM.FIRE, 560, 110, 6); lb.position.y = SUN_R + 1.8; sunG.add(lb); }
    // the sunlight: one directional light from the Sun onto the planet, so the kingdoms pass through day and night
    const sunLight = new THREE.DirectionalLight(0xfff0d8, 2.8); space.add(sunLight); space.add(sunLight.target); sunLight.target.position.set(0, 0, 0);
    const night = new THREE.AmbientLight(0x3a4a7a, 0.1); space.add(night);
    const solar = buildSolar({ trinity: true }); space.add(solar);
    space.userData = { isles: colonies, ticks, earth: g.userData.earth, planet: g, sunG, sunBall, corona, sunLight, SUN_DIST, solar };
    return space;
  }
  function size() { if (!ren) return; ren.setSize(window.innerWidth, window.innerHeight, false); cam.aspect = window.innerWidth / Math.max(1, window.innerHeight); cam.fov = cam.aspect < 1 ? Math.min(80, 2 * Math.atan(Math.tan(17.5 * Math.PI / 180) / cam.aspect) * 180 / Math.PI) : 35; cam.updateProjectionMatrix(); }   // phones: keep the same width of view in portrait
  // face the realm: realm at u .5 sits on +x; turn it to the camera and tilt its latitude up to the middle
  const FACE_Y = -Math.PI / 2, FACE_X = (0.5 - REALM.v) * Math.PI;
  let last = 0;
  function loop(t) {   // (loop.lastLabel throttles the clock label)
    raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (target) { const k = 1 - Math.exp(-dt * (target.rate || 1.2)); spin.y += (target.y - spin.y) * k; spin.x += (target.x - spin.x) * k; spin.dist += (target.dist - spin.dist) * k; spin.cx = (spin.cx || 0) + (((target.cx != null ? target.cx : 0)) - (spin.cx || 0)) * k; for (const kk of ['cy', 'ly', 'lz']) spin[kk] = (spin[kk] || 0) + ((target[kk] || 0) - (spin[kk] || 0)) * k; }
    else spin.y += spin.vy * dt;   // free spin (globe after a drag, or the seven realms)
    if (pivot9) { pivot9.rotation.y = spin.y; pivot9.visible = tilt.visible && mode === 'screen'; if (pivot9.visible && !sys9 && (t > sys9At || spin.dist > 4.2 || (target && target.dist > 4.2))) { sys9 = buildSolar({ dead: true, sun: true }); sys9.position.set(-7, 0, 0); pivot9.add(sys9); } if (pivot9.visible && sys9) sys9.userData.update(t, (CLOCK.day - 1) + CLOCK.hours / 24, spin.dist); }
    globe.rotation.y = spin.y; clouds.rotation.y = spin.y + t * 0.00002; tilt.rotation.x = spin.x; cam.position.set(spin.cx || 0, spin.cy || 0, spin.dist); cam.lookAt(spin.cx || 0, spin.ly || 0, spin.lz || 0);
    ringMark.scale.setScalar(1 + Math.sin(t * 0.006) * 0.25);
    for (const tw of towerTribes) { const near = spin.dist < (tw === towerWorld ? 2.05 : 2.4) && tilt.visible; tw.userData.labels.forEach(l => { l.visible = near; }); tw.userData.glows.forEach((g, k) => { g.scale.setScalar(1 + Math.sin(t * 0.004 + k) * 0.2); }); tw.userData.smokes.forEach(sp => { const f = (t * 0.00012 + sp.userData.ph) % 1; sp.position.set(sp.userData.x, 0.75 + f * 0.9, sp.userData.z); sp.scale.setScalar(0.15 + f * 0.45); sp.material.opacity = 0.8 * (1 - f); }); }
    if (seven && seven.visible) { CLOCK.tick(dt); const U = seven.userData, dec = CLOCK.declination();
      U.planet.rotation.y = (CLOCK.hours / 24) * TAU + Math.PI / 2;   // the planet turns once per game day (24 real minutes)
      U.sunG.position.set(-Math.cos(dec) * U.SUN_DIST, Math.sin(dec) * U.SUN_DIST, 0); U.sunLight.position.copy(U.sunG.position);
      U.solar.position.copy(U.sunG.position); if (quantum && quantum.visible) quantum.userData.update(t); U.solar.userData.update(t, (CLOCK.day - 1) + CLOCK.hours / 24, spin.dist);
      U.sunBall.rotation.y = t * 0.00005; U.corona.forEach((c, k) => { c.material.rotation = t * (k === 2 ? 0.00004 : 0); if (k === 0) c.material.opacity = 0.92 + Math.sin(t * 0.003) * 0.08; });
      if (mode === 'screen' && view === 'seven' && ui && (!loop.lastLabel || t - loop.lastLabel > 500)) { loop.lastLabel = t; ui.querySelector('.here').textContent = 'THE SEVEN KINGDOMS · ' + CLOCK.label(); }
      seven.rotation.y = spin.y; seven.rotation.x = spin.x * 0.6; for (const is of seven.userData.isles) { const b = Math.sin(t * 0.0012 + is.userData.phase) * 0.012; is.position.copy(is.userData.base).addScaledVector(is.userData.dir, b); is.userData.core.rotation.y = t * 0.002; is.userData.halo.scale.setScalar(1 + Math.sin(t * 0.004 + is.userData.phase) * 0.2); is.userData.rings.forEach((rg, k) => { rg.rotation.z = t * (k ? -0.0004 : 0.0006) + is.userData.phase; }); } for (const f of seven.userData.ticks) f(t); }
    if (planes && planes.visible) { planes.rotation.y = spin.y; planes.rotation.x = spin.x * 0.6; planes.userData.update(t); if (mode === 'screen' && view === 'planes' && ui && (!loop.lastP || t - loop.lastP > 500)) { loop.lastP = t; } }
    if (amb) { const sv = !!(seven && seven.visible); amb.intensity = sv ? 0.04 : 0.6; keyL.intensity = sv ? 0 : 2.4; }
    ren.render(scene, cam);
  }
  function show3d(on) { if (!setup()) return false; canvas.style.display = on ? 'block' : 'none'; if (on && !raf) { last = 0; raf = requestAnimationFrame(loop); } if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } return true; }

  // ---------- realm map layer (2D) ----------
  let realm = null;
  function realmLayer() {
    if (realm) return realm;
    realm = document.createElement('div'); realm.id = 'r8realm';
    Object.assign(realm.style, { position: 'fixed', inset: '0', zIndex: '14', display: 'none', overflow: 'hidden', background: '#050a14', opacity: '0', transition: 'opacity 1.2s ease' });
    const wrap = document.createElement('div'); wrap.className = 'wrap'; Object.assign(wrap.style, { position: 'absolute', left: '50%', top: '50%', height: '92vh', aspectRatio: '640 / 960', transform: 'translate(-50%,-50%) scale(1)', transformOrigin: '50% 50%', transition: 'transform 5s cubic-bezier(.4,0,.2,1)' });
    const img = document.createElement('img'); img.src = window.R8080_REALM_MAP || ''; img.alt = 'RISEN 8080 world map'; Object.assign(img.style, { width: '100%', height: '100%', display: 'block', imageRendering: 'pixelated', borderRadius: '6px', boxShadow: '0 0 60px rgba(90,140,255,.35)' });
    const pin = document.createElement('div'); pin.className = 'pin'; pin.innerHTML = '<i></i><b></b>';
    Object.assign(pin.style, { position: 'absolute', transform: 'translate(-50%,-100%)', textAlign: 'center', pointerEvents: 'none' });
    const st = document.createElement('style'); st.textContent = '#r8realm .pin i{display:block;margin:0 auto;width:18px;height:18px;border-radius:50%;background:#ff4a3a;box-shadow:0 0 0 4px rgba(255,74,58,.35),0 0 18px #ff4a3a;animation:r8pin 1.2s ease-in-out infinite}#r8realm .pin b{display:block;margin-top:6px;font:700 11px/1.2 system-ui,sans-serif;letter-spacing:1.5px;color:#fff;background:rgba(10,14,24,.85);padding:4px 8px;border:1px solid rgba(255,255,255,.25);border-radius:3px;white-space:nowrap}@keyframes r8pin{50%{transform:scale(1.35)}}#r8mapui{position:fixed;inset:0;z-index:40;display:none;font-family:system-ui,sans-serif;color:#fff;pointer-events:none}#r8mapui .bar{position:absolute;top:18px;left:50%;transform:translateX(-50%);display:flex;gap:8px;pointer-events:auto}#r8mapui .bar button{font:700 12px system-ui;letter-spacing:2px;padding:8px 18px;background:rgba(10,14,24,.8);color:#cfd8ff;border:1px solid rgba(255,255,255,.25);border-radius:3px;cursor:pointer}#r8mapui .bar button.on{background:#c69bff;color:#140a24}#r8mapui .foot{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);font-size:11px;letter-spacing:1.5px;color:rgba(255,255,255,.75);background:rgba(10,14,24,.7);padding:6px 12px;border-radius:3px}#r8mapui .legend{position:absolute;left:18px;top:110px;bottom:100px;overflow:auto;width:320px;font-size:11px;line-height:1.45;background:rgba(8,8,16,.78);border:1px solid rgba(255,255,255,.18);border-radius:4px;padding:10px 12px;pointer-events:auto}#r8mapui .legend b{display:block;font-size:11.5px;letter-spacing:1px}#r8mapui .legend div{margin-bottom:6px}#r8mapui .solarbar{position:absolute;bottom:52px;left:50%;transform:translateX(-50%);display:flex;gap:6px;align-items:center;pointer-events:auto}#r8mapui .solarbar button{font:700 11px system-ui;letter-spacing:1.5px;padding:6px 12px;background:rgba(20,14,4,.85);color:#ffe2a0;border:1px solid rgba(255,194,58,.55);border-radius:3px;cursor:pointer}#r8mapui .solarbar .hint{font-size:10px;letter-spacing:1px;color:rgba(255,255,255,.6);margin-left:6px}#r8mapui .legend button{margin-top:6px;font:700 10px system-ui;letter-spacing:1px;padding:5px 8px;background:#1b2340;color:#ffe2a0;border:1px solid rgba(255,194,58,.5);border-radius:3px;cursor:pointer}#r8mapui .here{position:absolute;top:64px;left:50%;transform:translateX(-50%);font-size:13px;letter-spacing:2px;font-weight:700;text-shadow:0 2px 6px #000}';
    document.head.appendChild(st); wrap.appendChild(img); wrap.appendChild(pin); realm.appendChild(wrap); document.body.appendChild(realm);
    const pl = document.createElement('div'); pl.className = 'pins'; Object.assign(pl.style, { position: 'absolute', inset: '0', pointerEvents: 'none' }); wrap.appendChild(pl); realm.pinLayer = pl;
    st.textContent += '#r8realm .ep{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;cursor:default}#r8realm .ep i{display:block;width:12px;height:12px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 10px currentColor}#r8realm .ep span{position:absolute;left:16px;top:-4px;white-space:nowrap;font:700 10px/1.2 system-ui,sans-serif;letter-spacing:1px;color:#fff;background:rgba(8,10,18,.85);padding:3px 6px;border-radius:3px;border-left:3px solid currentColor}';
    img.addEventListener('click', e => { if (!window.RISEN_MAPS_EDIT || !window.RISEN_MAPS_EDITOR) return; const r = img.getBoundingClientRect(); window.RISEN_MAPS_EDITOR.drop({ era: '9180', x: +((e.clientX - r.left) / r.width).toFixed(4), y: +((e.clientY - r.top) / r.height).toFixed(4) }); });
    realm.wrap = wrap; realm.pin = pin; return realm;
  }
  function pinAt(p) { const R = realmLayer(); if (!p) { R.pin.style.display = 'none'; return null; } R.pin.style.display = ''; R.pin.style.left = (p.x * 100) + '%'; R.pin.style.top = (p.y * 100) + '%'; R.pin.querySelector('b').textContent = 'YOU ARE HERE · ' + p.name; return p; }
  function pinTo(key) { const R = realmLayer(), p = PLACES[key] || PLACES.badlands; R.pin.style.left = (p.x * 100) + '%'; R.pin.style.top = (p.y * 100) + '%'; R.pin.querySelector('b').textContent = 'YOU ARE HERE · ' + p.name; return p; }
  function drawRealmPins() {
    const R = realmLayer(); R.pinLayer.innerHTML = '';
    for (const p of pinsFor('9180')) { if (p.x == null) continue; const d = document.createElement('div'); d.className = 'ep'; d.style.left = (p.x * 100) + '%'; d.style.top = (p.y * 100) + '%'; d.style.color = PIN_COL[p.type] || '#fff';
      d.innerHTML = '<i style="background:' + (PIN_COL[p.type] || '#fff') + '"></i><span></span>'; d.querySelector('span').textContent = p.name; d.title = (p.type || '') + (p.note ? ' — ' + p.note : ''); R.pinLayer.appendChild(d); }
  }
  // pins with lat/lon on a globe (9180 on the Earth globe, 8080 on the Seven Kingdoms)
  const globePins = { '9180': null, '8080': null };
  function drawGlobePins(era) {
    const parent = era === '8080' ? (seven && seven.userData.earth) : globe; if (!parent) return;
    if (globePins[era]) parent.remove(globePins[era]); const g = new THREE.Group(); globePins[era] = g; parent.add(g);
    const r = parent.geometry.parameters.radius;
    for (const p of pinsFor(era)) { if (p.lat == null) continue; const col = new THREE.Color(PIN_COL[p.type] || '#ffffff');
      const th = Math.PI / 2 - p.lat, dir = new THREE.Vector3(-Math.cos(p.lon) * Math.sin(th), Math.cos(th), Math.sin(p.lon) * Math.sin(th));
      const m = new THREE.Mesh(new THREE.SphereGeometry(r * 0.025, 12, 8), new THREE.MeshBasicMaterial({ color: col })); m.position.copy(dir).multiplyScalar(r * 1.01); g.add(m);
      const c = document.createElement('canvas'); c.width = 384; c.height = 64; const x = c.getContext('2d'); if (x && x.fillText) { x.fillStyle = 'rgba(8,10,18,.85)'; x.fillRect(4, 8, 376, 48); x.fillStyle = '#' + col.getHexString(); x.fillRect(4, 8, 8, 48); x.fillStyle = '#fff'; x.font = 'bold 24px system-ui,sans-serif'; x.fillText(p.name, 22, 42);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); sp.scale.set(r * 0.36, r * 0.06, 1); sp.position.copy(dir).multiplyScalar(r * 1.12); g.add(sp); } }
  }
  function zoomTo(key, scale) { const R = realmLayer(), p = PLACES[key] || PLACES.badlands; R.wrap.style.transform = 'translate(-50%,-50%) scale(' + scale + ') translate(' + ((0.5 - p.x) * 100) + '%,' + ((0.5 - p.y) * 100) + '%)'; }

  // ---------- 1) the opening flight ----------
  const opening = {
    active: false,
    start() {
      if (!show3d(true)) return; opening.active = true; mode = 'open'; tilt.visible = glow.visible = true; if (seven) seven.visible = false; if (planes) planes.visible = false;
      const nar = document.getElementById('narrator'); if (nar) nar.style.background = 'rgba(0,0,0,.18)';
      canvas.style.opacity = '0'; canvas.style.transition = 'opacity 1.6s ease'; setTimeout(() => { canvas.style.opacity = '1'; }, 30);
      spin = { y: FACE_Y - 2.6, x: 0.1, vy: 0.05, dist: 6 }; target = { y: FACE_Y - 1.4, x: 0.15, dist: 3.6, rate: 0.6 };
    },
    stage(i) {   // one per narrator line
      if (!opening.active) return;
      if (i === 1) target = { y: FACE_Y - 0.25, x: FACE_X * 0.8, dist: 2.7, rate: 0.9 };
      if (i === 2) target = { y: FACE_Y, x: FACE_X, dist: 2.05, rate: 1.0 };
      if (i === 3) target = { y: FACE_Y + 0.02, x: FACE_X, dist: 1.45, rate: 1.0 };
      if (i === 4) { target = { y: FACE_Y - 0.02, x: FACE_X - 0.07, dist: 1.36, rate: .8 }; opening.realmAt = performance.now(); }   // maps 1.41 (Shore): no realm-map picture — the globe flight ends close in on the Tower World's brown red-rock badlands, where they are
    },
    async end() {
      if (!opening.active) return; opening.active = false;
      if (opening.realmAt) { const left = 5600 - (performance.now() - opening.realmAt); if (left > 0) await new Promise(r => setTimeout(r, left)); opening.realmAt = 0; }   // let the push-in on Level 1 finish
      const R = realmLayer(); R.style.transition = 'opacity .9s ease'; R.style.opacity = '0'; canvas.style.opacity = '0';
      await new Promise(r => setTimeout(r, 950)); R.style.display = 'none'; R.style.transition = 'opacity 1.2s ease'; show3d(false); mode = null; target = null;
      const nar = document.getElementById('narrator'); if (nar) nar.style.background = '';
    },
  };

  // ---------- maps 1.42 · THE JOURNEY (Shore 2026-12-03): Asura and Nova leave the Tower World on the board, go down past Ground Zero
  // and fly south over the ocean to the white land at the bottom of the 9180 Earth — the ancient temple at its centre.
  // A pink spark (the dome) runs along the globe from the Tower World to the south; the camera rides with it. Clean fade in / out.
  const journey = {
    async run(sec, opt) { if (!show3d(true)) return; sec = sec || 9; mode = 'open'; tilt.visible = glow.visible = true; if (seven) seven.visible = false; if (planes) planes.visible = false;
      canvas.style.transition = 'opacity 1s ease'; canvas.style.opacity = '0'; setTimeout(() => { canvas.style.opacity = '1'; }, 30);
      const P = (u, v) => { const lat = (0.5 - v) * Math.PI, phi = u * TAU, th = Math.PI / 2 - lat; return new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)); };
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff9ac8 })), halo = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff7aa8, transparent: true, opacity: .35, depthWrite: false }));
      dot.add(halo); globe.add(dot); const trail = [];
      const V1 = (opt && opt.toV) || 0.965, U1 = (opt && opt.toU != null) ? opt.toU : REALM.u;
      spin = { y: FACE_Y, x: FACE_X, vy: 0, dist: 1.36 }; target = null;
      const t0 = performance.now();
      await new Promise(res => { const step = () => { const t = Math.min(1, (performance.now() - t0) / (sec * 1000)), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const v = REALM.v + (V1 - REALM.v) * e, u = REALM.u + (U1 - REALM.u) * e, alt = 1.012 + Math.sin(Math.min(1, t * 4) * Math.PI / 2) * .012;
        dot.position.copy(P(u, v).multiplyScalar(alt));
        if (trail.length < 160 && Math.random() < .5) { const tr = new THREE.Mesh(new THREE.SphereGeometry(0.004, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffc8de, transparent: true, opacity: .7 })); tr.position.copy(dot.position); globe.add(tr); trail.push(tr); }
        target = { y: FACE_Y - (u - REALM.u) * TAU, x: (0.5 - v) * Math.PI, dist: 1.36 + Math.sin(t * Math.PI) * .75 - t * .12, rate: 3.5 };
        if (t < 1) requestAnimationFrame(step); else res(); }; step(); });
      await new Promise(r => setTimeout(r, 900)); canvas.style.opacity = '0'; await new Promise(r => setTimeout(r, 1000));
      globe.remove(dot); for (const tr of trail) globe.remove(tr); show3d(false); mode = null; target = null; } };

  // ---------- 2) the map screen ----------
  let ui = null, view = 'globe', unpause = null, drag = null;
  function buildUI() {
    if (ui) return ui; realmLayer(); ui = document.createElement('div'); ui.id = 'r8mapui';
    ui.innerHTML = '<div class="bar"><button data-v="globe">9180 · EARTH</button><button data-v="realm">9180 · REALM MAP</button><button data-v="seven">8080 · THE SEVEN KINGDOMS</button><button data-v="planes">THE CELESTIAL PLANES</button></div><div class="here"></div><div class="legend" hidden></div><div class="foot">Q / E or L1 / R1 switch view · drag or arrows turn the globe · Tab, Esc or ○ close</div>';
    ui.querySelectorAll('button').forEach(b => b.addEventListener('click', () => setView(b.dataset.v)));
    ui.querySelector('.legend').innerHTML = SEVEN.map(K => '<div><b style="color:#' + K.glow.toString(16).padStart(6, '0') + '">#' + K.n + ' ' + K.name + '</b>' + K.core + ' (' + K.power + ') · Titan: ' + K.titan + '</div>').join('') + '<div style="opacity:.75">Under them: the cracked Earth (Ground Zero), six connected land masses, gravity vortexes between the kingdoms and on the land.</div>'
      + '<div style="margin-top:8px;border-top:1px solid rgba(255,255,255,.15);padding-top:8px"><b style="color:#ffc23a">THE SUN · solar clock</b>1 real second = 1 game minute (a day = 24 real minutes). A year = ' + SOLAR.YEAR_DAYS + ' game days, so the solstices come every ' + (SOLAR.YEAR_DAYS / 2) + ' days.<br>'
      + '</div><div style="margin-top:8px;border-top:1px solid rgba(255,255,255,.15);padding-top:8px"><b style="color:#c69bff">THE ZODIAC TRINITY</b>'
      + '<span style="color:#4ae0ff">○ WAVE</span> — circular ripples (1) · <span style="color:#ffd23a">┼ GRID</span> — straight lines, the life grid (2) · <span style="color:#ff4a8a">□ CURRENT</span> — squares (3). Keys 1 / 2 / 3 show or hide each.</div>'
      + '<div style="margin-top:8px;border-top:1px solid rgba(255,255,255,.15);padding-top:8px"><b style="color:#ffc23a">ZODIAC TECHNIQUES IN THE STORY</b>' + Object.entries(MOVES).map(([k, v]) => '<span style="color:' + ELEM[SIGN[k][3]] + '">' + SIGN[k][2] + ' ' + k + ' ' + SIGN[k][0] + '</span>: ' + v.join(', ')).join('<br>') + '</div>';
    const sb = document.createElement('div'); sb.className = 'solarbar'; sb.innerHTML = '<button data-f="earth">EARTH</button><button data-f="sun">THE SUN</button><button data-f="system">SOLAR SYSTEM</button><button data-f="tower" class="twb">TOWER WORLD</button><button data-f="quantum" class="qmb">QUANTUM MAP</button><button data-f="hour">+1 HOUR</button><span class="hint">F cycles · W Tower World · M Quantum Map (8080) · T +1 hour</span>'; ui.appendChild(sb);
    sb.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.dataset.f === 'hour') addHour(); else focusSolar(b.dataset.f); }));
    { const nb = document.createElement('div'); nb.className = 'navbar'; const col = id => { const R = REALMS_X.find(r => r.id === id); return R ? R.col : '#ffffff'; };
      nb.innerHTML = NAV.map(id => '<button data-n="' + id + '" style="border-color:' + col(id) + ';color:' + col(id) + '">' + (id === 'overview' ? 'WHOLE MAP' : id.toUpperCase()) + '</button>').join('') + '<button data-v2="voice">🔊</button><span class="hint">N / B next · back</span>';
      nb.style.cssText = 'position:absolute;bottom:92px;left:50%;transform:translateX(-50%);display:none;gap:5px;flex-wrap:wrap;justify-content:center;max-width:96vw;pointer-events:auto';
      nb.querySelectorAll('button').forEach(b => { b.style.cssText += ';font:700 11px system-ui;letter-spacing:1.3px;padding:6px 10px;background:rgba(8,6,18,.85);border:1px solid;border-radius:3px;cursor:pointer';
        b.addEventListener('click', () => { if (b.dataset.v2) { navVoice = !navVoice; b.textContent = navVoice ? '🔊' : '🔇'; if (!navVoice) try { speechSynthesis.cancel(); } catch (e) {} } else navTo(b.dataset.n); }); });
      { const h = nb.querySelector('.hint'); h.style.cssText = 'font-size:10px;letter-spacing:1px;color:rgba(255,255,255,.6);margin-left:6px'; }
      const st2 = document.createElement('style'); st2.textContent = '#r8mapui .navbar button.on{background:rgba(255,255,255,.18)!important;box-shadow:0 0 12px currentColor}'; document.head.appendChild(st2);
      ui.appendChild(nb); }
    document.body.appendChild(ui);
    window.addEventListener('pointerdown', e => { if (mode === 'screen' && view !== 'realm' && e.target === canvas) drag = { x: e.clientX, y: e.clientY }; });
    window.addEventListener('pointermove', e => { if (!drag) return; spin.y += (e.clientX - drag.x) * 0.006; spin.x = Math.max(-1.2, Math.min(1.2, spin.x + (e.clientY - drag.y) * 0.006)); drag = { x: e.clientX, y: e.clientY, moved: true }; target = null; spin.vy = 0; });
    window.addEventListener('pointerup', e => { const moved = drag && drag.moved; drag = null;
      if (!window.RISEN_MAPS_EDIT || !window.RISEN_MAPS_EDITOR || moved || mode !== 'screen' || view === 'realm' || e.target !== canvas) return;
      const rc = new THREE.Raycaster(), v = new THREE.Vector2(e.clientX / window.innerWidth * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1); rc.setFromCamera(v, cam);
      if (view === 'planes') return; const tgt = view === 'seven' ? seven.userData.earth : globe, hit = rc.intersectObject(tgt, false)[0]; if (!hit) return;
      const loc = tgt.worldToLocal(hit.point.clone()).normalize(), lat = Math.asin(loc.y), lon = Math.atan2(loc.z, -loc.x);
      window.RISEN_MAPS_EDITOR.drop({ era: view === 'seven' ? '8080' : '9180', lat: +lat.toFixed(4), lon: +((lon + TAU) % TAU).toFixed(4) }); });
    return ui;
  }
  function addHour() { CLOCK.hours += 1; if (CLOCK.hours >= 24) { CLOCK.hours -= 24; CLOCK.day++; } }
  let focus = 'earth';
  function focusSolar(which) {   // swing the view: the Earth, the Sun beside it, or the whole solar system from above
    if (which === 'quantum') { setQuantum(!quantumOn); return; } if (quantumOn && view === 'seven') { quantumOn = false; if (quantum) quantum.visible = false; cam.near = 0.1; cam.far = 220; cam.updateProjectionMatrix(); if (ui) ui.querySelectorAll('[data-f=quantum]').forEach(b => b.classList.remove('on')); try { window.dispatchEvent(new CustomEvent('risenmaps:quantum', { detail: false })); } catch (e) {} }
    const prevFocus = focus; focus = which; spin.vy = 0; const is8080 = view === 'seven';
    if (which === 'sun') target = { y: Math.PI, x: 0.1, dist: 12.5, cx: 3.6, rate: 1.6 };   // the Sun to the right, the Earth still in frame
    else if (which === 'tower') {   // Build 1.35: the Tower World, seen from the side · 1.36: pressing it again visits the other tribes in turn
      const all = [{ u: REALM.u, v: REALM.v, name: 'THE TOWER WORLD · the Mid City Realm' }].concat(TRIBES_9180); const k = focusSolar.tw = (focusSolar.tw == null || prevFocus !== 'tower' ? 0 : (focusSolar.tw + 1) % all.length), TR = all[k];
      target = { y: Math.PI / 2 - TR.u * TAU, x: (0.5 - TR.v) * Math.PI - 0.6, dist: 1.55, cy: 0.35, ly: 0.6, lz: 0.88, cx: 0, rate: 1.6 };
      if (ui) ui.querySelector('.here').textContent = (k ? TR.name + (TR.ruined ? ' · ruins, destroyed in the war' : ' · still standing') : TR.name) + ' · 9180   (' + (k + 1) + ' / ' + all.length + ')'; }
    else if (which === 'system') target = { y: Math.PI + 0.3, x: is8080 ? 1.25 : 0.75, dist: 80, cx: 7, rate: 1.4 };
    else target = is8080 ? { y: 0.6, x: 0.3, dist: 4.4, cx: 0, rate: 1.6 } : { y: FACE_Y, x: FACE_X, dist: 2.6, cx: 0, rate: 1.6 };
  }
  const FOCUS_NEXT = { earth: 'sun', sun: 'system', system: 'earth' };
  // ---------- Build 1.40 · THE REALM NAVIGATOR (Celestial Planes page + the Quantum Map on 8080) ----------
  // One button per realm: the camera flies to it for a close-up, the name shows at the top and is read out loud (🔊 turns that off).
  const NAV = ['overview', 'human', 'magic', 'spiritual', 'celestial', 'oasis', 'demonic', 'chrono'];
  let navAt = 'overview', navVoice = true;
  function say(txt) { try { if (!navVoice || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.rate = 0.92; speechSynthesis.speak(u); } catch (e) {} }
  function navTo(id) {
    if (!(view === 'planes' || quantumOn)) return; navAt = id; spin.vy = 0;
    const R = REALMS_X.find(r => r.id === id), yP = !R || R.container ? 0 : R.under ? -DIM_R(7) : R.dims[0] === 1 ? 0 : DIM_R(R.dims[0]);
    const side = R && !R.container ? (REALMS_X.filter(r => !r.container).indexOf(R) % 2 ? -1 : 1) : 0;
    if (view === 'planes') {
      if (id === 'overview') target = { y: 0, x: 0, dist: 74, rate: 1.4 };
      else if (id === 'chrono') target = { y: spin.y, x: 0.1, dist: 52, rate: 1.2 };
      else target = { y: 0, x: 0, cx: side * 1.4, cy: yP + 0.6, ly: yP + 0.2, lz: 0, dist: id === 'human' ? 9 : 6.5, rate: 1.3 };
    } else {
      if (id === 'overview') target = { y: Math.PI + 0.35, x: 0.3, dist: 17000, cx: 0, rate: 1.1 };
      else if (id === 'chrono') target = { y: spin.y, x: 0.1, dist: 26000, cx: 0, rate: 1.0 };
      else { const ry = target && target.y != null ? target.y : spin.y; seven.rotation.set(0, ry, 0); seven.updateMatrixWorld(true);
        const w = quantum.localToWorld(new THREE.Vector3(0, yP * QM_S, 0)), D = id === 'human' ? 140 : ['magic', 'spiritual', 'demonic'].includes(id) ? 150 : 700;
        target = { y: ry, x: 0, cx: w.x + side * D * 0.25, cy: w.y + D * 0.2, ly: w.y, lz: w.z, dist: w.z + D, rate: 1.0 }; }
    }
    const nm = id === 'overview' ? (view === 'planes' ? 'The Celestial Planes' : 'The Quantum Map') : id === 'chrono' ? 'Chrono, heaven. Beyond it, only God.' : R.name.split(' · ')[0].toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
    if (ui) { ui.querySelector('.here').textContent = id === 'overview' ? (view === 'planes' ? 'THE CELESTIAL PLANES — inside Chrono (heaven); beyond it, only God' : 'THE QUANTUM MAP over 8080') : (R.name + (R.law ? ' · ' + R.law : '') + ' · ' + R.chakra + ' chakra · ' + R.hz + ' Hz' + (REALM_PLACES[id] && REALM_PLACES[id].length ? ' · its worlds are waiting for names' : ''));
      ui.querySelectorAll('.navbar [data-n]').forEach(b => b.classList.toggle('on', b.dataset.n === id)); }
    say(nm);
  }
  function navStep(d) { navTo(NAV[(NAV.indexOf(navAt) + d + NAV.length) % NAV.length]); }
  function showNav() { if (!ui) return; const nb = ui.querySelector('.navbar'); if (nb) nb.style.display = (view === 'planes' || quantumOn) ? 'flex' : 'none'; }
  window.addEventListener('risenmaps:quantum', () => { navAt = 'overview'; showNav(); if (ui) ui.querySelectorAll('.navbar [data-n]').forEach(b => b.classList.toggle('on', b.dataset.n === 'overview')); });
  function setView(v) {
    if (quantumOn && v !== 'seven') { quantumOn = false; if (quantum) quantum.visible = false; if (cam) { cam.near = 0.1; cam.far = 220; cam.updateProjectionMatrix(); } try { window.dispatchEvent(new CustomEvent('risenmaps:quantum', { detail: false })); } catch (e) {} }
    view = v; buildUI().querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    const R = realmLayer(), p = pinAt(HOST().place());
    ui.querySelector('.here').textContent = p ? (p.lvl ? p.lvl + ' · ' : '') + p.name : 'THE MID CITY REALM · year 9180'; drawRealmPins();
    spin.cx = 0; spin.cy = spin.ly = spin.lz = 0; focus = 'earth'; const isSeven = v === 'seven', isPlanes = v === 'planes'; if (isSeven) ensureSeven(); if (isPlanes) ensurePlanes(); { const sbx = ui.querySelector('.solarbar'); if (sbx) sbx.style.display = v === 'realm' || isPlanes ? 'none' : 'flex'; const tb = ui.querySelector('.solarbar .twb'); if (tb) tb.style.display = v === 'globe' ? '' : 'none'; const qb = ui.querySelector('.solarbar .qmb'); if (qb) { qb.style.display = v === 'seven' ? '' : 'none'; qb.classList.remove('on'); } } ui.querySelector('.legend').hidden = true; if (setup()) { tilt.visible = glow.visible = !isSeven && !isPlanes; if (seven) seven.visible = isSeven; if (planes) planes.visible = isPlanes; }
    if (setup()) { drawGlobePins('9180'); drawGlobePins('8080'); }
    navAt = 'overview'; showNav(); ui.querySelectorAll('.navbar [data-n]').forEach(b => b.classList.toggle('on', b.dataset.n === 'overview'));
    if (isPlanes) { ui.querySelector('.here').textContent = 'THE CELESTIAL PLANES — inside Chrono (heaven); beyond it, only God'; R.style.display = 'none'; R.style.opacity = '0'; show3d(true); canvas.style.opacity = '1'; canvas.style.pointerEvents = 'auto'; target = { y: 0, x: 0, dist: 74, rate: 1.4 }; spin.vy = 0; spin.y = -0.5; spin.x = 0.15; spin.dist = 90; return; }
    if (isSeven) { ui.querySelector('.here').textContent = 'THE SEVEN KINGDOMS — floating colonies over the cracked Earth (saved for a later part of the story)'; ui.querySelector('.legend').hidden = false; R.style.display = 'none'; R.style.opacity = '0'; show3d(true); canvas.style.opacity = '1'; canvas.style.pointerEvents = 'auto'; target = null; spin.vy = 0; spin.y = 0.6; spin.x = 0.3; spin.dist = 4.4; return; }
    if (v === 'globe') { R.style.display = 'none'; R.style.opacity = '0'; show3d(true); canvas.style.opacity = '1'; canvas.style.pointerEvents = 'auto'; spin.vy = 0; spin.y = FACE_Y - 0.5; spin.x = FACE_X; spin.dist = 3.2; target = { y: FACE_Y, x: FACE_X, dist: 2.6, rate: 2.5 }; }
    else { show3d(false); canvas.style.pointerEvents = 'none'; R.style.display = 'block'; R.wrap.style.transition = 'none'; R.wrap.style.transform = 'translate(-50%,-50%) scale(1)'; setTimeout(() => { R.style.opacity = '1'; }, 30); }
  }
  const NEXT = { globe: 'realm', realm: 'seven', seven: 'planes', planes: 'globe' }, PREV = { globe: 'planes', realm: 'globe', seven: 'realm', planes: 'seven' };
  const screen = {
    open() {
      if (opening.active || mode === 'screen' || !setup()) return; const H = HOST();
      if (H.blocked && H.blocked()) return;
      canvas.style.zIndex = '41'; canvas.style.background = 'radial-gradient(circle at 50% 45%, #10182c, #03050b 70%)'; realmLayer().style.zIndex = '41'; buildUI().style.zIndex = '42';
      mode = 'screen'; unpause = H.pause ? H.pause() : null; buildUI().style.display = 'block'; setView(view);
    },
    close() { if (mode !== 'screen') return; mode = null; canvas.style.zIndex = '14'; canvas.style.background = ''; realmLayer().style.zIndex = '14'; tilt.visible = glow.visible = true; if (seven) seven.visible = false; if (planes) planes.visible = false; ui.style.display = 'none'; const R = realmLayer(); R.style.display = 'none'; R.style.opacity = '0'; show3d(false); canvas.style.pointerEvents = 'none'; if (unpause) unpause(); unpause = null; },
    toggle() { mode === 'screen' ? screen.close() : screen.open(); },
  };
  window.addEventListener('wheel', e => { if (mode !== 'screen' || view === 'realm' || e.target !== canvas) return; e.preventDefault(); window.RISEN_WORLD_MAPS.zoomBy(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
  window.addEventListener('keydown', e => {
    if (e.code === 'Tab') { e.preventDefault(); screen.toggle(); return; }
    if (mode !== 'screen') return;
    if (e.code === 'Escape') screen.close();
    if (e.code === 'KeyE') setView(NEXT[view]); if (e.code === 'KeyQ') setView(PREV[view]);
    if (view === 'planes' || quantumOn) { if (e.code === 'KeyN') navStep(1); if (e.code === 'KeyB') navStep(-1); }   // Build 1.40
    if (view !== 'realm') { if (e.code === 'KeyT') addHour(); if (e.code === 'KeyF') focusSolar(FOCUS_NEXT[focus]); if (e.code === 'KeyW' && view === 'globe') focusSolar('tower'); if (e.code === 'KeyM' && view === 'seven') setQuantum(!quantumOn); }
    if (view === 'seven') { const T3 = seven.userData.solar.userData.tri; if (e.code === 'Digit1') T3.wave.visible = !T3.wave.visible; if (e.code === 'Digit2') T3.grid.visible = !T3.grid.visible; if (e.code === 'Digit3') T3.current.visible = !T3.current.visible; }
    if (view !== 'realm') { if (e.code === 'ArrowLeft') { spin.y -= 0.15; target = null; } if (e.code === 'ArrowRight') { spin.y += 0.15; target = null; } if (e.code === 'ArrowUp') spin.x = Math.max(-1.2, spin.x - 0.1); if (e.code === 'ArrowDown') spin.x = Math.min(1.2, spin.x + 0.1); }
  }, true);
  // controller: touchpad (17) or Create (8) toggles; in the map, L1/R1 switch view, ○ closes, left stick turns the globe
  const held = {}; function padTick() {
    requestAnimationFrame(padTick);
  // a MAPS button on the title screen, next to the poly switch
  (function titleButton(tries) {
    const H = HOST(), anchor = H.titleAnchor && H.titleAnchor(); if (!anchor || !anchor.parentNode || (H.blocked && H.blocked())) { if (tries < 80) setTimeout(() => titleButton(tries + 1), 250); return; }
    if (document.getElementById('mapsbtn')) return;
    const b = document.createElement('button'); b.id = 'mapsbtn'; b.type = 'button'; b.textContent = 'World maps · 9180 + 8080 (Tab)';
    b.style.cssText = 'margin-left:12px;padding:9px 14px;border-radius:6px;border:1px solid rgba(198,155,255,.6);background:rgba(20,10,36,.45);color:#e6d8ff;font:600 12px Inter,Arial,sans-serif;letter-spacing:.06em;cursor:pointer';
    b.onclick = e => { e.stopPropagation(); screen.open(); }; anchor.insertAdjacentElement('afterend', b);
  })(0);
    const pads = navigator.getGamepads ? navigator.getGamepads() : []; const p = pads && Array.from(pads).find(x => x && x.connected); if (!p) return;
    const b = i => !!(p.buttons[i] && p.buttons[i].pressed), edge = i => { const v = b(i), was = held[i]; held[i] = v; return v && !was; };
    if (edge(17) || edge(8)) screen.toggle();
    const l1 = edge(4), r1 = edge(5), o = edge(1);
    if (mode === 'screen') { if (r1) setView(NEXT[view]); if (l1) setView(PREV[view]); if (o) screen.close();
      if (view !== 'realm' && p.axes) { const ax = p.axes[0] || 0, ay = p.axes[1] || 0; if (Math.abs(ax) > 0.2) { spin.y += ax * 0.04; target = null; } if (Math.abs(ay) > 0.2) spin.x = Math.max(-1.2, Math.min(1.2, spin.x + ay * 0.03)); } }
  }
  requestAnimationFrame(padTick);

  window.RISEN_WORLD_MAPS = window.R8080_MAPS = { opening, journey, screen, PLACES, BEAT_PLACE, SEVEN, setView: v => setView(v), focus: w => focusSolar(w), addHour: () => addHour(),
    zoomBy: f => { const mx = quantumOn ? 40000 : 120; if (target && target.lz) target.dist = target.lz + Math.max(1.3, Math.min(mx, (target.dist - target.lz) * f)); else if (target) target.dist = Math.max(1.3, Math.min(mx, target.dist * f)); else spin.dist = Math.max(1.3, Math.min(mx, spin.dist * f)); }, quantum: on => setQuantum(on == null ? !quantumOn : !!on), nav: id => navTo(id), places: REALM_PLACES, redraw: () => { if (realm) drawRealmPins(); if (ren) { drawGlobePins('9180'); drawGlobePins('8080'); } }, _dbg: () => { if (!ringMark) return null; const v = new THREE.Vector3(); globe.updateMatrixWorld(true); ringMark.getWorldPosition(v); return { spin: Object.assign({}, spin), FACE_Y, FACE_X, ring: v.toArray().map(n => +n.toFixed(3)) }; } };
}());
