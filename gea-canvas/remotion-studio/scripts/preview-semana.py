#!/usr/bin/env python3
"""
Vista previa "tal cual se publica" de la semana de Fiestas → ../borradores-semana-fiestas/preview-semana.html

Un solo archivo HTML autónomo (imágenes y videos incrustados) para abrir en el navegador:
  - Feed simulado de GEA Suites (posteos 4:5 con su copy) y el carrusel del Día 2 con flechas 1/5 → 5/5;
  - grilla del perfil;
  - Historias con la interfaz superpuesta (barras de progreso, usuario, caja de mensaje);
  - Reels del Día 1 y del Día 4 en 540p con la interfaz superpuesta (usuario, íconos a la derecha, barra de abajo).
Botones para ocultar la interfaz y para ver las zonas seguras de la plantilla (220 / 320 / 120 px sobre 1080×1920).
Fuera de esta tanda: Día 6 (Motos, espera el clip real) y Día 7 (chat, ya publicado).

  python3 scripts/preview-semana.py
"""
import base64, html, io, os, re
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, '..', 'borradores-semana-fiestas')


def img64(rel):
    im = Image.open(os.path.join(D, rel)).convert('RGB')
    b = io.BytesIO()
    im.save(b, 'JPEG', quality=92, subsampling=0)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def vid64(rel):
    with open(os.path.join(D, rel), 'rb') as f:
        return 'data:video/mp4;base64,' + base64.b64encode(f.read()).decode()


def copys():
    """COPYS.md → {'Día 1': (encabezado, texto)}"""
    out = {}
    txt = open(os.path.join(D, 'COPYS.md'), encoding='utf-8').read()
    for block in re.split(r'\n## ', txt)[1:]:
        head, _, body = block.partition('\n')
        key = head.split(' · ')[0].strip()
        out[key] = (head.strip(), body.strip())
    return out


C = copys()


def caption(key):
    head, body = C[key]
    paras = [p for p in body.split('\n\n')]
    tags = paras[-1] if paras[-1].startswith('#') else ''
    text = '\n\n'.join(paras[:-1] if tags else paras)
    h = html.escape(text).replace('\n', '<br>')
    t = ' '.join(f'<span class="tag">{html.escape(x)}</span>' for x in tags.split())
    return head, f'<b>geasuites</b> {h}' + (f'<br><br>{t}' if t else '')


# ── íconos de interfaz (trazos simples, sin logos) ──
I = {
    'heart': '<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.3 4.5 6.8 4.5c2.2 0 3.6 1.3 4.6 2.8h1.2c1-1.5 2.4-2.8 4.6-2.8 3.5 0 5.4 3.5 4.1 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/>',
    'comment': '<path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.1-4.2A8.5 8.5 0 1 1 20.5 12z"/>',
    'send': '<path d="M21.5 3.5 10.8 13.2M21.5 3.5 14.8 20.6l-4-7.4-7.3-4z"/>',
    'save': '<path d="M18.5 21 12 15.2 5.5 21V3.5h13z"/>',
    'more': '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    'cam': '<rect x="2.5" y="6.5" width="19" height="13" rx="3"/><circle cx="12" cy="13" r="3.8"/><path d="M8.5 6.5l1.4-2.5h4.2l1.4 2.5"/>',
    'repost': '<path d="M4 9.5V8a3 3 0 0 1 3-3h12l-3-3M20 14.5V16a3 3 0 0 1-3 3H5l3 3"/>',
    'close': '<path d="M5 5l14 14M19 5 5 19"/>',
    'music': '<path d="M9 18.5V6l11-2.5v12.5"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    'prev': '<path d="M15 5l-7 7 7 7"/>',
    'next': '<path d="M9 5l7 7-7 7"/>',
}


def ico(name, size=24, fill=False):
    st = 'fill="currentColor" stroke="none"' if fill else 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" {st}>{I[name]}</svg>'


AVATAR = '<span class="av"><img src="{logo}"></span>'


