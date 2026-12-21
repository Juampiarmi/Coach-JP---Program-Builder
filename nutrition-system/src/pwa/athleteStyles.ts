// Hoja de estilos de la PWA del atleta (se embebe inline en el index.html exportado).
// Design System Coach JP Nutrition: base #0B0F17, superficies #131B2A, bordes blancos 8 %,
// CTA naranja #F97316, datos/evidencia cian #38BDF8, títulos #FFF, lectura #94A3B8, micro #64748B.
const styles = `
:root{--bg:#0B0F17;--bg2:#0E1420;--panel:#131B2A;--line:rgba(255,255,255,.08);--line2:rgba(255,255,255,.12);--cyan:#38BDF8;--cyan-soft:rgba(56,189,248,.1);--cyan-edge:rgba(56,189,248,.2);--fire:#F97316;--fire-hot:#FF5E1E;--fire-soft:rgba(249,115,22,.1);--danger:#EF4444;--title:#FFFFFF;--text:#94A3B8;--micro:#64748B;--nc-green:#22C55E;--nc-green2:#16A34A;--nc-orange:#F97316;--safe-top:env(safe-area-inset-top,0px);--safe-bot:env(safe-area-inset-bottom,0px)}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
html,body{background:var(--bg);color:var(--text);font-family:Inter,"Geist Sans",system-ui,-apple-system,sans-serif;font-size:15px;line-height:1.45;-webkit-font-smoothing:antialiased}
body{min-height:100vh;padding:max(1.25rem,calc(env(safe-area-inset-top) + 10px)) 16px calc(var(--safe-bot) + 112px);background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(180deg,var(--bg),var(--bg2));background-size:28px 28px,28px 28px,auto;background-attachment:fixed}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.mono,.kcal,.prog,.bar .l span,.meal .time,.item .g,.opt .g,.ring .v b{font-family:"JetBrains Mono",ui-monospace,monospace;font-variant-numeric:tabular-nums}
.tag{font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--cyan)}
.muted{color:var(--micro)}
.top{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.top svg{flex:none}
.brand{font-weight:700;letter-spacing:.04em;font-size:15px;color:var(--title)}
.brand b{color:var(--fire);font-weight:700}
.handle{font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--micro)}
.phase{margin-left:auto;font-family:"JetBrains Mono",monospace;font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--fire);background:var(--fire-soft);border:1px solid rgba(249,115,22,.35);padding:5px 8px;border-radius:6px;font-weight:700;text-align:center;line-height:1.25}
h1{font-weight:700;font-size:27px;line-height:1.08;letter-spacing:-.02em;margin:6px 0 6px;color:var(--title)}
.note{font-size:13.5px;color:var(--text);margin-bottom:16px}
.switch{display:grid;grid-template-columns:1fr 1fr;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:4px;margin:14px 0 16px;position:relative}
.switch button{position:relative;z-index:1;padding:12px 6px;font-family:"JetBrains Mono",monospace;font-size:11px;letter-spacing:.12em;font-weight:700;color:var(--micro);transition:color .25s}
.switch button.on{color:var(--title)}
.switch .knob{position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:9px;background:rgba(56,189,248,.08);border:1px solid var(--cyan);transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.switch.off .knob{transform:translateX(100%)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px;margin-bottom:12px;position:relative;overflow:hidden}
.card:before{content:"";position:absolute;inset:0;border-radius:14px;pointer-events:none;background:linear-gradient(90deg,var(--cyan) 0 12px,transparent 12px) top left/100% 1px no-repeat,linear-gradient(var(--cyan) 0 12px,transparent 12px) top left/1px 100% no-repeat;opacity:.55}
.hero{display:flex;align-items:center;gap:14px}
.hero>div:last-child{min-width:0}
.ring{width:92px;height:92px;flex:none;position:relative}
.ring svg{transform:rotate(-90deg);width:92px;height:92px}
.ring .v{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.ring .v b{font-size:19px;line-height:1;color:var(--title)}
.ring .v span{font-family:"JetBrains Mono",monospace;font-size:8.5px;letter-spacing:.14em;color:var(--micro);margin-top:3px}
.kcal{font-weight:700;font-size:clamp(32px,10.5vw,44px);line-height:.95;letter-spacing:-.03em;white-space:nowrap;color:var(--title)}
.kcal small{font-size:11px;letter-spacing:.18em;color:var(--micro);font-weight:500;margin-left:4px}
.prog{font-size:10.5px;color:var(--text);letter-spacing:.04em}
.bars{display:grid;gap:11px;margin-top:16px}
.bar .l{display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;color:var(--text)}
.bar .l b{color:var(--title)}
.bar .t{height:4px;border-radius:3px;background:rgba(255,255,255,.06);overflow:hidden}
.bar .t i{display:block;height:100%;border-radius:3px;background:var(--cyan);transition:width .5s cubic-bezier(.2,.8,.2,1)}
.bar.f .t i{background:var(--fire)}
.sec{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:22px 2px 10px}
.meal{padding:0}
.meal .hd{display:flex;align-items:center;gap:12px;padding:14px 14px 10px}
.meal .time{font-size:12px;color:var(--cyan);background:var(--cyan-soft);border:1px solid var(--cyan-edge);padding:4px 7px;border-radius:6px}
.meal .nm{font-weight:700;font-size:16px;letter-spacing:-.01em;line-height:1.15;color:var(--title)}
.meal .mm{font-size:12px;color:var(--text);margin-top:3px}
.chk{margin-left:auto;width:34px;height:34px;flex:none;border-radius:9px;border:1px solid var(--line2);display:grid;place-items:center;transition:all .2s}
.chk svg{opacity:0;transform:scale(.6);transition:all .2s}
.chk svg path{stroke:var(--cyan)}
.done .chk{background:rgba(56,189,248,.08);border-color:var(--cyan)}
.done .chk svg{opacity:1;transform:none}
.done .items{opacity:.5}
.items{border-top:1px solid var(--line);transition:opacity .2s}
.item{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:11px 14px;border-bottom:1px solid var(--line)}
.item:last-child{border-bottom:0}
.item .g{font-weight:700;font-size:13px;min-width:64px;color:var(--title)}
.item .g em{display:block;font-style:normal;font-weight:400;font-size:10px;color:var(--micro);margin-top:1px}
.item .fd{flex:1;font-size:14.5px;line-height:1.25;color:var(--title)}
.item .fd s{text-decoration:none;display:block;font-size:11px;color:var(--fire);margin-top:2px}
.item .sw{font-family:"JetBrains Mono",monospace;font-size:9.5px;letter-spacing:.1em;color:var(--cyan);border:1px solid var(--cyan-edge);background:var(--cyan-soft);padding:4px 7px;border-radius:6px}
.leu{display:flex;align-items:center;gap:8px;padding:9px 14px;font-family:"JetBrains Mono",monospace;font-size:10.5px;letter-spacing:.04em;border-top:1px solid var(--line);font-variant-numeric:tabular-nums}
.leu .dot{width:6px;height:6px;border-radius:50%;flex:none}
.leu.ok{color:var(--cyan);background:rgba(56,189,248,.05)}.leu.ok .dot{background:var(--cyan)}
.leu.low{color:var(--fire);background:var(--fire-soft)}.leu.low .dot{background:var(--fire);animation:pulse 1.4s infinite}
.leu.na{color:var(--micro)}.leu.na .dot{background:var(--micro)}
@keyframes pulse{50%{opacity:.3}}
.sup{display:flex;align-items:flex-start;gap:12px;width:100%;text-align:left;padding:12px 0;border-bottom:1px solid var(--line)}
.sup:last-child{border-bottom:0}
.sup .chk{margin-left:0;width:28px;height:28px;margin-top:2px}
.sup.done .chk{background:rgba(56,189,248,.08);border-color:var(--cyan)}
.sup b{display:block;font-size:14.5px;color:var(--title)}
.sup .ds,.sup .tm{font-size:13px;color:var(--text)}
.sup .ds em,.sup .tm em{font-style:normal;font-family:"JetBrains Mono",monospace;color:var(--micro);font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;margin-right:6px}
.sup a{font-family:"JetBrains Mono",monospace;font-size:9.5px;color:var(--micro);letter-spacing:.04em;text-decoration:none;display:block;margin-top:4px}
.alert{border-color:rgba(249,115,22,.35)}
.alert:before{background:linear-gradient(90deg,var(--fire) 0 12px,transparent 12px) top left/100% 1px no-repeat,linear-gradient(var(--fire) 0 12px,transparent 12px) top left/1px 100% no-repeat}
.alert .tag{color:var(--fire)}
.cites{margin-top:26px;font-family:"JetBrains Mono",monospace;font-size:9.5px;letter-spacing:.06em;color:var(--micro);line-height:1.9}
.cites a{color:var(--micro);text-decoration:none}
.foot{display:flex;align-items:center;gap:10px;margin-top:22px;padding-top:16px;border-top:1px solid var(--line)}
.dock{position:fixed;left:0;right:0;bottom:0;padding:10px 16px calc(var(--safe-bot) + 10px);background:linear-gradient(0deg,rgba(11,15,23,.98) 60%,rgba(11,15,23,0));display:flex;gap:8px;z-index:5}
.btn{flex:1;padding:14px;border-radius:12px;font-family:"JetBrains Mono",monospace;font-weight:700;font-size:11px;letter-spacing:.12em;text-transform:uppercase;transition:background .2s,box-shadow .2s,border-color .2s}
.btn.fire{background:var(--fire);border:1px solid var(--fire);color:#fff}
.btn.fire:active,.btn.fire:hover{background:var(--fire-hot);box-shadow:0 0 18px -6px rgba(255,94,30,.8)}
.btn.ghost{border:1px solid var(--line2);color:var(--text);background:var(--panel)}
.sheet-bg{position:fixed;inset:0;background:rgba(11,15,23,.72);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);z-index:10;opacity:0;pointer-events:none;transition:opacity .25s}
.sheet-bg.open{opacity:1;pointer-events:auto}
.sheet{position:fixed;left:0;right:0;bottom:0;z-index:11;background:var(--panel);border-top:1px solid var(--line2);border-radius:18px 18px 0 0;padding:18px 16px calc(var(--safe-bot) + 18px);max-height:78vh;overflow:auto;transform:translateY(105%);visibility:hidden;transition:transform .3s cubic-bezier(.2,.8,.2,1),visibility 0s linear .3s}
.sheet.open{transform:none;visibility:visible;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.sheet .grab{width:42px;height:4px;border-radius:2px;background:var(--line2);margin:0 auto 14px}
.sheet h3{font-size:17px;font-weight:700;color:var(--title);margin:6px 0 4px}
.opt{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:13px 12px;border:1px solid var(--line);border-radius:11px;margin-top:8px;background:var(--bg)}
.opt.cur{border-color:var(--cyan);background:rgba(56,189,248,.08)}
.opt .g{font-weight:700;min-width:64px;color:var(--title)}
.opt .fd{flex:1;color:var(--title)}
.opt .fd span{display:block;font-size:11.5px;color:var(--text);margin-top:2px}
.steps{list-style:none;margin-top:12px;display:grid;gap:10px}
.steps li{display:flex;gap:12px;align-items:flex-start;font-size:14px;color:var(--text)}
.steps li b{color:var(--title);font-weight:600}
.steps .n{flex:none;width:26px;height:26px;border-radius:7px;display:grid;place-items:center;font-family:"JetBrains Mono",monospace;font-size:12px;font-weight:700;color:var(--cyan);background:var(--cyan-soft);border:1px solid var(--cyan-edge)}
.tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:12px;padding:4px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}
.tabs button{padding:8px;border-radius:7px;font-family:"JetBrains Mono",monospace;font-size:10.5px;font-weight:700;letter-spacing:.1em;color:var(--micro)}
.tabs button.on{color:var(--title);background:rgba(56,189,248,.08);box-shadow:inset 0 0 0 1px var(--cyan)}
.toast{position:fixed;left:50%;bottom:calc(var(--safe-bot) + 84px);transform:translate(-50%,20px);background:var(--panel);border:1px solid var(--line2);color:var(--title);padding:10px 14px;border-radius:10px;font-size:12px;opacity:0;transition:all .25s;z-index:20;pointer-events:none;max-width:90vw;text-align:center}
.toast.show{opacity:1;transform:translate(-50%,0)}
.badge{display:inline-block;margin-top:3px;font-family:"JetBrains Mono",monospace;font-size:8.5px;font-weight:700;letter-spacing:.14em;color:var(--cyan);background:var(--cyan-soft);border:1px solid var(--cyan-edge);border-radius:4px;padding:2px 5px}
.row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.hv{font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:11px;color:var(--title);white-space:nowrap}
.gauge{position:relative;margin:10px auto 0;max-width:320px}
.gauge svg{display:block;width:100%;height:auto}
.gv{position:absolute;left:0;right:0;bottom:2px;text-align:center}
.glabel{font-family:"JetBrains Mono",monospace;font-size:9.5px;letter-spacing:.2em;color:var(--micro)}
.gnum{font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-weight:700;font-size:clamp(38px,12vw,52px);line-height:1;letter-spacing:-.03em;color:var(--title)}
.gnum.over{color:var(--fire)}
.gsub{font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:11px;color:var(--text);margin-top:2px}
.minis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
.mini{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:8px 6px 7px;text-align:center}
.mini svg{display:block;width:100%;max-width:84px;height:auto;margin:0 auto}
.mini b{display:block;font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:14px;color:var(--title);margin-top:-6px}
.mini b i{font-style:normal;font-size:10px;color:var(--micro);font-weight:500}
.mini span{display:block;font-family:"JetBrains Mono",monospace;font-size:8.5px;letter-spacing:.16em;color:var(--micro);margin-top:2px}
.actions{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 12px}
.actions button{padding:10px 4px;border:1px solid var(--cyan-edge);background:var(--cyan-soft);color:var(--cyan);border-radius:10px;font-family:"JetBrains Mono",monospace;font-size:9px;font-weight:700;letter-spacing:.06em}
.actions button:active{border-color:var(--cyan)}
.cups{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin-top:12px}
.cup{height:34px;border:1px solid var(--line2);border-radius:4px 4px 8px 8px;position:relative;overflow:hidden;background:var(--bg)}
.cup i{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(180deg,#7DD3FC,#38BDF8);transition:height .3s}
.cup.on{border-color:rgba(56,189,248,.6)}
.cup.on i{height:82%}
.wbtns{display:flex;gap:6px;margin-top:10px}
.wbtns button{flex:1;padding:9px 6px;border-radius:9px;border:1px solid var(--cyan-edge);background:var(--cyan-soft);color:var(--cyan);font-family:"JetBrains Mono",monospace;font-size:10.5px;font-weight:700;letter-spacing:.06em}
.wbtns button.ghost{border-color:var(--line2);background:transparent;color:var(--text)}
.wbtns button.cta{border-color:var(--fire);background:var(--fire);color:#fff}
.ok-line{margin-top:8px;font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.1em;color:var(--cyan)}
.dial{display:flex;align-items:center;gap:12px;margin-top:8px}
.dial svg{flex:none;width:52%;max-width:200px;height:auto}
.dial .dl{font-family:"JetBrains Mono",monospace;font-size:9px;fill:#64748B}
.dinfo{min-width:0;display:flex;flex-direction:column;gap:3px}
.dinfo small{font-family:"JetBrains Mono",monospace;font-size:8.5px;letter-spacing:.18em;color:var(--micro)}
.dinfo b{font-size:15px;color:var(--title);line-height:1.2}
.dinfo span{font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:11px;color:var(--text)}
.dinfo em{font-style:normal;margin-top:6px;font-family:"JetBrains Mono",monospace;font-size:9.5px;letter-spacing:.06em;color:var(--micro)}
.dinfo em.hot{color:var(--fire)}
.legend{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;font-family:"JetBrains Mono",monospace;font-size:9px;letter-spacing:.06em;color:var(--micro)}
.legend i{display:inline-block;width:10px;height:6px;border-radius:3px;margin-right:5px;vertical-align:middle}
.lg-s{background:var(--fire)}.lg-w{background:rgba(56,189,248,.3)}.lg-m{border:1.5px solid var(--cyan);border-radius:50%!important;width:7px!important;height:7px!important}.lg-p{border:1.5px solid var(--fire);border-radius:50%!important;width:7px!important;height:7px!important}
.shop-cat{margin:14px 0 4px;font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--cyan)}
.shop-item{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 0;border-bottom:1px solid var(--line)}
.shop-item .chk{margin-left:0;width:24px;height:24px}
.shop-item.done .chk{background:rgba(56,189,248,.08);border-color:var(--cyan)}
.shop-item.done .chk svg{opacity:1;transform:none}
.shop-item.done .sn{color:var(--micro);text-decoration:line-through}
.shop-item .sn{flex:1;font-size:14px;color:var(--title)}
.shop-item .sq{font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:12px;color:var(--title);text-align:right}
.shop-item .sq em{display:block;font-style:normal;font-size:10px;color:var(--micro)}
.shop-item .sn em.br{display:block;font-style:normal;font-family:"JetBrains Mono",monospace;font-size:9.5px;color:#FDBA74;margin-top:2px;text-decoration:none}
.toolgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 12px}
.toolgrid button{display:flex;align-items:center;gap:8px;min-height:46px;padding:8px 10px;border-radius:11px;border:1px solid rgba(249,115,22,.55);background:linear-gradient(180deg,rgba(249,115,22,.2),rgba(249,115,22,.08));color:#FFF7ED;font-family:"JetBrains Mono",monospace;font-size:10px;font-weight:800;letter-spacing:.05em;text-align:left;line-height:1.2}
.toolgrid button:nth-child(4n+1),.toolgrid button:nth-child(4n){border-color:rgba(56,189,248,.55);background:linear-gradient(180deg,rgba(56,189,248,.18),rgba(56,189,248,.06));color:#F0F9FF}
.toolgrid button:active{transform:scale(.98)}
.toolgrid .ti{font-size:17px;flex:none}
.rule{border:1px solid var(--line);border-radius:10px;margin-top:8px;background:var(--bg)}
.rule summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:11px 12px;font-weight:600;font-size:14px;color:var(--title)}
.rule summary::-webkit-details-marker{display:none}
.rule .n{flex:none;width:22px;height:22px;border-radius:6px;display:grid;place-items:center;font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--fire);background:var(--fire-soft);border:1px solid rgba(249,115,22,.35)}
.rule p{padding:0 12px 12px 44px;font-size:13.5px;color:var(--text)}
.rule summary{font-family:"JetBrains Mono",monospace;font-size:11.5px;letter-spacing:.06em}
.rule summary .chev{margin-left:auto;width:8px;height:8px;border-right:2px solid var(--micro);border-bottom:2px solid var(--micro);transform:rotate(45deg);transition:transform .2s}
.rule[open] summary .chev{transform:rotate(-135deg)}
.rule .gold{margin:0 12px 12px 44px;padding:9px 11px;border-radius:9px;background:rgba(252,211,77,.1);border:1px solid rgba(252,211,77,.45);font-size:12.5px;line-height:1.45;color:var(--text)}
.rule .gold b{display:block;font-family:"JetBrains Mono",monospace;font-size:9.5px;letter-spacing:.14em;color:#FCD34D;margin-bottom:3px}
.rule .gbtns{margin:0 12px 12px 44px}
.ph{display:block;width:100%;max-height:240px;object-fit:cover;border-radius:12px;border:1px solid var(--line);margin-top:10px}
.lbl{display:block;margin-top:12px;font-family:"JetBrains Mono",monospace;font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--micro)}
.inp{width:100%;margin-top:5px;padding:10px 12px;border-radius:10px;border:1px solid var(--line2);background:var(--bg);color:var(--title);font:inherit;font-size:14px}
[hidden]{display:none!important}
body.standalone .dock{display:none}
.sheet{padding-top:22px}
.xclose{position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:9px;border:1px solid var(--line2);color:var(--text);font-size:13px;display:grid;place-items:center;background:var(--bg)}
.opt .go{font-size:20px;color:var(--cyan);line-height:1}
.dialcard{padding:0}
.dialcard>.dial,.dialcard>.legend{padding:0 16px}
.dialcard>.legend{padding-bottom:14px}
.dial-hd{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:14px 16px}
.dial-peek{flex:1;min-width:0;text-align:right;font-family:"JetBrains Mono",monospace;font-size:10.5px;color:var(--title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chev{flex:none;width:9px;height:9px;border-right:2px solid var(--cyan);border-bottom:2px solid var(--cyan);transform:rotate(45deg) translate(-2px,-2px);transition:transform .25s}
.chev.up{transform:rotate(-135deg) translate(-2px,-2px)}
.dial .dnow{font-family:"JetBrains Mono",monospace;font-size:9.5px;font-weight:700;letter-spacing:.08em}
.lg-n{background:var(--cyan);border-radius:50%!important;width:7px!important;height:7px!important;box-shadow:0 0 0 3px rgba(56,189,248,.25)}
.item.extra{border-left:2px solid var(--cyan)}
.item .fd s.ia{color:var(--cyan)}
.item .rm{flex:none;width:28px;height:28px;border-radius:7px;border:1px solid var(--line2);color:var(--micro);font-size:11px}
.wbtns button[disabled]{opacity:.5}
.cfg-link{display:block;width:100%;margin-top:14px;padding:10px;border:1px dashed var(--cyan-edge);border-radius:10px;font-family:"JetBrains Mono",monospace;font-size:10.5px;font-weight:700;letter-spacing:.1em;color:var(--cyan)}
.cfg{margin-top:10px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}
.scan-busy{display:flex;align-items:center;gap:10px;margin-top:12px;padding:10px 12px;border:1px solid var(--cyan-edge);border-radius:10px;background:var(--cyan-soft);font-family:"JetBrains Mono",monospace;font-size:10.5px;color:var(--cyan)}
.spin{width:14px;height:14px;border-radius:50%;border:2px solid var(--cyan-edge);border-top-color:var(--cyan);animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.scan-err{margin-top:12px;padding:10px 12px;border:1px solid rgba(239,68,68,.45);border-radius:10px;background:rgba(239,68,68,.1);font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--danger)}
.scan{margin-top:12px;padding:12px;border:1px solid var(--cyan-edge);border-radius:12px;background:var(--bg)}
.scan-nm{display:block;margin-top:2px;font-size:15px;color:var(--title)}
.score{flex:none;width:64px;padding:6px 4px;border:1.5px solid;border-radius:10px;text-align:center}
.score b{display:block;font-family:"JetBrains Mono",monospace;font-size:22px;line-height:1}
.score span{display:block;margin-top:2px;font-family:"JetBrains Mono",monospace;font-size:6.5px;letter-spacing:.1em;color:var(--micro)}
.scan-items{margin-top:8px}
.scan-it{display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid var(--line);font-size:13.5px}
.scan-it .g{min-width:52px;font-family:"JetBrains Mono",monospace;font-weight:700;color:var(--title)}
.scan-it .fd{flex:1;min-width:0;color:var(--title)}
.scan-it .mc{font-family:"JetBrains Mono",monospace;font-size:10px;color:var(--text);white-space:nowrap}
.scan-tot{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px;font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:11px;color:var(--text)}
.scan-tot b{color:var(--title)}
.scan-tot .ok{color:var(--cyan)}.scan-tot .lo{color:var(--fire)}
.tips{margin:8px 0 0 16px;font-size:12px;color:var(--text)}
.add-meal{display:block;width:100%;margin-top:10px;padding:11px;border-radius:10px;background:var(--fire);color:#fff;font-family:"JetBrains Mono",monospace;font-size:10.5px;font-weight:700;letter-spacing:.08em}
.gv.done .glabel{padding:0 16%;color:#38BDF8;font-weight:700;letter-spacing:.05em;font-size:9px;line-height:1.35;text-shadow:0 0 12px rgba(56,189,248,.55)}
.gv.done .gnum{color:#38BDF8;font-size:clamp(30px,10vw,42px);letter-spacing:.02em;text-shadow:0 0 22px rgba(56,189,248,.45)}
.gauge .glow{filter:drop-shadow(0 0 6px rgba(56,189,248,.65))}
.mini.done{border-color:rgba(56,189,248,.55);background:rgba(56,189,248,.07);box-shadow:0 0 14px -6px rgba(56,189,248,.7)}
.mini.done svg path:last-child{filter:drop-shadow(0 0 3px rgba(56,189,248,.8))}
.mini.done span{color:#38BDF8}
/* ---- Header HUD compacto ---- */
.top .tb{flex:none}
.top .phase{min-width:0;overflow:hidden}
.top .badge{font-size:7.5px;padding:1px 4px}
.top .brand{white-space:nowrap}
@media (max-width:370px){.top .badge{display:none}.top .phase{font-size:7.5px;letter-spacing:.03em;padding:4px 5px}.guide-btn{padding:6px;letter-spacing:0}.top{gap:7px}.top .brand{font-size:13.5px}}
.top .phase{font-size:8px;padding:4px 6px;max-width:34%}
.guide-btn{flex:none;padding:6px 8px;border-radius:8px;border:1px solid var(--cyan-edge);background:var(--cyan-soft);color:var(--cyan);font-family:"JetBrains Mono",monospace;font-size:9.5px;font-weight:700;letter-spacing:.06em;white-space:nowrap}
.nutri-line{display:flex;align-items:center;gap:6px;margin:-2px 0 10px;color:rgba(148,197,222,.72);font-size:11px;letter-spacing:.02em;line-height:1.3;min-width:0}.nutri-line svg{flex:none;color:var(--cyan);opacity:.7}.nutri-line span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.foot .credit{margin-top:5px;font-size:10.5px;line-height:1.45;color:var(--micro);overflow-wrap:anywhere}.foot>div{min-width:0}
.top.cob{gap:8px;padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid transparent;border-image:linear-gradient(90deg,rgba(56,189,248,.35),rgba(34,197,94,.35),rgba(249,115,22,.35)) 1}
.cobrand{display:flex;align-items:center;gap:7px;min-width:0;flex:1}
.cobrand .cb{display:flex;align-items:center;gap:6px;min-width:0}
.cobrand svg{width:28px;height:28px;flex:none}.cj-img{height:36px;width:auto;display:block;flex:none;margin:-4px 0}.cj-img.sm{height:30px;margin:0}
.cobrand .brand{font-size:14.5px;white-space:nowrap}
.cbx{color:rgba(148,163,184,.55);font-weight:400;font-size:13px}
/* conector del co-branding: línea dorada que se desvanece (SVG); medidas explícitas para que no lo pisen las reglas de los isotipos */
.cbamp{display:flex;align-items:center;justify-content:center;flex:none;margin:0 3px;line-height:0}.cobrand .cbamp svg,.cbamp svg{width:16px;height:42px;flex:none;display:block}.foot .fmarks .cbamp svg{width:14px;height:36px}
.brand{color:#FFFFFF}.brand .jp{color:#F97316}
.oc-light{flex:none;width:10px;height:10px;border-radius:50%;margin:5px 8px 0 0;align-self:flex-start}.oc-light.ok{background:#22C55E}.oc-light.mid{background:#FACC15}.oc-light.hi{background:#EF4444}.oc-tip{display:block;margin-top:3px;text-decoration:none;color:#FCD34D;font-size:11.5px;line-height:1.35}
.close-card p{font-size:13.5px;line-height:1.45;margin-top:6px}.close-card.over{border-color:rgba(250,204,21,.45)}.close-card.short{border-color:rgba(34,197,94,.45)}.close-adv{margin:8px 0 0 18px;font-size:13px;line-height:1.45;color:var(--text)}.close-adv li{margin-top:4px}.dessert-opt{display:flex;gap:10px;align-items:center;margin-top:8px;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--bg2)}.dessert-opt>div{flex:1;min-width:0}.dessert-opt b{display:block;color:var(--title);font-size:13.5px}.dessert-opt span{display:block;font-size:12px;color:var(--text);margin-top:2px}.dessert-opt button{flex:none;min-height:40px;padding:0 12px;border-radius:10px;border:0;background:#22C55E;color:#0B0F17;font-weight:700}
.oc-tipd{margin-top:4px}.oc-tipd summary{cursor:pointer;color:#FCD34D;font-size:11.5px;font-weight:600;list-style:none;padding:2px 0;font-family:inherit}.oc-tipd summary::-webkit-details-marker{display:none}.oc-tipd p{margin-top:3px;color:#FDE68A;font-size:11.5px;line-height:1.4}.oc-pack{font-weight:600;color:var(--cyan);display:block}
.xs-head{margin-top:12px}.opt .xwarn{display:block;margin-top:2px;color:#FCD34D;font-size:11.5px}
.pre-tag{display:inline-block;vertical-align:2px;margin-left:6px;padding:1px 6px;border:1px solid rgba(249,115,22,.45);border-radius:6px;font-size:9.5px;font-weight:700;letter-spacing:.06em;color:#FDBA74;text-transform:uppercase}
.ncw i{font-style:normal;color:var(--nc-green)}.ncw em{font-style:normal;color:var(--nc-orange)}
.nc-img{height:50px;width:auto;max-width:110px;object-fit:contain;display:block;margin:-11px 0}.nc-img.sm{height:40px;max-width:84px;margin:-5px 0}
.top.cob .guide-btn{margin-left:auto;flex:none}
@media (max-width:370px){.cobrand .cbamp svg{width:14px;height:38px}.cbamp{margin:0 1px}.nc-img{height:46px;margin:-9px 0}.cj-img{height:32px}.cobrand{gap:5px}.cobrand .cb{gap:4px}.cobrand svg{width:24px;height:24px}.cobrand .brand{font-size:12.5px}.cobrand .cbx{font-size:11px}.top.cob .gbt{display:none}}
.foot.cob{border-top:1px solid transparent;border-image:linear-gradient(90deg,rgba(56,189,248,.3),rgba(34,197,94,.3),rgba(249,115,22,.3)) 1}
.foot .fmarks{display:flex;align-items:center;gap:4px;flex:none}.foot .fmarks svg{width:24px;height:24px}
.nutri-line svg{color:var(--nc-green)!important}
.yield{display:flex;flex-direction:column;gap:2px;margin:8px 0 6px;padding:7px 10px;border-left:2px solid var(--nc-green);background:rgba(34,197,94,.07);border-radius:0 8px 8px 0;font-size:12px;line-height:1.45;color:var(--text);overflow-wrap:anywhere}.yield b{color:var(--title);font-size:12.5px;font-weight:600}.yield.ind{border-left-color:rgba(148,163,184,.35);background:transparent;padding:2px 10px;font-size:11.5px;color:var(--micro)}.desglose .mold{font-size:12.5px;line-height:1.55;color:var(--text);overflow-wrap:anywhere}.desglose .mold b{color:var(--nc-green)}.desglose .keep{font-size:12px;color:var(--text)}
.out-proto{margin:6px 0 8px;padding:7px 10px;border-left:2px solid var(--nc-green);background:rgba(34,197,94,.07);border-radius:0 8px 8px 0;font-size:12px;line-height:1.45;color:var(--text)}
.idrow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
.who{min-width:0;display:flex;flex-direction:column}
.who b{font-size:15px;font-weight:700;letter-spacing:.01em;color:var(--title);text-transform:uppercase;line-height:1.15;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.who span{font-family:"JetBrains Mono",monospace;font-size:9px;letter-spacing:.14em;color:var(--fire);text-transform:uppercase;margin-top:2px}
.datesel{flex:none;display:flex;align-items:center;border:1px solid var(--line2);border-radius:10px;background:var(--bg);overflow:hidden}
.datesel button{width:30px;height:34px;color:var(--cyan);font-size:11px}
.datesel button:active{background:var(--cyan-soft)}
.dlab{min-width:104px;text-align:center;font-family:"JetBrains Mono",monospace;font-size:10px;font-weight:700;letter-spacing:.06em;color:var(--text);border-left:1px solid var(--line);border-right:1px solid var(--line);padding:0 6px;line-height:34px}
.dlab.now{color:var(--title)}
.back-today{display:block;width:100%;margin:0 0 8px;padding:8px;border-radius:9px;border:1px dashed rgba(249,115,22,.5);background:var(--fire-soft);color:var(--fire);font-family:"JetBrains Mono",monospace;font-size:10px;font-weight:700;letter-spacing:.08em}
.directive{border:1px solid var(--line);border-radius:10px;background:rgba(19,27,42,.7);margin-bottom:4px}
.directive button{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:9px 11px}
.directive .dh{flex:1;min-width:0;font-size:12.5px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.directive .dh b{color:var(--title);font-weight:600}
.directive .dv{flex:none;font-family:"JetBrains Mono",monospace;font-size:9.5px;color:var(--cyan);letter-spacing:.04em}
.directive p{padding:0 11px 11px;font-size:13px;color:var(--text);line-height:1.5}
.switch{margin:10px 0 12px}
/* ---- Victoria táctica + racha ---- */
.gauge.won .gv.done .glabel{animation:cyanpulse 1.8s ease-in-out infinite}
.gauge.won svg{animation:glowpulse 1.8s ease-in-out infinite}
@keyframes cyanpulse{50%{text-shadow:0 0 20px rgba(56,189,248,.95);opacity:.85}}
@keyframes glowpulse{50%{filter:drop-shadow(0 0 10px rgba(56,189,248,.55))}}
.streak{margin-top:12px;text-align:center;font-family:"JetBrains Mono",monospace;font-size:11px;font-weight:700;letter-spacing:.12em;color:var(--fire);padding:7px;border:1px solid rgba(249,115,22,.35);border-radius:9px;background:var(--fire-soft)}
.streak.hot{color:#FDBA74;box-shadow:0 0 18px -8px rgba(249,115,22,.9)}
/* ---- Timeline horizontal peri-entreno ---- */
.tlcard{padding:0}
.tl-hd{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:14px 16px}
.tl-peek{flex:1;min-width:0;text-align:right;font-family:"JetBrains Mono",monospace;font-size:10px;color:var(--title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tl{position:relative;margin:0 16px;padding:18px 0 4px}
.tl-labels,.tl-axis{position:relative;height:14px}
.tl-labels span,.tl-axis span{position:absolute;transform:translateX(-50%);font-family:"JetBrains Mono",monospace;font-size:8.5px;color:var(--micro);white-space:nowrap}
.tl-labels span.up{top:-12px;color:var(--cyan)}
.tl-labels span.dn{top:0;color:var(--cyan)}
.tl-axis{margin-top:6px}
.tl-axis span:first-child{transform:none}.tl-axis span:last-child{transform:translateX(-100%)}
.tl-track{position:relative;height:22px;border-radius:6px;background:rgba(255,255,255,.05);border:1px solid var(--line)}
.tl-win{position:absolute;top:0;bottom:0;background:rgba(56,189,248,.14)}
.tl-train{position:absolute;top:3px;bottom:3px;border-radius:4px;background:linear-gradient(90deg,#F97316,#FF5E1E);box-shadow:0 0 12px -2px rgba(249,115,22,.7)}
.tl-dot{position:absolute;top:50%;width:11px;height:11px;margin:-5.5px 0 0 -5.5px;border-radius:50%;background:#131B2A;border:2px solid var(--cyan);z-index:2}
.tl-dot.done{background:var(--cyan)}
.tl-dot.next{box-shadow:0 0 0 4px rgba(56,189,248,.25)}
.tl-now{position:absolute;top:-8px;bottom:-8px;width:2px;margin-left:-1px;background:#FFFFFF;box-shadow:0 0 8px rgba(255,255,255,.8);z-index:3}
.tl-now span{position:absolute;bottom:-15px;left:50%;transform:translateX(-50%);font-family:"JetBrains Mono",monospace;font-size:8.5px;font-weight:700;color:#0B0F17;background:#FFFFFF;border-radius:3px;padding:0 3px}
.tl-info{display:flex;flex-direction:column;gap:2px;padding:12px 16px 0;font-size:13px;color:var(--text)}
.tl-info b{color:var(--title)}
.tl-info span{font-family:"JetBrains Mono",monospace;font-size:10.5px;color:var(--micro)}
.tl-info em{font-style:normal;color:var(--fire)}
.tlcard .legend{padding:0 16px 14px}
/* ---- Escáner dual + tabla nutricional ---- */
.scantabs{margin-top:10px}
.lt{margin-top:8px;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.lt-hd,.lt-row{display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:center;padding:7px 10px;font-size:12.5px}
.lt-hd{grid-template-columns:1fr auto;background:rgba(255,255,255,.04);font-family:"JetBrains Mono",monospace;font-size:9px;letter-spacing:.1em;color:var(--micro);text-transform:uppercase}
.lt-row{border-top:1px solid var(--line);color:var(--text)}
.lt-row i{font-style:normal;font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--micro)}
.lt-row b{font-family:"JetBrains Mono",monospace;font-size:12px;color:var(--title);min-width:64px;text-align:right}
.portions{display:flex;align-items:center;gap:10px;margin-top:6px}
.portions button{width:34px;height:34px;border-radius:9px;border:1px solid var(--cyan-edge);background:var(--cyan-soft);color:var(--cyan);font-size:16px;font-weight:700}
.portions b{font-family:"JetBrains Mono",monospace;font-size:16px;color:var(--title);min-width:28px;text-align:center}
.portions span{font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--micro)}
/* ---- Guía ---- */
.rule p+p{padding-top:0}
.rule p b{color:var(--title)}
/* ---- Reinicio sutil ---- */
.reset-row{margin-top:18px;text-align:center}
.reset-link{font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.06em;color:var(--micro);text-decoration:underline;text-underline-offset:3px;padding:6px}
/* ---- iOS safe area: la hora / notch / Dynamic Island nunca tapan el contenido al scrollear ---- */
body::before{content:"";position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top,0px);background:var(--bg);z-index:9;pointer-events:none}
.sheet{max-height:calc(100vh - env(safe-area-inset-top,0px) - 24px)}
/* ---- Escáner: avisos ---- */
.scan-info{margin-top:12px;padding:10px 12px;border:1px solid var(--cyan-edge);border-radius:10px;background:var(--cyan-soft);font-size:12.5px;color:var(--title);line-height:1.45}
.scan-info button{display:block;width:100%;margin-top:8px;padding:9px;border-radius:8px;background:var(--cyan);color:#0B0F17;font-family:"JetBrains Mono",monospace;font-size:10.5px;font-weight:700;letter-spacing:.06em}
.scan-err .wbtns{margin-top:8px}
/* ---- Lista de compras ---- */
.wa-btn{display:block;width:100%;margin:10px 0 2px;padding:11px;border-radius:10px;border:1px solid rgba(37,211,102,.5);background:rgba(37,211,102,.12);color:#4ADE80;font-family:"JetBrains Mono",monospace;font-size:11px;font-weight:700;letter-spacing:.06em}
/* ---- Comer fuera: escenarios 3-2-1 ---- */
.scenes{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
.scenes button{padding:11px 8px;border-radius:10px;border:1px solid var(--line2);background:var(--bg);color:var(--title);font-size:13px;font-weight:600;text-align:left}
.scenes button.on{border-color:var(--fire);background:var(--fire-soft);color:#FDBA74}
.scenes button:last-child:nth-child(odd){grid-column:span 2}
.d321{margin-top:12px;padding:12px;border:1px solid var(--cyan-edge);border-radius:12px;background:var(--bg)}
.d-row{display:flex;gap:10px;margin-top:10px}
.d-row .n{flex:none;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;font-family:"JetBrains Mono",monospace;font-size:12px;font-weight:700;color:var(--cyan);background:var(--cyan-soft);border:1px solid var(--cyan-edge)}
.d-row b{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--title)}
.d-row p{font-size:13.5px;color:var(--text);margin-top:2px}
.d-row.avoid .n{color:var(--fire);background:var(--fire-soft);border-color:rgba(249,115,22,.35)}
.item.free{border-left-color:var(--fire)}
.item.free .fd s.ia{color:#FDBA74}
/* ---- Herramientas tácticas ---- */
.actions.tools button{border-color:rgba(249,115,22,.35);background:var(--fire-soft);color:#FDBA74}
.scan-cta{display:block;width:100%;margin:0 0 12px;padding:13px 12px;border-radius:12px;border:1px solid var(--fire);background:linear-gradient(135deg,rgba(255,106,0,.22),rgba(255,106,0,.06));color:#fff;font-family:"JetBrains Mono",monospace;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-align:center}
.scan-cta span{display:block;margin-top:4px;font-family:Inter,system-ui,sans-serif;font-size:11px;font-weight:500;letter-spacing:0;color:#FDBA74}
.cmp{margin-top:10px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}
.cmp-row{display:grid;grid-template-columns:1fr 64px 64px 62px;gap:6px;padding:5px 0;border-top:1px solid var(--line);font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:11.5px;color:var(--text)}
.cmp-row.hd{border-top:0;margin-top:6px;font-size:9px;letter-spacing:.12em;color:var(--micro)}
.cmp-row i{font-style:normal;text-align:right}.cmp-row b{text-align:right}
.cmp-row b.ok{color:var(--cyan)}.cmp-row b.lo{color:var(--fire)}
.add-meal.story-go{background:transparent;border:1px solid var(--fire);color:#FDBA74}
.batch-btn{display:block;width:100%;margin:6px 0 2px;padding:11px;border-radius:10px;border:1px solid rgba(249,115,22,.45);background:var(--fire-soft);color:#FDBA74;font-family:"JetBrains Mono",monospace;font-size:10.5px;font-weight:700;letter-spacing:.06em}
.hands{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}
.hands div{padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}
.hands b{display:block;font-size:13px;color:var(--title)}
.hands span{display:block;font-size:11.5px;color:var(--text);margin-top:2px;line-height:1.35}
.pv-row{display:grid;grid-template-columns:56px 1fr auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line);font-size:13px}
.pv-g{font-family:"JetBrains Mono",monospace;font-weight:700;color:var(--title)}
.pv-f{color:var(--title);min-width:0}
.pv-v{font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--cyan);text-align:right;white-space:nowrap}
.pv-v i{font-style:normal;color:var(--micro)}
.fr-target{margin-top:8px;padding:8px 10px;border:1px dashed var(--cyan-edge);border-radius:9px;font-family:"JetBrains Mono",monospace;font-size:11.5px;color:var(--text)}
.fr-target b{color:var(--title)}
.fr-ings{display:grid;gap:6px}
.fr-ings .inp{margin-top:0}
.scan-it .fd .vh{display:block;font-style:normal;font-family:"JetBrains Mono",monospace;font-size:10px;color:var(--cyan)}
.story-cv{display:block;width:100%;max-width:300px;height:auto;margin:10px auto 0;border-radius:12px;border:1px solid var(--line2)}
.item.salva{border-left-color:var(--cyan)}
/* ---- Desplegables oscuros (sin blanco sobre blanco) ---- */
select{color-scheme:dark}
select option,select optgroup{background-color:#0f172a;color:#f8fafc}
select optgroup{color:#38bdf8}
select option:checked,select option:hover{background-color:#1e293b;color:#38bdf8}
/* ---- Opciones culinarias ---- */
.opt-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:0 14px 8px;padding:3px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}
.opt-tabs button{padding:7px;border-radius:7px;font-family:"JetBrains Mono",monospace;font-size:10px;font-weight:700;letter-spacing:.08em;color:var(--micro)}
.opt-tabs button.on{color:var(--title);background:rgba(249,115,22,.12);box-shadow:inset 0 0 0 1px var(--fire)}
.opt-tabs.many{display:flex;flex-wrap:wrap}
.opt-tabs.many button{flex:1 1 30%;padding:7px 4px;white-space:nowrap;letter-spacing:.04em}
.dish{padding:0 14px 10px}
.dish .dtag{display:block;font-family:"JetBrains Mono",monospace;font-size:8.5px;letter-spacing:.14em;color:var(--fire);margin-bottom:2px}
.dish b{display:block;font-size:14.5px;line-height:1.3;color:var(--title);font-weight:600}
.dish .obadges{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
.dish .obadges i{font-style:normal;font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:9.5px;font-weight:700;letter-spacing:.03em;color:var(--micro);border:1px solid var(--line);border-radius:5px;padding:2px 6px}
.dish .obadges i.t{color:#FCD34D;border-color:rgba(252,211,77,.35)}
.hy-note{margin:6px 0 10px;font-size:12px;line-height:1.4;color:#93C5FD;background:rgba(56,189,248,.08);border:1px solid rgba(56,189,248,.25);border-radius:9px;padding:6px 9px}
.hy-note b{color:#fff}
.cicard .ci-sum{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;font-size:12.5px;color:var(--steel,#94A3B8)}
.cicard .ci-sum b{color:#fff}
.ci-go{margin-top:10px;width:100%;padding:12px;border-radius:12px;border:0;background:#F97316;color:#fff;font-weight:800;font-size:14px}
.ci-edit{margin-top:8px;background:none;border:0;color:#38BDF8;font-size:12.5px;font-weight:700;padding:4px 0}
.ci-q{margin:14px 0 6px;font-size:13px;font-weight:700;color:#fff}
.ci-scale{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.ci-scale button{border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#CBD5E1;border-radius:10px;padding:7px 2px;display:flex;flex-direction:column;align-items:center;gap:2px}
.ci-scale button b{font-size:16px;color:#fff}
.ci-scale button span{font-size:9.5px;line-height:1.1;text-align:center}
.ci-scale button.on,.ci-yn button.on{border-color:#F97316;background:rgba(249,115,22,.15)}
.ci-yn{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.ci-yn button{border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#fff;border-radius:10px;padding:10px;font-weight:700}
#ci-note{width:100%;margin-top:8px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#0B0F17;color:#fff;padding:8px;font:inherit;font-size:13px}
.ci-pick{display:block;text-align:center;border:1px dashed rgba(255,255,255,.2);border-radius:10px;padding:12px;color:#38BDF8;font-weight:700;font-size:13px}
.ci-photo{display:flex;align-items:center;gap:10px}
.ci-photo img{width:84px;height:84px;object-fit:cover;border-radius:10px}
.ci-photo button{border:1px solid rgba(255,255,255,.12);background:none;color:#CBD5E1;border-radius:8px;padding:6px 10px}
.ci-save{margin-top:16px;width:100%;padding:14px;border-radius:12px;border:0;background:#F97316;color:#fff;font-weight:800;font-size:15px}
.ci-save[disabled]{background:rgba(255,255,255,.08);color:#94A3B8}
.seals{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 0}
.seals i{font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:.02em;color:#4ADE80;background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.4);border-radius:999px;padding:2px 8px}
.xwarn{margin-top:6px;font-size:11px;line-height:1.4;color:#FDE68A;background:rgba(255,214,0,.08);border:1px solid rgba(255,214,0,.3);border-radius:8px;padding:5px 8px}
.item .fd s.adj{color:var(--cyan)}
.desglose{border-top:1px solid var(--line);padding:0 14px}
.desglose summary{list-style:none;cursor:pointer;padding:10px 0;font-family:"JetBrains Mono",monospace;font-size:10px;font-weight:700;letter-spacing:.08em;color:var(--cyan)}
.desglose summary::-webkit-details-marker{display:none}
.desglose summary:after{content:" ▾"}
.desglose[open] summary:after{content:" ▴"}
.desglose ul{list-style:none;display:grid;gap:5px;padding-bottom:6px}
.desglose li{font-size:12.5px;color:var(--text);line-height:1.4}
.desglose li b{color:var(--title);font-weight:600}
.desglose p{font-size:12.5px;color:var(--text);padding-bottom:10px;line-height:1.45}
.desglose p b{color:var(--title)}
.desglose .dsub{font-family:"JetBrains Mono",monospace;font-size:9px;letter-spacing:.14em;color:var(--micro);margin:4px 0 6px}
.desglose ul.ing li em{font-style:normal;color:var(--micro);font-size:11.5px}
.desglose ul.ing li em.br{color:#FDBA74}
.scenes.drinks button i{display:block;font-style:normal;font-size:9px;color:var(--micro);margin-top:2px}
.rebal{display:flex;gap:10px;width:100%;text-align:left;margin-top:12px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);font-size:12px;line-height:1.4;color:var(--text)}
.rebal b{display:block;font-family:"JetBrains Mono",monospace;font-size:10.5px;letter-spacing:.06em;color:var(--cyan);margin-bottom:2px}
.rebal.on{border-color:rgba(56,189,248,.55)}
.rebal.on .bk-chk{border-color:var(--cyan);color:var(--cyan)}
.out-sum{margin-top:10px;font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--text)}
.out-sum b{color:var(--title)}
.tl-social{margin:8px 0 0;padding:7px 10px;border-radius:8px;background:linear-gradient(90deg,rgba(239,68,68,.18),rgba(249,115,22,.12));border:1px solid rgba(249,115,22,.5);font-family:"JetBrains Mono",monospace;font-size:10.5px;font-weight:800;letter-spacing:.06em;color:#FDBA74}
.tl-social span{display:block;font-weight:500;color:var(--text);letter-spacing:0;margin-top:2px}
.tl-dot.social{background:#F97316;box-shadow:0 0 0 3px rgba(249,115,22,.3)}
.bk-prog{position:relative;margin-top:12px;height:22px;border-radius:7px;background:var(--bg);border:1px solid var(--line);overflow:hidden}
.bk-prog i{position:absolute;inset:0 auto 0 0;background:rgba(34,197,94,.25)}
.bk-prog span{position:relative;z-index:1;display:block;text-align:center;line-height:20px;font-family:"JetBrains Mono",monospace;font-size:10px;font-weight:700;color:var(--title)}
.bk-block{margin-top:14px}
.bk-hd{display:flex;align-items:center;gap:8px}
.bk-hd .n{display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:var(--fire);color:#fff;font-family:"JetBrains Mono",monospace;font-size:11px;font-weight:800}
.bk-hd b{font-family:"JetBrains Mono",monospace;font-size:11px;letter-spacing:.1em;color:var(--title)}
.bk-hint{font-size:11.5px;color:var(--micro);margin:4px 0 6px 30px}
.bk-card{display:flex;gap:10px;width:100%;text-align:left;margin-top:6px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}
.bk-card.done{border-color:rgba(34,197,94,.5);opacity:.6}
.bk-card.done .bk-tx b{text-decoration:line-through}
.bk-chk{flex:none;display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:6px;border:1.5px solid var(--line2);color:#22C55E;font-weight:800}
.bk-card.done .bk-chk{border-color:#22C55E;background:rgba(34,197,94,.15)}
.bk-tx{display:flex;flex-direction:column;gap:3px;min-width:0}
.bk-tx b{font-size:13.5px;color:var(--title)}
.bk-tx span{font-size:12px;line-height:1.4;color:var(--text)}
.bk-tx em{font-style:normal;font-size:11.5px;color:#FDBA74}
.bk-label{margin-top:14px;padding:10px;border:1px dashed rgba(249,115,22,.45);border-radius:10px}
.bk-tag{margin-top:8px;padding:10px;border-radius:8px;background:#F5F0E1;color:#1F2937;font-family:"JetBrains Mono",monospace;display:flex;flex-direction:column;gap:3px;transform:rotate(-1deg)}
.bk-tag b{font-size:12px;letter-spacing:.08em}
.bk-tag span{font-size:11.5px}
.bk-tag i{font-style:normal;font-size:10px;color:#6B7280}
.wbtns button.wa{background:#25D366;color:#052e16;border-color:#25D366;font-weight:800}
.fr-auto{margin-top:10px;padding:8px 10px;border:1px dashed rgba(56,189,248,.45);border-radius:9px;font-size:12px;color:var(--text);line-height:1.45}
.fr-auto b{color:var(--title)}
.fr-auto button{margin-left:8px;font-family:"JetBrains Mono",monospace;font-size:9.5px;color:var(--cyan);text-decoration:underline}
.fr-warn{margin-top:8px;padding:8px 10px;border:1px solid rgba(251,191,36,.5);background:rgba(251,191,36,.1);border-radius:9px;font-family:"JetBrains Mono",monospace;font-size:10.5px;font-weight:700;color:#FCD34D}
.fr-pend{margin:10px 0 4px;padding:10px 12px;border:1px solid var(--cyan-edge);border-radius:11px;background:rgba(56,189,248,.06);display:grid;grid-template-columns:auto 1fr;gap:2px 10px;align-items:baseline}
.fr-pend span{font-family:"JetBrains Mono",monospace;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.fr-pend b{font-size:18px;color:var(--title);text-align:right}
.fr-pend em{grid-column:1/-1;font-style:normal;font-family:"JetBrains Mono",monospace;font-size:11.5px;color:var(--text)}
.fr-pend i{grid-column:1/-1;font-style:normal;font-size:11px;color:var(--muted)}
.fr-warn .fr-add{display:inline-block;margin:4px 2px 0;padding:5px 9px;border:1px solid rgba(251,191,36,.6);border-radius:8px;background:rgba(251,191,36,.14);color:#FDE68A;font:inherit;font-weight:700;cursor:pointer}
.fr-warn span{font-weight:500;color:var(--muted)}
.add-meal.ghost{margin-top:6px;background:transparent;border-style:dashed;color:var(--muted)}
.shop-cat .pv-opt{display:block;font-family:Inter,system-ui,sans-serif;font-size:11.5px;font-weight:500;letter-spacing:0;text-transform:none;color:var(--text);margin-top:2px}
.desglose ol.psteps{list-style:none;counter-reset:ps;display:grid;gap:7px;padding-bottom:10px}
.desglose ol.psteps li{counter-increment:ps;position:relative;padding-left:28px;font-size:13px;line-height:1.45;color:var(--text)}
.desglose ol.psteps li:before{content:counter(ps);position:absolute;left:0;top:0;width:20px;height:20px;border-radius:50%;border:1px solid rgba(56,189,248,.45);color:var(--cyan);font-family:"JetBrains Mono",monospace;font-size:10px;display:flex;align-items:center;justify-content:center}
/* A6 · Jerarquía: tarjeta Próxima comida, bloques plegables, peso y tipografía (mono sólo en etiquetas clave y números) */
.next-card{position:relative;margin:0 0 12px;padding:16px 16px 14px;border-radius:16px;border:1px solid rgba(249,115,22,.55);background:linear-gradient(160deg,rgba(249,115,22,.18),rgba(19,27,42,.96) 55%);box-shadow:0 10px 30px -18px rgba(249,115,22,.7)}
.next-card.done{border-color:var(--cyan-edge);background:linear-gradient(160deg,rgba(56,189,248,.14),rgba(19,27,42,.96) 60%);box-shadow:none}
.nx-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.nx-k{font-size:12px;font-weight:600;color:#FDBA74}
.next-card.done .nx-k{color:var(--cyan)}
.nx-time{font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:13px;font-weight:700;color:var(--title);background:rgba(0,0,0,.25);border:1px solid var(--line2);border-radius:7px;padding:3px 8px}
.nx-name{margin-top:6px;font-size:21px;font-weight:700;line-height:1.15;letter-spacing:-.01em;color:var(--title)}
.nx-dish{margin-top:3px;font-size:13.5px;color:#E2E8F0}
.nx-sub{margin-top:4px;font-size:13px;color:var(--text)}
.nx-macros{margin-top:8px;font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:11.5px;color:var(--text)}
.nx-macros b{color:var(--title);font-size:13px}
.nx-items{list-style:none;margin-top:10px;display:grid;gap:4px}
.nx-items li{font-size:13px;color:#E2E8F0;line-height:1.35}
.nx-items li span{display:inline-block;min-width:54px;font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:12px;color:var(--title)}
.nx-items li em{font-style:normal;color:var(--micro);font-size:12px}
.nx-btns{display:flex;gap:8px;margin-top:14px}
.nx-check{flex:1;padding:13px 10px;border-radius:11px;background:var(--fire);color:#fff;font-size:14px;font-weight:700;box-shadow:0 6px 18px -8px rgba(249,115,22,.9)}
.nx-go{flex:none;padding:13px 12px;border-radius:11px;border:1px solid var(--line2);color:var(--title);font-size:13px;font-weight:600}
.fold{padding:0}
.fold-hd{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:14px 16px 10px}
.fold-peek{flex:1;text-align:right;font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;font-size:11.5px;color:var(--title)}
.fold-bar{height:4px;margin:0 16px 14px;border-radius:3px;background:rgba(255,255,255,.07);overflow:hidden}
.fold-bar i{display:block;height:100%;background:var(--cyan);border-radius:3px;transition:width .4s}
.fold-body{padding:0 16px 16px}
.fold-sub{font-size:12.5px;color:var(--text);margin-bottom:10px}
.wcard .w-in{display:flex;align-items:center;gap:8px;margin-top:10px}
.w-in input{flex:1;min-width:0;padding:10px 12px;border-radius:10px;border:1px solid var(--line2);background:var(--bg);color:var(--title);font:600 16px "JetBrains Mono",monospace}
.w-in span{font-size:13px;color:var(--text)}
.w-in button{flex:none;padding:10px 14px;border-radius:10px;background:var(--cyan);color:#0B0F17;font-size:13px;font-weight:700}
.w-hint{margin-top:6px;font-size:12px;color:var(--micro)}
.w-chart{display:block;width:100%;height:74px;margin-top:12px;border-radius:8px;background:rgba(56,189,248,.04)}
.w-axis{display:flex;justify-content:space-between;margin-top:3px;font-size:10.5px;color:var(--micro)}
.w-stats{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;font-size:12px;color:var(--text)}
.w-stats b{font-family:"JetBrains Mono",monospace;font-variant-numeric:tabular-nums;color:var(--title);font-weight:600}
.toolgrid button{font-family:Inter,system-ui,sans-serif;font-size:12.5px;font-weight:600;letter-spacing:0}
.scan-cta{font-family:Inter,system-ui,sans-serif;font-size:14px;font-weight:700;letter-spacing:0}
.opt-tabs button,.opt-tabs.many button{font-family:Inter,system-ui,sans-serif;font-size:12px;font-weight:600;letter-spacing:0}
.leu.na{font-family:Inter,system-ui,sans-serif;font-size:12px;letter-spacing:0}
.streak{font-family:Inter,system-ui,sans-serif;font-size:13px;letter-spacing:0}
.wbtns button,.ok-line,.reset-link,.back-today,.wa-btn,.add-meal,.cfg-link{font-family:Inter,system-ui,sans-serif;letter-spacing:0;font-size:12.5px}
.prog{font-family:Inter,system-ui,sans-serif;font-size:12px}
.cites{font-family:Inter,system-ui,sans-serif;letter-spacing:0;font-size:11px}
.sec .tag{white-space:nowrap}.sec .prog{text-align:right}
/* Nube: estado de envío a tu coach y bienvenida */
.sync-chip{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;padding:5px 10px;border-radius:999px;font-size:12px;font-weight:600;border:1px solid var(--line2);color:var(--text)}
.sync-chip.synced{color:#4ADE80;border-color:rgba(34,197,94,.35);background:rgba(34,197,94,.08)}
.sync-chip.pending{color:var(--cyan);border-color:var(--cyan-edge);background:var(--cyan-soft)}
.sync-chip.offline{color:#FCD34D;border-color:rgba(252,211,77,.35);background:rgba(252,211,77,.08)}
.welcome-bg{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:16px;background:rgba(5,8,13,.78);backdrop-filter:blur(4px)}
.welcome{width:100%;max-width:400px;padding:22px 20px 18px;border-radius:18px;border:1px solid rgba(249,115,22,.5);background:linear-gradient(170deg,rgba(249,115,22,.16),var(--panel) 50%);box-shadow:0 30px 80px -30px rgba(0,0,0,.9)}
.wl-k{font-size:12px;font-weight:600;color:#FDBA74}
.welcome h2{margin-top:4px;font-size:24px;font-weight:700;color:var(--title)}
.wl-sub{margin-top:4px;font-size:14px;color:var(--text)}
.wl-steps{list-style:none;margin-top:14px;display:grid;gap:10px}
.wl-steps li{display:flex;gap:12px;align-items:flex-start;font-size:14px;line-height:1.4;color:#E2E8F0}
.wl-steps b{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--fire);color:#fff;font-size:14px}
.wl-steps strong{color:var(--title)}
.wl-note{margin-top:14px;font-size:12.5px;color:var(--text)}
.wl-go{display:block;width:100%;margin-top:18px;padding:14px;border-radius:12px;background:var(--fire);color:#fff;font-size:16px;font-weight:700;box-shadow:0 10px 26px -12px rgba(249,115,22,.9)}
.migrate-card{margin:0 0 12px;padding:16px;border-radius:16px;border:1px solid rgba(56,189,248,.45);background:linear-gradient(160deg,rgba(56,189,248,.14),var(--panel) 60%)}
.mg-k{font-size:15px;font-weight:700;color:var(--title)}.migrate-card p{margin-top:6px;font-size:13.5px;line-height:1.45;color:var(--text)}
.migrate-card button{display:block;width:100%;margin-top:12px;padding:13px;border-radius:11px;background:var(--cyan);color:#0B0F17;font-size:14.5px;font-weight:700}
/* Ayudas (?) y lenguaje claro */
.qh{display:inline-grid;place-items:center;flex:none;width:20px;height:20px;margin-left:6px;border-radius:50%;border:1px solid var(--cyan-edge);background:var(--cyan-soft);color:var(--cyan);font:700 11.5px Inter,system-ui,sans-serif;vertical-align:middle}
.qh.on{background:var(--cyan);color:#0B0F17}
.help-pop{margin:-4px 0 12px;padding:10px 12px;border-radius:11px;border:1px solid var(--cyan-edge);background:rgba(56,189,248,.07);font-size:13px;line-height:1.5;color:#E2E8F0}
.help-pop b{color:var(--title)}
.meal .help-pop{margin:0 14px 12px}
.mode-line{display:flex;align-items:center;justify-content:center;gap:2px;margin:-4px 0 12px;font-size:12.5px;color:var(--text);text-align:center}
.switch button{font-size:10.5px;letter-spacing:.06em}
.leu .leu-t{flex:1;min-width:0;font-family:Inter,system-ui,sans-serif;font-size:12.5px;letter-spacing:0;line-height:1.35}
.leu .leu-t i{display:block;font-style:normal;font-family:"JetBrains Mono",monospace;font-size:10.5px;opacity:.8;margin-top:1px}
.item .sw{font-family:Inter,system-ui,sans-serif;font-size:11.5px;letter-spacing:0;font-weight:600}
.dish .dtag{font-family:Inter,system-ui,sans-serif;letter-spacing:0;text-transform:none;font-size:11.5px}
.dish .obadges i{font-family:Inter,system-ui,sans-serif;letter-spacing:0;font-size:11.5px;font-weight:600}
.gsub{font-family:Inter,system-ui,sans-serif}
.glabel{letter-spacing:.12em}
.prog .qh{margin-left:4px}
.w-hint .qh{width:18px;height:18px;font-size:10.5px}
.guide-btn{font-family:Inter,system-ui,sans-serif;font-size:12px;letter-spacing:0}
.out-cat{margin-top:12px;border:1px solid var(--line);border-radius:11px;background:rgba(255,255,255,.02)}
.out-cat>summary{cursor:pointer;padding:10px 12px;font-size:13px;font-weight:700;color:var(--title);list-style:none}
.out-cat>summary::-webkit-details-marker{display:none}
.oc-h{padding:8px 12px 2px;font-family:"JetBrains Mono",monospace;font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--cyan)}
.oc-row{display:flex;align-items:center;gap:8px;padding:7px 12px;border-top:1px solid rgba(255,255,255,.04)}
.oc-row.on{background:rgba(249,115,22,.08)}
.oc-n{flex:1;min-width:0;font-size:12.5px;color:var(--text)}
.oc-n i{display:block;font-style:normal;font-family:"JetBrains Mono",monospace;font-size:10px;color:var(--muted)}
.oc-row b{font-family:"JetBrains Mono",monospace;font-size:11px;color:var(--title);white-space:nowrap}
.oc-row em{font-style:normal;font-weight:800;color:#FDBA74;min-width:14px;text-align:center}
.oc-row button{width:28px;height:28px;border-radius:8px;border:1px solid var(--line);color:var(--title);font-size:16px;line-height:1}
.out-swap{margin-top:12px;padding:10px 12px;border:1px dashed rgba(167,139,250,.5);border-radius:11px;font-size:12px;color:var(--text);line-height:1.45}
.out-swap>b{display:block;margin-bottom:4px;color:var(--title)}
.out-swap p{margin:4px 0 0}
.scenes.drinks button.ghost{border-style:dashed;color:var(--muted)}
.salads{margin-top:14px;border:1px solid var(--line);border-radius:11px}
.salads summary{cursor:pointer;padding:10px 12px;font-size:13px;font-weight:700;color:var(--title);list-style:none}
.salads summary::-webkit-details-marker{display:none}
.salad{padding:8px 12px;border-top:1px solid rgba(255,255,255,.05);font-size:12.5px;color:var(--text);line-height:1.45}
.salad b{color:var(--title)}
.salad i{display:block;font-style:normal;font-family:"JetBrains Mono",monospace;font-size:10.5px;color:var(--cyan)}
.salads .sl-note{padding:8px 12px;font-size:11.5px;color:var(--muted)}
.qs-row{margin-top:8px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;font-size:12.5px;color:var(--text);line-height:1.5}
.qs-row b{display:block;color:var(--title)}
.qs-row b i{font-style:normal;font-weight:500;color:var(--muted);font-size:11px}
.qs-row em{font-style:normal;color:var(--cyan);font-weight:700}
/* Grilla semanal: lunes a domingo, columna de comidas fija y días deslizables dentro de la grilla (sin scroll de página). */
.wk-switch{position:sticky;top:calc(env(safe-area-inset-top) + 6px);z-index:8;display:grid;grid-template-columns:1fr 1.25fr;gap:5px;margin:2px 0 14px;padding:4px;border:1px solid rgba(249,115,22,.45);border-radius:13px;background:rgba(10,13,18,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 10px 24px -14px rgba(0,0,0,.95),0 0 0 1px rgba(229,195,120,.08)}
.wk-switch button{min-height:48px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:9px;font-family:"Chakra Petch",Inter,sans-serif;font-size:14px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#CBD5E1;transition:background .2s,color .2s}
.wk-switch button svg{flex:none;color:#E5C378}
.wk-switch button.on{color:#0A0D12;background:#F97316;box-shadow:0 0 18px -4px rgba(249,115,22,.75)}
.wk-switch button.on svg{color:#0A0D12}
.wk{margin:0 0 14px;border:1px solid rgba(255,255,255,.07);border-radius:14px;background:#0A0D12;overflow:hidden;max-width:100%}
.wk-scroll{overflow-x:auto;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;scrollbar-width:thin}
.wk-grid{display:grid;grid-template-columns:86px repeat(7,112px);width:max-content}
@media (min-width:640px){.wk-grid{grid-template-columns:96px repeat(7,128px)}}
.wk-corner,.wk-rh{position:sticky;left:0;z-index:2;background:#0A0D12;border-right:1px solid rgba(255,255,255,.07)}
.wk-corner{padding:10px 8px;font-family:"Chakra Petch",Inter,sans-serif;font-size:10.5px;font-weight:700;letter-spacing:.14em;color:#E5C378;border-bottom:1px solid rgba(255,255,255,.07)}
.wk-day{padding:8px;border-bottom:1px solid rgba(255,255,255,.07)}
.wk-day.today{background:rgba(249,115,22,.06)}
.wk-dh{display:flex;align-items:center;justify-content:space-between;gap:4px}
.wk-dh b{font-family:"Chakra Petch",Inter,sans-serif;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#fff}
.wk-badge{white-space:nowrap;border-radius:999px;padding:1px 6px;font-size:9.5px;font-weight:700;letter-spacing:.03em;border:1px solid}
.wk-badge.on{color:#FDBA74;border-color:rgba(249,115,22,.55);background:rgba(249,115,22,.12)}
.wk-badge.off{color:#E5C378;border-color:rgba(229,195,120,.45);background:rgba(229,195,120,.1)}
.wk-tot{margin-top:4px;font-family:"JetBrains Mono",monospace;font-size:10.5px;line-height:1.3;color:var(--muted)}
.wk-tot b{color:#fff;font-size:11.5px}
.wk-tot span{display:block;color:var(--micro)}
.wk-rh{display:flex;align-items:center;padding:8px;border-top:1px solid rgba(255,255,255,.06);font-size:11.5px;font-weight:600;line-height:1.2;color:var(--muted)}
.wk-cell{margin:4px;min-width:0;min-height:66px;display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:1px;padding:6px 7px;border-radius:9px;background:#0F1318;border:1px solid rgba(249,115,22,.15)}
.wk-cell.off{border-color:rgba(229,195,120,.12)}
.wk-cell:active{border-color:#F97316}
.wk-t{font-family:"JetBrains Mono",monospace;font-size:10px;color:var(--micro)}
.wk-n{max-width:100%;word-break:break-word;font-size:11.5px;line-height:1.3;color:rgba(255,255,255,.9);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.wk-k{margin-top:auto;font-family:"JetBrains Mono",monospace;font-size:10.5px;font-weight:700;color:#E5C378}
.wk-empty{margin:4px;border:1px dashed rgba(255,255,255,.05);border-radius:9px}
.wk-foot{padding:8px 12px;font-size:11.5px;color:var(--micro)}
.wk-title{margin:6px 0 2px;color:#fff;font-size:15px}
.wk-mac{font-size:12.5px;margin-bottom:8px}
.cta-sm{margin-top:12px;width:100%;min-height:46px;border-radius:10px;background:#F97316;color:#0A0D12;font-weight:700}
`;

export default styles;
