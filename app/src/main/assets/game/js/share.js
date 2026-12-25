// telling other people: a picture of your crowd to share, and the store's own rating box after a win
/* the picture is taken the moment the round ends, while the whole crowd is still on screen */
let shotOf = null; const logoPic = new Image(); logoPic.src = 'logo.webp';
function snapCrowd() { try { gl.render(scene, cam); const c = gl.domElement, k = Math.min(1, 1080 / c.width), v = document.createElement('canvas'); v.width = Math.round(c.width * k); v.height = Math.round(c.height * k); v.getContext('2d').drawImage(c, 0, 0, v.width, v.height); shotOf = v; } catch (e) { shotOf = null; } }
function sharePicture(win, count, score, where) {
  const W = 1080, H = 1350, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; g.fillStyle = '#1a1140'; g.fillRect(0, 0, W, H);
  if (shotOf) { const k = Math.max(W / shotOf.width, H / shotOf.height), w = shotOf.width * k, h = shotOf.height * k; g.drawImage(shotOf, (W - w) / 2, (H - h) * .5, w, h); }
  const shade = (y0, y1, a, b) => { const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); }; shade(0, 330, 'rgba(20,13,63,.85)', 'rgba(20,13,63,0)'); shade(H, H - 620, 'rgba(20,13,63,.96)', 'rgba(20,13,63,0)');
  if (logoPic.naturalWidth) { const w = 460, h = w * logoPic.naturalHeight / logoPic.naturalWidth; g.drawImage(logoPic, (W - w) / 2, 34, w, h); }
  g.textAlign = 'center'; g.lineJoin = 'round'; const write = (t, y, size, col, edge = 14) => { g.font = `400 ${size}px "Luckiest Guy", Impact, sans-serif`; const fit = Math.min(1, (W - 90) / g.measureText(t).width); g.font = `400 ${size * fit}px "Luckiest Guy", Impact, sans-serif`; g.lineWidth = edge; g.strokeStyle = '#140d3f'; g.strokeText(t, W / 2, y); g.fillStyle = col; g.fillText(t, W / 2, y); };
  write(fmt(count), H - 270, 250, '#3ddc6a', 26); write(win ? `humans taken on ${where}` : `humans in my crowd on ${where}`, H - 190, 66, '#ffffff'); write(`Score ${fmt(score)}`, H - 112, 58, '#ffd23f'); write('Can you beat me?', H - 40, 50, '#cfc8ff', 10); return c;
}
let toShare = null;
function shareReady(win, count, score) { toShare = { win, count, score, where: sim.place.name }; }
$('share').onclick = async () => {
  if (!toShare) return; const q = toShare, pic = sharePicture(q.win, q.count, q.score, q.where).toDataURL('image/jpeg', .9), say = `I built a crowd of ${fmt(q.count)} on ${q.where} in Act Natural! Can you beat me?${CONTACT.link ? ' ' + CONTACT.link : ''}`; sfx('whoosh', { line: 'menu' });
  if (window.AndroidPhone) return window.AndroidPhone.share(pic, say); if (window.webkit?.messageHandlers?.shop) return appAsk('share', JSON.stringify({ pic, say }));
  try { const file = new File([await (await fetch(pic)).blob()], 'act-natural.jpg', { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text: say }); } catch (e) { if (e && e.name === 'AbortError') return; }
  const d = document.createElement('div'); d.id = 'sharebox'; d.innerHTML = '<img alt="Your crowd and score"><p>Press and hold the picture to save or share it</p><button class="soft">Close</button>'; d.firstChild.src = pic; d.lastChild.onclick = () => d.remove(); document.body.append(d);
};

/* the store's own rating box, a moment after a win. It asks at your 2nd win, then much later, and the store decides if it really shows */
const ASKAT = [2, 12, 40, 100];
function askRating(win, wins) { const n = num('an-asked'), round = sim; if (!win || !canShop() || n >= ASKAT.length || wins < ASKAT[n] || num('an-games') - num('an-askedat') < 3 && n) return; setTimeout(() => { if (sim !== round || mode !== 'end' || ADS.then) return; store.set('an-asked', String(n + 1)); store.set('an-askedat', store.get('an-games')); appAsk('rate'); }, 1400); }
