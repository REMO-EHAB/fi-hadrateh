import os
os.chdir('/workspace/fi-hadrateh/public')

HEAD = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="fonts/gf/gf.css">
<style>
:root{{
  --bg1:#1C2333; --bg2:#161C29; --bg3:#10141F;
  --light:#F5C97B; --light-2:#FFD9A0;
  --text:#F7F3EA; --text-2:#C8C3B8; --text-3:#A0A3AA;
  --accent:#9B3F48;
  --display:'Alexandria',sans-serif; --body:'IBM Plex Sans Arabic',sans-serif;
  --grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E");
}}
*{{box-sizing:border-box;letter-spacing:0}}
html,body{{margin:0}}
body{{font-family:var(--body);font-size:15px;line-height:1.8;color:var(--text);-webkit-font-smoothing:antialiased;min-height:100vh}}
.num{{font-variant-numeric:tabular-nums}}
.grain{{position:fixed;inset:0;background-image:var(--grain);background-size:120px;opacity:.02;mix-blend-mode:overlay;pointer-events:none;z-index:9}}
a{{text-decoration:none;color:inherit}}
{css}
</style>
</head>
<body>
<div class="grain"></div>
{body}
</body>
</html>
"""

# ---------------------------------------------------------------- concept 1: تحريري
C1_CSS = """
body{background:linear-gradient(180deg,#1D2434 0%,#171D2A 55%,#111621 100%)}
.wrap{max-width:390px;margin:0 auto;padding:0 20px 44px}
.mast{display:flex;align-items:baseline;gap:10px;padding:18px 0 12px;border-bottom:1px solid rgba(255,255,255,.13)}
.mast b{font-family:var(--display);font-size:16px;font-weight:700}
.mast .sp{flex:1}
.mast span{font-size:11px;color:var(--text-3)}
.date{margin:22px 0 0;font-size:11.5px;color:var(--light);font-weight:600}
h1{font-family:var(--display);font-size:38px;line-height:1.18;margin:6px 0 0;font-weight:700}
.sub{margin:10px 0 0;font-size:12.5px;color:var(--text-2)}
.rule{height:1px;background:rgba(255,255,255,.13);margin:18px 0 0}
.list{margin:0;padding:0;list-style:none}
.row{display:block;padding:16px 0;border-bottom:1px solid rgba(255,255,255,.11)}
.row:last-child{border-bottom:0}
.row .in{display:flex;align-items:baseline;gap:12px}
.n{font-family:var(--display);font-size:15px;font-weight:700;color:var(--light);flex:0 0 auto;width:24px}
.name{font-family:var(--display);font-size:19px;font-weight:700;flex:1;min-width:0}
.ref{display:block;font-size:12.5px;color:var(--text-2);margin-top:2px;font-family:var(--body);font-weight:400}
.st{font-size:11.5px;font-weight:700;color:var(--text-3);flex:0 0 auto}
.st.on{color:var(--light)}
.hint{margin:12px 0 0;font-size:12px;color:var(--text-3);padding-right:36px}
.pull{margin:26px 0 0;padding:4px 14px 4px 0;border-right:2px solid rgba(245,201,123,.6)}
.pull h3{margin:0;font-family:var(--display);font-size:14px;font-weight:700;color:var(--light-2)}
.pull p{margin:8px 0 0;font-size:13px;color:var(--text-2);line-height:1.9}
.pull em{font-style:normal;color:var(--text-3);font-size:12px}
.cta{display:block;width:100%;margin-top:26px;background:var(--accent);color:#FFF7F7;border:1px solid rgba(255,255,255,.16);
  border-radius:8px;padding:14px;font-family:var(--body);font-size:14px;font-weight:700;text-align:center}
.foot{margin:16px 0 0;text-align:center;font-size:11px;color:var(--text-3)}
/* station */
.crumb{display:flex;gap:8px;align-items:center;font-size:11.5px;color:var(--text-3);padding:14px 0 0}
.crumb b{color:var(--text-2);font-weight:600}
.skick{margin:24px 0 0;font-size:11.5px;color:var(--light);font-weight:600}
h2{font-family:var(--display);font-size:34px;line-height:1.2;margin:6px 0 0;font-weight:700}
.tabs{display:flex;gap:22px;margin:22px 0 0;border-bottom:1px solid rgba(255,255,255,.14)}
.tabs a{padding:0 0 11px;font-size:13px;font-weight:600;color:var(--text-3);position:relative}
.tabs a.on{color:var(--text)}
.tabs a.on:after{content:"";position:absolute;right:0;left:0;bottom:-1px;height:2px;background:var(--light)}
.lab{margin:24px 0 0;font-size:11px;font-weight:700;color:var(--light)}
.big{font-family:var(--display);font-size:23px;font-weight:700;line-height:1.4;margin:8px 0 0}
.note{margin:10px 0 0;font-size:13px;color:var(--text-2);line-height:1.9}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}
.chip{font-size:11px;color:var(--text-2);border:1px solid rgba(255,255,255,.15);border-radius:999px;padding:3px 10px}
.done{display:block;width:100%;margin-top:20px;background:transparent;color:var(--light);border:1px solid rgba(245,201,123,.5);
  border-radius:8px;padding:13px;font-family:var(--body);font-size:13.5px;font-weight:700;text-align:center}
.sec{margin:28px 0 0}
.sec h3{margin:0 0 4px;font-family:var(--display);font-size:15px;font-weight:700;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.13)}
.q{display:flex;align-items:baseline;gap:10px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.08)}
.q .qn{font-family:var(--display);font-size:12px;color:var(--light);flex:0 0 auto}
.q .qt{flex:1;font-size:13.5px}
.q .qs{font-size:10.5px;color:var(--text-3);flex:0 0 auto}
.pts{display:flex;align-items:baseline;gap:10px;padding:14px 0 0}
.pts b{font-family:var(--display);font-size:26px;color:var(--light-2);line-height:1}
.pts span{font-size:12.5px;color:var(--text-2)}
"""

def c1_day():
    rows = []
    for num, name, ref, st, done in STATIONS:
        cls = "st on" if done else "st"
        rows.append(f'<a class="row" href="comp1-station.html"><div class="in"><span class="n num">{num}</span>'
                    f'<span class="name">{name}<span class="ref num">{ref}</span></span>'
                    f'<span class="{cls}">{st}</span></div></a>')
        if not done:
            rows.append('<p class="hint">افتح المحطة واقرا، وبعدها التفسير السريع والملخص.</p>')
    return f"""<div class="wrap">
  <div class="mast"><b>في حضرته</b><span class="sp"></span><span class="num">الأسبوع 1 من 52</span></div>
  <p class="date">السبت · 2 يناير 2027</p>
  <h1>اليوم الأول</h1>
  <p class="sub num">3 محطات · 2 خلصت</p>
  <div class="rule"></div>
  <div class="list">{''.join(rows)}</div>
  <div class="pull">
    <h3>الرابط بين المحطات</h3>
    <p>إعلان يبدأ في الهيكل وينتهي في المذود. <em>النص هنا مؤقت — بيتكتب فيه الربط الحقيقي بين التلات محطات.</em></p>
  </div>
  <a class="cta" href="comp1-station.html">كمّل اليوم · مزامير 1</a>
  <p class="foot">مفيش درجات · القراية من الكتاب اللي معاك</p>
