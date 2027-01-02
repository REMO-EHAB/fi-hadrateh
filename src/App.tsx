import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { WEEK_DAYS, DAY_DATES, type Day, type Part } from './data/days';
import { parseRef } from './data/books';
import { COMMENTS, Comment } from './data/commentary';
import { STATION_QUIZ } from './data/stationQuiz';
import { SessionProvider, useSession } from './lib/session';
import { supabase } from './lib/supabase';
import { Auth } from './pages/Auth';

/* أرقام لاتينية في العدادات والمراجع، زي ما اللجنة طلبت. */
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toLatin = (value: string) => value.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
const ar = (value: number | string) => toLatin(String(value));

const LOGO = `${import.meta.env.BASE_URL}logo-160.png`;
const LOGO_SM = `${import.meta.env.BASE_URL}logo-48.png`;
const WEEK_NO = 1;
const TOTAL_WEEKS = 52;
const STATION_NAMES = ['الإنجيل', 'التوراة', 'المزامير'];

type Mcq = { id: string; type: 'mcq'; prompt: string; options: string[]; a?: number };
type Order = { id: string; type: 'order'; prompt: string; items: string[]; start: number[] };
type Num = { id: string; type: 'num'; prompt: string; hint: string };
type NumberQ = { id: string; type: 'number'; prompt: string; unit: string };
type Question = Mcq | Order | NumberQ;

const QUESTIONS: Question[] = [
    {
        id: 'q1',
        type: 'mcq',
        prompt: 'زكريا ومريم سمعوا وعدًا مستحيلًا. إيه اللي بيفرق بينهم في اللي قرأته؟',
        options: [
            'زكريا كان أضعف في الإيمان، ومريم كانت أقوى منه',
            'الاتنين آمنوا، لكن مريم سلّمت من غير ما تطلب آية',
            'زكريا كان عايز يعرف التفاصيل، ومريم ماكانتش فاهمة',
            'مفيش فرق، الاتنين اتقالهم نفس الكلام ونفس الرد',
        ],
    },
    {
        id: 'q2',
        type: 'order',
        prompt: 'رتّب اللي حصل في الأسبوع ده من الأول للآخر.',
        items: [
            'البشارة لزكريا في الهيكل',
            'البشارة لمريم في الناصرة',
            'زيارة مريم لأليصابات وتسبحتها',
            'ميلاد يوحنا وتسبحة زكريا',
            'ميلاد المسيح والبشارة للرعاة',
            'عماد المسيح في الأردن',
        ],
        start: [3, 0, 5, 1, 4, 2],
    },
];

/* أسئلة كل محطة على حدة — الإنجيل والتوراة والمزامير لكل واحدة أسئلتها */
type StationQuestions = { mcq: Mcq; order: Order };
const STATION_QUESTIONS: Record<number, StationQuestions> = {
    1: {
        mcq: {
            id: 's1q1',
            type: 'mcq',
            prompt: 'في قراية الإنجيل النهارده، إيه أكتر حاجة بتوصّلك إن الكلام ده عن يسوع؟',
            options: [
                'المعجزات اللي بيعملها',
                'كلامه عن ملكوت الله',
                'إيمان الناس اللي بيقابلهم',
                'المواقف اللي بتغيّر حياة اللي حواليه',
            ],
        },
        order: {
            id: 's1q2',
            type: 'order',
            prompt: 'رتّب خطواتك في قراية الإنجيل النهارده.',
            items: ['أقرا النص بهدوء', 'أعلّم على الآية اللي وقفت عندها', 'أشوف التفسير', 'أكتب اللي وصلني'],
            start: [2, 0, 3, 1],
        },
    },
    2: {
        mcq: {
            id: 's2q1',
            type: 'mcq',
            prompt: 'قراية التوراة النهارده بتحكي عن إيه في الأغلب؟',
            options: ['بدايات ووعود', 'شريعة ووصايا', 'تاريخ شعب', 'أسماء وأنساب'],
        },
        order: {
            id: 's2q2',
            type: 'order',
            prompt: 'رتّب خطواتك في قراية التوراة النهارده.',
            items: ['أحدد الشخصيات', 'أشوف وعد الله في النص', 'أربطها بحياتي النهارده', 'أكتب ملاحظة'],
            start: [1, 3, 0, 2],
        },
    },
    3: {
        mcq: {
            id: 's3q1',
            type: 'mcq',
            prompt: 'المزمور النهارده أقرب لإيه؟',
            options: ['شكر وفرح', 'صرخة وطلب', 'توبة وندم', 'ثقة وسلام'],
        },
        order: {
            id: 's3q2',
            type: 'order',
            prompt: 'رتّب خطواتك في قراية المزمور النهارده.',
            items: ['أقراه بصوت واطي', 'أشوف اللي بيقوله عن الله', 'أقول اللي جوايا بنفس الأسلوب', 'أحفظ آية منه'],
            start: [3, 1, 0, 2],
        },
    },
};

const DEMO_NUM: Num = {
    id: 'demo-num',
    type: 'num',
    prompt: 'في تكوين ١، كم مرة تتكرر عبارة «وَكَانَ مَسَاءٌ وَكَانَ صَبَاحٌ»؟ اكتب الرقم.',
    hint: 'اكتب الرقم بلوحة الأرقام تحت.',
};

/* Progress and answers live in Supabase, scoped to the signed-in student. */
const WEEK_NUMBER = 1;

function useProgress() {
    const { done, togglePart, progressReady } = useSession();
    return { done, toggle: (id: string) => { void togglePart(id); }, ready: progressReady };
}

const Mark = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Chev = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M14 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const BookIcon = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M4 5.5c2.6-1.2 5.4-1.2 8 .5 2.6-1.7 5.4-1.7 8-.5v12c-2.6-1.2-5.4-1.2-8 .5-2.6-1.7-5.4-1.7-8-.5v-12Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M12 6v12" stroke="currentColor" strokeWidth="1.6" /></svg>;

