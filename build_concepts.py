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
.medal{{flex:0 0 auto;display:block}}
.medal circle,.medal path,.medal line,.medal rect{{vector-effect:non-scaling-stroke}}
{css}
</style>
</head>
<body>
<div class="grain"></div>
{body}
<script>
document.querySelectorAll('.sw a').forEach(function(a,i){{
  a.addEventListener('click',function(e){{
    e.preventDefault();
    document.querySelectorAll('.sw a').forEach(function(x){{x.classList.remove('on');}});
    a.classList.add('on');
    document.querySelectorAll('.pnl').forEach(function(p,j){{p.hidden = (j!==i);}});
    window.scrollTo(0,0);
  }});
}});
</script>
</body>
</html>
"""

# ------------------------------------------------------------------ shared data
STATIONS = [
    ("01", "الإنجيل", "لوقا 1:1 إلى 25", "خلصته ✓", True, "scroll"),
    ("02", "التوراة", "تكوين 1 إلى 2", "خلصته ✓", True, "tablets"),
    ("03", "المزامير", "مزامير 1", "مفتوح", False, "harp"),
]

GLYPH = {
    "scroll": '<path d="M9 8h9a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9"/><path d="M9 8H7a2 2 0 0 0-2 2v1h4"/>'
              '<path d="M6.5 15.5h4"/><path d="M11 12h6M11 15h4"/>',
    "tablets": '<path d="M10 18v-7.5a2.5 2.5 0 0 0-5 0V18"/><path d="M15 18v-7.5a2.5 2.5 0 0 1 5 0V18"/>'
               '<path d="M8 18h3M14 18h3"/><path d="M12.5 6v12"/>',
    "harp": '<path d="M8 18c0-6.5 3.5-11 10-11"/><path d="M8 18h10"/><path d="M8 18 18 7"/>'
            '<path d="M11 15.6V9.8M14 12.8V8.6"/>',
}

def medal(kind, size=30, cls=""):
    return (f'<svg class="medal {cls}" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" '
            f'stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
            f'<circle cx="12" cy="12" r="11" opacity=".7" fill="currentColor" fill-opacity=".07"/>{GLYPH[kind]}</svg>')

# ------------------------------------------------------------------ concept 1: تحريري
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
.row{display:block;padding:16px 0;border-bottom:1px solid rgba(255,255,255,.11)}
.row:last-child{border-bottom:0}
.row .in{display:flex;align-items:center;gap:12px}
.mk{color:var(--light);opacity:.85;flex:0 0 auto}
.n{font-family:var(--display);font-size:11.5px;font-weight:700;color:var(--light);flex:0 0 auto;width:16px}
.name{font-family:var(--display);font-size:19px;font-weight:700;flex:1;min-width:0}
.ref{display:block;font-size:12.5px;color:var(--text-2);margin-top:2px;font-family:var(--body);font-weight:400}
.st{font-size:11.5px;font-weight:700;color:var(--text-3);flex:0 0 auto}
.st.on{color:var(--light)}
.hint{margin:12px 0 0;font-size:12px;color:var(--text-3);padding-right:76px}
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
.shead{display:flex;align-items:center;gap:12px;margin:22px 0 0}
.shead .mk{color:var(--light)}
h2{font-family:var(--display);font-size:31px;line-height:1.2;margin:0;font-weight:700}
.shead .k{font-size:11.5px;color:var(--light);font-weight:600;margin:0}
.sw{display:flex;gap:20px;margin:20px 0 0;border-bottom:1px solid rgba(255,255,255,.14)}
.sw a{padding:0 0 11px;font-size:11.5px;font-weight:600;color:var(--text-3);position:relative;line-height:1.35}
.sw a.on{color:var(--text)}
.sw a.on:after{content:"";position:absolute;right:0;left:0;bottom:-1px;height:2px;background:var(--light)}
.lab{margin:24px 0 0;font-size:11px;font-weight:700;color:var(--light)}
.big{font-family:var(--display);font-size:23px;font-weight:700;line-height:1.4;margin:8px 0 0}
.note{margin:10px 0 0;font-size:13px;color:var(--text-2);line-height:1.9}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}
.chip{font-size:11px;color:var(--text-2);border:1px solid rgba(255,255,255,.15);border-radius:999px;padding:3px 10px}
.book{display:block;width:100%;margin-top:18px;background:transparent;color:var(--light);border:1px solid rgba(245,201,123,.5);
  border-radius:8px;padding:13px;font-family:var(--body);font-size:13.5px;font-weight:700;text-align:center}
.olist{margin:16px 0 0;padding:0;list-style:none;counter-reset:pt}
.olist li{counter-increment:pt;position:relative;padding:0 26px 0 0;margin:0 0 12px;font-size:13px;color:var(--text-2);line-height:1.85}
.olist li:before{content:counter(pt);position:absolute;right:0;top:1px;font-family:var(--display);font-size:11px;color:var(--light)}
.cmt{margin:18px 0 0;padding-top:16px;border-top:1px solid rgba(255,255,255,.12);font-size:13px;color:var(--text-2);line-height:1.95}
.cmt em{font-style:normal;color:var(--text-3);font-size:11.5px;display:block;margin-top:8px}
.sec{margin:26px 0 0}
.sec h3{margin:0 0 4px;font-family:var(--display);font-size:15px;font-weight:700;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.13)}
.q{display:flex;align-items:baseline;gap:10px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.08)}
.q .qn{font-family:var(--display);font-size:12px;color:var(--light);flex:0 0 auto}
.q .qt{flex:1;font-size:13.5px}
.q .qs{font-size:10.5px;color:var(--text-3);flex:0 0 auto}
.pts{display:flex;align-items:baseline;gap:10px;padding:14px 0 0}
.pts b{font-family:var(--display);font-size:26px;color:var(--light-2);line-height:1}
.pts span{font-size:12.5px;color:var(--text-2)}
/* v3 — bigger type, a quiet hue per station, companions */
body{font-size:16.5px;line-height:1.85}
.date{font-size:13px}
.sub{font-size:14px}
.row .name{font-size:21px}
.row .ref{font-size:14px;margin-top:3px}
.row .n{font-size:12.5px}
.row .st{font-size:12.5px}
.hint{font-size:13.5px;padding-right:84px;margin-top:14px}
.pull h3{font-size:15.5px}
.pull p{font-size:14.5px}
.pull em{font-size:13px}
.cta{font-size:15px;padding:15px}
.foot{font-size:12px}
.crumb{font-size:12.5px}
h2{font-size:33px}
.sw a{font-size:12.5px;padding-bottom:12px}
.lab{font-size:12px}
.big{font-size:25px}
.note{font-size:14.5px}
.chip{font-size:12px;padding:4px 11px}
.book{font-size:15px;padding:14px}
.olist li{font-size:14.5px;margin-bottom:14px;padding-right:28px}
.cmt{font-size:14.5px}
.sec h3{font-size:16.5px}
.q{padding:14px 0}
.q .qt{font-size:15px}
.q .qs{font-size:11.5px}
.pts b{font-size:30px}
.pts span{font-size:14px}
.row.scroll .mk,.row.scroll .st.on{color:#F5C97B}
.row.tablets .mk,.row.tablets .st.on{color:#D79A6E}
.row.harp .mk,.row.harp .st.on{color:#AEB183}
.row.scroll{box-shadow:inset -2px 0 0 rgba(245,201,123,.4)}
.row.tablets{box-shadow:inset -2px 0 0 rgba(215,154,110,.4)}
.row.harp{box-shadow:inset -2px 0 0 rgba(174,177,131,.4)}
.shead .mk{color:#D79A6E}
.pals{margin:22px 0 0;padding:16px 14px;border:1px solid rgba(255,255,255,.13);border-radius:14px;background:rgba(255,255,255,.03)}
.pals .ph{margin:0 0 10px;font-size:12px;font-weight:700;color:#AEB183}
.pr{display:flex;align-items:center;gap:10px;margin:0 0 9px;font-size:14px;color:var(--text-2)}
.av{width:27px;height:27px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;
  font-family:var(--display);font-size:12px;font-weight:700;color:#1A2030;background:linear-gradient(180deg,#F5C97B,#D79A6E);flex:0 0 auto}
.av+.av{margin-right:-9px}
.pbtn{display:inline-block;margin-top:4px;font-size:13.5px;font-weight:700;color:var(--light);
  border-bottom:1px solid rgba(245,201,123,.45);padding-bottom:2px}
.pals.s{margin:18px 0 0;padding-top:16px;border:0;border-top:1px solid rgba(255,255,255,.12);border-radius:0;background:none}
.cl{display:inline-flex;align-items:center;flex:0 0 auto}
.cl .av{border:2px solid #1D2434}
.av.b{background:linear-gradient(180deg,#D79A6E,#B5764F)}
.av.c{background:linear-gradient(180deg,#AEB183,#8A8E63)}
.av.d{background:linear-gradient(180deg,#C9C3B4,#9C978A)}
.more{display:inline-flex;align-items:center;justify-content:center;min-width:27px;height:27px;padding:0 6px;
  border-radius:999px;background:#242C3D;border:1px solid rgba(255,255,255,.18);font-size:11px;font-weight:700;color:var(--text-2);margin-right:-9px}
.ptxt{font-size:13.5px;color:var(--text-2)}
.ptxt b{color:var(--text);font-weight:700}
.pr.tap{text-decoration:none}
.sheet{position:fixed;inset:0;z-index:30;display:none}
.sheet:target{display:flex;align-items:flex-end}
.sh-bd{position:absolute;inset:0;background:rgba(6,9,16,.62)}
.sh-card{position:relative;width:100%;max-width:390px;margin:0 auto;background:#1A2130;border:1px solid rgba(255,255,255,.14);
  border-radius:20px 20px 0 0;padding:18px 16px 26px;box-shadow:0 -12px 40px rgba(4,8,16,.6);
  max-height:78vh;overflow:auto}
.sh-top{display:flex;align-items:center;gap:10px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.12)}
.sh-top b{flex:1;font-family:var(--display);font-size:15px;font-weight:700}
.sh-top .x{font-size:12.5px;color:var(--text-3);font-weight:600}
.nm{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:14px}
.nm span:nth-child(2){flex:1}
.nm em{font-style:normal;font-size:11.5px;color:var(--text-3)}
.more-row{justify-content:center;color:var(--text-3);font-size:12.5px;border-bottom:0}


"""