</div>"""

def c1_station():
    return """<div class="wrap">
  <div class="mast"><b>في حضرته</b><span class="sp"></span><span class="num">الأسبوع 1 من 52</span></div>
  <div class="crumb"><a href="comp1-day.html">→</a><span>اليوم الأول</span><span>·</span><b class="num">المحطة 1 من 3</b></div>
  <p class="skick">الإنجيل</p>
  <h2 class="num">لوقا 1:1 إلى 25</h2>
  <div class="tabs"><a class="on" href="#">القراية</a><a href="#">تفسير سريع</a><a href="#">ملخص سريع</a></div>
  <p class="lab">القراية من الكتاب</p>
  <p class="big">اقرا الأصحاح من كتابك</p>
  <p class="note">الموقع بيقولك المرجع بس، عشان القراية تبقى من الكتاب اللي معاك — مش من الشاشة.</p>
  <div class="chips"><span class="chip num">25 آية</span><span class="chip">إنجيل</span><span class="chip">الأسبوع الأول</span></div>
  <a class="done" href="#">علّم إنك خلصت القراية ✓</a>
  <div class="sec">
    <h3>أسئلة المحطة</h3>
    <div class="q"><span class="qn num">1</span><span class="qt">إيه اللي طلبه زكريا من الرب؟</span><span class="qs">اختيار</span></div>
    <div class="q"><span class="qn num">2</span><span class="qt">رتّب الأحداث زي ما جت في الأصحاح</span><span class="qs">ترتيب</span></div>
  </div>
  <div class="sec">
    <h3>النقط</h3>
    <div class="pts"><b class="num">0</b><span>لسه ما جاوبتش على أسئلة المحطة دي</span></div>
  </div>