def post(key, label, slides):
    head, cap = caption(key)
    multi = len(slides) > 1
    imgs = ''.join(f'<img src="{s}" class="slide" style="transform:translateX({i * 100}%)">' for i, s in enumerate(slides))
    nav = ''
    if multi:
        dots = ''.join(f'<i class="{"on" if i == 0 else ""}"></i>' for i in range(len(slides)))
        nav = (f'<button class="arr l" onclick="car(this,-1)">{ico("prev", 18)}</button>'
               f'<button class="arr r" onclick="car(this,1)">{ico("next", 18)}</button>'
               f'<span class="count">1/{len(slides)}</span>')
        dots = f'<div class="dots">{dots}</div>'
    else:
        dots = ''
    return f'''
<article class="post" data-i="0" data-n="{len(slides)}">
  <div class="when">{html.escape(head)}</div>
  <header>{AVATAR}<div><b>geasuites</b><small>San Miguel de Tucumán</small></div><span class="more">{ico("more")}</span></header>
  <div class="media45">{imgs}{nav}</div>
  <div class="actions">{ico("heart")}{ico("comment")}{ico("send")}{dots}<span class="sp"></span>{ico("save")}</div>
  <p class="cap">{cap}</p>
</article>'''


def story(label, src):
    return f'''
<figure class="phone">
  <figcaption>{html.escape(label)}</figcaption>
  <div class="screen">
    <img src="{src}" class="full">
    <div class="ui story-ui">
      <div class="bars"><i class="done"></i><i class="cur"></i><i></i></div>
      <div class="who">{AVATAR}<b>geasuites</b><small>2 h</small><span class="sp"></span>{ico("more", 20)}{ico("close", 22)}</div>
      <div class="reply"><span class="box">Enviar mensaje</span>{ico("heart", 26)}{ico("send", 26)}</div>
    </div>
    <div class="safe"></div>
  </div>
</figure>'''


def reel(label, src, copy_key, audio):
    _, body = C[copy_key]
    first = html.escape(body.split('\n')[0])
    return f'''
<figure class="phone">
  <figcaption>{html.escape(label)}</figcaption>
  <div class="screen">
    <video src="{src}" class="full" playsinline loop muted autoplay onclick="this.paused?this.play():this.pause()"></video>
    <div class="ui reel-ui">
      <div class="top"><b>Reels</b>{ico("cam", 26)}</div>
      <div class="rail">
        <span>{ico("heart", 28)}<small>1.204</small></span>
        <span>{ico("comment", 28)}<small>86</small></span>
        <span>{ico("repost", 28)}<small>31</small></span>
        <span>{ico("send", 28)}<small>214</small></span>
        <span>{ico("more", 24)}</span>
        <span class="disc"><img src="{{logo}}"></span>
      </div>
      <div class="bottom">
        <div class="who">{AVATAR}<b>geasuites</b><button>Seguir</button></div>
        <p>{first} <span class="dim">… más</span></p>
        <p class="audio">{ico("music", 14)} {html.escape(audio)}</p>
      </div>
    </div>
    <div class="safe"></div>
    <button class="snd" onclick="snd(this)">🔇</button>
  </div>
</figure>'''