def c1_day():
    rows = []
    for num, name, ref, st, done, kind in STATIONS:
        cls = "st on" if done else "st"
        rows.append(f'<a class="row {kind}" href="comp1-station.html"><div class="in">'
                    f'<span class="mk">{medal(kind, 30)}</span><span class="n num">{num}</span>'
                    f'<span class="name">{name}<span class="ref num">{ref}</span></span>'
                    f'<span class="{cls}">{st}</span></div></a>')
        if not done:
            rows.append('<p class="hint">افتح المحطة: قراية، تفسير، وبعدها الأسئلة.</p>')
    return f"""<div class="wrap">
  <div class="mast"><b>في حضرته</b><span class="sp"></span><span class="num">الأسبوع 1 من 52</span></div>
  <p class="date">السبت · 2 يناير 2027</p>
  <h1>اليوم الأول</h1>
  <p class="sub num">3 محطات · 2 خلصت</p>
  <div class="rule"></div>
  <div class="list">{''.join(rows)}</div>
  <div class="pull">
    <h3>الرابط بين المحطات</h3>
    <p>التلات محطات بيجمعهم خيط واحد: البداية. لوقا بيفتح ببداية إعلان، وتكوين ببداية الخليقة، ومزمور ١ ببداية الطريق. البداية عند ربنا مش صدفة — وده اللي بيشد اليوم كله.</p>
  </div>

  <div class="pals">
    <p class="ph">اللي بتتابعهم</p>
    <div class="pr"><span class="cl"><span class="av">م</span><span class="av b">ي</span><span class="av c">ك</span><span class="av d">ن</span><span class="more num">+2</span></span>
      <span class="ptxt"><b class="num">4</b> خلّصوا النهارده من <b class="num">6</b></span></div>
    <a class="pbtn" href="#">تابع صاحبك ↗</a>
  </div>
  <a class="cta" href="comp1-station.html">كمّل اليوم · مزامير 1</a>
  <p class="foot">مفيش درجات · القراية من الكتاب اللي معاك</p>
</div>"""