</div>"""

# ---------------------------------------------------------------- concept 2: سينمائي
C2_CSS = """
body{background:
  radial-gradient(90% 34% at 50% -6%, rgba(255,217,160,.30), rgba(245,201,123,.10) 42%, transparent 70%),
  radial-gradient(120% 70% at 50% 0%, rgba(28,35,51,1), rgba(18,23,34,1) 60%, #0E121B 100%)}
body:after{content:"";position:fixed;inset:0;pointer-events:none;
  background:radial-gradient(120% 90% at 50% 30%, transparent 40%, rgba(6,9,16,.55) 100%)}
.wrap{max-width:390px;margin:0 auto;padding:0 18px 48px;position:relative}
.bar{display:flex;align-items:center;gap:10px;padding:16px 0 0}
.bar b{font-family:var(--display);font-size:15px;font-weight:700}
.bar .sp{flex:1}
.bar span{font-size:10.5px;color:var(--text-3)}
.hero{margin:30px 0 0;position:relative}
.hero .date{font-size:11.5px;color:var(--light);font-weight:600}
h1{font-family:var(--display);font-size:42px;line-height:1.12;margin:8px 0 0;font-weight:700;
  text-shadow:0 0 40px rgba(245,201,123,.18)}
.sub{margin:10px 0 0;font-size:12px;color:var(--text-2)}
.beam{position:relative;margin:26px 0 0;padding-right:26px}
.beam:before{content:"";position:absolute;top:6px;bottom:22px;right:7px;width:1px;
  background:linear-gradient(180deg,rgba(245,201,123,.65),rgba(245,201,123,.18) 55%,transparent)}
.node{position:relative;margin:0 0 12px}
.node:before{content:"";position:absolute;right:-23px;top:26px;width:7px;height:7px;border-radius:50%;
  background:#0E121B;border:1px solid rgba(245,201,123,.75);box-shadow:0 0 12px rgba(245,201,123,.45)}
.node.done:before{background:var(--light);border-color:var(--light)}
.frame{position:relative;display:block;padding:18px 18px 17px;border-radius:14px;overflow:hidden;
  background:linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.015) 55%),rgba(20,26,38,.72);
  border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(245,201,123,.26), 0 14px 30px rgba(4,8,16,.4);
  backdrop-filter:blur(16px) saturate(112%)}
.frame .ghost{position:absolute;left:-6px;bottom:-26px;font-family:var(--display);font-size:76px;font-weight:700;
  color:rgba(245,201,123,.10);line-height:1}
.frame .top2{display:flex;align-items:center;gap:10px}
.frame .nm{font-family:var(--display);font-size:20px;font-weight:700;flex:1}
.frame .rf{display:block;font-size:12.5px;color:var(--text-2);margin-top:4px;font-family:var(--body);font-weight:400}
.dot{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.3);flex:0 0 auto}
.dot.on{background:var(--light);box-shadow:0 0 10px rgba(245,201,123,.6)}
.stt{font-size:11px;font-weight:700;color:var(--text-3)}
.stt.on{color:var(--light)}
.hint{margin:12px 0 0;font-size:11.5px;color:var(--text-3)}
.closing{margin:30px 0 0;padding:20px 0 0;border-top:1px solid rgba(245,201,123,.28)}
.closing h3{margin:0;font-family:var(--display);font-size:15px;font-weight:700;color:var(--light-2)}
.closing p{margin:9px 0 0;font-size:13px;line-height:1.95;color:var(--text-2)}
.closing em{font-style:normal;color:var(--text-3);font-size:12px}
.cta{display:block;width:100%;margin-top:28px;background:var(--accent);color:#FFF7F7;border:1px solid rgba(255,255,255,.16);
  border-radius:8px;padding:15px;font-family:var(--body);font-size:14px;font-weight:700;text-align:center;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.2), 0 12px 26px rgba(155,63,72,.3)}
