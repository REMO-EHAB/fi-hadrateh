/* =========================================================================
   life.ts — فاصل الكتاب (عداد الأسبوع) + أيقونات Bootstrap Icons (SVG inline)
   + البلوب الهادي.
   الأسبوع واليوم بيتحسبوا من تاريخ المسابقة الحقيقي في data/days.ts،
   وبيتقدروا يتحدّدوا يدوي لو حبيت: mountLife({ ring: { week, dayOfWeek } }).
   الحالات والحركة كلها في life.css.
   ========================================================================= */
import { WEEK_DAYS } from './data/days';

const svg = (body: string, cls = ''): string =>
    `<svg viewBox="0 0 16 16" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${body}</svg>`;

const ICONS: Record<string, string> = {
    phone: svg('<path d="M11 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zM5 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2z"/><path d="M8 14a1 1 0 1 0 0-2 1 1 0 0 0 0 2"/>'),
    lock: svg('<path fill-rule="evenodd" d="M8 0a4 4 0 0 1 4 4v2.05a2.5 2.5 0 0 1 2 2.45v5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 2 13.5v-5a2.5 2.5 0 0 1 2-2.45V4a4 4 0 0 1 4-4M4.5 7A1.5 1.5 0 0 0 3 8.5v5A1.5 1.5 0 0 0 4.5 15h7a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 11.5 7zM8 1a3 3 0 0 0-3 3v2h6V4a3 3 0 0 0-3-3"/>', 'on-lock'),
    unlock: svg('<path fill-rule="evenodd" d="M12 0a4 4 0 0 1 4 4v2.5h-1V4a3 3 0 1 0-6 0v2h.5A2.5 2.5 0 0 1 12 8.5v5A2.5 2.5 0 0 1 9.5 16h-7A2.5 2.5 0 0 1 0 13.5v-5A2.5 2.5 0 0 1 2.5 6H8V4a4 4 0 0 1 4-4M2.5 7A1.5 1.5 0 0 0 1 8.5v5A1.5 1.5 0 0 0 2.5 15h7a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 9.5 7z"/>', 'on-open'),
    person: svg('<path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z"/>'),
    enter: svg('<path fill-rule="evenodd" d="M6 3.5a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 0-1 0v2A1.5 1.5 0 0 0 6.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2h-8A1.5 1.5 0 0 0 5 3.5v2a.5.5 0 0 0 1 0z"/><path fill-rule="evenodd" d="M11.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 1 0-.708.708L10.293 7.5H1.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z"/>'),
    plus: svg('<path d="M6 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H1s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C9.516 10.68 8.289 10 6 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z"/><path fill-rule="evenodd" d="M13.5 5a.5.5 0 0 1 .5.5V7h1.5a.5.5 0 0 1 0 1H14v1.5a.5.5 0 0 1-1 0V8h-1.5a.5.5 0 0 1 0-1H13V5.5a.5.5 0 0 1 .5-.5"/>'),
};

export type WeekData = { week: number; dayOfWeek: number; days?: number };

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const ar = (n: number): string => String(n).split('').map((d) => AR_DIGITS[+d] ?? d).join('');