def c1_station():
    return f"""<div class="wrap">
  <div class="mast"><b>في حضرته</b><span class="sp"></span><span class="num">الأسبوع 1 من 52</span></div>
  <div class="crumb"><a href="comp1-day.html">→</a><span>اليوم الأول</span><span>·</span><b class="num">المحطة 1 من 3</b></div>
  <div class="shead"><span class="mk">{medal('tablets', 38)}</span><div><p class="k">الإنجيل</p><h2 class="num">لوقا 1:1 إلى 25</h2></div></div>

  <div class="sw"><a class="on" href="#">القراية</a><a href="#">التفسير</a><a href="#">أسئلة اتأكد من قرايتك</a></div>

  <div class="pnl">
    <p class="lab">القراية</p>
    <p class="big">الأصحاح الأول كامل</p>
    <p class="note">من أول الآية لآخرها. المرجع بس على الشاشة، والقراية من الكتاب اللي معاك.</p>
    <div class="chips"><span class="chip num">25 آية</span><span class="chip">إنجيل</span><span class="chip">الأسبوع الأول</span></div>
    <a class="book" href="#">اقرا من كتابك ↗</a>
    <div class="pals s">
      <p class="ph">اللي خلّصوا المحطة دي</p>
      <a class="pr tap" href="#sheet"><span class="cl"><span class="av">م</span><span class="av b">ي</span><span class="av c">ك</span><span class="av d">ن</span><span class="more num">+10</span></span>
        <span class="ptxt"><b class="num">14</b> خلّصوا · دوس تشوف الأسماء</span></a>
      <a class="pbtn" href="#">ابعت المحطة لصاحبك ↗</a>
    </div>
    <div class="sheet" id="sheet">
      <a class="sh-bd" href="#"></a>
      <div class="sh-card">
        <div class="sh-top"><b>اللي خلّصوا المحطة دي</b><a class="x" href="#">اقفل</a></div>
        <div class="nm"><span class="av">م</span><span>مريم فؤاد</span><em class="num">النهارده 9:40 م</em></div>
        <div class="nm"><span class="av b">ي</span><span>يوسف سمير</span><em class="num">النهارده 8:15 م</em></div>
        <div class="nm"><span class="av c">ك</span><span>كيرلس منير</span><em class="num">إمبارح 11:05 م</em></div>
        <div class="nm"><span class="av d">ن</span><span>نرمين عادل</span><em class="num">إمبارح 7:20 م</em></div>
        <div class="nm"><span class="av">م</span><span>مينا رفعت</span><em class="num">إمبارح 6:02 م</em></div>
        <div class="nm more-row"><span>و10 كمان</span></div>
      </div>
    </div>

  </div>

  <div class="pnl" hidden>
    <p class="lab">الملخص</p>
    <ol class="olist">
      <li>لوقا بيكتب لمعلّم اسمه ثاوفيلس، عشان يتأكد من الحق اللي اتعلّمه.</li>
      <li>زكريا وإليصابات كبار في السن، وماشيين في وصايا الرب بلا لوم.</li>
      <li>جبرائيل بيبلّغ زكريا إنه هيبقى أب ليوحنا، وزكريا بيطلب علامة.</li>
    </ol>
    <p class="cmt">الأصحاح بيفتح في الهيكل: كاهن بيقدّم بخور، والشعب بيصلّي برّه في نفس الوقت. الوعد جه في لحظة عبادة عادية، والعلامة كانت صمت تسعة شهور.
      <em>تفسير مختصر · 3 نقط</em></p>
  </div>

  <div class="pnl" hidden>
    <div class="sec">
      <h3>أسئلة المحطة</h3>
      <div class="q"><span class="qn num">1</span><span class="qt">إيه اللي طلبه زكريا من الرب؟</span><span class="qs">اختيار</span></div>
      <div class="q"><span class="qn num">2</span><span class="qt">رتّب الأحداث زي ما جت في الأصحاح</span><span class="qs">ترتيب</span></div>
      <div class="q"><span class="qn num">3</span><span class="qt">مين الملاك اللي ظهر لزكريا؟</span><span class="qs">اختيار</span></div>
    </div>
    <div class="sec">
      <h3>نقاط قرايتك</h3>
      <div class="pts"><b class="num">0</b><span>لسه ما جاوبتش على أسئلة المحطة دي</span></div>
    </div>
  </div>
</div>"""

