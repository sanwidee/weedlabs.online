// Weed Labs world: building-enter animation, framed tools, and the private library (Perpustakaan) as a walkable bookstore.
// Lazy-loaded by game.js. Library content comes only from fetch('/library/manifest.json') at runtime.
export const isCheckout = (u) => /scalev|myscalev|checkout|\/offer|\/promo|\/p\//i.test(String(u));
const FRAME_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation';
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function h(tag, props = {}, kids = []) {
  const e = document.createElement(tag);
  Object.entries(props).forEach(([k, v]) => (k === 'text' ? (e.textContent = v) : k in e && k !== 'list' ? (e[k] = v) : e.setAttribute(k, v)));
  kids.forEach((c) => e.append(c));
  return e;
}

const CSS = `
#wl-fade{position:fixed;inset:0;z-index:60;opacity:0;pointer-events:none;background:#f4dcae}
body.in-lib .hud,body.in-lib #labels,body.in-lib #card,body.in-lib #joy,body.in-lib #toast,body.in-lib #intro{display:none}
.wl-ui{--wl-ink:#f6e9cf;--wl-dark:#2a190d;--wl-amber:#e0a84a;font-family:var(--font-sans);color:var(--wl-ink)}
.wl-ui[hidden],.wl-ui [hidden]{display:none!important}
#wl-lib{position:fixed;inset:0;z-index:30;pointer-events:none}
#wl-lib>*{pointer-events:auto}
.wl-top{position:absolute;top:0;left:0;right:0;display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;padding:max(12px,env(safe-area-inset-top)) 14px 10px;background:linear-gradient(rgba(34,20,10,.82),rgba(34,20,10,.55) 70%,transparent)}
.wl-btn{font:700 13px/1 var(--font-sans);color:var(--wl-dark);background:#f6e3b8;border:0;border-radius:11px;padding:11px 14px;min-height:40px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)}
.wl-btn:hover{background:#ffeec6}.wl-btn.ghost{background:rgba(255,255,255,.14);color:var(--wl-ink);box-shadow:none}
.wl-btn:disabled{opacity:.35;cursor:default}
.wl-btn:focus-visible,.wl-search input:focus-visible,.wl-results button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.wl-title{font:800 17px/1 var(--font-sans);letter-spacing:-.01em;margin-right:auto}
.wl-search{position:relative;flex:1 1 260px;max-width:460px}
.wl-search input{width:100%;font:500 14px var(--font-sans);color:var(--wl-ink);background:rgba(255,255,255,.14);border:1px solid rgba(246,227,184,.4);border-radius:11px;padding:11px 12px;min-height:40px;-webkit-user-select:text;user-select:text}
.wl-search input::placeholder{color:rgba(246,233,207,.65)}
.wl-results{position:absolute;top:calc(100% + 6px);left:0;right:0;max-height:min(46vh,340px);overflow:auto;list-style:none;background:rgba(34,20,10,.95);border:1px solid rgba(246,227,184,.3);border-radius:12px;padding:5px;box-shadow:0 12px 30px rgba(0,0,0,.4)}
.wl-results button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:left;font:inherit;color:var(--wl-ink);background:none;border:0;border-radius:8px;padding:9px 10px;cursor:pointer}
.wl-results button:hover{background:rgba(246,227,184,.14)}
.wl-results .t{font-weight:700;font-size:14px}.wl-results .s{font:500 11px var(--font-mono);color:var(--wl-amber)}
.wl-results .none{padding:10px;font-size:13px;opacity:.8}
.wl-nav{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;gap:12px;padding:0 14px}
.wl-nav .wl-btn{width:46px;font-size:20px}
.wl-where{min-width:150px;text-align:center;font:600 13px var(--font-sans);background:rgba(34,20,10,.7);border-radius:10px;padding:10px 12px}
.wl-tip{position:absolute;left:0;top:0;pointer-events:none!important;display:flex;flex-direction:column;gap:2px;max-width:min(280px,80vw);background:rgba(34,20,10,.94);border:1px solid rgba(246,227,184,.4);border-radius:10px;padding:8px 11px;font-size:13px;line-height:1.3}
.wl-tip span{font:500 11px var(--font-mono);color:var(--wl-amber)}
#wl-reader{position:fixed;inset:0;z-index:45;display:grid;place-items:center;padding:12px;background:rgba(24,13,6,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.wl-sheet{width:min(1080px,100%);height:100%;max-height:calc(100dvh - 24px);display:flex;flex-direction:column;background:#fbf3e1;color:var(--wl-dark);border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.wl-rh{padding:14px 16px 10px;border-bottom:1px solid rgba(42,25,13,.15)}
.wl-rh h2{font:800 18px/1.2 var(--font-sans);letter-spacing:-.01em}
.wl-meta{font:500 12px var(--font-mono);color:#8a5a2b;margin:3px 0 6px}
.wl-tags{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}.wl-tags span{font:500 11px var(--font-mono);background:#f0dfb8;border-radius:6px;padding:3px 7px}
.wl-sum{font-size:13px;line-height:1.45;color:#4a3320;max-height:4.4em;overflow:auto}
.wl-sheet iframe{flex:1;width:100%;min-height:0;border:0;background:#fff}
.wl-rb{display:flex;gap:8px;justify-content:flex-end;padding:10px 12px max(10px,env(safe-area-inset-bottom));border-top:1px solid rgba(42,25,13,.15)}
.wl-rb .wl-btn{flex:0 1 auto;background:#2a190d;color:#f6e9cf}.wl-rb .wl-btn.ghost{background:#f0dfb8;color:#2a190d}
#wl-sign{position:fixed;z-index:50;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(380px,calc(100% - 24px));background:#fbf3e1;color:var(--wl-dark);border-radius:16px;padding:16px;box-shadow:0 14px 40px rgba(20,10,0,.4)}
#wl-sign p{font:700 15px/1.35 var(--font-sans);margin-bottom:12px}
#wl-sign .row{display:flex;gap:8px}#wl-sign .wl-btn{flex:1;background:#2a190d;color:#f6e9cf}#wl-sign .wl-btn.ghost{background:#f0dfb8;color:#2a190d;flex:0 0 auto}
#wl-frame{position:fixed;inset:0;z-index:40;display:grid;place-items:center;padding:12px;background:rgba(8,40,32,.6);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font-family:var(--font-sans)}
#wl-frame[hidden]{display:none}
.wl-win{width:min(1100px,100%);height:100%;max-height:calc(100dvh - 24px);display:flex;flex-direction:column;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.45)}
.wl-bar{display:flex;gap:8px;align-items:center;padding:8px 10px;background:#e8f3ef;border-bottom:1px solid rgba(13,147,115,.25)}
.wl-dots{display:flex;gap:5px}.wl-dots i{width:10px;height:10px;border-radius:50%;background:#0d9373;opacity:.55}
.wl-dom{flex:1;min-width:0;font:500 12px var(--font-mono);color:#07705a;background:#fff;border-radius:8px;padding:8px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wl-bar .wl-btn{background:#0d9373;color:#fff;min-height:36px;padding:9px 12px}.wl-bar .wl-btn.ghost{background:#fff;color:#07705a;border:1px solid rgba(13,147,115,.3);width:40px;padding:0;font-size:18px}
.wl-win iframe{flex:1;width:100%;min-height:0;border:0}
@media (min-width:640px){.wl-dots{margin-right:4px}}
@media (max-width:640px){.wl-dots{display:none}.wl-title{font-size:15px}.wl-search{flex-basis:100%;max-width:none;order:3}.wl-where{min-width:120px}}
@media (prefers-reduced-motion:no-preference){#wl-reader,#wl-frame,#wl-sign{animation:wl-in .25s ease}@keyframes wl-in{from{opacity:0}}}
`;