.foot{margin:16px 0 0;text-align:center;font-size:11px;color:var(--text-3)}
/* station */
.crumb{display:flex;gap:8px;align-items:center;font-size:11px;color:var(--text-3);padding:14px 0 0}
.crumb b{color:var(--text-2)}
.shero{margin:26px 0 0;position:relative;padding:26px 0 24px;border-radius:20px;overflow:hidden;
  background:radial-gradient(90% 120% at 50% -30%, rgba(245,201,123,.22), transparent 65%)}
.shero .k{font-size:11.5px;color:var(--light);font-weight:600}
h2{font-family:var(--display);font-size:36px;line-height:1.16;margin:8px 0 0;font-weight:700;
  text-shadow:0 0 44px rgba(245,201,123,.22)}
.tabs{display:flex;gap:6px;padding:5px;border-radius:14px;background:rgba(12,16,24,.6);
  border:1px solid rgba(255,255,255,.1);margin:6px 0 0;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
.tabs a{flex:1;text-align:center;padding:10px 4px;border-radius:10px;font-size:12.5px;font-weight:600;color:var(--text-3)}
.tabs a.on{color:var(--text);background:linear-gradient(180deg,rgba(245,201,123,.24),rgba(245,201,123,.1));
  box-shadow:inset 0 1px 0 rgba(255,217,160,.45), 0 0 20px rgba(245,201,123,.14)}
.panel{margin:16px 0 0;padding:22px 18px;border-radius:20px;position:relative;overflow:hidden;
  background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.012) 60%),rgba(19,25,37,.7);
  border:1px solid rgba(255,255,255,.11);box-shadow:inset 0 1px 0 rgba(245,201,123,.24), 0 16px 34px rgba(4,8,16,.38);
  backdrop-filter:blur(16px) saturate(112%)}
.panel:before{content:"";position:absolute;top:0;right:0;left:0;height:1px;
  background:linear-gradient(90deg,transparent,rgba(255,217,160,.8),transparent)}
.lab{font-size:10.5px;font-weight:700;color:var(--light)}
.big{font-family:var(--display);font-size:25px;font-weight:700;line-height:1.35;margin:10px 0 0}
.note{margin:12px 0 0;font-size:13px;color:var(--text-2);line-height:1.9}
.chips{display:flex;flex-wrap:wrap;gap:7px;margin:16px 0 0}
.chip{font-size:10.5px;color:var(--text-2);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:3px 10px;
  background:rgba(255,255,255,.04)}
.done{display:block;width:100%;margin-top:18px;border-radius:10px;padding:13px;text-align:center;
  font-family:var(--body);font-size:13.5px;font-weight:700;color:#20160A;
  background:linear-gradient(180deg,var(--light-2),var(--light));border:1px solid rgba(255,255,255,.4);
  box-shadow:0 10px 26px rgba(245,201,123,.24)}
.sec{margin:30px 0 0}
.sec h3{margin:0 0 10px;font-family:var(--display);font-size:15px;font-weight:700;color:var(--text)}
.q{display:block;padding:14px 16px;margin:0 0 8px;border-radius:12px;background:rgba(255,255,255,.045);
  border:1px solid rgba(255,255,255,.09)}
.q .top2{display:flex;align-items:baseline;gap:10px}
.q .qn{font-family:var(--display);font-size:12px;color:var(--light)}
.q .qt{flex:1;font-size:13.5px}
.q .qs{font-size:10px;color:var(--text-3)}
.pts{margin:0;padding:18px;border-radius:14px;border:1px dashed rgba(245,201,123,.32);
  background:rgba(245,201,123,.05);display:flex;align-items:center;gap:12px}