const isoDay = (d: Date): string => {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** الأسبوع واليوم من تاريخ المسابقة الحقيقي (WEEK_DAYS) — النهارده بتوقيت الجهاز. */
export function planWeek(today: string = isoDay(new Date())): WeekData {
    const days = WEEK_DAYS;
    if (!days.length) return { week: 1, dayOfWeek: 1 };
    let i = days.findIndex((d) => d.date === today);
    if (i < 0) i = today < days[0].date ? 0 : days.length - 1;
    const day = days[i];
    const firstOfWeek = days.findIndex((d) => d.week === day.week);
    const dayOfWeek = firstOfWeek >= 0 ? i - firstOfWeek + 1 : (i % 7) + 1;
    return { week: day.week, dayOfWeek };
}

/** فاصل الكتاب: تبويب دهبي فيه رقم اليوم + خط بيتقسم ٧ شرشبات. */
function buildWeek(data: WeekData): HTMLElement {
    const days = data.days ?? 7;
    const done = Math.max(0, Math.min(days, data.dayOfWeek));
    const week = Math.max(1, data.week);

    const box = document.createElement('div');
    box.className = 'life-week';
    box.dataset.week = String(week);
    box.dataset.day = String(done);
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', `الأسبوع ${ar(week)} · اليوم ${ar(done)} من ${ar(days)}`);

    let ticks = '';
    for (let i = 0; i < days; i++) {
        const on = i < done;
        const last = on && i === done - 1;
        const delay = on ? 1.40 + i * 0.045 : 0;
        ticks += `<i class="life-tick${on ? ' on' : ''}${last ? ' is-last' : ''}"` +
            (on ? ` style="animation-delay:${delay.toFixed(3)}s"` : '') + '></i>';
    }

    box.innerHTML =
        '<div class="life-tab"><span class="life-num">٠</span></div>' +
        '<div class="life-wk-line">' +
        '<span class="life-wk-rule"></span>' + ticks +
        `<span class="life-wk-label">الأسبوع ${ar(week)} · ${ar(done)} من ${ar(days)}</span>` +
        '</div>';

    return box;
}

/** العدّ من ٠ لرقم اليوم بعد ما الخط يبقى جاهز (مفيش fallback بيبان). */
function countUp(box: HTMLElement, target: number): void {
    const el = box.querySelector('.life-num') as HTMLElement | null;
    if (!el) return;
    const run = () => {
        const dur = 300;
        let start = 0;
        const step = (t: number) => {
            if (!start) start = t;
            const p = Math.min(1, (t - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = ar(Math.round(eased * target));
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    window.setTimeout(run, 1420);
}

function iconFor(field: Element): keyof typeof ICONS | null {
    const input = field.querySelector('input');
    if (!input) return null;
    const type = (input.getAttribute('type') || 'text').toLowerCase();
    if (type === 'password') return 'lock';
    if (type === 'tel' || input.getAttribute('inputmode') === 'tel' || input.getAttribute('autocomplete') === 'tel') return 'phone';
    if (input.getAttribute('autocomplete') === 'name') return 'person';
    return null;
}

function paintFields(root: ParentNode): void {
    root.querySelectorAll('.darb-field').forEach((field) => {
        const key = iconFor(field);
        if (!key) return;
        let box = field.querySelector(':scope > .life-ico') as HTMLElement | null;
        if (!box) {
            box = document.createElement('span');
            box.className = 'life-ico';
            field.appendChild(box);
        }
        if (box.dataset.icon === key) return;
        box.dataset.icon = key;
        box.classList.toggle('life-lock', key === 'lock');
        box.innerHTML = key === 'lock' ? ICONS.lock + ICONS.unlock : ICONS[key];
    });
}

function paintButton(root: ParentNode): void {
    const submit = root.querySelector('.darb-submit');
    if (submit && !submit.querySelector('.life-cta-ico')) {
        const box = document.createElement('span');
        box.className = 'life-cta-ico';
        box.innerHTML = ICONS.enter;
        submit.insertBefore(box, submit.firstChild);
    }
    const link = root.querySelector('.darb-note .darb-linkbtn');
    if (link && !link.querySelector('.life-note-ico')) {
        const box = document.createElement('span');
        box.className = 'life-note-ico';
        box.style.display = 'inline-flex';
        box.innerHTML = ICONS.plus;
        link.insertBefore(box, link.firstChild);
    }
}

/** يحط الفاصل والأيقونات والبلوب، ويتابع الشجرة (تبديل دخول / حساب جديد). */
export function mountLife(options: { ring?: WeekData } = {}): () => void {
    const data = options.ring ?? planWeek();
    let weekBox: HTMLElement | null = null;

    const paintWeek = (): void => {
        const card = document.querySelector('.darb-card');
        const form = card?.querySelector('.darb-form');
        const title = card?.querySelector('.darb-gate-title')?.textContent ?? '';
        const login = !!form && title.includes('ادخل على حسابك');

        if (!login) {
            if (weekBox) { weekBox.remove(); weekBox = null; }
            return;
        }
        document.querySelectorAll('.life-week').forEach((el) => { if (el !== weekBox) el.remove(); });
        if (weekBox && weekBox.isConnected) {
            if (form!.previousElementSibling !== weekBox) form!.parentNode!.insertBefore(weekBox, form!);
            return;
        }
        weekBox = buildWeek(data);
        form!.parentNode!.insertBefore(weekBox, form!);
        countUp(weekBox, Math.max(0, Math.min(data.days ?? 7, data.dayOfWeek)));
    };

    const paint = (): void => {
        if (!document.querySelector('.life-blob')) {
            const blob = document.createElement('div');
            blob.className = 'life-blob';
            blob.setAttribute('aria-hidden', 'true');
            document.body.appendChild(blob);
        }
        paintWeek();
        paintFields(document);
        paintButton(document);
    };
    paint();

    let queued = false;
    const observer = new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; paint(); });
    });
    observer.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
}