export default function create(ctx) {
  const { THREE, renderer, canvas, params } = ctx;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const fade = h('div', { id: 'wl-fade' }); document.body.append(fade);
  let busy = false, inLib = false, frameSpot = null;

  function fadeTo(v, ms) {
    fade.style.pointerEvents = v > 0 ? 'auto' : 'none';
    fade.style.transition = ms ? `opacity ${ms}ms ease` : 'none';
    void fade.offsetWidth; fade.style.opacity = v;
    return wait(ms || 0);
  }

  // ---------- enter-building animation ----------
  function push(spot, dur, color) {
    ctx.lock(true); fade.style.background = color;
    if (reduce()) { return fadeTo(1, 250); }
    return new Promise((res) => {
      const a = ctx.anchor(spot), c0 = ctx.camPos.clone(), l0 = ctx.camLook.clone();
      const c1 = new THREE.Vector3(a.x, 1.75, a.z + 1.1), l1 = new THREE.Vector3(a.x, 1.6, a.z - 3);
      let t0 = 0, done = false;
      fade.style.pointerEvents = 'auto'; fade.style.transition = 'none';
      ctx.setCine((now) => {
        if (done) return; // camera stays at the door
        if (!t0) t0 = now;
        const t = Math.min(1, (now - t0) / (dur * 1000)), e = t * t * (3 - 2 * t);
        ctx.camPos.lerpVectors(c0, c1, e); ctx.camLook.lerpVectors(l0, l1, e);
        fade.style.opacity = Math.max(0, (t - 0.4) / 0.6);
        if (t > 0.8) ctx.setPlayerVisible(false);
        if (t >= 1 && !done) { done = true; res(); }
      });
    });
  }
  function comeOut(spot) {
    ctx.placeOutside(spot); ctx.setPlayerVisible(true); ctx.setCine(null); ctx.lock(false);
    busy = false; return fadeTo(0, reduce() ? 250 : 550);
  }
  const reset = () => { fade.style.opacity = 0; fade.style.pointerEvents = 'none'; ctx.setCine(null); ctx.lock(false); ctx.setPlayerVisible(true); busy = false; };
  addEventListener('pageshow', (e) => { if (e.persisted && !inLib && !frameSpot) reset(); });

  // ---------- product CTA ----------
  async function visit(spot) {
    if (busy) return;
    if (spot.id === 'library') return enterLibrary();
    busy = true; ctx.closeCard();
    const url = new URL(spot.href, location.href);
    await push(spot, 0.9, '#e6f6f1');
    if (url.origin !== location.origin || isCheckout(url.href)) { location.assign(url.href); return; }
    openFrame(spot, url);
  }
  let fr = null;
  function openFrame(spot, url) {
    if (!fr) {
      const dom = h('div', { className: 'wl-dom' }), full = h('a', { className: 'wl-btn', text: 'Buka penuh' });
      const close = h('button', { type: 'button', className: 'wl-btn ghost', text: '×' }); close.setAttribute('aria-label', 'Tutup');
      const ifr = h('iframe', { title: 'Pratinjau' }); ifr.setAttribute('sandbox', FRAME_SANDBOX);
      const win = h('div', { className: 'wl-win' }, [h('div', { className: 'wl-bar' }, [h('span', { className: 'wl-dots' }, [h('i'), h('i'), h('i')]), dom, full, close]), ifr]);
      const root = h('div', { id: 'wl-frame', hidden: true, role: 'dialog' }, [win]); root.setAttribute('aria-label', 'Pratinjau alat');
      document.body.append(root); fr = { root, dom, full, close, ifr };
      close.addEventListener('click', closeFrame);
    }
    frameSpot = spot;
    fr.dom.textContent = url.host + url.pathname; fr.full.href = url.href; fr.ifr.src = url.href; fr.ifr.title = spot.name;
    fr.root.hidden = false; fr.close.focus({ preventScroll: true });
    fadeTo(0, reduce() ? 250 : 450);
  }
  async function closeFrame() {
    if (!frameSpot) return;
    const s = frameSpot; frameSpot = null; fr.ifr.src = 'about:blank';
    await fadeTo(1, 200); fr.root.hidden = true; await comeOut(s);
  }

  // ---------- sign-in panel ----------
  let sign = null;
  function showSignIn() {
    if (!sign) {
      const a = h('a', { className: 'wl-btn', text: 'Masuk dengan Google', href: '/oauth2/sign_in?rd=' + encodeURIComponent(location.origin + '/?enter=library') });
      const x = h('button', { type: 'button', className: 'wl-btn ghost', text: 'Tutup' });
      sign = h('div', { id: 'wl-sign', role: 'dialog', hidden: true }, [h('p', { text: 'Perpustakaan ini khusus pemilik.' }), h('div', { className: 'row' }, [a, x])]);
      sign.setAttribute('aria-label', 'Perpustakaan privat'); sign.classList.add('wl-ui');
      x.addEventListener('click', () => { sign.hidden = true; });
      document.body.append(sign); sign.a = a;
    }
    sign.hidden = false; sign.a.focus({ preventScroll: true });
  }

  // ---------- library data ----------
  async function fetchManifest() {
    const o = params.get('libmanifest'), url = o && o[0] === '/' && o[1] !== '/' ? o : '/library/manifest.json';
    try {
      const r = await fetch(url, { credentials: 'same-origin', cache: 'no-store' });
      if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return null;
      const m = await r.json();
      return m && Array.isArray(m.books) ? m : null;
    } catch (e) { return null; }
  }

  async function enterLibrary(opts = {}) {
    if (busy || inLib) return; busy = true; ctx.closeCard();
    const m = await fetchManifest();
    if (!m) { busy = false; showSignIn(); return; }
    const spot = ctx.spots.library;
    if (opts.instant) { ctx.lock(true); fade.style.background = '#f4dcae'; fade.style.opacity = 1; }
    const pushed = opts.instant ? null : push(spot, 1.2, '#f4dcae'); // dolly plays while fonts and shelves load
    try { await Promise.race([document.fonts.load('700 24px "Plus Jakarta Sans"'), wait(900)]); } catch (e) { /* fallback font */ }
    try { build(m); await pushed; } catch (e) { console.error(e); disposeScene(); try { await pushed; } catch (e2) { /* ignore */ } ctx.setPlayerVisible(false); showRacks(m); busy = false; fadeTo(0, reduce() ? 250 : 500); return; } // no 3D: the racks
    ctx.setPlayerVisible(false);
    openInterior();
    busy = false;
    fadeTo(0, reduce() ? 250 : 700);
  }

  // ---------- interior: the bookstore (corridor, aisles, shelf close-up, preview, reader) ----------
  const PI = Math.PI;
  const AREAS = [
    { id: 'pintarnya', name: 'Pintarnya', side: -1, color: '#2f6b4f', shelves: ['PRD Pintarnya'] },
    { id: 'welkam', name: 'Welkam', side: -1, color: '#3b5b7a', shelves: ['Welkam'] },
    { id: 'personal', name: 'Personal', side: -1, color: '#6a4c93', shelves: ['Riset & Ide'] },
    { id: 'business', name: 'Side business', side: 1, color: '#c8553d', shelves: ['Produk', 'Pitch & Investor', 'Konten', 'Ops & Infra'] },
  ];
  const COR = 1.8, GL = 7, GD = 0.7, PITCH = 6.2, GZ0 = -1, RP = 1.1, WH = 6.6, RX = 10, ZF = 12, ZE_CAM = 21;
  const TW = { x: 0, z: 7.6, w: 11, d: 1.6, y: 0.85 };
  const COVER = { w: 0.75, h: 1.0, d: 0.12 };
  const PALC = ['#2f6b4f', '#c8553d', '#3b5b7a', '#6a4c93', '#b07a2a', '#8c2f39', '#41615a', '#33415c'];
  const SPINES = ['#7a2e2e', '#2e4a63', '#3f5d3a', '#8a6a2a', '#5b3a6b', '#a4552f', '#2c2c3a', '#6b6b4a', '#9a8a6a', '#4d2c1f'];
  const FONT = (w, px) => `${w} ${px}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const byNewest = (a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(a.title || '').localeCompare(String(b.title || ''));
  // Plug-in point: project importance joins the ranking here. Today it is newest first, max 5 per area.
  const rankReadNext = (list) => [...list].sort(byNewest).slice(0, 5);
  const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const lumi = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  const fmtDate = (d) => { const t = new Date(d); return isNaN(t) ? String(d || '') : t.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); };
  const bookUrl = (b) => '/library/' + String(b.file).split('/').map(encodeURIComponent).join('/');

  const CSS2 = `
#wl-chips{position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;padding:10px 14px max(12px,env(safe-area-inset-bottom));overflow-x:auto;background:linear-gradient(transparent,rgba(34,20,10,.7))}
#wl-chips button:first-child{margin-left:auto}#wl-chips button:last-child{margin-right:auto}
#wl-chips .wl-btn{flex:0 0 auto;color:var(--wl-ink);background:rgba(255,255,255,.14);box-shadow:none}
#wl-chips .wl-btn[aria-pressed=true]{background:#f6e3b8;color:var(--wl-dark)}
.wl-pg{width:44px;font-size:22px;padding:0;color:var(--wl-ink);background:rgba(255,255,255,.14);box-shadow:none}
.wl-pg:disabled{opacity:.3}
@media (max-width:640px){.shelfmode .wl-search{display:none}}
#wl-card{position:fixed;z-index:35;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(400px,calc(100% - 24px));max-height:42vh;overflow:auto;background:#fbf3e1;color:var(--wl-dark);border-radius:16px;padding:16px 52px 16px 16px;box-shadow:0 14px 40px rgba(20,10,0,.4)}
#wl-card h2{font:800 17px/1.25 var(--font-sans);letter-spacing:-.01em}
#wl-card time{display:block;font:500 12px var(--font-mono);color:#8a5a2b;margin:4px 0 8px}
#wl-card .tags{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}#wl-card .tags span{font:500 11px var(--font-mono);background:#f0dfb8;border-radius:6px;padding:3px 7px}
#wl-card p{font-size:14px;line-height:1.45;color:#4a3320;margin-bottom:12px}
#wl-card .x{position:absolute;top:8px;right:8px;width:36px;min-height:36px;padding:0;background:#f0dfb8;color:var(--wl-dark);font-size:20px;box-shadow:none}
#wl-card .go{width:100%;background:#2a190d;color:#f6e9cf}
#wl-read{position:fixed;inset:0;z-index:45;display:flex;justify-content:center;align-items:center;padding:12px;background:rgba(24,13,6,.5)}
#wl-read .sheet{width:min(820px,62vw);height:min(86vh,100%);display:flex;flex-direction:column;background:#fbf3e1;color:var(--wl-dark);border-radius:14px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5)}
#wl-read header{display:flex;gap:10px;align-items:center;padding:8px 8px 8px 14px;border-bottom:1px solid rgba(42,25,13,.15)}
#wl-read b{flex:1;min-width:0;font:800 15px var(--font-sans);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#wl-read header .wl-btn{background:#2a190d;color:#f6e9cf}
#wl-read iframe{flex:1;width:100%;border:0;background:#fff}
@media (max-width:720px){#wl-read{padding:0}#wl-read .sheet{width:100%;height:100%;border-radius:0}}
#wl-joy{position:fixed;z-index:31;left:0;top:0;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;border:2px solid rgba(246,227,184,.5);background:rgba(246,227,184,.1);pointer-events:none}
#wl-joy i{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px;border-radius:50%;background:rgba(246,227,184,.75)}
#wl-list{position:fixed;inset:0;z-index:29;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top) + 116px) 0 40px;background:#2a190d;color:#f6e9cf;font-family:var(--font-sans)}
.racks .wl-top{background:#2a190d;box-shadow:0 2px 14px rgba(0,0,0,.5)}
#wl-list h2.area{font:800 12px var(--font-sans);letter-spacing:.1em;text-transform:uppercase;color:#e0a84a;margin:24px 16px 10px}
.rack{margin:0 12px 18px;border-radius:12px 12px 0 0;background:linear-gradient(#3a2412,#2c1a0c);border:6px solid #6e4524;border-bottom:0;box-shadow:inset 0 0 22px rgba(0,0,0,.55);content-visibility:auto;contain-intrinsic-size:auto 250px}
.rack header{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:10px 12px 0}
.rack header b{font:800 15px var(--font-sans);color:#f3d78c}.rack header span{font:500 12px var(--font-mono);color:#e0a84a;white-space:nowrap}
.rack .row{display:flex;align-items:flex-end;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;padding:12px 12px 0;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
.rack .row::-webkit-scrollbar{display:none}
.rack .plank{height:14px;margin:0 -6px;background:linear-gradient(#b0804f,#7a4e2a);border-radius:0 0 8px 8px;box-shadow:0 5px 8px rgba(0,0,0,.45)}
.cv{position:relative;flex:0 0 auto;scroll-snap-align:start;width:112px;height:150px;min-height:44px;padding:12px 8px 26px 17px;text-align:left;border:0;border-radius:2px 6px 6px 2px;cursor:pointer;box-shadow:2px 3px 7px rgba(0,0,0,.5);overflow:hidden;font:800 13px/1.15 var(--font-sans);letter-spacing:-.01em}
.cv.hasv{padding-top:26px}
.cv::before{content:"";position:absolute;left:0;top:0;bottom:0;width:8px;background:rgba(255,255,255,.22)}
.cv .t{display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.cv .g{position:absolute;left:17px;right:6px;bottom:8px;font:700 9px var(--font-sans);letter-spacing:.04em;text-transform:uppercase;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cv.sel{outline:3px solid #f3d78c;outline-offset:2px}
.al{flex:0 0 auto;scroll-snap-align:start;align-self:stretch;width:28px;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;transform:rotate(180deg);border-radius:4px;color:#fff;font:800 11px var(--font-sans);letter-spacing:.06em;text-transform:uppercase}
.vd{display:inline-block;font:800 9px/1 var(--font-sans);letter-spacing:.04em;text-transform:uppercase;padding:3px 5px;border-radius:4px}
.cv .vd{position:absolute;top:6px;right:6px}
.vd-current{background:#2f7a4f;color:#fff}.vd-unclear{background:#d08a1c;color:#2a190d}.vd-saved{background:#3b5b7a;color:#fff}
.vd-stale{background:#e5322d;color:#fff;font-size:11px;padding:4px 7px;box-shadow:0 0 0 2px #fff,0 2px 8px rgba(0,0,0,.5)}
#wl-card .vd{display:inline-block;margin:0 0 8px;font-size:12px;padding:5px 9px}
#wl-card .vd-stale{font-size:14px;padding:6px 11px}
#wl-panel{position:fixed;z-index:36;top:64px;right:2%;bottom:16px;display:flex;flex-direction:column;background:#fbf3e1;color:var(--wl-dark);border-radius:14px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5)}
#wl-panel header{padding:10px 10px 10px 14px;border-bottom:1px solid rgba(42,25,13,.15)}
#wl-panel .r1,#wl-panel .r2{display:flex;gap:8px;align-items:center}#wl-panel .r2{margin-top:8px;flex-wrap:wrap}
#wl-panel b{flex:1;min-width:0;font:800 15px/1.25 var(--font-sans);letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#wl-panel time{font:500 12px var(--font-mono);color:#8a5a2b}
#wl-panel .wl-btn{background:#2a190d;color:#f6e9cf;min-height:36px;padding:9px 12px}#wl-panel .wl-btn.lnk{margin-left:auto;background:#f0dfb8;color:#2a190d}
#wl-panel iframe{flex:1;width:100%;border:0;background:#fff}
#wl-hov{position:fixed;z-index:34;left:0;top:0;max-width:280px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;background:rgba(34,20,10,.96);border:1px solid rgba(246,227,184,.4);border-radius:10px;padding:8px 10px;font:700 13px/1.3 var(--font-sans);color:#f6e9cf;box-shadow:0 8px 24px rgba(0,0,0,.45)}
#wl-hov a{font:700 12px var(--font-sans);color:#e0a84a;text-decoration:underline;padding:2px 0}
#wl-hov .vd{font-size:11px;padding:3px 6px}
@media (max-width:720px){.wl-btn{min-height:44px}#wl-card .x{width:44px;min-height:44px}}
.rooms{display:none}
@supports (color:oklch(0 0 0)) and (background:color-mix(in oklch,red,blue)){
#wl-list,.racks{--room-hue:28;--mat-h:50;--mat-c:.07}
#wl-list{--v-bg:oklch(.34 calc(var(--mat-c)*.85) var(--mat-h));--v-ink:oklch(.95 .03 85);--wood:oklch(.47 var(--mat-c) var(--mat-h));--wood-hi:oklch(.6 var(--mat-c) var(--mat-h));--wood-lo:oklch(.24 calc(var(--mat-c)*.7) var(--mat-h));--v-accent:oklch(.76 .14 var(--room-hue));--v-accent-ink:oklch(.2 .05 var(--room-hue));--area-ink:var(--v-accent);--rack-bg:color-mix(in oklch,var(--wood-lo) 70%,var(--wood));background:var(--v-bg);color:var(--v-ink)}
#wl-list[data-tone=light]{--v-bg:oklch(.9 calc(var(--mat-c)*.6) var(--mat-h));--v-ink:oklch(.25 calc(var(--mat-c)*.8) var(--mat-h));--wood:oklch(.78 var(--mat-c) var(--mat-h));--wood-hi:oklch(.87 calc(var(--mat-c)*.8) var(--mat-h));--wood-lo:oklch(.46 var(--mat-c) var(--mat-h));--v-accent:oklch(.7 .15 var(--room-hue));--area-ink:oklch(.42 var(--mat-c) var(--mat-h));--rack-bg:var(--wood-lo)}
#wl-list h2.area{color:var(--area-ink)}
#wl-list .rack{background:var(--rack-bg);border-color:var(--wood)}
#wl-list .rack header b{color:oklch(.96 .03 85)}#wl-list .rack header span{color:oklch(.9 .05 85)}
#wl-list .rack .plank{background:linear-gradient(var(--wood-hi),var(--wood))}
.racks .wl-top{background:oklch(.24 calc(var(--mat-c)*.7) var(--mat-h))}
.rooms{display:flex;gap:8px;overflow-x:auto;padding:2px 14px 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.rooms::-webkit-scrollbar{display:none}
.rooms button{flex:0 0 auto;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:999px;border:2px solid var(--wood);background:transparent;color:var(--v-ink);font:700 13px var(--font-sans);cursor:pointer}
.rooms button i{width:14px;height:14px;border-radius:50%;border:2px solid var(--v-ink)}
.rooms button[aria-pressed=true]{background:var(--v-accent);color:var(--v-accent-ink);border-color:var(--v-accent)}
.rooms button[aria-pressed=true] i{border-color:var(--v-accent-ink)}
}
`;
  const st2 = document.createElement('style'); st2.textContent = CSS2; document.head.append(st2);

  // ---------- ui ----------
  const ui = h('div', { id: 'wl-lib', className: 'wl-ui', hidden: true });
  const exitBtn = h('button', { type: 'button', className: 'wl-btn ghost', text: 'Keluar' });
  const backBtn = h('button', { type: 'button', className: 'wl-btn ghost', text: '‹ Kembali', hidden: true });
  const titleEl = h('h1', { className: 'wl-title', text: 'Perpustakaan' });
  const search = h('input', { type: 'search', placeholder: 'Cari judul, tag, ringkasan…', autocomplete: 'off' }); search.setAttribute('aria-label', 'Cari buku'); search.setAttribute('aria-controls', 'wl-results');
  const resList = h('ul', { id: 'wl-results', className: 'wl-results', hidden: true });
  const count = h('span', { className: 'sr-only', role: 'status' });
  const searchBox = h('div', { className: 'wl-search' }, [search, resList, count]);
  const pgBox = h('div', { style: 'display:flex;gap:6px' });
  ui.append(h('div', { className: 'wl-top' }, [exitBtn, backBtn, titleEl, pgBox, searchBox]));
  const chips = h('nav', { id: 'wl-chips' }); chips.setAttribute('aria-label', 'Area'); ui.append(chips);
  const prevB = h('button', { type: 'button', className: 'wl-btn wl-pg', text: '‹', id: 'wl-prev', hidden: true }), nextB = h('button', { type: 'button', className: 'wl-btn wl-pg', text: '›', id: 'wl-next', hidden: true });
  prevB.setAttribute('aria-label', 'Geser kiri'); nextB.setAttribute('aria-label', 'Geser kanan'); pgBox.append(prevB, nextB);
  document.body.append(ui);
  const joyEl = h('div', { id: 'wl-joy', hidden: true }, [h('i')]); document.body.append(joyEl);
  const cardEl = h('aside', { id: 'wl-card', className: 'wl-ui', hidden: true, role: 'dialog' }); cardEl.setAttribute('aria-label', 'Buku');
  const cVd = h('span', { className: 'vd', hidden: true }), cTitle = h('h2'), cDate = h('time'), cTags = h('div', { className: 'tags' }), cSum = h('p'), cGo = h('button', { type: 'button', className: 'wl-btn go', text: 'Baca' }), cX = h('button', { type: 'button', className: 'wl-btn x', text: '×' });
  cX.setAttribute('aria-label', 'Tutup'); cardEl.append(cVd, cTitle, cDate, cTags, cSum, cGo, cX); document.body.append(cardEl);
  const rTitle = h('b'), rClose = h('button', { type: 'button', className: 'wl-btn', text: 'Tutup' }), rFrame = h('iframe', { title: 'Isi dokumen' }); rFrame.setAttribute('sandbox', FRAME_SANDBOX);
  const readEl = h('div', { id: 'wl-read', className: 'wl-ui', hidden: true }, [h('div', { className: 'sheet', role: 'dialog' }, [h('header', {}, [rTitle, rClose]), rFrame])]);
  readEl.firstChild.setAttribute('aria-modal', 'true'); readEl.firstChild.setAttribute('aria-label', 'Pembaca dokumen'); document.body.append(readEl);
  const pVd = h('span', { className: 'vd', hidden: true }), pTitle = h('b'), pDate = h('time'), pClose = h('button', { type: 'button', className: 'wl-btn', text: 'Tutup' }), pLink = h('a', { className: 'wl-btn lnk', text: 'Buka di tab baru', target: '_blank', rel: 'noopener' }), pFrame = h('iframe', { title: 'Isi dokumen' }); pFrame.setAttribute('sandbox', FRAME_SANDBOX);
  const panelEl = h('aside', { id: 'wl-panel', className: 'wl-ui', hidden: true }, [h('header', {}, [h('div', { className: 'r1' }, [pTitle, pClose]), h('div', { className: 'r2' }, [pVd, pDate, pLink])]), pFrame]); panelEl.setAttribute('aria-label', 'Artikel'); document.body.append(panelEl);
  const hVd = h('span', { className: 'vd', hidden: true }), hTitle = h('span'), hLink = h('a', { text: 'Buka di tab baru', target: '_blank', rel: 'noopener' });
  const hov = h('div', { id: 'wl-hov', className: 'wl-ui', hidden: true }, [hVd, hTitle, hLink]); document.body.append(hov);
  const listEl = h('div', { id: 'wl-list', hidden: true }); document.body.append(listEl);

  // ---------- state ----------
  let scene = null, cam = null, aisles = [], pickShelf = [], pickBooks = [], tableGrp = null, boxes = [], room = { zBack: -18 }, stops = [], bookIndex = [];
  let player, legL, legR, armL, armR, rackMode = false, rackSel = null, viewShift = 0, hovMesh = null, hovTimer = 0, hovOver = false;
  const W = { x: 0, z: 10.2, yaw: PI }; let walkPhase = 0, moveAmt = 0, path = [], mode = 'walk', shelf = null, pan = 0, panTo = 0, sel = null, curBook = null, snap = true, activeStop = null, matchSet = null;
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tp = new THREE.Vector3(), tl = new THREE.Vector3();
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), v3h = new THREE.Vector3();
  const keys = new Set(); let joy = null, gest = null, charCam = false;
  const portrait = () => innerWidth / innerHeight < 1;

  function disposeScene() {
    if (!scene) return;
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach((mm) => { if (mm.map) mm.map.dispose(); mm.dispose(); }); });
    scene = null; aisles = []; pickShelf = []; pickBooks = []; boxes = []; bookIndex = [];
  }

  // manifest shelves -> areas (same grouping for the room and the racks); shelves outside the map go to "Lainnya"
  function mapAreas(m) {
    const books = m.books.filter((b) => b && b.title);
    const areas = AREAS.map((a) => ({ ...a, books: books.filter((b) => a.shelves.includes(b.shelf)) }));
    const mapped = new Set(AREAS.flatMap((a) => a.shelves)), odd = [...new Set(books.filter((b) => !mapped.has(b.shelf)).map((b) => String(b.shelf || 'Lainnya')))];
    if (odd.length) areas.push({ id: 'other', name: 'Lainnya', side: 1, color: '#6b4524', shelves: odd, books: books.filter((b) => odd.includes(String(b.shelf || 'Lainnya'))) });
    areas.forEach((a) => { a.shelves = a.shelves.filter((s) => a.books.some((b) => String(b.shelf || 'Lainnya') === s)); });
    return areas;
  }

  function build(m) {
    disposeScene(); rackMode = false;
    keys.clear(); joy = null; gest = null; path = []; mode = 'walk'; shelf = null; pan = panTo = 0; sel = null; curBook = null; snap = true; matchSet = null; search.value = '';
    if (innerWidth <= 720) { buildRacks(m); return; } // phones get the 2D racks, no 3D room at all
    scene = new THREE.Scene(); scene.background = new THREE.Color(0x1c0f07);
    cam = new THREE.PerspectiveCamera(50, 1, 0.1, 90); resize();
    scene.add(new THREE.AmbientLight(0xffd9a8, 1.0), new THREE.HemisphereLight(0xffe2b0, 0x7a4a24, 0.55));
    const sun = new THREE.DirectionalLight(0xffe6c0, 0.5); sun.position.set(3, 12, 10); scene.add(sun);
    let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const cv = (w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return c; };
    const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    const lam = (color, map) => new THREE.MeshLambertMaterial(map ? { map } : { color });
    const box = (w, hh, d, mat, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat); o.position.set(x, y, z); parent.add(o); return o; };
    function wrapText(x, text, maxW) {
      const lines = []; let line = '';
      String(text).split(/\s+/).filter(Boolean).forEach((w) => { const t = line ? line + ' ' + w : w; if (x.measureText(t).width <= maxW || !line) line = t; else { lines.push(line); line = w; } });
      if (line) lines.push(line); return lines;
    }
    function plate(text, bg, w, hh, px, fg = '#fbf1dc') {
      const S = 220, c = cv(Math.round(w * S), Math.round(hh * S)), x = c.getContext('2d');
      x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 4; x.strokeRect(8, 8, c.width - 16, c.height - 16);
      x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
      let fs = px * S; do { x.font = FONT(800, fs); fs -= 2; } while (x.measureText(text).width > c.width - 40 && fs > 12);
      x.fillText(text, c.width / 2, c.height / 2 + 2);
      return new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: tex(c) }));
    }
    function blade(text, bg, w, hh) { // vertical topic sign, letters stacked like the reference photo
      const S = 200, c = cv(Math.round(w * S), Math.round(hh * S)), x = c.getContext('2d');
      x.fillStyle = '#3a2412'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = bg; x.fillRect(0, 0, c.width, 14); x.strokeStyle = '#d9a64c'; x.lineWidth = 4; x.strokeRect(5, 5, c.width - 10, c.height - 10);
      const chars = [...text.toUpperCase()], cell = Math.min((c.height - 50) / chars.length, c.width * 0.8);
      x.fillStyle = '#f3d78c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(800, cell * 0.85);
      chars.forEach((ch, i) => { if (ch !== ' ') x.fillText(ch, c.width / 2, 34 + (i + 0.5) * cell); });
      return new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: tex(c) }));
    }
    function coverTex(b) {
      const CW = 240, CH = 320, c = cv(CW, CH), x = c.getContext('2d'), bg = PALC[hash(b.slug || b.title) % PALC.length];
      x.fillStyle = bg; x.fillRect(0, 0, CW, CH); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(0, 0, 14, CH); x.fillRect(22, 24, CW - 44, 4);
      x.fillStyle = lumi(bg) > 0.55 ? '#2b1b0e' : '#fbf1dc'; x.textBaseline = 'top'; x.textAlign = 'left';
      let fs = 38, lines; for (; fs >= 20; fs -= 2) { x.font = FONT(800, fs); lines = wrapText(x, b.title || '', CW - 56); if (lines.length * fs * 1.15 <= CH - 90 && lines.every((l) => x.measureText(l).width <= CW - 56)) break; }
      lines.forEach((ln, i) => x.fillText(ln, 28, 44 + i * fs * 1.15, CW - 56));
      x.font = FONT(700, 17); x.globalAlpha = 0.8; x.fillText(String((b.tags || [])[0] || '').toUpperCase(), 28, CH - 36); x.globalAlpha = 1;
      return tex(c);
    }
    const planks = (rep) => { const c = cv(32, 32), x = c.getContext('2d'); for (let j = 0; j < 4; j++) { x.fillStyle = ['#9a6a40', '#926238', '#a2723f', '#8c5d34'][j]; x.fillRect(0, j * 8, 32, 8); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, j * 8 + 7, 32, 1); } const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.magFilter = THREE.NearestFilter; return t; };

    // data: manifest shelves -> areas; shelves outside the map go to an extra area on the right
    const areas = mapAreas(m), books = m.books.filter((b) => b && b.title);
    const counts = { '-1': 0, 1: 0 }; areas.forEach((a) => { counts[a.side] += a.shelves.length; });
    const nz = Math.max(counts['-1'], counts[1], 1); room.zBack = GZ0 - (nz - 1) * PITCH - 4.2;
    const ZE = ZF + 10, RW = RX * 2, RD = ZE - room.zBack, cz = (ZE + room.zBack) / 2;

    // room: enclosed, warm; the ceiling is one-sided so the camera can look in from above when it needs to
    const wallM = lam('#7c3426'), woodM = lam('#6e4524'), darkM = lam('#40250f'), paperM = lam('#e9dcb8');
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), lam('#fff', planks([RW / 2, RD / 2]))); floor.rotation.x = -PI / 2; floor.position.set(0, 0, cz); scene.add(floor);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), lam('#4a2a16')); ceil.rotation.x = PI / 2; ceil.position.set(0, WH, cz); scene.add(ceil);
    [[0, room.zBack, 0, RW], [0, ZE, PI, RW], [-RX, cz, PI / 2, RD], [RX, cz, -PI / 2, RD]].forEach(([x, z, ry, w]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, WH), wallM); p.position.set(x, WH / 2, z); p.rotation.y = ry; scene.add(p); });
    const runner = new THREE.Mesh(new THREE.PlaneGeometry(2.6, RD - 2), lam('#6e2c22')); runner.rotation.x = -PI / 2; runner.position.set(0, 0.01, cz - 1); scene.add(runner);
    // low warm light: pendant lamps along the corridor (a few carry real lights)
    for (let z = 6, k = 0; z > room.zBack + 1.5; z -= 4.2, k++) {
      const lx = k % 2 ? 1.0 : -1.0; // off the camera's lane so a shade never sits in front of the lens
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.5, 0.4, 14, 1, true), new THREE.MeshBasicMaterial({ color: '#2a1a0c', side: THREE.DoubleSide })); shade.position.set(lx, 5.9, z);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd68a' })); bulb.position.set(lx, 5.65, z);
      const cord = box(0.03, WH - 6.1, 0.03, darkM, lx, (WH + 6.1) / 2, z, scene); scene.add(shade, bulb);
      if (k % 2 === 0) { const l = new THREE.PointLight(0xffb55a, 14, 13); l.position.set(lx, 4.2, z); scene.add(l); }
    }
    [-1, 1].forEach((sd2) => { const l = new THREE.PointLight(0xffb55a, 9, 11); l.position.set(sd2 * 5.3, 4, 2); scene.add(l); });

    // aisles: one gondola per manifest shelf, facing +z, books face-out among packed spines
    const sideN = { '-1': 0, 1: 0 };
    areas.forEach((a) => a.shelves.forEach((s) => {
      const list = a.books.filter((b) => String(b.shelf || 'Lainnya') === s).sort(byNewest); if (!list.length) return;
      const i = sideN[a.side]++, gz = GZ0 - i * PITCH, cx = a.side * (COR + GL / 2);
      const inner = GL - 0.4, perRow = Math.floor(inner / 0.82), R = Math.max(4, Math.ceil(list.length / perRow)), H = 0.2 + R * RP;
      const grp = new THREE.Group(); grp.position.set(cx, 0, gz); scene.add(grp);
      const g = { name: s, area: a, list, grp, cx, z: gz, L: GL, H, side: a.side, meshes: [], stop: [a.side * 4.4, gz + GD / 2 + 1.1] };
      aisles.push(g);
      const own = [], wm = woodM.clone(), dm = darkM.clone(), pm = paperM.clone(); g.mats = [wm, dm, pm];
      own.push(box(GL, H, 0.08, dm, 0, H / 2, -0.31, grp));
      [-1, 1].forEach((k) => own.push(box(0.1, H, GD, wm, k * (GL / 2 - 0.05), H / 2, 0, grp)));
      for (let r = 0; r <= R; r++) own.push(box(GL - 0.1, 0.06, GD, wm, 0, 0.1 + r * RP, 0, grp));
      own.push(box(GL + 0.2, 0.14, GD + 0.1, wm, 0, H + 0.07, 0, grp));
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(GL, 2.8), lam(a.color)); rug.rotation.x = -PI / 2; rug.position.set(cx, 0.012, gz + GD / 2 + 1.5); scene.add(rug); // rug stays opaque
      const band = plate(s, a.color, 3.6, 0.62, 0.34); band.position.set(0, H + 0.5, GD / 2 + 0.02); grp.add(band);
      const bl = blade(s, a.color, 0.62, 3.6); band.material.userData.soft = bl.material.userData.soft = true; g.mats.push(band.material, bl.material); bl.position.set(a.side * (COR - 0.45), 2.7, gz + GD / 2 + 0.05); scene.add(bl);
      const rows = [1, 2, 3, 0, ...Array.from({ length: Math.max(0, R - 4) }, (_, k) => k + 4)], perR = rows.map(() => []);
      list.forEach((b, k) => perR[Math.floor(k / perRow)].push(b));
      const decor = [];
      rows.forEach((row, ri) => {
        const real = perR[ri], by = 0.13 + row * RP, anchors = real.map((_, k) => (k + 0.5) * inner / real.length);
        let x = 0, k = 0;
        while (x < inner) {
          if (k < real.length && x >= anchors[k] - 0.41) {
            const cm = new THREE.MeshBasicMaterial({ map: coverTex(real[k]) }); cm.userData.soft = true; g.mats.push(cm);
            const o = new THREE.Mesh(new THREE.BoxGeometry(COVER.w, COVER.h, COVER.d), [pm, pm, pm, pm, cm, pm]);
            o.userData.book = real[k]; o.userData.g = g; o.position.set(-inner / 2 + x + 0.41, by + COVER.h / 2, 0.28); grp.add(o); pickBooks.push(o); g.meshes.push(o); x += 0.82; k++;
          } else { const w = 0.07 + rnd() * 0.1, hh = 0.6 + rnd() * 0.38; if (x + w > inner) break; decor.push([-inner / 2 + x + w / 2, by + hh / 2, w, hh, SPINES[Math.floor(rnd() * SPINES.length)]]); x += w + 0.01; }
        }
      });
      const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#ffffff' }), decor.length);
      const mx = new THREE.Matrix4(), col = new THREE.Color();
      decor.forEach(([x, y, w, hh, c], k) => { mx.compose(new THREE.Vector3(x, y, 0.07), new THREE.Quaternion(), new THREE.Vector3(w, hh, 0.5)); inst.setMatrixAt(k, mx); inst.setColorAt(k, col.set(c)); });
      grp.add(inst); own.push(inst); g.mats.push(inst.material); g.fade = 1; g.fadeT = 1; g.box = [cx - GL / 2 - 0.4, cx + GL / 2 + 0.4, gz - GD / 2 - 0.4, gz + GD / 2 + 0.4]; g.sign = bl;
      own.forEach((o) => { o.userData.g = g; pickShelf.push(o); });
      boxes.push([cx - GL / 2 - 0.35, cx + GL / 2 + 0.35, gz - GD / 2 - 0.35, gz + GD / 2 + 0.35]);
      g.meshes.forEach((o) => bookIndex.push({ b: o.userData.book, g, mesh: o, hay: norm([o.userData.book.title, (o.userData.book.tags || []).join(' '), o.userData.book.summary].join(' ')) }));
    }));
    const placed = new Set(bookIndex.map((x) => x.b)); if (placed.size < books.length) console.warn('Books not placed:', books.length - placed.size);

    // read next table at the entrance
    const tg = new THREE.Group(); tg.position.set(TW.x, 0, TW.z); scene.add(tg); tableGrp = tg;
    box(TW.w, 0.08, TW.d, woodM, 0, TW.y, 0, tg);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => box(0.12, TW.y, 0.12, darkM, sx * (TW.w / 2 - 0.2), TW.y / 2, sz * (TW.d / 2 - 0.2), tg));
    box(TW.w, 0.3, 0.4, darkM, 0, TW.y + 0.19, -0.55, tg);
    const slot = TW.w / areas.length;
    areas.forEach((a, k) => {
      const top = rankReadNext(a.books); if (!top.length) return;
      const cx = (k - (areas.length - 1) / 2) * slot, pl = plate(a.name, a.color, 1.9, 0.4, 0.24); pl.position.set(cx, TW.y + 1.25, -0.55); tg.add(pl);
      top.forEach((b, i) => {
        const o = new THREE.Mesh(new THREE.BoxGeometry(COVER.w, COVER.h, COVER.d), [paperM, paperM, paperM, paperM, new THREE.MeshBasicMaterial({ map: coverTex(b) }), paperM]);
        o.userData.book = b; o.userData.table = true; o.scale.setScalar(0.72); o.position.set(cx + (i - (top.length - 1) / 2) * 0.54, TW.y + 0.6, -0.3); o.rotation.x = -0.2; tg.add(o); pickBooks.push(o);
      });
    });
    const rn = plate('Baca berikutnya', '#3a2412', 2.8, 0.42, 0.26, '#f3d78c'); rn.position.set(0, TW.y + 1.85, -0.55); tg.add(rn);
    boxes.push([TW.x - TW.w / 2 - 0.35, TW.x + TW.w / 2 + 0.35, TW.z - TW.d / 2 - 0.35, TW.z + TW.d / 2 + 0.35]);

    // character: the weedlabs "San" voxel mascot (proportions, palette, hair, face and outfit from mascot.html), as a few low-part boxes
    ({ player, armL, armR, legL, legR } = buildMascot(THREE, cv));
    scene.add(player);
    W.x = 0; W.z = 10.2; W.yaw = PI; moveAmt = 0;

    // area shortcuts
    stops = [{ name: 'Baca berikutnya', at: [0, 10.2] }, ...areas.map((a) => { const g = aisles.find((x) => x.area === a); return g ? { name: a.name, at: g.stop } : null; }).filter(Boolean)];
    chips.replaceChildren(...stops.map((s) => { const b = h('button', { type: 'button', className: 'wl-btn', text: s.name }); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { if (mode === 'walk') walkTo(s); }); s.btn = b; return b; }));
    markStop(stops[0]);
    renderResults();
  }

  const hits = (x, z) => x < -RX + 0.6 || x > RX - 0.6 || z < room.zBack + 0.8 || z > ZF - 0.3 || boxes.some((b) => x > b[0] && x < b[1] && z > b[2] && z < b[3]);
  function markStop(s) { activeStop = s; stops.forEach((o) => o.btn && o.btn.setAttribute('aria-pressed', String(o === s))); }
  function walkTo(s) {
    hideCard(); markStop(s); const [x, z] = s.at; path = [[0, W.z], [0, z], [x, z]];
    if (W.z > TW.z - 1.3 && Math.abs(W.x) < TW.w / 2 + 1 && z < TW.z) path = [[TW.w / 2 + 1, W.z], [TW.w / 2 + 1, z], [x, z]];
    if (z > 9) path = [[0, z]];
  }

  // ---------- preview, reader ----------
  function setSel(o) { if (sel) sel.position.z -= 0.14; sel = o; if (sel) sel.position.z += 0.14; }
  function showCard(b) {
    const vv = String(b.verdict || ''); cVd.hidden = !vv; cVd.textContent = vv; cVd.className = 'vd' + (vv ? ' vd-' + vv.toLowerCase().split(' ')[0] : '');
    curBook = b; cTitle.textContent = String(b.title || ''); cDate.textContent = fmtDate(b.date); cDate.dateTime = String(b.date || '');
    cTags.replaceChildren(...(b.tags || []).map((t) => h('span', { text: String(t) }))); cSum.textContent = String(b.summary || ''); cardEl.hidden = false; 
  }
  function hideCard() { cardEl.hidden = true; curBook = null; setSel(null); if (rackSel) { rackSel.classList.remove('sel'); rackSel = null; } }
  // ---------- desktop: article panel docked right + hover label ----------
  const panelW = () => Math.max(420, Math.min(680, Math.round(innerWidth * 0.34)));
  function openPanel(b) {
    pTitle.textContent = String(b.title || ''); pDate.textContent = fmtDate(b.date); pDate.dateTime = String(b.date || '');
    const v = String(b.verdict || ''); pVd.hidden = !v; pVd.textContent = v; pVd.className = 'vd' + (v ? ' vd-' + v.toLowerCase().split(' ')[0] : '');
    pLink.href = bookUrl(b); panelEl.style.width = panelW() + 'px'; chips.style.right = panelW() + Math.round(innerWidth * 0.03) + 'px';
    pFrame.onload = () => { try { pFrame.contentWindow.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); }); } catch (err) { /* cross-origin */ } };
    pFrame.src = bookUrl(b); panelEl.hidden = false; hideHover(); hideCard();
  }
  function closePanel() { if (panelEl.hidden) return; panelEl.hidden = true; pFrame.onload = null; pFrame.src = 'about:blank'; chips.style.right = ''; setSel(null); }
  pClose.addEventListener('click', closePanel);
  function openPanelFor(o) { setSel(o); openPanel(o.userData.book); }
  function hideHover() { clearTimeout(hovTimer); hov.hidden = true; hovMesh = null; hovOver = false; canvas.style.cursor = ''; }
  function showHover(o) {
    clearTimeout(hovTimer); canvas.style.cursor = 'pointer';
    if (hovMesh !== o) { hovMesh = o; const b = o.userData.book, v = String(b.verdict || ''); hTitle.textContent = String(b.title || ''); hVd.hidden = !v; hVd.textContent = v; hVd.className = 'vd' + (v ? ' vd-' + v.toLowerCase().split(' ')[0] : ''); hLink.href = bookUrl(b); }
    hov.hidden = false;
  }
  function hideHoverSoon() { canvas.style.cursor = ''; if (hovOver || !hovMesh) return; clearTimeout(hovTimer); hovTimer = setTimeout(() => { if (!hovOver) hideHover(); }, 300); } // 300 ms so the pointer can reach the label
  hov.addEventListener('pointerenter', () => { hovOver = true; clearTimeout(hovTimer); }); hov.addEventListener('pointerleave', () => { hovOver = false; hideHoverSoon(); });
  function pickBook(e) {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam);
    return ray.intersectObjects(pickBooks, false).find((x) => x.object.visible && (mode === 'walk' ? !(x.object.userData.g && x.object.userData.g.fadeT < 0.5) : x.object.userData.g === shelf)) || null;
  }
  function previewMesh(o) { setSel(o); showCard(o.userData.book); if (mode === 'shelf' && portrait()) { panTo = clampPan(o.position.x); updatePg(); } }
  cX.addEventListener('click', hideCard);
  let readOpener = null;
  function openRead() {
    if (!curBook) return; readOpener = curBook; rTitle.textContent = String(curBook.title || ''); rFrame.src = bookUrl(curBook);
    cardEl.hidden = true; resList.hidden = true; readEl.hidden = false; ui.inert = true; rClose.focus({ preventScroll: true });
  }
  function closeRead() {
    if (readEl.hidden) return; readEl.hidden = true; rFrame.src = 'about:blank'; ui.inert = false;
    if (readOpener) cardEl.hidden = false; // back to the same shelf, preview still there
    canvas.focus({ preventScroll: true });
  }
  cGo.addEventListener('click', openRead); rClose.addEventListener('click', closeRead);
  readEl.addEventListener('pointerdown', (e) => { if (e.target === readEl) closeRead(); });

  // ---------- shelf close-up ----------
  function enterShelf(g) {
    mode = 'shelf'; shelf = g; pan = panTo = 0; path = []; hideCard(); charCam = false; player.visible = false; tableGrp.visible = false; chips.hidden = true; backBtn.hidden = false; titleEl.textContent = g.name;
    aisles.forEach((o) => { o.grp.visible = !(o.side === g.side && o.z > g.z); }); updatePg(); if (g.meshes[0]) { pan = panTo = clampPan(g.meshes[0].position.x); updatePg(); } // open on the newest book
  }
  function exitShelf() {
    hideCard(); mode = 'walk'; shelf = null; player.visible = true; tableGrp.visible = true; chips.hidden = false; backBtn.hidden = true; titleEl.textContent = 'Perpustakaan'; prevB.hidden = nextB.hidden = true; updatePg();
    aisles.forEach((o) => { o.grp.visible = true; });
  }
  backBtn.addEventListener('click', exitShelf);
  const shelfView = () => { const t = Math.tan((cam.fov * PI) / 360), visH = shelf.H + 1.5; return { visH, dist: visH / 2 / t, visW: visH * cam.aspect }; };
  const panLim = () => (shelf ? Math.max(0, (shelf.L - shelfView().visW) / 2) : 0);
  const clampPan = (p) => Math.max(-panLim(), Math.min(panLim(), p));
  function updatePg() { ui.classList.toggle('shelfmode', mode === 'shelf'); const on = mode === 'shelf' && panLim() > 0.05; prevB.hidden = nextB.hidden = !on; prevB.disabled = panTo <= -panLim() + 0.05; nextB.disabled = panTo >= panLim() - 0.05; }
  function page(dir) { panTo = clampPan(panTo + dir * shelfView().visW * 0.8); updatePg(); }
  prevB.addEventListener('click', () => page(-1)); nextB.addEventListener('click', () => page(1));
  function goToBook(b) {
    const e = bookIndex.find((x) => x.b === b); if (!e) return;
    if (rackMode) { resList.hidden = true; e.el.scrollIntoView({ block: 'center', inline: 'center', behavior: reduce() ? 'auto' : 'smooth' }); previewRack(b, e.el); return; }
    resList.hidden = true; if (mode !== 'shelf' || shelf !== e.g) enterShelf(e.g);
    pan = panTo = clampPan(e.mesh.position.x); openPanelFor(e.mesh); updatePg();
  }

  // ---------- search ----------
  const matchList = (q) => { const terms = norm(q).split(/\s+/).filter(Boolean); return terms.length ? bookIndex.filter((x) => terms.every((t) => x.hay.includes(t))) : null; };
  function renderResults() {
    const list = matchList(search.value); matchSet = list ? new Set(list.map((x) => x.b)) : null;
    resList.replaceChildren();
    (list || []).forEach((x) => {
      const bt = h('button', { type: 'button' }, [h('span', { className: 't', text: String(x.b.title || '') }), h('span', { className: 's', text: String(x.b.shelf || '') })]);
      bt.addEventListener('click', () => goToBook(x.b)); resList.append(h('li', {}, [bt]));
    });
    if (list && !list.length) resList.append(h('li', { className: 'none', text: 'Tidak ada hasil.' }));
    count.textContent = list ? `${list.length} hasil` : ''; resList.hidden = !list;
  }
  search.addEventListener('input', renderResults);
  search.addEventListener('focus', () => { if (search.value) resList.hidden = false; });
  searchBox.addEventListener('focusout', (e) => { if (!searchBox.contains(e.relatedTarget)) resList.hidden = true; });
  resList.addEventListener('pointerdown', (e) => e.preventDefault());
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const l = matchList(search.value); if (l && l.length) goToBook(l[0].b); }
    else if (e.key === 'ArrowDown') { const b = resList.querySelector('button'); if (b) { b.focus(); e.preventDefault(); } }
    else if (e.key === 'Escape') { if (search.value) { search.value = ''; renderResults(); } else search.blur(); e.stopPropagation(); }
  });
  resList.addEventListener('keydown', (e) => {
    const bs = [...resList.querySelectorAll('button')], i = bs.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && bs[i + 1]) { bs[i + 1].focus(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { (bs[i - 1] || search).focus(); e.preventDefault(); }
  });

  // ---------- input ----------
  const KEYMAP = { ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd', ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r' };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!panelEl.hidden) { closePanel(); e.preventDefault(); } else if (!readEl.hidden) { closeRead(); e.preventDefault(); } else if (inLib && !cardEl.hidden) hideCard(); else if (inLib && mode === 'shelf') exitShelf();
      else if (sign && !sign.hidden) sign.hidden = true; else if (frameSpot) closeFrame();
      return;
    }
    if (e.key === 'Shift') keys.add('run');
    if (!inLib || !readEl.hidden || e.target === search || (e.target.closest && e.target.closest('button,input'))) return;
    const k = KEYMAP[e.key]; if (!k || e.metaKey || e.ctrlKey) return; e.preventDefault();
    if (mode === 'shelf') { if (k === 'l') page(-1); else if (k === 'r') page(1); return; }
    keys.add(k); path = []; markStop(null); charCam = false;
  });
  addEventListener('keyup', (e) => { keys.delete(KEYMAP[e.key]); if (e.key === 'Shift') keys.delete('run'); });
  addEventListener('blur', () => keys.clear());
  const JR = 48;
  canvas.addEventListener('pointerdown', (e) => {
    if (!inLib || !scene || gest || !readEl.hidden) return;
    gest = { id: e.pointerId, ox: e.clientX, oy: e.clientY, lx: e.clientX, t: e.timeStamp, drag: false };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* older Safari */ }
    resList.hidden = true; if (document.activeElement === search) search.blur();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && inLib && scene && readEl.hidden && !(gest && gest.drag)) { const hit = pickBook(e); if (hit) showHover(hit.object); else hideHoverSoon(); }
    if (!gest || e.pointerId !== gest.id) return;
    let dx = e.clientX - gest.ox, dy = e.clientY - gest.oy;
    if (!gest.drag) { if (Math.hypot(dx, dy) < 8) return; gest.drag = true; hideHover(); if (mode === 'walk') { charCam = false; path = []; markStop(null); joyEl.style.transform = `translate(${gest.ox}px,${gest.oy}px)`; joyEl.hidden = false; } }
    if (mode === 'shelf') { const mpp = shelfView().visW / innerWidth; pan = panTo = clampPan(panTo - (e.clientX - gest.lx) * mpp); gest.lx = e.clientX; updatePg(); return; }
    const r = Math.hypot(dx, dy); if (r > JR) { dx *= JR / r; dy *= JR / r; }
    joy = { x: dx / JR, y: dy / JR }; joyEl.firstChild.style.transform = `translate(${dx}px,${dy}px)`;
  });
  const endGest = (e) => {
    if (!gest || e.pointerId !== gest.id) return;
    const tap = !gest.drag && e.type === 'pointerup' && e.timeStamp - gest.t < 500; gest = null; joy = null; joyEl.hidden = true;
    if (!tap || !scene) return;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(mode === 'walk' ? [...pickBooks, ...pickShelf] : pickBooks, false).find((x) => x.object.visible && (mode === 'walk' ? !(x.object.userData.g && x.object.userData.g.fadeT < 0.5) : x.object.userData.g === shelf)); // a faded shelf never swallows a tap
    if (!hit) return;
    if (hit.object.userData.book) openPanelFor(hit.object); else if (mode === 'walk') enterShelf(hit.object.userData.g); // a click on a book goes straight to the article; on the shelf frame it opens the close-up
  };
  canvas.addEventListener('pointerleave', () => hideHoverSoon());
  canvas.addEventListener('pointerup', endGest); canvas.addEventListener('pointercancel', endGest);

  function resize() { if (!cam) return; const asp = innerWidth / innerHeight; cam.aspect = asp; cam.fov = asp < 1 ? 66 : 50; cam.updateProjectionMatrix(); if (shelf) { pan = panTo = clampPan(panTo); updatePg(); } }
  addEventListener('resize', resize);

  // shelves that sit between the camera and the character fade to mostly see-through (and stop taking taps)
  function segHitsBox(ax, az, bx, bz, b) {
    let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
    for (const [p, q, lo, hi] of [[dx, ax, b[0], b[1]], [dz, az, b[2], b[3]]]) {
      if (Math.abs(p) < 1e-6) { if (q < lo || q > hi) return false; continue; }
      let u = (lo - q) / p, v = (hi - q) / p; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false;
    }
    return true;
  }
  function fadeBlockers(first, dt) {
    const walking = mode === 'walk';
    aisles.forEach((g) => {
      g.fadeT = walking && segHitsBox(camPos.x, camPos.z, W.x, W.z, g.box) ? 0.12 : 1;
      const f = first || reduce() ? g.fadeT : g.fade + (g.fadeT - g.fade) * Math.min(1, dt * 10);
      if (Math.abs(f - g.fade) < 0.002 && !first) return; g.fade = f;
      const t = f < 0.99; g.mats.forEach((m) => { if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = m.userData.soft ? Math.max(0, (f - 0.12) / 0.88) : f; m.depthWrite = !t; });
    });
  }

  // ---------- frame ----------
  function render(dt, now) {
    if (!scene) return;
    let ix = 0, iz = 0;
    if (mode === 'walk' && readEl.hidden) { if (keys.has('u')) iz -= 1; if (keys.has('d')) iz += 1; if (keys.has('l')) ix -= 1; if (keys.has('r')) ix += 1; if (joy) { ix += joy.x; iz += joy.y; } }
    let mag = Math.hypot(ix, iz); if (mag < 0.12) { ix = iz = 0; mag = 0; } else if (mag > 1) { ix /= mag; iz /= mag; mag = 1; }
    const mdt = Math.min(dt, 0.04), run = keys.has('run') || (joy && mag > 0.92);
    let speed = (run ? 13 : 8) * mag; // was 4.3: walk 8 (1.9x), Shift or full joystick runs at 13
    if (path.length && mode === 'walk') {
      const [tx, tz] = path[0], dx = tx - W.x, dz = tz - W.z, d = Math.hypot(dx, dz);
      if (d < 0.15) path.shift(); else { ix = dx / d; iz = dz / d; mag = 1; speed = 12; W.x += ix * Math.min(d, speed * mdt); W.z += iz * Math.min(d, speed * mdt); }
    } else if (mag > 0) {
      const nx = W.x + (ix / mag) * speed * mdt, nz = W.z + (iz / mag) * speed * mdt;
      if (!hits(nx, W.z)) W.x = nx; if (!hits(W.x, nz)) W.z = nz;
    }
    if (mag > 0) { let d = Math.atan2(ix, iz) - W.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); W.yaw += d * Math.min(1, dt * 12); }
    moveAmt += ((mag > 0 ? 1 : 0) - moveAmt) * Math.min(1, dt * 10);
    walkPhase += dt * (speed > 10 ? 15 : speed > 5 ? 12 : 9) * (mag > 0 ? 1 : 0);
    const sw = Math.sin(walkPhase) * 0.75 * moveAmt;
    legL.rotation.x = sw; legR.rotation.x = -sw; armL.rotation.x = -sw * 0.9; armR.rotation.x = sw * 0.9;
    player.position.set(W.x, Math.abs(Math.sin(walkPhase)) * 0.06 * moveAmt, W.z); player.rotation.y = W.yaw;

    if (mode === 'walk') {
      const inAisle = Math.abs(W.x) > COR + 0.4; // inside an aisle the camera rises above the ceiling to see past the shelves
      tl.set(W.x, 1.0, W.z - 1.5); if (charCam) { tl.set(W.x, 1.1, W.z); tp.set(W.x + 1.5, 1.9, W.z + 3.4); } else tp.set(W.x, inAisle ? 10.6 : 5.4, Math.min(ZE_CAM, W.z + (inAisle ? 6.2 : portrait() ? 10 : 8.5)));
    } else {
      const v = shelfView(); let ly = v.visH / 2 - 0.45; if (portrait() && !cardEl.hidden && sel) ly = sel.position.y - 0.19 * v.visH;
      pan += (panTo - pan) * (reduce() ? 1 : Math.min(1, dt * 8));
      tl.set(shelf.cx + pan, ly, shelf.z + GD / 2); tp.set(shelf.cx + pan, ly + 0.2, shelf.z + GD / 2 + v.dist);
    }
    const first = snap;
    if (snap) { camPos.copy(tp); camLook.copy(tl); snap = false; } else { const k = reduce() ? 1 : 1 - Math.exp(-dt * (mode === 'walk' ? 9 : 6)); camPos.lerp(tp, k); camLook.lerp(tl, k); }
    cam.position.copy(camPos); cam.lookAt(camLook);
    fadeBlockers(first, dt);
    const want = panelEl.hidden ? 0 : (panelW() + innerWidth * 0.02) / 2; // keep the character and his shelf in the free area left of the panel
    viewShift += (want - viewShift) * (first || reduce() ? 1 : Math.min(1, dt * 10));
    if (Math.abs(viewShift) > 0.5) cam.setViewOffset(innerWidth, innerHeight, viewShift, 0, innerWidth, innerHeight); else if (cam.view) cam.clearViewOffset();
    if (hovMesh && !hov.hidden) {
      hovMesh.getWorldPosition(v3h); v3h.y += (COVER.h * hovMesh.scale.y) / 2; v3h.project(cam);
      if (v3h.z > 1) hideHover(); else { const w = hov.offsetWidth, hh = hov.offsetHeight, x = Math.max(8, Math.min(innerWidth - 8 - w, (v3h.x * 0.5 + 0.5) * innerWidth - w / 2)), y = Math.max(70, (-v3h.y * 0.5 + 0.5) * innerHeight + 4 - hh); hov.style.transform = `translate(${x}px, ${y}px)`; }
    }
    renderer.render(scene, cam);
  }

  // ---------- rooms: a room recolours the racks (wall, wood, accent). Phones and the no-WebGL list only; the 3D room is not themed ----------
  const ROOMS = [['athenaeum', 'Athenaeum', 28, 50, 0.07, 'dark'], ['zen', 'Zen', 140, 88, 0.05, 'light'], ['archive', 'Archive', 215, 255, 0.03, 'dark'], ['conservatory', 'Conservatory', 150, 138, 0.04, 'light'], ['penthouse', 'Penthouse', 310, 350, 0.04, 'dark'], ['loft', 'Loft', 45, 28, 0.09, 'dark'], ['orchard', 'Orchard', 350, 68, 0.065, 'light'], ['office', 'Office', 175, 230, 0.012, 'light'], ['university', 'University', 255, 92, 0.035, 'light']];
  let roomId = ROOMS[0][0]; try { roomId = localStorage.getItem('wl-room') || roomId; } catch (e) { /* private window: keep the default room */ }
  function applyRoom(id, save) {
    const r = ROOMS.find((x) => x[0] === id) || ROOMS[0]; roomId = r[0];
    [listEl, ui].forEach((el) => { el.style.setProperty('--room-hue', r[2]); el.style.setProperty('--mat-h', r[3]); el.style.setProperty('--mat-c', r[4]); el.dataset.tone = r[5]; });
    listEl.querySelectorAll('.rooms button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.room === roomId)));
    if (save) { try { localStorage.setItem('wl-room', roomId); } catch (e) { /* not remembered, still applied */ } }
  }
  function roomPicker() {
    const nav = h('nav', { className: 'rooms' }, ROOMS.map((r) => {
      const dot = h('i'); dot.style.background = 'oklch(' + (r[5] === 'light' ? 0.78 : 0.47) + ' ' + r[4] + ' ' + r[3] + ')';
      const b = h('button', { type: 'button' }, [dot, r[1]]); b.dataset.room = r[0]; b.addEventListener('click', () => applyRoom(r[0], true)); return b;
    }));
    nav.setAttribute('aria-label', 'Ruangan'); return nav;
  }
  // ---------- 2D racks: phones (<= 720px) and the no-WebGL fallback ----------
  function coverEl(b, area) {
    const bg = PALC[hash(b.slug || b.title) % PALC.length], v = String(b.verdict || '');
    const e = h('button', { type: 'button', className: 'cv' + (v ? ' hasv' : '') }, [h('span', { className: 't', text: String(b.title || '') }), h('span', { className: 'g', text: String((b.tags || [])[0] || '') })]);
    e.style.background = bg; e.style.color = lumi(bg) > 0.55 ? '#2b1b0e' : '#fbf1dc'; e.setAttribute('aria-label', String(b.title || ''));
    if (v) e.append(h('span', { className: 'vd vd-' + v.toLowerCase().split(' ')[0], text: v }));
    e.addEventListener('click', () => previewRack(b, e));
    return e;
  }
  function previewRack(b, e) { hideCard(); rackSel = e; e.classList.add('sel'); showCard(b); }
  function rackOf(title, count, kids) { const row = h('div', { className: 'row' }, kids); return h('section', { className: 'rack' }, [h('header', {}, [h('b', { text: title }), h('span', { text: count })]), row, h('div', { className: 'plank' })]); }
  function buildRacks(m) {
    rackMode = true; bookIndex = []; hideCard();
    const areas = mapAreas(m), wrap = h('div');
    const next = []; let nBooks = 0;
    areas.forEach((a) => { const top = rankReadNext(a.books); if (!top.length) return; const lab = h('span', { className: 'al', text: a.name }); lab.style.background = a.color; next.push(lab, ...top.map((b) => coverEl(b, a))); nBooks += top.length; });
    wrap.append(roomPicker(), h('h2', { className: 'area', text: 'Baca berikutnya' }), rackOf('Terbaru per area', nBooks + ' buku', next));
    areas.forEach((a) => {
      wrap.append(h('h2', { className: 'area', text: a.name }));
      a.shelves.forEach((s) => {
        const list = a.books.filter((b) => String(b.shelf || 'Lainnya') === s).sort(byNewest), covers = list.map((b) => coverEl(b, a));
        wrap.append(rackOf(s, list.length + ' buku', covers));
        list.forEach((b, i) => bookIndex.push({ b, el: covers[i], hay: norm([b.title, (b.tags || []).join(' '), b.summary].join(' ')) }));
      });
    });
    listEl.replaceChildren(wrap); applyRoom(roomId); listEl.scrollTop = 0; matchSet = null; search.value = ''; renderResults();
  }
  function showRackChrome() {
    inLib = true; listEl.hidden = false; searchBox.hidden = false; chips.hidden = true; backBtn.hidden = true; prevB.hidden = nextB.hidden = true; titleEl.textContent = 'Perpustakaan';
    ui.classList.add('racks'); ui.classList.remove('shelfmode'); ui.hidden = false; document.body.classList.add('in-lib'); canvas.style.visibility = 'hidden'; ctx.setAlt(() => {}); ctx.setPlayerVisible(false); applyView();
  }
  function showRacks(m) { buildRacks(m); showRackChrome(); } // no WebGL: same racks on any screen size

  function openInterior() {
    if (rackMode) { showRackChrome(); return; }
    ui.classList.remove('racks'); inLib = true; listEl.hidden = true; searchBox.hidden = false; canvas.style.visibility = ''; chips.hidden = false; backBtn.hidden = true; titleEl.textContent = 'Perpustakaan';
    document.body.classList.add('in-lib'); ui.hidden = false; ctx.setAlt(render); resize(); canvas.focus({ preventScroll: true });
    applyView();
  }
  // debug: ?shot=library&view=shelf|preview|reader|search&g=0&q=...
  function applyView() {
    const v = params.get('view'); if (!v) return;
    if (rackMode) {
      const e = bookIndex.find((x) => x.b.verdict === 'Stale') || bookIndex[0];
      if (v === 'scrolled') { e.el.scrollIntoView({ block: 'center', inline: 'center' }); return; }
      if (v === 'search') { search.value = params.get('q') || 'vicca'; renderResults(); resList.hidden = false; return; }
      e.el.scrollIntoView({ block: 'center', inline: 'center' }); previewRack(e.b, e.el); if (v === 'reader') openRead(); return;
    }
    const g = aisles[Math.min(aisles.length - 1, +(params.get('g') || 0))];
    if (v === 'note') { const e = bookIndex.find((x) => x.b.verdict === 'Stale'); if (e) goToBook(e.b); return; }
    if (v === 'corridor') { W.z = 3.6; return; }
    if (v === 'aisle') { W.x = g.stop[0]; W.z = g.stop[1]; W.yaw = PI; return; }
    if (v === 'character') { W.x = 0; W.z = 3.6; W.yaw = 0.55; charCam = true; return; }
    if (v === 'end') { W.x = 0; W.z = room.zBack + 1.6; W.yaw = 0; return; }
    if (v === 'search') { search.value = params.get('q') || 'vicca'; renderResults(); resList.hidden = false; return; }
    enterShelf(g); if (v === 'shelf' && portrait()) { pan = panTo = clampPan(-3); updatePg(); }
    if (v === 'preview' || v === 'reader') { openPanelFor(g.meshes[1]); }
  }
  async function exitLibrary() {
    if (!inLib || busy) return; busy = true;
    await fadeTo(1, reduce() ? 250 : 450);
    closeRead(); closePanel(); hideHover(); hideCard(); if (mode === 'shelf') exitShelf(); inLib = false; ui.hidden = true; ui.classList.remove('racks'); listEl.hidden = true; canvas.style.visibility = ''; ctx.setAlt(null); document.body.classList.remove('in-lib');
    await comeOut(ctx.spots.library);
  }
  exitBtn.addEventListener('click', exitLibrary);

  return { visit, enterLibrary, isCheckout, reset };
}

// ---------- the Weedlabs mascot, ported small (units = mascot units, 1 unit ~ 0.062 m; total height ~ 32.5 units) ----------
function buildMascot(THREE, cv) {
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