# ------------------------------------------------------------------ concept 2: سينمائي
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
.frame .mk{color:var(--light);opacity:.9;flex:0 0 auto}
.frame .nm{font-family:var(--display);font-size:20px;font-weight:700;flex:1}
.frame .rf{display:block;font-size:12.5px;color:var(--text-2);margin-top:4px;font-family:var(--body);font-weight:400}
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
.shero{margin:22px 0 0;position:relative;padding:22px 0 20px;border-radius:20px;overflow:hidden;
  background:radial-gradient(90% 120% at 50% -30%, rgba(245,201,123,.22), transparent 65%)}
.shero .k{font-size:11.5px;color:var(--light);font-weight:600;margin:0}
.shero .row2{display:flex;align-items:center;gap:12px;margin-top:6px}
.shero .mk{color:var(--light);filter:drop-shadow(0 0 14px rgba(245,201,123,.4))}
h2{font-family:var(--display);font-size:33px;line-height:1.16;margin:0;font-weight:700;
  text-shadow:0 0 44px rgba(245,201,123,.22)}
.sw{display:flex;gap:6px;padding:5px;border-radius:14px;background:rgba(12,16,24,.6);
  border:1px solid rgba(255,255,255,.1);margin:8px 0 0;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
.sw a{flex:1;text-align:center;padding:9px 3px;border-radius:10px;font-size:10.5px;font-weight:600;color:var(--text-3);line-height:1.35}
.sw a.on{color:var(--text);background:linear-gradient(180deg,rgba(245,201,123,.24),rgba(245,201,123,.1));
  box-shadow:inset 0 1px 0 rgba(255,217,160,.45), 0 0 20px rgba(245,201,123,.14)}
.pnl{margin:14px 0 0;padding:20px 18px;border-radius:20px;position:relative;overflow:hidden;
  background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.012) 60%),rgba(19,25,37,.7);
  border:1px solid rgba(255,255,255,.11);box-shadow:inset 0 1px 0 rgba(245,201,123,.24), 0 16px 34px rgba(4,8,16,.38);
  backdrop-filter:blur(16px) saturate(112%)}
.pnl:before{content:"";position:absolute;top:0;right:0;left:0;height:1px;
  background:linear-gradient(90deg,transparent,rgba(255,217,160,.8),transparent)}
