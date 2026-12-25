// Barut Hattı arkadaş kutusu (Cloudflare Worker + Durable Object).
// Her arkadaş kodunun bir kutusu vardır. Açık oyuncuya ileti hemen gider; kapalıysa yalnızca istek, kabul ve silme iletileri 30 gün bekler.
// istemci -> {to,d}; istemciye <- {ok:1}, {f,d}, {to,y} (y: 0 kapalı, 1 iletildi, 2 kutuda bekliyor, 3 böyle bir kod yok)
import { DurableObject } from 'cloudflare:workers';
const ORIGIN = /^https:\/\/barut\.example$|^http:\/\/(127\.0\.0\.1|localhost):\d+$/, KOD = /^[A-HJ-NP-Z2-9]{8}$/, BEKLE = { is: 1, ev: 1, sil: 1 }, GUN30 = 2592e6;
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(v => v.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = /^\/dost\/([A-Z2-9]{8})$/.exec(u.pathname);
    if (!m || !KOD.test(m[1])) return new Response('Barut Hattı arkadaş kutusu', { status: u.pathname === '/' ? 200 : 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket gerekli', { status: 426 });
    if (!ORIGIN.test(req.headers.get('Origin') || '')) return new Response('izin yok', { status: 403 });
    return env.KUTU.get(env.KUTU.idFromName(m[1])).fetch(req);
  },
};

export class Kutu extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.rate = new Map();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  open() { return this.ctx.getWebSockets().filter(w => w.readyState === 1); }

  async fetch(req) {
    const u = new URL(req.url), fc = u.pathname.slice(-8), a = u.searchParams.get('a') || '', [c, s] = Object.values(new WebSocketPair());
    const no = (k, r) => { s.accept(); s.close(k, r); return new Response(null, { status: 101, webSocket: c }); };
    if (a.length < 16 || a.length > 64) return no(4001, 'anahtar yok');
    // kodu ilk kullanan cihaz sahibi olur; anahtarın kendisi değil özeti saklanır
    const h = await hash(a), v = await this.ctx.storage.get('a');
    if (v && v !== h) return no(4009, 'kod başka bir cihazın');
    if (!v) await this.ctx.storage.put('a', h);
    for (const w of this.open()) w.close(4000, 'yeniden bağlandı');
    this.ctx.acceptWebSocket(s); s.serializeAttachment({ fc }); s.send('{"ok":1}');
    const L = await this.ctx.storage.list({ prefix: 'm:' });
    for (const m of L.values()) s.send(JSON.stringify({ f: m.f, d: m.d }));
    if (L.size) await this.ctx.storage.delete([...L.keys()]);
    return new Response(null, { status: 101, webSocket: c });
  }

  /* başka bir kutudan gelen ileti */
  async al(f, d) {
    const w = this.open()[0];
    if (w) { w.send(JSON.stringify({ f, d })); return 1; }
    if (!await this.ctx.storage.get('a')) return 3;
    if (!BEKLE[d.t]) return 0;
    const k = 'm:' + f + ':' + d.t, L = await this.ctx.storage.list({ prefix: 'm:' });
    if (!L.has(k) && L.size >= 40) return 0;
    await this.ctx.storage.put(k, { f, d, t: Date.now() });
    if (!await this.ctx.storage.getAlarm()) await this.ctx.storage.setAlarm(Date.now() + GUN30);
    return 2;
  }

  async alarm() {
    const L = await this.ctx.storage.list({ prefix: 'm:' }), T = Date.now();
    const old = [...L].filter(([, m]) => T - m.t > GUN30 - 6e4).map(([k]) => k);
    if (old.length) await this.ctx.storage.delete(old);
    if (L.size > old.length) await this.ctx.storage.setAlarm(T + 864e5);
  }

  async webSocketMessage(ws, x) {
    const t = ws.deserializeAttachment() || {}, now = Date.now(), r = this.rate.get(ws) || { t: now, n: 0 };
    if (now - r.t > 10000) { r.t = now; r.n = 0; } r.n++; this.rate.set(ws, r);
    if (typeof x !== 'string' || x.length > 2000 || r.n > 150) return ws.close(4008, 'sınır aşıldı');
    let j; try { j = JSON.parse(x); } catch { return; }
    if (!j || !KOD.test(j.to) || j.to === t.fc || !j.d || typeof j.d !== 'object' || typeof j.d.t !== 'string') return;
    const y = await this.env.KUTU.get(this.env.KUTU.idFromName(j.to)).al(t.fc, j.d);
    try { ws.send(JSON.stringify({ to: j.to, y })); } catch {}
  }
  webSocketClose(ws, c) { this.rate.delete(ws); try { ws.close(c === 1005 || c === 1006 ? 1000 : c); } catch {} }
  webSocketError(ws) { this.rate.delete(ws); }
}