.pts b{font-family:var(--display);font-size:24px;color:var(--light-2);line-height:1}
.pts span{font-size:12.5px;color:var(--text-2)}
"""

def c2_day():
    nodes = []
    for i, (num, name, ref, st, done) in enumerate(STATIONS):
        cls = "node done" if done else "node"
        scls = "stt on" if done else "stt"
        dcls = "dot on" if done else "dot"
        extra = "" if done else '<p class="hint">افتح المحطة واقرا، وبعدها التفسير السريع والملخص.</p>'
        nodes.append(f"""  <div class="{cls}"><a class="frame" href="comp2-station.html">
    <span class="ghost num">{num}</span>
    <div class="top2"><span class="{dcls}"></span><span class="nm">{name}<span class="rf num">{ref}</span></span><span class="{scls}">{st}</span></div>
    {extra}
  </a></div>""")
    return f"""<div class="wrap">
  <div class="bar"><b>في حضرته</b><span class="sp"></span><span class="num">الأسبوع 1 من 52</span></div>
  <div class="hero">
    <p class="date">السبت · 2 يناير 2027</p>
    <h1>اليوم الأول</h1>
    <p class="sub num">3 محطات · 2 خلصت</p>
  </div>
  <div class="beam">
{''.join(nodes)}
  </div>
  <div class="closing">
    <h3>الرابط بين المحطات</h3>
    <p>إعلان يبدأ في الهيكل وينتهي في المذود. <em>النص هنا مؤقت — بيتكتب فيه الربط الحقيقي بين التلات محطات.</em></p>
  </div>
  <a class="cta" href="comp2-station.html">كمّل اليوم · مزامير 1</a>
  <p class="foot">مفيش درجات · القراية من الكتاب اللي معاك</p>
</div>"""

def c2_station():
    return """<div class="wrap">
  <div class="bar"><b>في حضرته</b><span class="sp"></span><span class="num">الأسبوع 1 من 52</span></div>
  <div class="crumb"><a href="comp2-day.html">→</a><span>اليوم الأول</span><span>·</span><b class="num">المحطة 1 من 3</b></div>
  <div class="shero">
    <p class="k">الإنجيل</p>
    <h2 class="num">لوقا 1:1<br>إلى 25</h2>
  </div>
  <div class="tabs"><a class="on" href="#">القراية</a><a href="#">تفسير سريع</a><a href="#">ملخص سريع</a></div>
  <div class="panel">
    <p class="lab">القراية من الكتاب</p>
    <p class="big">اقرا الأصحاح من كتابك</p>
    <p class="note">الموقع بيقولك المرجع بس، عشان القراية تبقى من الكتاب اللي معاك — مش من الشاشة.</p>
    <div class="chips"><span class="chip num">25 آية</span><span class="chip">إنجيل</span><span class="chip">الأسبوع الأول</span></div>
    <a class="done" href="#">علّم إنك خلصت القراية ✓</a>
  </div>
  <div class="sec">
    <h3>أسئلة المحطة</h3>
    <div class="q"><div class="top2"><span class="qn num">1</span><span class="qt">إيه اللي طلبه زكريا من الرب؟</span><span class="qs">اختيار</span></div></div>
    <div class="q"><div class="top2"><span class="qn num">2</span><span class="qt">رتّب الأحداث زي ما جت في الأصحاح</span><span class="qs">ترتيب</span></div></div>
  </div>
  <div class="sec">
    <h3>النقط</h3>
    <div class="pts"><b class="num">0</b><span>لسه ما جاوبتش على أسئلة المحطة دي</span></div>
  </div>