def build():
    # avatar del perfil: recorte del isotipo grande de la placa 5/5
    im = Image.open(os.path.join(D, 'dia-2-carrusel/placa-5.png')).convert('RGB')
    a = im.crop((320, 180, 760, 620)).resize((160, 160), Image.LANCZOS)
    b = io.BytesIO(); a.save(b, 'JPEG', quality=92)
    logo = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
    P = {k: img64(v) for k, v in {
        'c1': 'dia-2-carrusel/placa-1.png', 'c2': 'dia-2-carrusel/placa-2.png', 'c3': 'dia-2-carrusel/placa-3.png',
        'c4': 'dia-2-carrusel/placa-4.png', 'c5': 'dia-2-carrusel/placa-5.png',
        'd3': 'dia-3-fiestas/fiestas-feed-1080x1350.png', 'd4': 'dia-4-nochebuena/nochebuena-feed-1080x1350.png',
        'd5': 'dia-5-volvimos/volvimos-feed-1080x1350.png', 'd31': 'dia-31-anio-nuevo/anio-nuevo-feed-1080x1350.png',
        's3': 'dia-3-fiestas/fiestas-story-1080x1920.png', 's5': 'dia-5-volvimos/volvimos-story-1080x1920.png',
        's31': 'dia-31-anio-nuevo/anio-nuevo-story-1080x1920.png',
    }.items()}
    V1 = vid64('dia-1-reel-salir-rutina/salir-rutina-borrador-540p.mp4')
    V4 = vid64('dia-4-nochebuena/nochebuena-reel-borrador-540p.mp4')

    feed = ''.join([
        post('Día 2', 'Día 2 · Mar 22 · Carrusel', [P['c1'], P['c2'], P['c3'], P['c4'], P['c5']]),
        post('Día 3', 'Día 3 · Mié 23 · Placa fija', [P['d3']]),
        post('Día 4', 'Día 4 · Jue 24 · Placa (+ Reel)', [P['d4']]),
        post('Día 5', 'Día 5 · Vie 25 · Volvimos', [P['d5']]),
        post('Jue 31', 'Jue 31 · Año Nuevo', [P['d31']]),
    ])
    # grilla del perfil: lo más nuevo primero
    grid_items = [('31', P['d31']), ('D5', P['d5']), ('D4', P['d4']), ('D4 Reel', None), ('D3', P['d3']), ('D2', P['c1']), ('D1 Reel', None)]
    grid = ''
    for lab, src in grid_items:
        inner = f'<img src="{src}">' if src else f'<video src="{V4 if "D4" in lab else V1}" muted playsinline preload="metadata" onmouseover="this.play()" onmouseout="this.pause()"></video><span class="rb">▶</span>'
        grid += f'<div class="cell">{inner}<em>{lab}</em></div>'

    stories = story('Día 3 · Fiestas', P['s3']) + story('Día 5 · Volvimos', P['s5']) + story('Jue 31 · Año Nuevo', P['s31'])
    reels = (reel('Día 1 · Lun 21 · Salir de la rutina', V1, 'Día 1', 'Audio original · GEA Suites')
             + reel('Día 4 · Jue 24 · Nochebuena', V4, 'Día 4', 'Audio original · GEA Suites'))

    page = TEMPLATE.replace('{feed}', feed).replace('{grid}', grid).replace('{stories}', stories).replace('{reels}', reels).replace('{logo}', logo)
    out = os.path.join(D, 'preview-semana.html')
    open(out, 'w', encoding='utf-8').write(page)
    print('✓ preview-semana.html', round(os.path.getsize(out) / 1e6, 1), 'MB')


