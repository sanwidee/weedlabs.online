// Weed Labs "San" voxel mascot (proportions, palette, hair, face and outfit from _hq/artifacts/weedlabs-mascot/mascot.html).
// Shared by the world (game.js) and the library (library.js). Takes THREE and a canvas factory; returns the parts the walk cycle swings.
export function buildMascot(THREE, cv) {
  const C = { skin: '#f0b98c', skinShade: '#d89c72', blush: '#e8806e', blushLo: '#eca287', hair: '#24242c', hairHi: '#3b3b48', sage: '#a9b18d', sageHi: '#b9c09f', sageDark: '#7d8764', cream: '#f3ecd6', trousers: '#1f1f27', shoe: '#18181e', toe: '#6d6d78', strap: '#23232b', buckle: '#8d8d99', pack: '#2c2c35', packPocket: '#383843', watch: '#2e2e36', glint: '#00c896', eye: '#1c1c24', mouth: '#7b403b' };
  const shade = (hex, f) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
  const lit = (t) => new THREE.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.4 }); // keeps the mascot bright under the warm room light
  const nearest = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  // small cubes with thin seams: every logical pixel is 2x2, its right column and bottom row are a touch darker
  const pixelTex = (w, h, at) => { const c = cv(w * 2, h * 2), x = c.getContext('2d'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const col = at(i, j); x.fillStyle = col; x.fillRect(i * 2, j * 2, 2, 2); x.fillStyle = shade(col, 0.93); x.fillRect(i * 2 + 1, j * 2, 1, 2); x.fillRect(i * 2, j * 2 + 1, 2, 1); } return nearest(c); };
  const cache = {};
  const seam = (hex, rx, ry) => { const k = hex + rx.toFixed(1) + ry.toFixed(1); return cache[k] || (cache[k] = lit(nearest((() => { const c = cv(4, 4), x = c.getContext('2d'); x.fillStyle = hex; x.fillRect(0, 0, 4, 4); x.fillStyle = shade(hex, 0.92); x.fillRect(3, 0, 1, 4); x.fillRect(0, 3, 4, 1); return c; })(), [rx, ry]))); };
  const CELL = 1.1;
  const cubeMats = (w, h, d, hex) => [seam(hex, d / CELL, h / CELL), seam(hex, d / CELL, h / CELL), seam(hex, w / CELL, d / CELL), seam(hex, w / CELL, d / CELL), seam(hex, w / CELL, h / CELL), seam(hex, w / CELL, h / CELL)];
  const part = (parent, w, h, d, hex, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cubeMats(w, h, d, hex)); o.position.set(x, y, z); parent.add(o); return o; };
  const glow = (parent, w, h, d, hex, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: hex })); o.position.set(x, y, z); parent.add(o); return o; };

  // head faces. Front 34 x 32 logical pixels (0.5 unit each): hair fringe, brows, big eyes with highlights, blush, nose, smile.
  const HW = 34, HH = 32, ell = (i, j, cx, cy, rx, ry) => ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1;
  const front = pixelTex(HW, HH, (i, j) => {
    const fringe = j < 7 + (i < 9 ? 3 : i < 17 ? 1 : 0) - (i > 26 ? 1 : 0), sideH = (i < 2 || i > 31) && j < 16;
    if (fringe || sideH) return (i * 7 + j * 3) % 11 === 0 ? C.hairHi : C.hair;
    for (const cx of [9, 25]) {
      if (ell(i, j, cx, 20, 2.7, 3.4)) return (i >= cx && i <= cx + 1 && j >= 18 && j <= 19) || (i === cx - 1 && j === 22) ? '#ffffff' : C.eye;
      if (j === 16 && Math.abs(i - cx) <= 3.5) return C.eye; // lid line
      if ((j === 13 && Math.abs(i - cx) <= 3) || (j === 14 && Math.abs(i - cx) === 4)) return C.eye; // brow
      if (ell(i, j, cx < 17 ? 4.5 : 29.5, 24, 3.2, 2.1)) return ell(i, j, cx < 17 ? 4.5 : 29.5, 24, 2, 1.2) ? C.blush : C.blushLo;
    }
    if (i === 17 && j === 23) return C.skinShade; if (i === 16 && j === 24) return C.skinShade;
    if ((j === 27 && i >= 14 && i <= 20) || (j === 26 && (i === 13 || i === 21))) return C.mouth;
    return C.skin;
  });
  const sideTex = (flip) => pixelTex(30, HH, (i, j) => { const u = flip ? 29 - i : i; if (j < 7 || (u > 21 && j < 23) || (u < 2 && j < 13)) return C.hair; if (u >= 11 && u <= 14 && j >= 14 && j <= 20) return C.skinShade; return C.skin; });
  const backTex = pixelTex(HW, HH, (i, j) => (j < 23 ? ((i * 5 + j) % 13 === 0 ? C.hairHi : C.hair) : C.skin));
  const topTex = pixelTex(HW, 30, (i, j) => ((i * 3 + j * 5) % 9 === 0 ? C.hairHi : C.hair));
  const mat = (t) => lit(t);

  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.scale.setScalar(0.062);
  // head
  const head = new THREE.Mesh(new THREE.BoxGeometry(17, 15.7, 15), [mat(sideTex(false)), mat(sideTex(true)), mat(topTex), seam(C.skin, 5, 5), mat(front), mat(backTex)]);
  head.position.set(0, 23.35, 0); body.add(head);
  part(body, 17.8, 1.4, 15.8, C.hair, 0, 31.3, 0); // hair volume on top
  part(body, 3.6, 2, 3.6, C.skin, 0, 15.2, 0); // neck
  // torso: sage polo with V notch, collar, placket and two buttons, black pack straps with buckles, trouser band
  part(body, 11, 8.2, 7, C.sage, 0, 10.6, 0); part(body, 11.2, 0.9, 7.2, C.sageDark, 0, 6.95, 0);
  part(body, 2.6, 2, 0.5, C.skin, 0, 13.8, 3.55); part(body, 2.6, 1.5, 0.7, C.sageDark, -2.1, 14.2, 3.5); part(body, 2.6, 1.5, 0.7, C.sageDark, 2.1, 14.2, 3.5);
  part(body, 1.2, 5.4, 0.4, C.sageHi, 0, 10.0, 3.6); glow(body, 0.7, 0.7, 0.3, C.cream, 0, 12.2, 3.85); glow(body, 0.7, 0.7, 0.3, C.cream, 0, 10.2, 3.85);
  [-1, 1].forEach((s) => { part(body, 1.8, 6.8, 7.5, C.strap, s * 3.4, 11.3, 0); part(body, 2.0, 0.9, 0.4, C.buckle, s * 3.4, 10.4, 3.85); });
  part(body, 9.6, 9, 4.6, C.pack, 0, 10, -5.8); part(body, 7, 3.4, 0.6, C.packPocket, 0, 7.8, -8.3);
  // legs and shoes (swing from the hip), grey toe caps
  const leg = (s) => { const g = new THREE.Group(); g.position.set(s * 2.55, 7, 0); body.add(g); part(g, 4.7, 5.2, 4.7, C.trousers, 0, -2.6, 0); part(g, 4.4, 1.8, 7.6, C.shoe, 0, -6.1, 1.1); part(g, 4.5, 1.1, 2.2, C.toe, 0, -6.4, 3.8); return g; };
  const legL = leg(-1), legR = leg(1);
  // arms: sage sleeve with cuff, skin forearm and hand; the watch is on the +x arm (the mascot's left)
  const arm = (s) => { const g = new THREE.Group(); g.position.set(s * 7, 14.2, 0); body.add(g); part(g, 3.3, 3.2, 3.3, C.sage, 0, -1.4, 0); part(g, 3.45, 0.9, 3.45, C.sageDark, 0, -3.1, 0); part(g, 2.5, 4.4, 2.5, C.skin, 0, -5.6, 0); part(g, 2.7, 2.2, 2.6, C.skin, 0, -8.6, 0); if (s > 0) { part(g, 3.0, 1.6, 3.0, C.watch, 0, -7.0, 0); glow(g, 1.3, 0.5, 0.4, C.glint, 0, -7.0, 1.55); } return g; };
  const armL = arm(-1), armR = arm(1);
  return { player: root, armL, armR, legL, legR };
}