/* «لوقا 1: 1–25» — the numeric part is isolated LTR so it does not flip in RTL. */
function fmtRef(ref: string): string {
    const latin = toLatin(ref).replace(/\s+/g, ' ').trim();
    let m = latin.match(/^(.+?)\s+(\d+):(\d+)-(\d+):(\d+)$/);
    if (m) return `${m[1]} \u2066${m[2]}: ${m[3]}\u2013${m[4]}:${m[5]}\u2069`;
    m = latin.match(/^(.+?)\s+(\d+):(\d+)-(\d+)$/);
    if (m) return `${m[1]} \u2066${m[2]}: ${m[3]}\u2013${m[4]}\u2069`;
    m = latin.match(/^(.+?)\s+(\d+)-(\d+)$/);
    if (m) return `${m[1]} \u2066${m[2]}\u2013${m[3]}\u2069`;
    m = latin.match(/^(.+?)\s+(\d+):(\d+)$/);
    if (m) return `${m[1]} \u2066${m[2]}: ${m[3]}\u2069`;
    return latin;
}


type VerseLine = { c: number; n: number; t: string };
function useVerses(part: Part | undefined) {
    const [lines, setLines] = useState<VerseLine[]>([]);
    const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
    const ref = part?.ref ?? '';
    useEffect(() => {
        const p = parseRef(ref);
        if (!p || !p.book) { setState('error'); setLines([]); return; }
        const chapters: number[] = [];
        for (let c = p.startC; c <= Math.min(p.endC, p.startC + 6); c += 1) chapters.push(c);
        let alive = true;
        setState('loading');
        Promise.all(chapters.map((c) =>
            fetch(`${import.meta.env.BASE_URL}v/${p.book}-${c}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)))
            .then((list) => {
                if (!alive) return;
                const out: VerseLine[] = [];
                list.forEach((ch, i) => {
                    if (!ch || !ch.v) return;
                    const c = chapters[i];
                    const from = c === p.startC && p.startV ? p.startV : 1;
                    const to = c === p.endC && p.endV ? p.endV : Infinity;
                    (ch.v as [number, string][]).forEach(([n, t]) => { if (n >= from && n <= to) out.push({ c, n, t }); });
                });
                setLines(out);
                setState(out.length ? 'ready' : 'error');
            });
        return () => { alive = false; };
    }, [ref]);
    return { lines, state };
}

function TopBar() {
    return <header className="darb-top">
        <div className="darb-brand">
            <img className="darb-logo-img" src={LOGO_SM} alt="أسرة البطاركة" />
            <span className="darb-brand-text">
                <strong>في <span className="wm-gold">حضرته</span></strong>
                <em>رحلة سنة في كلمة الله</em>
            </span>
        </div>
        <span className="darb-chip"><i className="darb-chip-dot" aria-hidden="true" />الأسبوع {WEEK_NO} من {TOTAL_WEEKS}</span>
    </header>;
}

function CinHeader() {
    const { profile, signOut } = useSession();
    return <header className="wk-top">
        <div className="wk-row">
            <img className="wk-logo-img" src={LOGO_SM} alt="أسرة البطاركة" />
            <b className="wk-title">في <span className="wm-gold">حضرته</span></b>
            <span className="wk-chip">الأسبوع {WEEK_NO} من {TOTAL_WEEKS}</span>
            {profile?.avatar_url ? <img className="wk-avatar" src={profile.avatar_url} alt={profile.name ?? ''} /> : null}
            <button type="button" className="wk-out" onClick={() => void signOut()} aria-label="تسجيل الخروج" title="تسجيل الخروج">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
                    <path d="M10 8l-4 4 4 4M6 12h9" />
                </svg>
            </button>
        </div>
        <p className="wk-org">عيلة البطاركة · ثانوي بنين</p>
    </header>;
}

function SiteFooter() {
    return <footer className="cin-foot-brand">
        <img src={LOGO_SM} alt="أسرة البطاركة — ثانوي بنين" />
        <span>
            <b>مسابقة الكتاب المقدس في سنة · عيلة البطاركة</b>
            <em>ثانوي بنين · سنة تعيشها معاه</em>
        </span>
    </footer>;
}
/* رقم اليوم بيتكتب بشهر-يوم زي تاريخه في السنة الميلادية: 1 يناير = 1-1 */
function dayCode(d: { date: string }): string {
    const [, m, dd] = d.date.split('-');
    return `\u2066${Number(dd)}-${Number(m)}\u2069`;
}

function rangeLabel(fromDay: number, toDay: number) {
    const a = DAY_DATES[fromDay - 1] || '';
    const b = DAY_DATES[toDay - 1] || '';
    const [na, ma] = a.split(' ');
    const [nb, mb] = b.split(' ');
    return ma === mb ? `${na} – ${nb} ${mb}` : `${na} ${ma} – ${nb} ${mb}`;
}

function Week() {
    const { done } = useProgress();
    const weeks: Day[][] = [];
    WEEK_DAYS.forEach((day) => {
        const w = Math.min(Math.max(day.week, 1), 52);
        (weeks[w - 1] || (weeks[w - 1] = [])).push(day);
    });
    const dayDone = (d: Day) => d.parts.every((p) => done.includes(p.id));
    const today = new Date();
    const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const current = (weeks.findIndex((days) => days.some((d) => d.date >= iso && !dayDone(d))) + 1)
        || (WEEK_DAYS.find((d) => !dayDone(d))?.week ?? 52);
    const days = weeks[current - 1] ?? weeks[0];
    const first = days[0];
    const last = days[days.length - 1];
    const doneDays = days.filter(dayDone).length;
    const pct = Math.round((doneDays / days.length) * 100);
    const doneDaysTotal = WEEK_DAYS.filter(dayDone).length;
    const doneWeeks = WEEK_DAYS.filter((d) => d.parts.length > 0 && d.parts.every((p) => done.includes(p.id)))
        .reduce((acc: number[], d) => (acc.includes(d.week) ? acc : [...acc, d.week]), []).length;

    return <div className="cin-page">
        <div className="cin-wrap">
            <p className="cin-slogan">خلي يومك في حضرة وجود الله</p>

            <section className="cin-week-head">
                <span className="cin-week-num">{ar(current)}</span>
                <span className="cin-week-meta">
                    <b>الأسبوع {ar(current)}</b>
                    <em>{rangeLabel(first.day, last.day)}</em>
                </span>
            </section>

            <section className="cin-week-bar">
                <div className="cin-week-bar-top">
                    <span>إنجازات الأسبوع</span>
                    <b>{ar(pct)}٪</b>
                </div>
                <div className="cin-bar"><i style={{ width: `${pct}%` }} /></div>
                <p className="cin-week-bar-note">{ar(doneDays)} من {ar(days.length)} أيام</p>
            </section>

            {(() => {
                const todayDay = days.find((d) => d.date === iso) ?? days[0];
                const idx = todayDay.parts.findIndex((p) => !done.includes(p.id));
                const pos = idx === -1 ? todayDay.parts.length : idx + 1;
                const st = todayDay.parts[Math.max(0, idx)] ?? todayDay.parts[0];
                return <Link to={`/d/${todayDay.day}/s/${st.station}`} className="cin-now">
                    <span className="cin-now-count">{ar(pos)}/{ar(todayDay.parts.length)}</span>
                    <span className="cin-now-body">
                        <b>{STATION_NAMES[st.station - 1]} · {fmtRef(st.ref)}</b>
                        <em>{idx === -1 ? 'المحطات التلاتة خلصت النهارده ✓' : `محطتك النهارده في يوم ${dayCode(todayDay)}`}</em>
                    </span>
                </Link>;
            })()}

            <div className="cin-days">
                {days.map((day) => {
                    const all = dayDone(day);
                    const past = day.date < iso;
                    const isToday = day.date === iso;
                    const state = all ? 'done' : isToday ? 'today' : past ? 'late' : 'soon';
                    const label = all ? 'تم انتهاء اليوم' : isToday ? 'دورك النهارده' : past ? 'الحق اللي فاتك' : 'لسه مفتحش';
                    const canStart = isToday && !all;
                    return <div key={day.day} className={`cin-dayrow is-${state}`}>
                        <span className={`cin-dayrow-check${all ? ' is-done' : ''}`} aria-hidden="true">{all ? '✓' : ''}</span>
                        <span className="cin-dayrow-date">
                            <b>{day.wd}</b>
                            <em>{dayCode(day)} · {DAY_DATES[day.day - 1]}</em>
                            <em className="cin-dayrow-refs">{day.parts.map((p) => p.book).join(' · ')}</em>
                        </span>
                        {canStart ? null : (state === 'late' || state === 'done'
                            ? <Link to={`/d/${day.day}`} className={`cin-dayrow-state is-${state} is-end is-link`}>{label}</Link>
                            : <span className={`cin-dayrow-state is-${state} is-end`}>{label}</span>)}
                        {canStart ? <Link to={`/d/${day.day}`} className="btn btn--primary btn--sm">ابدأ خلوتك اليومية</Link> : null}
                    </div>;
                })}
            </div>

            <Link to="/progress" className="cin-ach">
                <span className="cin-ach-top"><b>سجل إنجازاتي</b><em>{ar(doneDaysTotal)} يوم · {ar(doneWeeks)} من {ar(TOTAL_WEEKS)} أسبوع</em></span>
                <span className="cin-ach-bar"><i style={{ width: `${Math.round((doneDaysTotal / 365) * 100)}%` }} /></span>
            </Link>
            <Link to="/question" className="cin-cta is-quiet">سؤالا الأسبوع</Link>
            <SiteFooter />
        </div>
    </div>;
}

function CommentaryBlock({ c }: { c: Comment }) {
    return <div className="darb-comment">
        <span className="darb-pill">التفسير</span>
        <ol className="darb-say">{(c.say ?? []).map((line) => <li key={line}>{line}</li>)}</ol>
        <blockquote className="darb-key">{c.key.q}<span>{c.key.m}</span></blockquote>
        <div className="darb-two">
            <div><h4>ملخص</h4><p>{c.sum}</p></div>
            <div><h4>في حياتنا</h4><p>{c.life}</p></div>
        </div>
        {c.more ? <details className="darb-more"><summary>اقرا أكتر</summary><p>{c.more}</p></details> : null}
    </div>;
}

function QuestionPanel() {
    return <div className="darb-parts">
        {QUESTIONS.map((q, i) => <div key={q.id} className="darb-part" style={{ ['--i' as string]: i }}>
            <div className="darb-part-top">
                <span className="darb-badge">سؤال {ar(i + 1)} · {q.type === 'mcq' ? 'اختيار' : q.type === 'order' ? 'ترتيب' : 'رقم'}</span>
            </div>
            <p className="darb-q-prompt">{q.prompt}</p>
        </div>)}
        <div className="darb-actions">
            <Link to="/question" className="darb-btn is-primary">جاوب سؤالَي الأسبوع</Link>
            <Link to="/progress" className="cin-cta">تقدّمي ومحطات السنة</Link>
        </div>
    </div>;
}


/* ===== cinematic base: medallions, day screen, station screen ===== */
type MedalKind = 'scroll' | 'tablets' | 'harp';
const MEDAL_BY_STATION: MedalKind[] = ['scroll', 'tablets', 'harp'];
const MEDAL_PATHS: Record<MedalKind, ReactElement> = {
    scroll: <><path d="M9 8h9a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9" /><path d="M9 8H7a2 2 0 0 0-2 2v1h4" /><path d="M6.5 15.5h4" /><path d="M11 12h6M11 15h4" /></>,
    tablets: <><path d="M10 18v-7.5a2.5 2.5 0 0 0-5 0V18" /><path d="M15 18v-7.5a2.5 2.5 0 0 1 5 0V18" /><path d="M8 18h3M14 18h3" /><path d="M12.5 6v12" /></>,
    harp: <><path d="M8 18c0-6.5 3.5-11 10-11" /><path d="M8 18h10" /><path d="M8 18 18 7" /><path d="M11 15.6V9.8M14 12.8V8.6" /></>,
};
function Medal({ kind, size = 32 }: { kind: MedalKind; size?: number }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4}
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="11" opacity=".7" fill="currentColor" fillOpacity=".07" />
        {MEDAL_PATHS[kind]}
    </svg>;
}

const LINK_TEXT = 'التلات محطات بيجمعهم خيط واحد: البداية. لوقا بيفتح ببداية إعلان، وتكوين ببداية الخليقة، ومزمور 1 ببداية الطريق. البداية عند ربنا مش صدفة — وده اللي بيشد اليوم كله.';
function DayPage() {
    const params = useParams();
    const dayNumber = Number(params.day ?? '1');
    const { done } = useProgress();
    const day = WEEK_DAYS.find((d) => d.day === dayNumber) || WEEK_DAYS[0];
    const doneCount = day.parts.filter((part) => done.includes(part.id)).length;
    const nextOpen = day.parts.find((part) => !done.includes(part.id)) || day.parts[0];
    return <div className="cin-page">
        <div className="cin-wrap">
            <TopBar />
            <section className="cin-hero">
                <div className="cin-yearrail" aria-hidden="true">
                    {Array.from({ length: TOTAL_WEEKS }, (_, i) => (
                        <i key={i} className={i + 1 < day.week ? 'is-past' : i + 1 === day.week ? 'is-now' : ''} />
                    ))}
                </div>
                <p className="cin-weekmark">أسبوع {ar(day.week)} من {ar(TOTAL_WEEKS)}</p>
                <p className="cin-date">{day.wd} · {DAY_DATES[day.day - 1]} 2027</p>
                <h1>اليوم {dayCode(day)}</h1>
                <p className="cin-sub">
                    {day.parts.every((p) => done.includes(p.id))
                        ? 'خلصت التلات محطات ✓'
                        : `انت في المحطة ${ar(day.parts.findIndex((p) => !done.includes(p.id)) + 1)} من ${ar(day.parts.length)} · خلصت ${ar(doneCount)}`}
                </p>
                <div className="cin-steps">
                    {day.parts.map((part, i) => {
                        const isDone = done.includes(part.id);
                        const isNow = !isDone && day.parts.slice(0, i).every((q) => done.includes(q.id));
                        return <span key={part.id} className={`cin-step${isDone ? ' is-done' : ''}${isNow ? ' is-now' : ''}`}>
                            <b>{isDone ? '✓' : ar(i + 1)}</b>
                            <em>{STATION_NAMES[part.station - 1]}</em>
                        </span>;
                    })}
                </div>
            </section>
            <div className="cin-beam">
                {day.parts.map((part) => {
                    const isDone = done.includes(part.id);
                    return <Link key={part.id} to={`/d/${day.day}/s/${part.station}`}
                        className={`cin-node s${part.station}${isDone ? ' is-done' : ''}`}>
                        <div className="cin-card">
                            <div className="cin-card-top">
                                <span className="cin-medal"><Medal kind={MEDAL_BY_STATION[part.station - 1]} size={32} /></span>
                                <span className="cin-name">{STATION_NAMES[part.station - 1]}
                                    <span className="cin-ref">{fmtRef(part.ref)}</span>
                                    <span className="cin-caps">المحطة {ar(part.station)}</span></span>
                                <span className={`cin-state${isDone ? ' is-done' : ''}`}>{isDone ? 'خلصته ✓' : 'مفتوح'}</span>
                            </div>
                            {isDone ? null : <p className="cin-hint">افتح المحطة: قراية، تفسير، وبعدها الأسئلة.</p>}
                        </div>
                    </Link>;
                })}
            </div>
            <section className="cin-link">
                <h3><span className="cin-link-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v10M8 8h8M6 20h12" /></svg></span>محطات النهارده</h3>
                <p>{day.parts.map((p) => p.book).join(' · ')} — تلات قرايات من الكتاب المقدس، كل واحدة محطة لوحدها.</p>
                {day.day === 1 ? <p>{LINK_TEXT}</p> : null}
            </section>
            <Link className="cin-cta" to={`/d/${day.day}/s/${nextOpen.station}`}>كمّل اليوم · {STATION_NAMES[nextOpen.station - 1]}</Link>
            <p className="cin-foot">مفيش درجات · القراية من الكتاب اللي معاك</p>
            <SiteFooter />
        </div>
    </div>;
}

function StationPage() {
    const params = useParams();
    const dayNumber = Number(params.day ?? '1');
    const station = Number(params.station ?? '1');
    const day = WEEK_DAYS.find((d) => d.day === dayNumber) || WEEK_DAYS[0];
    const part = day.parts.find((p) => p.station === station) || day.parts[0];
    const c = COMMENTS[part.id];
    const [tab, setTab] = useState<'read' | 'comment' | 'quiz'>('read');
    const verses = useVerses(part);
    return <div className="cin-page">
        <div className="cin-wrap">
            <TopBar />
            <div className="cin-crumb"><Link to="/">الأسابيع</Link><span>·</span><Link to={`/d/${day.day}`}>اليوم {dayCode(day)}</Link><span>·</span><b>المحطة {ar(part.station)} من {ar(day.parts.length)}</b></div>
            <div className="cin-shero">
                <p className="k">{STATION_NAMES[part.station - 1]}</p>
                <div className="row2">
                    <span className="cin-medal" style={{ color: 'var(--cin-light)' }}><Medal kind={MEDAL_BY_STATION[part.station - 1]} size={38} /></span>
                    <h2>{fmtRef(part.ref)}</h2>
                </div>
            </div>
            <div className="cin-sw" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'read'} className={tab === 'read' ? 'is-on' : ''} onClick={() => setTab('read')}>القراية</button>
                <button type="button" role="tab" aria-selected={tab === 'comment'} className={tab === 'comment' ? 'is-on' : ''} onClick={() => setTab('comment')}>التفسير</button>
                <button type="button" role="tab" aria-selected={tab === 'quiz'} className={tab === 'quiz' ? 'is-on' : ''} onClick={() => setTab('quiz')}>الأسئلة</button>
            </div>
            {tab === 'read' ? <div className="cin-panel">
                <p className="cin-lab">القراية</p>
                {verses.state === 'loading' ? <p className="cin-note">بنجيب النص…</p> : null}
                {verses.state === 'error' ? <p className="cin-note">النص مش راضي يحمّل. جرّب تحدّث الصفحة.</p> : null}
                {verses.lines.length ? <div className="cin-verse">
                    {verses.lines.map((v) => <p key={`${v.c}-${v.n}`}><span className="vn">{v.n}</span>{v.t}</p>)}
                </div> : null}
            </div> : null}
            {tab === 'comment' ? (c ? <div className="cin-panel">
                <p className="cin-lab">التفسير</p>
                {c.body ? <div className="cin-flow">
                    {c.body.map((para) => <p key={para.slice(0, 24)}>{para}</p>)}
                    <p className="cin-flow-key">{c.key.q}</p>
                </div> : <>
                    <p className="cin-big" style={{ fontSize: '21px' }}>{c.sum}</p>
                    <ol className="cin-olist">{(c.say ?? []).map((line) => <li key={line}>{line}</li>)}</ol>
                    <p className="cin-lab" style={{ marginTop: '22px' }}>وقفة تأمل</p>
                    <p className="cin-note">{c.key.q}</p>
                    <p className="cin-note">{c.life}</p>
                </>}
            </div> : <div className="cin-panel">
                <p className="cin-lab">التفسير</p>
                <p className="cin-note">تفسير المحطة دي لسه مش مكتوب. النص موجود في تاب القراية.</p>
            </div>) : null}
            {tab === 'quiz' ? <StationQuiz part={part} dayNumber={day.day} /> : null}
            <SiteFooter />
        </div>
    </div>;
}

function seedFrom(text: string) {
    let seed = 7;
    for (const ch of text) seed = (seed * 31 + ch.charCodeAt(0)) & 0x7fffffff;
    return seed || 7;
}

/* ترتيب عرض الاختيارات ثابت لكل محطة، والصح بيتحوّل معاه */
function permFor(n: number, seed: number) {
    const arr = Array.from({ length: n }, (_, i) => i);
    let s = seed;
    for (let i = n - 1; i > 0; i--) {
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        const j = s % (i + 1);
        const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
}

const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function StationQuiz({ part, dayNumber }: { part: Part; dayNumber: number }) {
    const { user } = useSession();
    const { done, toggle } = useProgress();
    const own = STATION_QUIZ[part.id];
    const fallback = STATION_QUESTIONS[part.station] ?? STATION_QUESTIONS[1];
    const mcq: Mcq = own
        ? { id: `${part.id}q1`, type: 'mcq', prompt: own.mcq.prompt, options: own.mcq.options, a: own.mcq.a ?? 0 }
        : fallback.mcq;
    const ord: Order = own
        ? { id: `${part.id}q2`, type: 'order', prompt: own.order.prompt, items: own.order.items, start: own.order.start }
        : fallback.order;
    const right = mcq.a ?? 0;
    const perm = useMemo(() => permFor(mcq.options.length, seedFrom(part.id)), [part.id, mcq.options.length]);
    const [pick, setPick] = useState<number | null>(null);
    const [order, setOrder] = useState<number[]>(ord.start);
    const [step, setStep] = useState(0);
    const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle');
    const [error, setError] = useState('');
    const [shown, setShown] = useState(0);
    const [reveal, setReveal] = useState(false);
    const saved = done.includes(part.id);
    const orderRight = order.every((v, i) => v === i);
    const score = (pick === right ? 1 : 0) + (orderRight ? 1 : 0);

    useEffect(() => {
        if (step !== 2) return;
        if (reducedMotion()) { setShown(score); return; }
        let raf = 0;
        const t0 = performance.now();
        const tick = (t: number) => {
            const p = Math.min(1, (t - t0) / 400);
            setShown(Math.round(score * p));
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [step, score]);

    const send = async () => {
        if (state === 'sending' || !user || pick === null) return;
        setState('sending');
        setError('');
        try {
            const key = `d${dayNumber}s${part.station}`;
            const rows = [
                { qid: `${key}q1`, type: 'mcq', value: { pick: mcq.options[pick], option: mcq.options[pick], right: pick === right } },
                { qid: `${key}q2`, type: 'order', value: { order: order.map((k) => ord.items[k]), right: orderRight } },
            ];
            for (const row of rows) {
                const { error: upErr, count } = await supabase.from('answers')
                    .update({ type: row.type, value: row.value }, { count: 'exact' })
                    .eq('user_id', user.id).eq('week', WEEK_NUMBER).eq('qid', row.qid);
                if (upErr) throw new Error(upErr.message);
                if (count && count > 0) continue;
                const { error: inErr } = await supabase.from('answers')
                    .insert({ user_id: user.id, week: WEEK_NUMBER, qid: row.qid, type: row.type, value: row.value });
                if (inErr) throw new Error(inErr.message);
            }
            if (!saved) toggle(part.id);
            setState('idle');
            setStep(2);
        } catch (e) {
            setState('error');
            setError(e instanceof Error ? e.message : 'حصلت مشكلة، جرّب تاني.');
        }
    };

    const again = () => {
        setPick(null);
        setOrder(ord.start);
        setStep(0);
        setShown(0);
        setState('idle');
        setError('');
    };

    if (step === 2) {
        return <div className="cin-sec q-step">
            <div className="q-seal" aria-hidden="true"><span>✓</span></div>
            <h3>المحطة دي خلصت</h3>
            <p className="q-score"><b>{ar(shown)}</b> من {ar(2)} صح</p>
            <div className="q-stats">
                <div><b>{ar(score)}</b><span>إجابات صح</span></div>
                <div><b>{ar(Math.round((score / 2) * 100))}٪</b><span>الدقة</span></div>
                <div><b>{ar(score)}</b><span>متتالية</span></div>
            </div>
            <p className="cin-lab" style={{ marginTop: '18px' }}>ترتيبك</p>
            <ol className="q-review">
                {order.map((k, i) => <li key={ord.items[k]} className={k === i ? 'is-right' : ''}>
                    <span>{ar(i + 1)}</span>{ord.items[k]}
                </li>)}
            </ol>
            <p className="cin-note">إجاباتك اتسجلت، واليوم اتحسب لك. مفيش درجات ولا رسوب.</p>
            <button type="button" className="cin-cta is-quiet" onClick={again}>العب تاني</button>
        </div>;
    }

    return <div className="cin-sec">
        <h3>أسئلة المحطة</h3>
        <div className="q-bar" aria-hidden="true"><i style={{ width: `${(step / 2) * 100}%` }} /></div>
        <p className="q-step-label">{step === 0 ? 'السؤال 1 من 2' : 'السؤال 2 من 2'}</p>

        {step === 0 ? <div className="q-step" key="q1">
            <div className="darb-q">
                <p className="darb-q-prompt">{mcq.prompt}</p>
                <div className={`darb-options${pick !== null ? ' is-revealed' : ''}`}>
                    {perm.map((oi) => {
                        const isPicked = pick === oi;
                        const isRight = pick !== null && oi === right;
                        const isWrong = isPicked && oi !== right;
                        return <button key={oi} type="button"
                            className={`darb-option${isPicked ? ' is-picked' : ''}${isRight ? ' is-right' : ''}${isWrong ? ' is-wrong' : ''}`}
                            onClick={() => { if (pick === null) { setPick(oi); setReveal(true); } }}
                            aria-pressed={isPicked}>
                            <span className="darb-radio">{isRight ? <Mark /> : isPicked ? <Mark /> : null}</span>
                            <span>{mcq.options[oi]}</span>
                        </button>;
                    })}
                </div>
            </div>
            {reveal ? createPortal(<div className="q-overlay" role="dialog" aria-modal="true" aria-label="الإجابة الصح">
                <div className="q-confetti" aria-hidden="true">
                    {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ ['--i' as string]: i } as React.CSSProperties} />)}
                </div>
                <div className="q-modal">
                    <div className={`q-modal-mark${pick === right ? ' is-right' : ''}`}>{pick === right ? '✓' : '!'}</div>
                    <p className="q-modal-title">{pick === right ? 'صح' : 'الإجابة الصح'}</p>
                    <p className="q-modal-answer">{mcq.options[right]}</p>
                    <button type="button" className="cin-cta" onClick={() => { setReveal(false); setStep(1); }}>السؤال اللي بعده</button>
                    <button type="button" className="q-modal-close" onClick={() => setReveal(false)}>أشوف الاختيارات</button>
                </div>
            </div>, document.body) : null}
            {pick !== null ? <div className="q-next">
                <p className={`q-verdict${pick === right ? ' is-right' : ''}`}>
                    {pick === right ? 'صح ✓' : 'الإجابة الصح معلّمة بالدهبي'}
                </p>
                <button type="button" className="cin-cta" onClick={() => setStep(1)}>السؤال اللي بعده</button>
            </div> : <p className="cin-note">اختار إجابة، وهنقولك الصح على طول.</p>}
        </div> : <div className="q-step" key="q2">
            <OrderCard q={ord} order={order} setOrder={setOrder} />
            {error ? <p className="darb-error">{error}</p> : null}
            <button type="button" className="cin-cta" disabled={state === 'sending'} onClick={() => void send()}>
                {state === 'sending' ? 'بيتبعت…' : 'ابعت إجاباتي'}
            </button>
            <p className="cin-note">{saved ? 'المحطة دي متعلّمة خلاص — لو بعت تاني، الإجابة الجديدة بتحل مكان القديمة.' : 'لما تبعت إجاباتك، اليوم بيتحسب لك.'}</p>
        </div>}
    </div>;
}

function OrderCard({ q, order, setOrder }: { q: Order; order: number[]; setOrder: (next: number[]) => void }) {
    const [drag, setDrag] = useState<number | null>(null);
    const rowRefs = useRef<(HTMLLIElement | null)[]>([]);

    const move = (from: number, to: number) => {
        if (to < 0 || to >= order.length || from === to) return;
        const next = order.slice();
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        setOrder(next);
    };

    const onPointerDown = (index: number) => (event: ReactPointerEvent<HTMLLIElement>) => {
        if ((event.target as HTMLElement).closest('.darb-arrows')) return;
        setDrag(index);
        event.currentTarget.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: ReactPointerEvent<HTMLLIElement>) => {
        if (drag === null) return;
        const y = event.clientY;
        rowRefs.current.forEach((row, index) => {
            if (!row || index === drag) return;
            const box = row.getBoundingClientRect();
            if (y > box.top && y < box.bottom) move(drag, index);
        });
    };
    const onPointerUp = () => setDrag(null);

    return <div className="darb-q">
        <p className="darb-q-prompt">{q.prompt}</p>
        <p className="darb-q-hint">اسحب السطر لمكانه، أو استخدم الأسهم.</p>
        <ol className="darb-order">
            {order.map((itemIndex, position) => <li key={q.items[itemIndex]}
                ref={(el) => { rowRefs.current[position] = el; }}
                className={`darb-order-row${drag === position ? ' is-dragging' : ''}`}
                onPointerDown={onPointerDown(position)}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
            >
                <span className="darb-order-num">{ar(position + 1)}</span>
                <span className="darb-order-text">{q.items[itemIndex]}</span>
                <span className="darb-arrows">
                    <button type="button" aria-label="فوق" onClick={() => move(position, position - 1)}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6" /></svg>
                    </button>
                    <button type="button" aria-label="تحت" onClick={() => move(position, position + 1)}>
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 10l6 6 6-6" /></svg>
                    </button>
                </span>
            </li>)}
        </ol>
    </div>;
}

function Question() {
    const { profile, user } = useSession();
    const [pick, setPick] = useState<number | null>(null);
    const [order, setOrder] = useState<number[]>(() => {
        const q = QUESTIONS.find((item) => item.type === 'order') as Order;
        return q.start;
    });
    const [num, setNum] = useState('');
    const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
    const [error, setError] = useState('');

    const complete = useMemo(() => pick !== null, [pick]);

    const send = async () => {
        if (state === 'sending' || !user) return;
        setState('sending');
        setError('');
        try {
            const rows = [
                { user_id: user.id, week: WEEK_NUMBER, qid: 'q1', type: 'mcq', value: { pick } },
                { user_id: user.id, week: WEEK_NUMBER, qid: 'q2', type: 'order', value: { order: order.map((k) => (QUESTIONS[1] as Order).items[k]) } },
            ];
            for (const row of rows) {
                const { error: upErr, count } = await supabase.from('answers')
                    .update({ type: row.type, value: row.value }, { count: 'exact' })
                    .eq('user_id', row.user_id).eq('week', row.week).eq('qid', row.qid);
                if (upErr) throw new Error(upErr.message);
                if (count && count > 0) continue;
                const { error: inErr } = await supabase.from('answers')
                    .insert({ ...row, id: Date.now() });
                if (inErr) throw new Error(inErr.message);
            }
            setState('sent');
        } catch (e) {
            setState('error');
            setError(e instanceof Error ? e.message : 'حصلت مشكلة');
        }
    };

    if (state === 'sent') {
        return <div className="cin-page"><div className="cin-wrap">
            <section className="darb-hero is-compact">
                <p className="darb-eyebrow">سؤالا الأسبوع</p>
                <h1>إجاباتك اتسجلت</h1>
                <p className="darb-sub">شكرًا يا {profile?.name || 'صديقي'}. ريمون بيشوفها من صفحة الإجابات.</p>
            </section>
            <div className="darb-actions">
                <Link to="/" className="darb-btn is-ghost">رجوع للأسبوع</Link>
                <Link to="/admin" className="darb-btn is-primary">الإجابات</Link>
            </div>
            <SiteFooter />
        </div></div>;
    }

    return <div className="cin-page"><div className="cin-wrap">
        <section className="darb-hero is-compact">
            <p className="darb-eyebrow">الأسبوع الأول</p>
            <h1>سؤالا الأسبوع</h1>
            <p className="darb-sub">قراية الأسبوع. مفيش درجات.</p>
        </section>

        <p className="darb-field-note">بتجاوب باسم {profile?.name ?? '—'}</p>

        <div className="darb-part">
            <div className="darb-part-top"><span className="darb-badge">سؤال 1 · اختيار</span></div>
            <McqCard q={QUESTIONS[0] as Mcq} value={pick} onPick={setPick} />
        </div>

        <div className="darb-part">
            <div className="darb-part-top"><span className="darb-badge">سؤال 2 · ترتيب</span></div>
            <OrderCard q={QUESTIONS[1] as Order} order={order} setOrder={setOrder} />
        </div>

        <div className="darb-part is-demo">
            <div className="darb-part-top">
                <span className="darb-badge">نموذج · سؤال رقم</span>
            </div>
            <NumberCard value={num} onChange={setNum} />
            <p className="darb-demo-note">ده عرض لشكل السؤال الرقمي. كل أسبوع فيه سؤالين بالكتير، فالنموذج ده مش بيتحسب ولا بيتبعت.</p>
        </div>

        <button type="button" className="darb-submit" onClick={send} disabled={state === 'sending' || !complete}>
            {state === 'sending' ? 'بيتبعت…' : 'ابعت الإجابات'}
        </button>
        {!complete ? <p className="darb-note">اختار إجابة السؤال الأول الأول.</p> : null}
        {state === 'error' ? <p className="darb-error">الإجابات مااتسجلتش. جرّب تاني. ({error})</p> : null}
        <SiteFooter />
    </div></div>;
}

type AdminStudent = {
    id: string;
    name: string;
    phone: string;
    role: string;
    done: number;
    answers: { week: number; qid: string; type: string; value: Record<string, unknown>; created_at: string }[];
};

async function callAdmin<T>(body: Record<string, unknown>): Promise<T> {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error('محتاج تدخل تاني');
    const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((payload as { error?: string }).error ?? `فشل الطلب (${res.status})`);
    return payload as T;
}

const MILESTONE_WEEKS = [13, 26, 39, 52];

function Progress() {
    const { done } = useProgress();
    const { profile } = useSession();
    const daysTotal = WEEK_DAYS.length;
    const partsTotal = WEEK_DAYS.reduce((n, d) => n + d.parts.length, 0);
    const dayDone = (d: Day) => d.parts.every((p) => done.includes(p.id));
    const daysDone = WEEK_DAYS.filter(dayDone).length;
    const partsDone = WEEK_DAYS.reduce((n, d) => n + d.parts.filter((p) => done.includes(p.id)).length, 0);
    const pct = Math.round((daysDone / daysTotal) * 100);
    const currentWeek = (WEEK_DAYS.find((d) => !dayDone(d))?.week) || 52;
    const weekComplete = (w: number) => WEEK_DAYS.filter((d) => d.week === w).every(dayDone);
    const finished = daysDone === daysTotal;

    return <div className="cin-page"><div className="cin-wrap">
        <section className="cin-shero is-compact">
            <p className="k">تقدّمي</p>
            <h2>{ar(pct)}٪ من السنة</h2>
        </section>

        <div className="cin-stat">
            <div><b>{ar(daysDone)}</b><span>يوم خلصته من {ar(daysTotal)}</span></div>
            <div><b>{ar(partsDone)}</b><span>محطة من {ar(partsTotal)}</span></div>
            <div><b>{ar(currentWeek)}</b><span>الأسبوع اللي إنت فيه</span></div>
        </div>

        <section className="cin-sec">
            <h3>محطات السنة</h3>
            <div className="cin-marks">
                {MILESTONE_WEEKS.map((w) => {
                    const ok = weekComplete(w);
                    const last = w === 52;
                    return <div key={w} className={`cin-mark${ok ? ' is-done' : ''}${last ? ' is-final' : ''}`}>
                        <span className="cin-mark-i">{ok ? '✓' : ar(w)}</span>
                        <span className="cin-mark-t">
                            <b>{last ? 'ختم السنة' : `محطة الأسبوع ${ar(w)}`}</b>
                            <em>{ok ? (last ? 'السنة كاملة — تستاهل الشهادة' : 'وصلتها') : `فاضل ${ar(Math.max(0, w - currentWeek))} أسبوع`}</em>
                        </span>
                    </div>;
                })}
            </div>
        </section>

        {finished ? <section className="cin-cert" id="certificate">
            <p className="cin-cert-top">عيلة البطاركة · مسابقة الكتاب المقدس في سنة</p>
            <h3 className="cin-cert-name">{profile?.name ?? '—'}</h3>
            <p className="cin-cert-body">خلّص قراية الكتاب المقدس كامل في سنة — ٣٦٥ يوم و١٠٩٠ محطة.</p>
            <p className="cin-cert-date">في حضرته · خلي يومك في حضرة وجود الله</p>
            <button type="button" className="cin-cert-btn" onClick={() => window.print()}>اطبع الشهادة</button>
        </section> : <p className="cin-note">الشهادة بتفتح لما تخلّص السنة كلها. فاضل {ar(daysTotal - daysDone)} يوم.</p>}

        <SiteFooter />
    </div></div>;
}

function Admin() {
    const { isAdmin, profile } = useSession();
    const [students, setStudents] = useState<AdminStudent[] | null>(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState('');
    const [notice, setNotice] = useState('');

    const load = () => {
        setError('');
        callAdmin<{ students: AdminStudent[] }>({ action: 'list' })
            .then((payload) => setStudents(payload.students))
            .catch((e) => setError(e instanceof Error ? e.message : 'حصلت مشكلة'));
    };

    useEffect(() => {
        if (!isAdmin) return;
        load();
    }, [isAdmin]);

    const resetPassword = async (student: AdminStudent) => {
        const next = window.prompt(`باسورد جديد لـ ${student.name} (٦ حروف على الأقل)`);
        if (!next || next.length < 6) return;
        setBusy(student.id);
        setNotice('');
        try {
            await callAdmin({ action: 'reset-password', userId: student.id, password: next });
            setNotice(`باسورد ${student.name} اتغير.`);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'حصلت مشكلة');
        } finally {
            setBusy('');
        }
    };

    if (!isAdmin) {
        return <div className="darb-page">
            <section className="darb-hero is-compact">
                <p className="darb-eyebrow">لوحة ريمون</p>
                <h1>الإجابات</h1>
                <p className="darb-sub">الصفحة دي لصاحب المسابقة بس. انت داخل باسم {profile?.name ?? '—'}.</p>
            </section>
            <div className="darb-actions">
                <Link to="/" className="darb-btn is-ghost">رجوع للأسبوع</Link>
            </div>
        </div>;
    }

    return <div className="darb-page">
        <section className="darb-hero is-compact">
            <p className="darb-eyebrow">لوحة ريمون</p>
            <h1>الطلبة والإجابات</h1>
            <p className="darb-sub">{students ? `${ar(students.length)} طالب مسجل` : 'بتتحمّل…'}</p>
        </section>
        {error ? <p className="darb-error">{error}</p> : null}
        {notice ? <p className="darb-note">{notice}</p> : null}
        {students && students.length === 0 ? <p className="darb-note">لسه مفيش حد سجل.</p> : null}
        {students ? <div className="darb-entries">
            {students.map((student) => <div key={student.id} className="darb-entry">
                <div className="darb-entry-head">
                    <b>{student.name}</b>
                    <span>{student.phone} · {ar(student.done)} جزء</span>
                </div>
                {student.answers.length === 0
                    ? <p className="darb-entry-empty">لسه ماجاوبش.</p>
                    : student.answers.map((answer) => <div key={`${answer.week}-${answer.qid}`} className="darb-entry-answer">
                        <span className="darb-entry-q">{answer.qid === 'q1' ? 'اختيار' : answer.qid === 'q2' ? 'ترتيب' : answer.type}</span>
                        <p>{describeAnswer(answer)}</p>
                    </div>)}
                <button type="button" className="darb-entry-reset" disabled={busy === student.id} onClick={() => void resetPassword(student)}>
                    {busy === student.id ? 'بيتغير…' : 'تغيير الباسورد'}
                </button>
            </div>)}
        </div> : null}
    </div>;
}

function describeAnswer(answer: { qid: string; type: string; value: Record<string, unknown> }): string {
    if (answer.qid === 'q1') {
        const pick = Number(answer.value?.pick);
        const options = (QUESTIONS[0] as Mcq).options;
        return Number.isFinite(pick) && options[pick] ? options[pick] : '—';
    }
    if (answer.qid === 'q2') {
        const order = answer.value?.order;
        if (Array.isArray(order)) return order.map((line, i) => `${ar(i + 1)}. ${String(line)}`).join('  ');
    }
    return '—';
}

export function App() {
    return <SessionProvider><Shell /></SessionProvider>;
}

function Shell() {
    const { ready, user, configured, signOut, profile, isAdmin } = useSession();
    const path = useLocation().pathname;
    const cinematic = path === '/' || path.startsWith('/d/') || path === '/question';
    if (!configured) {
        return <div className="darb-app">
            <p className="darb-error">مفاتيح Supabase مش متظبطة. (.env)</p>
        </div>;
    }
    if (!ready) return <div className="darb-app"><p className="darb-note">لحظة…</p></div>;
    if (!user) return <div className="darb-app"><div className="darb-grain" aria-hidden="true" /><Auth /></div>;
    return <div className={cinematic ? 'darb-app is-cine' : 'darb-app'}>
        <div className="darb-grain" aria-hidden="true" />
        <CinHeader />
        {cinematic ? null : <nav className="darb-tabs" aria-label="صفحات المسابقة">
            <NavLink to="/" end>الأسبوع</NavLink>
            <NavLink to="/question">الأسئلة</NavLink>
            {isAdmin ? <NavLink to="/admin">الإجابات</NavLink> : null}
        </nav>}
        <Routes>
            <Route path="/" element={<Week />} />
            <Route path="/d/:day" element={<DayPage />} />
            <Route path="/d/:day/s/:station" element={<StationPage />} />
            <Route path="/question" element={<Question />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<Week />} />
        </Routes>
        {cinematic ? null : <p className="darb-user">
            {profile?.avatar_url ? <img className="darb-user-pic" src={profile.avatar_url} alt="" /> : null}
            داخل باسم {profile?.name ?? '—'} · <button type="button" className="darb-linkbtn" onClick={() => void signOut()}>خروج</button>
        </p>}
    </div>;
}