TEMPLATE = r'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GEA Suites · Semana de Fiestas · vista previa</title>
<style>
  :root { --bg:#0b0b0d; --panel:#141317; --line:#2a282e; --tx:#f4f4f5; --mut:#a1a1aa; --pink:#FF2E93; }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--bg); color:var(--tx); font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif; }
  .bar { position:sticky; top:0; z-index:50; display:flex; flex-wrap:wrap; gap:10px; align-items:center; padding:14px 24px; background:rgba(11,11,13,.92); border-bottom:1px solid var(--line); backdrop-filter:blur(8px); }
  .bar h1 { font-size:17px; margin:0 18px 0 0; font-weight:700; }
  .bar a { color:var(--mut); text-decoration:none; font-size:14px; margin-right:6px; }
  .bar a:hover { color:var(--tx); }
  .bar .sp { flex:1; }
  .bar label { display:flex; gap:6px; align-items:center; font-size:14px; color:var(--mut); cursor:pointer; user-select:none; }
  main { max-width:1280px; margin:0 auto; padding:8px 24px 80px; }
  h2 { font-size:22px; margin:44px 0 6px; }
  .note { color:var(--mut); margin:0 0 20px; max-width:760px; }
  .out { display:inline-block; font-size:13px; color:var(--mut); border:1px solid var(--line); padding:3px 10px; margin:0 6px 6px 0; }

  /* ── feed ── */
  .feed { display:grid; grid-template-columns:repeat(auto-fill,minmax(400px,1fr)); gap:34px 28px; align-items:start; }
  .post { background:#000; border:1px solid var(--line); max-width:470px; }
  .when { background:var(--panel); padding:8px 14px; font-weight:700; font-size:13px; letter-spacing:.02em; display:flex; flex-direction:column; }
  .when span { font-weight:400; color:var(--mut); }
  .post header { display:flex; align-items:center; gap:10px; padding:10px 12px; }
  .post header div { display:flex; flex-direction:column; line-height:1.2; }
  .post header small { color:var(--mut); font-size:12px; }
  .post header .more { margin-left:auto; color:var(--tx); }
  .av { width:32px; height:32px; border-radius:50%; overflow:hidden; flex:none; background:#000; outline:2px solid #2a2a2a; display:inline-block; }
  .av img { width:100%; height:100%; object-fit:cover; display:block; }
  .media45 { position:relative; aspect-ratio:4/5; overflow:hidden; background:#111; }
  .media45 .slide { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:transform .35s ease; }
  .arr { position:absolute; top:50%; translate:0 -50%; width:30px; height:30px; border-radius:50%; border:0; background:rgba(255,255,255,.86); color:#111; display:grid; place-items:center; cursor:pointer; z-index:2; }
  .arr.l { left:10px; } .arr.r { right:10px; }
  .arr[disabled] { opacity:0; pointer-events:none; }
  .count { position:absolute; top:12px; right:12px; background:rgba(20,20,20,.72); color:#fff; font-size:12px; padding:3px 9px; border-radius:12px; z-index:2; }
  .actions { display:flex; align-items:center; gap:14px; padding:10px 12px 4px; position:relative; }
  .actions .sp { flex:1; }
  .dots { position:absolute; left:50%; translate:-50% 0; display:flex; gap:4px; }
  .dots i { width:6px; height:6px; border-radius:50%; background:#555; }
  .dots i.on { background:#3b82f6; }
  .cap { margin:4px 12px 14px; font-size:14px; color:#e5e5e5; }
  .tag { color:#7da7e8; }

  /* ── grilla del perfil ── */
  .grid { display:grid; grid-template-columns:repeat(3,1fr); gap:3px; max-width:470px; background:#000; padding:3px; border:1px solid var(--line); }
  .cell { position:relative; aspect-ratio:4/5; overflow:hidden; background:#111; }
  .cell img, .cell video { width:100%; height:100%; object-fit:cover; display:block; }
  .cell em { position:absolute; left:6px; bottom:5px; font-style:normal; font-size:11px; background:rgba(0,0,0,.6); padding:1px 6px; }
  .cell .rb { position:absolute; top:6px; right:8px; font-size:13px; }

  /* ── teléfonos (historias y reels): 1080×1920 → 360×640 ── */
  .phones { display:flex; flex-wrap:wrap; gap:34px; }
  .phone { margin:0; }
  .phone figcaption { font-weight:700; font-size:13px; margin-bottom:8px; }
  .screen { position:relative; width:360px; height:640px; overflow:hidden; background:#000; border-radius:26px; border:1px solid #333; font-size:13px; color:#fff; }
  .screen .full { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; cursor:pointer; }
  .ui { position:absolute; inset:0; pointer-events:none; text-shadow:0 1px 3px rgba(0,0,0,.5); }
  .ui svg { filter:drop-shadow(0 1px 2px rgba(0,0,0,.45)); }
  .story-ui .bars { position:absolute; top:10px; left:8px; right:8px; display:flex; gap:3px; }
  .story-ui .bars i { flex:1; height:2px; background:rgba(255,255,255,.35); border-radius:2px; }
  .story-ui .bars i.done { background:#fff; }
  .story-ui .bars i.cur { background:linear-gradient(90deg,#fff 55%,rgba(255,255,255,.35) 55%); }
  .story-ui .who { position:absolute; top:22px; left:10px; right:10px; display:flex; align-items:center; gap:8px; }
  .story-ui .who small { color:rgba(255,255,255,.75); }
  .story-ui .who .sp { flex:1; }
  .story-ui .reply { position:absolute; left:10px; right:10px; bottom:14px; display:flex; align-items:center; gap:14px; }
  .story-ui .box { flex:1; border:1px solid rgba(255,255,255,.7); border-radius:22px; padding:10px 16px; color:rgba(255,255,255,.9); }
  .reel-ui .top { position:absolute; top:14px; left:16px; right:14px; display:flex; justify-content:space-between; align-items:center; font-size:20px; }
  .reel-ui .rail { position:absolute; right:10px; bottom:84px; display:flex; flex-direction:column; align-items:center; gap:15px; }
  .reel-ui .rail span { display:flex; flex-direction:column; align-items:center; gap:2px; font-size:11px; }
  .reel-ui .rail small { font-size:11px; }
  .reel-ui .disc { width:28px; height:28px; border-radius:6px; overflow:hidden; border:2px solid #fff; }
  .reel-ui .disc img { width:100%; height:100%; object-fit:cover; display:block; }
  .reel-ui .bottom { position:absolute; left:12px; right:56px; bottom:16px; }
  .reel-ui .who { display:flex; align-items:center; gap:8px; }
  .reel-ui .who .av { width:28px; height:28px; }
  .reel-ui .who button { pointer-events:auto; background:none; color:#fff; border:1px solid rgba(255,255,255,.7); border-radius:8px; padding:2px 10px; font-weight:600; font-size:12px; }
  .reel-ui p { margin:8px 0 0; font-size:13px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .reel-ui .dim { color:rgba(255,255,255,.7); }
  .reel-ui .audio { display:flex; align-items:center; gap:5px; font-size:12px; }
  .snd { position:absolute; left:12px; top:52px; background:rgba(0,0,0,.45); border:0; border-radius:50%; width:30px; height:30px; cursor:pointer; font-size:14px; }
  /* zonas seguras de la plantilla: 220 arriba, 320 abajo, 120 a la derecha, 80 a la izquierda (sobre 1080×1920) */
  .safe { display:none; position:absolute; pointer-events:none; inset:calc(220/1920*100%) calc(120/1080*100%) calc(320/1920*100%) calc(80/1080*100%); border:2px dashed rgba(16,185,129,.9); }
  body.showsafe .safe { display:block; }
  body.noui .ui, body.noui .count, body.noui .arr { display:none; }
  .legend { color:var(--mut); font-size:13px; margin-top:12px; }
</style>
</head>
<body>
<div class="bar">
  <h1>GEA Suites · Semana de Fiestas</h1>
  <a href="#feed">Feed</a><a href="#perfil">Perfil</a><a href="#historias">Historias</a><a href="#reels">Reels</a>
  <span class="sp"></span>
  <label><input type="checkbox" checked onchange="document.body.classList.toggle('noui',!this.checked)"> Interfaz de Instagram</label>
  <label><input type="checkbox" onchange="document.body.classList.toggle('showsafe',this.checked)"> Zonas seguras</label>
</div>
<main>
  <p class="note" style="margin-top:22px">Borradores para revisar antes del render final. Las placas están a su medida de publicación y los Reels en 540p. La interfaz de Instagram está simulada para chequear que nada importante quede tapado.</p>
  <span class="out">Fuera de esta tanda: Día 6 · Motos (espera el clip real)</span><span class="out">Día 7 · Reel del chat (ya publicado)</span>

  <h2 id="feed">Feed</h2>
  <p class="note">Cada posteo en 4:5 con su copy. El carrusel del Día 2 se pasa con las flechas.</p>
  <div class="feed">{feed}</div>

  <h2 id="perfil">Grilla del perfil</h2>
  <p class="note">Cómo queda la semana en el perfil, con lo más nuevo primero. Los Reels se reproducen al pasar el mouse.</p>
  <div class="grid">{grid}</div>

  <h2 id="historias">Historias</h2>
  <div class="phones">{stories}</div>

  <h2 id="reels">Reels · Día 1 y Día 4 (540p)</h2>
  <p class="note">Tocá el video para pausarlo y 🔇 para activar el sonido. El cierre del Día 1 muestra <b>■ ABIERTO 24 HS · 365 DÍAS</b> y el del Día 4 la firma <b>— GEA SUITES · FELICES FIESTAS</b>.</p>
  <div class="phones">{reels}</div>
  <p class="legend">Con "Zonas seguras" activado, la línea verde punteada marca el área libre de la plantilla: 220 px arriba, 320 px abajo y 120 px a la derecha.</p>
</main>
<script>
function car(btn, d) {
  const p = btn.closest('.post'), n = +p.dataset.n;
  let i = Math.min(n - 1, Math.max(0, +p.dataset.i + d));
  p.dataset.i = i;
  p.querySelectorAll('.slide').forEach((s, k) => s.style.transform = `translateX(${(k - i) * 100}%)`);
  p.querySelector('.count').textContent = `${i + 1}/${n}`;
  p.querySelectorAll('.dots i').forEach((x, k) => x.classList.toggle('on', k === i));
  p.querySelector('.arr.l').disabled = i === 0;
  p.querySelector('.arr.r').disabled = i === n - 1;
}
document.querySelectorAll('.post').forEach(p => { const l = p.querySelector('.arr.l'); if (l) l.disabled = true; });
function snd(b) {
  const v = b.parentElement.querySelector('video');
  document.querySelectorAll('video').forEach(o => { if (o !== v) o.muted = true; });
  v.muted = !v.muted; b.textContent = v.muted ? '🔇' : '🔊'; v.play();
  document.querySelectorAll('.snd').forEach(o => { if (o !== b) o.textContent = '🔇'; });
}
</script>
</body>
</html>
'''

if __name__ == '__main__':
    build()