.lab{font-size:10.5px;font-weight:700;color:var(--light);margin:0}
.big{font-family:var(--display);font-size:24px;font-weight:700;line-height:1.35;margin:10px 0 0}
.note{margin:12px 0 0;font-size:13px;color:var(--text-2);line-height:1.9}
.chips{display:flex;flex-wrap:wrap;gap:7px;margin:16px 0 0}
.chip{font-size:10.5px;color:var(--text-2);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:3px 10px;
  background:rgba(255,255,255,.04)}
.book{display:block;width:100%;margin-top:16px;border-radius:10px;padding:13px;text-align:center;
  font-family:var(--body);font-size:13.5px;font-weight:700;color:#20160A;
  background:linear-gradient(180deg,var(--light-2),var(--light));border:1px solid rgba(255,255,255,.4);
  box-shadow:0 10px 26px rgba(245,201,123,.24)}
.olist{margin:12px 0 0;padding:0;list-style:none;counter-reset:pt}
.olist li{counter-increment:pt;position:relative;padding:0 24px 0 0;margin:0 0 11px;font-size:13px;color:var(--text-2);line-height:1.8}
.olist li:before{content:counter(pt);position:absolute;right:0;top:0;font-family:var(--display);font-size:11px;color:var(--light)}
.cmt{margin:16px 0 0;padding-top:14px;border-top:1px solid rgba(255,255,255,.1);font-size:13px;color:var(--text-2);line-height:1.95}
.cmt em{font-style:normal;color:var(--text-3);font-size:11px;display:block;margin-top:8px}
.sec{margin:26px 0 0}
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
/* v3 — bigger type, companions */
body{font-size:16px}
.date{font-size:13px}
.sub{font-size:13.5px}
.frame .nm{font-size:21px}
.frame .rf{font-size:13.5px}
.stt{font-size:12px}
.hint{font-size:12.5px}
.closing h3{font-size:16px}
.closing p{font-size:14.5px}
.cta{font-size:15px;padding:16px}
.crumb{font-size:12px}
h2{font-size:35px}
.lab{font-size:11.5px}
.big{font-size:26px}
.note{font-size:14.5px}
.olist li{font-size:14.5px;margin-bottom:13px}
.cmt{font-size:14.5px}
.q .qt{font-size:15px}
.q .qs{font-size:11px}
.pts span{font-size:14px}
.pals{margin:18px 0 0;padding:18px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1);
  box-shadow:inset 0 1px 0 rgba(245,201,123,.2)}