</div>"""

# ---------------------------------------------------------------- concept 3: مينيمال هندسي
C3_CSS = """
body{background:linear-gradient(180deg,#1B2231 0%,#151B27 100%)}
.wrap{max-width:390px;margin:0 auto;padding:16px 14px 40px}
.hd{display:grid;grid-template-columns:1fr auto;border:1px solid rgba(255,255,255,.14)}
.hd div{padding:11px 12px;font-size:11px;color:var(--text-3)}
.hd .b{font-family:var(--display);font-size:14px;font-weight:700;color:var(--text);border-left:1px solid rgba(255,255,255,.14)}
.tblock{margin:16px 0 0;border:1px solid rgba(255,255,255,.14);padding:18px 14px}
.tblock .d{font-size:11px;color:var(--light);font-weight:600}
h1{font-family:var(--display);font-size:30px;line-height:1.2;margin:8px 0 0;font-weight:700}
.tblock .s{margin:8px 0 0;font-size:11.5px;color:var(--text-2)}
.grid{margin:14px 0 0;border:1px solid rgba(255,255,255,.14);border-bottom:0}
.grow{display:grid;grid-template-columns:34px 1fr auto;border-bottom:1px solid rgba(255,255,255,.14)}
.grow>div{padding:14px 12px;align-items:center;display:flex}
.grow .n{font-family:var(--display);font-size:12px;color:var(--light);border-left:1px solid rgba(255,255,255,.1);justify-content:center}
.grow .mid{display:block;padding:13px 12px}
.grow .mid b{font-family:var(--display);font-size:16px;font-weight:700;display:block}
.grow .mid span{display:block;font-size:12px;color:var(--text-2);margin-top:2px}
.grow .st{font-size:11px;font-weight:700;color:var(--text-3);border-right:1px solid rgba(255,255,255,.1);white-space:nowrap}
.grow .st.on{color:var(--light)}
.grow.open{background:rgba(245,201,123,.05);box-shadow:inset 3px 0 0 var(--light)}
.hint{margin:0;padding:0 12px 12px;font-size:11.5px;color:var(--text-3);border-bottom:1px solid rgba(255,255,255,.14);background:rgba(245,201,123,.05)}
.lk{margin:16px 0 0;border:1px solid rgba(245,201,123,.32);padding:16px 14px;display:grid;grid-template-columns:1fr;gap:8px}
.lk .h{display:flex;align-items:center;gap:8px}
.lk .sq{width:8px;height:8px;background:var(--light);flex:0 0 auto}
.lk h3{margin:0;font-family:var(--display);font-size:14px;font-weight:700;color:var(--light-2)}
.lk p{margin:0;font-size:12.5px;color:var(--text-2);line-height:1.85}
.lk em{font-style:normal;color:var(--text-3)}
.cta{display:block;width:100%;margin:16px 0 0;background:var(--accent);color:#FFF7F7;border:1px solid rgba(255,255,255,.16);
  border-radius:8px;padding:14px;font-family:var(--body);font-size:14px;font-weight:700;text-align:center}
.foot{margin:14px 0 0;text-align:center;font-size:10.5px;color:var(--text-3)}
/* station */
.crumb{display:flex;gap:7px;align-items:center;font-size:11px;color:var(--text-3);padding:12px 2px 0}
.crumb b{color:var(--text-2)}
.ttl{margin:10px 0 0;border:1px solid rgba(255,255,255,.14);padding:16px 14px}
.ttl .k{font-size:11px;color:var(--light);font-weight:600}
h2{font-family:var(--display);font-size:28px;line-height:1.22;margin:8px 0 0;font-weight:700}
.tabs{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid rgba(255,255,255,.14);border-top:0}
.tabs a{padding:12px 4px;text-align:center;font-size:12.5px;font-weight:600;color:var(--text-3);border-left:1px solid rgba(255,255,255,.12)}
.tabs a:last-child{border-left:0}
.tabs a.on{color:var(--light);background:rgba(245,201,123,.1);box-shadow:inset 0 -2px 0 var(--light)}
.blk{margin:12px 0 0;border:1px solid rgba(255,255,255,.14);padding:18px 14px}
.blk .lab{font-size:10.5px;font-weight:700;color:var(--light)}
.big{font-family:var(--display);font-size:21px;font-weight:700;line-height:1.4;margin:9px 0 0}
.note{margin:10px 0 0;font-size:12.5px;color:var(--text-2);line-height:1.85}
.chips{display:flex;gap:6px;margin:14px 0 0;flex-wrap:wrap}
.chip{font-size:10.5px;color:var(--text-2);border:1px solid rgba(255,255,255,.16);padding:3px 8px}
.done{display:block;margin:16px 0 0;border:1px solid rgba(245,201,123,.5);color:var(--light);text-align:center;
  padding:13px;font-size:13.5px;font-weight:700;border-radius:8px}
.sec{margin:14px 0 0;border:1px solid rgba(255,255,255,.14)}
.sec .sh{padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.14);font-family:var(--display);font-size:13.5px;font-weight:700}
.q{display:grid;grid-template-columns:26px 1fr auto;border-bottom:1px solid rgba(255,255,255,.09)}
.q:last-child{border-bottom:0}
.q span{padding:12px 10px;font-size:13px}
.q .qn{color:var(--light);font-family:var(--display);font-size:11.5px;border-left:1px solid rgba(255,255,255,.09);text-align:center}
.q .qs{font-size:10px;color:var(--text-3);border-right:1px solid rgba(255,255,255,.09)}
.pts{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:12px;padding:16px 14px}
.pts b{font-family:var(--display);font-size:22px;color:var(--light-2);line-height:1}
.pts span{font-size:12px;color:var(--text-2)}
"""

def c3_day():
    rows = []
    for num, name, ref, st, done in STATIONS:
        cls = "grow" if done else "grow open"
        scls = "st on" if done else "st"
        rows.append(f'<a class="{cls}" href="comp3-station.html"><div class="n num">{num}</div>'
                    f'<div class="mid"><b>{name}</b><span class="num">{ref}</span></div>'
                    f'<div class="{scls}">{st}</div></a>')
        if not done:
            rows.append('<p class="hint">افتح المحطة واقرا، وبعدها التفسير السريع والملخص.</p>')
    return f"""<div class="wrap">
  <div class="hd"><div class="b">في حضرته</div><div class="num">الأسبوع 1 من 52</div></div>
  <div class="tblock">
    <p class="d">السبت · 2 يناير 2027</p>
    <h1>اليوم الأول</h1>
    <p class="s num">3 محطات · 2 خلصت</p>
  </div>
  <div class="grid">{''.join(rows)}</div>
  <div class="lk">
    <div class="h"><span class="sq"></span><h3>الرابط بين المحطات</h3></div>
    <p>إعلان يبدأ في الهيكل وينتهي في المذود. <em>النص هنا مؤقت — بيتكتب فيه الربط الحقيقي بين التلات محطات.</em></p>
  </div>
  <a class="cta" href="comp3-station.html">كمّل اليوم · مزامير 1</a>
  <p class="foot">مفيش درجات · القراية من الكتاب اللي معاك</p>
</div>"""

def c3_station():
    return """<div class="wrap">
  <div class="hd"><div class="b">في حضرته</div><div class="num">الأسبوع 1 من 52</div></div>
  <div class="crumb"><a href="comp3-day.html">→</a><span>اليوم الأول</span><span>·</span><b class="num">المحطة 1 من 3</b></div>
  <div class="ttl">
    <p class="k">الإنجيل</p>
    <h2 class="num">لوقا 1:1 إلى 25</h2>
  </div>
  <div class="tabs"><a class="on" href="#">القراية</a><a href="#">تفسير سريع</a><a href="#">ملخص سريع</a></div>
  <div class="blk">
    <p class="lab">القراية من الكتاب</p>
    <p class="big">اقرا الأصحاح من كتابك</p>
    <p class="note">الموقع بيقولك المرجع بس، عشان القراية تبقى من الكتاب اللي معاك — مش من الشاشة.</p>
    <div class="chips"><span class="chip num">25 آية</span><span class="chip">إنجيل</span><span class="chip">الأسبوع الأول</span></div>
    <a class="done" href="#">علّم إنك خلصت القراية ✓</a>
  </div>
  <div class="sec">
    <div class="sh">أسئلة المحطة</div>
    <div class="q"><span class="qn num">1</span><span>إيه اللي طلبه زكريا من الرب؟</span><span class="qs">اختيار</span></div>
    <div class="q"><span class="qn num">2</span><span>رتّب الأحداث زي ما جت في الأصحاح</span><span class="qs">ترتيب</span></div>
  </div>
  <div class="sec">
    <div class="sh">النقط</div>
    <div class="pts"><b class="num">0</b><span>لسه ما جاوبتش على أسئلة المحطة دي</span></div>
  </div>
</div>"""

STATIONS = [("01", "الإنجيل", "لوقا 1:1 إلى 25", "خلصته ✓", True),
            ("02", "التوراة", "تكوين 1 إلى 2", "خلصته ✓", True),
            ("03", "المزامير", "مزامير 1", "مفتوح", False)]

PAGES = [
    ("comp1-day.html", "في حضرته · تحريري — اليوم", C1_CSS, c1_day),
    ("comp1-station.html", "في حضرته · تحريري — المحطة", C1_CSS, c1_station),
    ("comp2-day.html", "في حضرته · سينمائي — اليوم", C2_CSS, c2_day),
    ("comp2-station.html", "في حضرته · سينمائي — المحطة", C2_CSS, c2_station),
    ("comp3-day.html", "في حضرته · مينيمال هندسي — اليوم", C3_CSS, c3_day),
    ("comp3-station.html", "في حضرته · مينيمال هندسي — المحطة", C3_CSS, c3_station),
]

for fn, title, css, body in PAGES:
    open(fn, 'w', encoding='utf-8').write(HEAD.format(title=title, css=css, body=body()))
    print("wrote", fn)
