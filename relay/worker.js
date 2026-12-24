// Barut Hattı aktarma sunucusu (Cloudflare Worker + Durable Object).
// Doğrudan bağlantı kurulamadığında oda sahibi ile misafir arasında iletileri taşır. Oyunu yönetmez, hiçbir şey saklamaz.
// Çerçeve: kurucu -> "id,id|veri" ya da "x<id>" (çıkar); kurucuya <- "id|veri", "+id", "-id"; misafir <-> yalnızca veri.
import { DurableObject } from 'cloudflare:workers';
const ORIGIN = /^https:\/\/barut\.example$|^http:\/\/(127\.0\.0\.1|localhost):\d+$/, MAX = 9;

export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = /^\/oda\/([A-Z2-9]{6})$/.exec(u.pathname);
    if (!m) return new Response('Barut Hattı aktarma sunucusu', { status: u.pathname === '/' ? 200 : 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket gerekli', { status: 426 });
    if (!ORIGIN.test(req.headers.get('Origin') || '')) return new Response('izin yok', { status: 403 });
    return env.ODA.get(env.ODA.idFromName(m[1])).fetch(req);
  },
};

export class Oda extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.rate = new Map();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  open(tag) { return this.ctx.getWebSockets(tag).filter(w => w.readyState === 1); }

  async fetch(req) {
    const key = new URL(req.url).searchParams.get('kurucu'), [a, b] = Object.values(new WebSocketPair());
    const no = (c, r) => { b.accept(); b.close(c, r); return new Response(null, { status: 101, webSocket: a }); };
    const host = this.open('kurucu')[0];
    if (key) {
      if (host) {
        if (host.deserializeAttachment().key !== key) return no(4009, 'kod kullanımda');
        host.serializeAttachment({ old: 1 }); host.close(4000, 'yeniden bağlandı'); this.drop();
      }
      this.ctx.acceptWebSocket(b, ['kurucu']); b.serializeAttachment({ key: key.slice(0, 40) }); b.send('ok');
    } else {
      if (!host) return no(4004, 'oda yok');
      if (this.open('misafir').length >= MAX) return no(4003, 'oda dolu');
      const id = String(1 + crypto.getRandomValues(new Uint32Array(1))[0] % 1e9);
      this.ctx.acceptWebSocket(b, ['misafir', 'm' + id]); b.serializeAttachment({ id }); host.send('+' + id); b.send('ok');
    }
    return new Response(null, { status: 101, webSocket: a });
  }

  drop() { for (const w of this.open('misafir')) { w.serializeAttachment({}); w.close(4001, 'oda kapandı'); } }

  webSocketMessage(ws, d) {
    const t = ws.deserializeAttachment() || {};
    const now = Date.now(), r = this.rate.get(ws) || { t: now, n: 0 };
    if (now - r.t > 2000) { r.t = now; r.n = 0; } r.n++; this.rate.set(ws, r);
    if (typeof d !== 'string' || d.length > 65000 || r.n > (t.key ? 2000 : 400)) return ws.close(4008, 'sınır aşıldı');
    if (t.key) {
      if (d[0] === 'x') { for (const g of this.open('m' + d.slice(1))) g.close(4001, 'çıkarıldı'); return; }
      const i = d.indexOf('|'); if (i < 1 || i > 120) return;
      const v = d.slice(i + 1); for (const id of d.slice(0, i).split(',')) for (const g of this.open('m' + id)) g.send(v);
    } else if (t.id) this.open('kurucu')[0]?.send(t.id + '|' + d);
  }

  gone(ws) {
    const t = ws.deserializeAttachment() || {}; this.rate.delete(ws);
    if (t.key) { ws.serializeAttachment({}); this.drop(); } else if (t.id) { ws.serializeAttachment({}); this.open('kurucu')[0]?.send('-' + t.id); }
  }
  webSocketClose(ws, c) { this.gone(ws); try { ws.close(c === 1005 || c === 1006 ? 1000 : c); } catch {} }
  webSocketError(ws) { this.gone(ws); }
}