.pals .ph{margin:0 0 10px;font-size:11.5px;font-weight:700;color:#AEB183}
.pr{display:flex;align-items:center;gap:10px;margin:0 0 9px;font-size:14px;color:var(--text-2)}
.av{width:27px;height:27px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;
  font-family:var(--display);font-size:12px;font-weight:700;color:#1A2030;background:linear-gradient(180deg,#F5C97B,#D79A6E);flex:0 0 auto}
.av+.av{margin-right:-9px}
.pbtn{display:inline-block;margin-top:4px;font-size:13px;font-weight:700;color:var(--light)}
.pals.s{margin:18px 0 0;padding:16px 0 0;border:0;border-top:1px solid rgba(255,255,255,.1);border-radius:0;background:none;box-shadow:none}

"""

def c2_day():
    nodes = []
    for num, name, ref, st, done, kind in STATIONS:
        cls = "node done" if done else "node"
        scls = "stt on" if done else "stt"
        extra = "" if done else '<p class="hint">افتح المحطة: قراية، تفسير، وبعدها الأسئلة.</p>'
        nodes.append(f"""  <div class="{cls}"><a class="frame" href="comp2-station.html">
    <span class="ghost num">{num}</span>
    <div class="top2"><span class="mk">{medal(kind, 32)}</span><span class="nm">{name}<span class="rf num">{ref}</span></span><span class="{scls}">{st}</span></div>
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
    <p>التلات محطات بيجمعهم خيط واحد: البداية. لوقا بيفتح ببداية إعلان، وتكوين ببداية الخليقة، ومزمور ١ ببداية الطريق. البداية عند ربنا مش صدفة — وده اللي بيشد اليوم كله.</p>
  </div>

  <div class="pals">
    <p class="ph">اللي بتتابعهم</p>
    <div class="pr"><span class="cl"><span class="av">م</span><span class="av b">ي</span><span class="av c">ك</span><span class="av d">ن</span><span class="more num">+2</span></span>
      <span class="ptxt"><b class="num">4</b> خلّصوا النهارده من <b class="num">6</b></span></div>
    <a class="pbtn" href="#">تابع صاحبك ↗</a>
  </div>
  <a class="cta" href="comp2-station.html">كمّل اليوم · مزامير 1</a>
  <p class="foot">مفيش درجات · القراية من الكتاب اللي معاك</p>
</div>"""

def c2_station():
    return f"""<div class="wrap">
  <div class="bar"><b>في حضرته</b><span class="sp"></span><span class="num">الأسبوع 1 من 52</span></div>
  <div class="crumb"><a href="comp2-day.html">→</a><span>اليوم الأول</span><span>·</span><b class="num">المحطة 1 من 3</b></div>
  <div class="shero">
    <p class="k">الإنجيل</p>
    <div class="row2"><span class="mk">{medal('tablets', 38)}</span><h2 class="num">لوقا 1:1<br>إلى 25</h2></div>
  </div>
  <div class="sw"><a class="on" href="#">القراية</a><a href="#">التفسير</a><a href="#">أسئلة اتأكد من قرايتك</a></div>

  <div class="pnl">
    <p class="lab">القراية</p>
    <p class="big">الأصحاح الأول كامل</p>
    <p class="note">من أول الآية لآخرها. المرجع بس على الشاشة، والقراية من الكتاب اللي معاك.</p>
    <div class="chips"><span class="chip num">25 آية</span><span class="chip">إنجيل</span><span class="chip">الأسبوع الأول</span></div>
    <a class="book" href="#">اقرا من كتابك ↗</a>
    <div class="pals s">
      <p class="ph">اللي خلّصوا المحطة دي</p>
      <a class="pr tap" href="#sheet"><span class="cl"><span class="av">م</span><span class="av b">ي</span><span class="av c">ك</span><span class="av d">ن</span><span class="more num">+10</span></span>
        <span class="ptxt"><b class="num">14</b> خلّصوا · دوس تشوف الأسماء</span></a>
      <a class="pbtn" href="#">ابعت المحطة لصاحبك ↗</a>
    </div>
    <div class="sheet" id="sheet">
      <a class="sh-bd" href="#"></a>
      <div class="sh-card">
        <div class="sh-top"><b>اللي خلّصوا المحطة دي</b><a class="x" href="#">اقفل</a></div>
        <div class="nm"><span class="av">م</span><span>مريم فؤاد</span><em class="num">النهارده 9:40 م</em></div>
        <div class="nm"><span class="av b">ي</span><span>يوسف سمير</span><em class="num">النهارده 8:15 م</em></div>
        <div class="nm"><span class="av c">ك</span><span>كيرلس منير</span><em class="num">إمبارح 11:05 م</em></div>
        <div class="nm"><span class="av d">ن</span><span>نرمين عادل</span><em class="num">إمبارح 7:20 م</em></div>
        <div class="nm"><span class="av">م</span><span>مينا رفعت</span><em class="num">إمبارح 6:02 م</em></div>
        <div class="nm more-row"><span>و10 كمان</span></div>
      </div>
    </div>

  </div>

  <div class="pnl" hidden>
    <p class="lab">الملخص</p>
    <ol class="olist">
      <li>لوقا بيكتب لمعلّم اسمه ثاوفيلس، عشان يتأكد من الحق اللي اتعلّمه.</li>
      <li>زكريا وإليصابات كبار في السن، وماشيين في وصايا الرب بلا لوم.</li>
      <li>جبرائيل بيبلّغ زكريا إنه هيبقى أب ليوحنا، وزكريا بيطلب علامة.</li>
    </ol>
    <p class="cmt">الأصحاح بيفتح في الهيكل: كاهن بيقدّم بخور، والشعب بيصلّي برّه في نفس الوقت. الوعد جه في لحظة عبادة عادية، والعلامة كانت صمت تسعة شهور.
      <em>تفسير مختصر · 3 نقط</em></p>
  </div>

  <div class="pnl" hidden>
    <div class="sec">
      <h3>أسئلة المحطة</h3>
      <div class="q"><div class="top2"><span class="qn num">1</span><span class="qt">إيه اللي طلبه زكريا من الرب؟</span><span class="qs">اختيار</span></div></div>
      <div class="q"><div class="top2"><span class="qn num">2</span><span class="qt">رتّب الأحداث زي ما جت في الأصحاح</span><span class="qs">ترتيب</span></div></div>
      <div class="q"><div class="top2"><span class="qn num">3</span><span class="qt">مين الملاك اللي ظهر لزكريا؟</span><span class="qs">اختيار</span></div></div>
    </div>
    <div class="sec">
      <h3>نقاط قرايتك</h3>
      <div class="pts"><b class="num">0</b><span>لسه ما جاوبتش على أسئلة المحطة دي</span></div>
    </div>
  </div>
</div>"""

# ------------------------------------------------------------------ concept 3: مينيمال هندسي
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
.grow{display:grid;grid-template-columns:44px 1fr auto;border-bottom:1px solid rgba(255,255,255,.14)}
.grow>div{padding:14px 12px;align-items:center;display:flex}
.grow .n{justify-content:center;color:var(--light);border-left:1px solid rgba(255,255,255,.1);opacity:.9}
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
.ttl{margin:10px 0 0;border:1px solid rgba(255,255,255,.14);padding:16px 14px;display:flex;align-items:center;gap:14px}
.ttl .mk{color:var(--light);flex:0 0 auto}
.ttl .k{font-size:11px;color:var(--light);font-weight:600;margin:0}
h2{font-family:var(--display);font-size:25px;line-height:1.22;margin:6px 0 0;font-weight:700}
.sw{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid rgba(255,255,255,.14);border-top:0}
.sw a{padding:11px 3px;text-align:center;font-size:10.5px;font-weight:600;color:var(--text-3);border-left:1px solid rgba(255,255,255,.12);line-height:1.35}
.sw a:last-child{border-left:0}
.sw a.on{color:var(--light);background:rgba(245,201,123,.1);box-shadow:inset 0 -2px 0 var(--light)}
.pnl{margin:12px 0 0;border:1px solid rgba(255,255,255,.14);padding:18px 14px}
.lab{font-size:10.5px;font-weight:700;color:var(--light);margin:0}
.big{font-family:var(--display);font-size:21px;font-weight:700;line-height:1.4;margin:9px 0 0}
.note{margin:10px 0 0;font-size:12.5px;color:var(--text-2);line-height:1.85}
.chips{display:flex;gap:6px;margin:14px 0 0;flex-wrap:wrap}
.chip{font-size:10.5px;color:var(--text-2);border:1px solid rgba(255,255,255,.16);padding:3px 8px}
.book{display:block;margin:16px 0 0;border:1px solid rgba(245,201,123,.5);color:var(--light);text-align:center;
  padding:13px;font-size:13.5px;font-weight:700;border-radius:8px}
.olist{margin:12px 0 0;padding:0;list-style:none;counter-reset:pt}
.olist li{counter-increment:pt;position:relative;padding:0 22px 0 0;margin:0 0 10px;font-size:12.5px;color:var(--text-2);line-height:1.8}
.olist li:before{content:counter(pt);position:absolute;right:0;top:0;font-family:var(--display);font-size:10.5px;color:var(--light)}
.cmt{margin:14px 0 0;padding-top:12px;border-top:1px solid rgba(255,255,255,.1);font-size:12.5px;color:var(--text-2);line-height:1.9}
.cmt em{font-style:normal;color:var(--text-3);font-size:10.5px;display:block;margin-top:8px}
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
/* v3 — bigger type, companions */
body{font-size:16px}
.tblock .d{font-size:12.5px}
.tblock .s{font-size:13px}
.grow .mid b{font-size:17.5px}
.grow .mid span{font-size:13px}
.grow .st{font-size:12px}
.hint{font-size:12.5px}
.lk h3{font-size:15px}
.lk p{font-size:14px}
.cta{font-size:15px}
.crumb{font-size:12px}
h2{font-size:27px}
.lab{font-size:11.5px}
.big{font-size:23px}
.note{font-size:14px}
.olist li{font-size:14px}
.cmt{font-size:14px}
.q span{font-size:14px}
.pts span{font-size:13.5px}
.pals{margin:14px 0 0;border:1px solid rgba(255,255,255,.14);padding:16px 14px}
.pals .ph{margin:0 0 10px;font-size:11.5px;font-weight:700;color:#AEB183}
.pr{display:flex;align-items:center;gap:10px;margin:0 0 9px;font-size:13.5px;color:var(--text-2)}
.av{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;
  font-family:var(--display);font-size:12px;font-weight:700;color:#1A2030;background:linear-gradient(180deg,#F5C97B,#D79A6E);flex:0 0 auto}
.av+.av{margin-right:-9px}
.pbtn{display:inline-block;margin-top:4px;font-size:13px;font-weight:700;color:var(--light)}
.pals.s{margin:12px 0 0;border:0;border-top:1px solid rgba(255,255,255,.14);padding:14px 0 0}

"""

def c3_day():
    rows = []
    for num, name, ref, st, done, kind in STATIONS:
        cls = "grow" if done else "grow open"
        scls = "st on" if done else "st"
        rows.append(f'<a class="{cls}" href="comp3-station.html"><div class="n">{medal(kind, 30)}</div>'
                    f'<div class="mid"><b>{name}</b><span class="num">{ref}</span></div>'
                    f'<div class="{scls}">{st}</div></a>')
        if not done:
            rows.append('<p class="hint">افتح المحطة: قراية، تفسير، وبعدها الأسئلة.</p>')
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
    <p>التلات محطات بيجمعهم خيط واحد: البداية. لوقا بيفتح ببداية إعلان، وتكوين ببداية الخليقة، ومزمور ١ ببداية الطريق. البداية عند ربنا مش صدفة — وده اللي بيشد اليوم كله.</p>
  </div>

  <div class="pals">
    <p class="ph">اللي بتتابعهم</p>
    <div class="pr"><span class="cl"><span class="av">م</span><span class="av b">ي</span><span class="av c">ك</span><span class="av d">ن</span><span class="more num">+2</span></span>
      <span class="ptxt"><b class="num">4</b> خلّصوا النهارده من <b class="num">6</b></span></div>
    <a class="pbtn" href="#">تابع صاحبك ↗</a>
  </div>
  <a class="cta" href="comp3-station.html">كمّل اليوم · مزامير 1</a>
  <p class="foot">مفيش درجات · القراية من الكتاب اللي معاك</p>
</div>"""

def c3_station():
    return f"""<div class="wrap">
  <div class="hd"><div class="b">في حضرته</div><div class="num">الأسبوع 1 من 52</div></div>
  <div class="crumb"><a href="comp3-day.html">→</a><span>اليوم الأول</span><span>·</span><b class="num">المحطة 1 من 3</b></div>
  <div class="ttl">
    <span class="mk">{medal('tablets', 34)}</span>
    <div><p class="k">الإنجيل</p><h2 class="num">لوقا 1:1 إلى 25</h2></div>
  </div>
  <div class="sw"><a class="on" href="#">القراية</a><a href="#">التفسير</a><a href="#">أسئلة اتأكد من قرايتك</a></div>

  <div class="pnl">
    <p class="lab">القراية</p>
    <p class="big">الأصحاح الأول كامل</p>
    <p class="note">من أول الآية لآخرها. المرجع بس على الشاشة، والقراية من الكتاب اللي معاك.</p>
    <div class="chips"><span class="chip num">25 آية</span><span class="chip">إنجيل</span><span class="chip">الأسبوع الأول</span></div>
    <a class="book" href="#">اقرا من كتابك ↗</a>
    <div class="pals s">
      <p class="ph">اللي خلّصوا المحطة دي</p>
      <a class="pr tap" href="#sheet"><span class="cl"><span class="av">م</span><span class="av b">ي</span><span class="av c">ك</span><span class="av d">ن</span><span class="more num">+10</span></span>
        <span class="ptxt"><b class="num">14</b> خلّصوا · دوس تشوف الأسماء</span></a>
      <a class="pbtn" href="#">ابعت المحطة لصاحبك ↗</a>
    </div>
    <div class="sheet" id="sheet">
      <a class="sh-bd" href="#"></a>
      <div class="sh-card">
        <div class="sh-top"><b>اللي خلّصوا المحطة دي</b><a class="x" href="#">اقفل</a></div>
        <div class="nm"><span class="av">م</span><span>مريم فؤاد</span><em class="num">النهارده 9:40 م</em></div>
        <div class="nm"><span class="av b">ي</span><span>يوسف سمير</span><em class="num">النهارده 8:15 م</em></div>
        <div class="nm"><span class="av c">ك</span><span>كيرلس منير</span><em class="num">إمبارح 11:05 م</em></div>
        <div class="nm"><span class="av d">ن</span><span>نرمين عادل</span><em class="num">إمبارح 7:20 م</em></div>
        <div class="nm"><span class="av">م</span><span>مينا رفعت</span><em class="num">إمبارح 6:02 م</em></div>
        <div class="nm more-row"><span>و10 كمان</span></div>
      </div>
    </div>

  </div>

  <div class="pnl" hidden>
    <p class="lab">الملخص</p>
    <ol class="olist">
      <li>لوقا بيكتب لمعلّم اسمه ثاوفيلس، عشان يتأكد من الحق اللي اتعلّمه.</li>
      <li>زكريا وإليصابات كبار في السن، وماشيين في وصايا الرب بلا لوم.</li>
      <li>جبرائيل بيبلّغ زكريا إنه هيبقى أب ليوحنا، وزكريا بيطلب علامة.</li>
    </ol>
    <p class="cmt">الأصحاح بيفتح في الهيكل: كاهن بيقدّم بخور، والشعب بيصلّي برّه في نفس الوقت. الوعد جه في لحظة عبادة عادية، والعلامة كانت صمت تسعة شهور.
      <em>تفسير مختصر · 3 نقط</em></p>
  </div>

  <div class="pnl" hidden>
    <div class="sec">
      <div class="sh">أسئلة المحطة</div>
      <div class="q"><span class="qn num">1</span><span>إيه اللي طلبه زكريا من الرب؟</span><span class="qs">اختيار</span></div>
      <div class="q"><span class="qn num">2</span><span>رتّب الأحداث زي ما جت في الأصحاح</span><span class="qs">ترتيب</span></div>
      <div class="q"><span class="qn num">3</span><span>مين الملاك اللي ظهر لزكريا؟</span><span class="qs">اختيار</span></div>
    </div>
    <div class="sec">
      <div class="sh">نقاط قرايتك</div>
      <div class="pts"><b class="num">0</b><span>لسه ما جاوبتش على أسئلة المحطة دي</span></div>
    </div>
  </div>
</div>"""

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
