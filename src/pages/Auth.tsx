import React, { useEffect, useRef, useState } from 'react';
import { useSession } from '../lib/session';

const GRADES = ['أولى ثانوي', 'تانية ثانوي', 'تالتة ثانوي', 'بره الخدمة بس حابب أشارك'];
const AVATARS = ['#E5B76C', '#8FB8A8', '#B98A8A', '#8FA3C4'];

/* أفاتار بسيط بالـSVG — مفيش صور مولّدة في المشروع ده. */
function avatarSvg(color: string, letter: string) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
<rect width="96" height="96" rx="48" fill="${color}"/>
<text x="48" y="60" text-anchor="middle" font-family="serif" font-size="40" fill="#1B2233">${letter}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/* الصورة بتتصغّر قبل الرفع، وبعدين بتتحفظ كملف في تخزين Supabase وتتربط بالبروفايل. */
function shrink(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const size = 720;
                const canvas = document.createElement('canvas');
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext('2d');
                if (!ctx) { reject(new Error('مش قادر أجهّز الصورة')); return; }
                const side = Math.min(img.width, img.height);
                ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
                resolve(canvas.toDataURL('image/jpeg', 0.82));
            };
            img.onerror = () => reject(new Error('الصورة مش واضحة'));
            img.src = String(reader.result);
        };
        reader.onerror = () => reject(new Error('مش قادر أقرا الصورة'));
        reader.readAsDataURL(file);
    });
}

/* أداة تصوير الحركة: ?freeze=مللي يوقف الحركة عند اللحظة دي عشان تتاخد فريمات */
function useFreezeFrame() {
    useEffect(() => {
        const ms = Number(new URLSearchParams(window.location.search).get('freeze'));
        if (!Number.isFinite(ms) || ms <= 0 || !window.location.search.includes('freeze=')) return;
        const nodes = Array.from(document.querySelectorAll('.darb-gate-photo, .darb-gate-top *, .darb-gate-bottom *, .darb-gate-verse, .darb-card')) as HTMLElement[];
        nodes.forEach((el) => {
            const base = parseFloat(getComputedStyle(el).animationDelay || '0') * 1000;
            el.style.animationDelay = `${base - ms}ms`;
            el.style.animationPlayState = 'paused';
        });
    }, []);
}

export function Auth() {
    useFreezeFrame();
    const { signIn, signUp } = useSession();
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [area, setArea] = useState('');
    const [areaOther, setAreaOther] = useState('');
    const finalArea = area === 'أخرى' ? areaOther.trim() : area;
    const [grade, setGrade] = useState('');
    const [password, setPassword] = useState('');
    const [password2, setPassword2] = useState('');
    const [photo, setPhoto] = useState<string | null>(null);
    const [avatar, setAvatar] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState('');
    const fileRef = useRef<HTMLInputElement | null>(null);

    const outsider = grade === 'بره الخدمة بس حابب أشارك';

    const pickPhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        try {
            setPhoto(await shrink(file));
            setAvatar(null);
            setError('');
        } catch (e) {
            setError(e instanceof Error ? e.message : 'الصورة مش راضية تتحمّل');
        }
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError('');
        setSent('');
        if (mode === 'signup') {
            if (!photo && !avatar) { setError('حط صورتك، أو اختار أفاتار.'); return; }
            if (name.trim().length < 3) { setError('اكتب اسمك بالكامل.'); return; }
            if (phone.replace(/\D/g, '').length < 9) { setError('رقم الموبايل مش كامل.'); return; }
            if (!finalArea) { setError(area === 'أخرى' ? 'اكتب اسم منطقتك.' : 'اختار منطقتك من القايمة.'); return; }
            if (!grade) { setError('اختار السنة الدراسية.'); return; }
            if (password.length < 6) { setError('الباسورد لازم ٦ حروف أو أرقام على الأقل.'); return; }
            if (password !== password2) { setError('الباسورد مش متطابق في الخانتين.'); return; }
        } else {
            if (phone.replace(/\D/g, '').length < 9) { setError('رقم الموبايل مش كامل.'); return; }
            if (password.length < 6) { setError('الباسورد لازم ٦ حروف أو أرقام على الأقل.'); return; }
        }
        setBusy(true);
        try {
            if (mode === 'signup') {
                await signUp(name, phone, password, { area: finalArea, grade, photo, avatar });
                setSent('اتعمل حسابك. تقدر تدخل بنفس الرقم والباسورد.');
                setMode('login');
                setPassword('');
                setPassword2('');
            } else {
                await signIn(phone, password);
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : 'حصلت مشكلة');
        } finally {
            setBusy(false);
        }
    };

    const switchMode = (next: 'login' | 'signup') => {
        setMode(next);
        setError('');
        setSent('');
    };

    return <div className="darb-page">
        <section className="darb-gate is-photo">
            <img className="darb-gate-photo" src={`${import.meta.env.BASE_URL}brand/photo.jpg`} alt="" />
            <div className="darb-gate-scrim" aria-hidden="true" />
            <div className="darb-gate-top">
                <h1 className="darb-gate-word"><span>في</span><span className="wm-gold">حضرته</span></h1>
                <p className="darb-gate-sub">خلي يومك في حضرة وجود الله</p>
            </div>
            <div className="darb-gate-bottom">
                <span className="darb-gate-org">
                    <img src={`${import.meta.env.BASE_URL}logo-48.png`} alt="أسرة البطاركة" />
                    عيلة البطاركة · ثانوي بنين
                </span>
            </div>
        </section>

        <p className="darb-gate-verse">«سِرَاجٌ لِرِجْلِي كَلاَمُكَ وَنُورٌ لِسَبِيلِي»<span>مزمور 119: 105</span></p>

        <div className="darb-card is-plain">
            <p className="darb-eyebrow" style={{ textAlign: 'center' }}>مسابقة القراءة</p>
            <h2 className="darb-gate-title">{mode === 'login' ? 'ادخل على حسابك' : 'اعمل حساب جديد'}</h2>
            <p className="darb-sub" style={{ textAlign: 'center', marginBottom: 14 }}>
                {mode === 'login' ? 'الموبايل والباسورد بس.' : 'بنجهّز حسابك في خطوة واحدة.'}
            </p>

            <form className="darb-form" onSubmit={submit}>
                {mode === 'signup' ? <>
                    <div className="darb-field">
                        <span>صورتك</span>
                        <div className="darb-photo">
                            <div className="darb-photo-box">
                                {photo ? <img src={photo} alt="" /> : avatar ? <img src={avatar} alt="" /> : <span>مفيش صورة</span>}
                            </div>
                            <div className="darb-photo-side">
                                <button type="button" className="darb-btn is-ghost is-small" onClick={() => fileRef.current?.click()}>
                                    {photo ? 'غيّر الصورة' : 'ارفع صورة'}
                                </button>
                                <span className="darb-photo-hint">أو اختار أفاتار:</span>
                                <div className="darb-avatars">
                                    {AVATARS.map((color, i) => {
                                        const src = avatarSvg(color, (name.trim()[0] || '؟'));
                                        return <button key={color} type="button"
                                            className={`darb-avatar${avatar === src ? ' is-picked' : ''}`}
                                            onClick={() => { setAvatar(src); setPhoto(null); }}
                                            aria-label={`أفاتار ${i + 1}`}>
                                            <img src={src} alt="" />
                                        </button>;
                                    })}
                                </div>
                            </div>
                        </div>
                        <input ref={fileRef} type="file" accept="image/*" onChange={pickPhoto} hidden />
                    </div>

                    <label className="darb-field">
                        <span>اسمك</span>
                        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم بالكامل" autoComplete="name" />
                    </label>
                </> : null}

                <label className="darb-field">
                    <span>رقم الموبايل</span>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" inputMode="tel" autoComplete="tel" dir="ltr" />
                </label>

                {mode === 'signup' ? <>
                    <label className="darb-field">
                        <span>منطقتك</span>
                        <select value={area} onChange={(e) => setArea(e.target.value)}>
                            <option value="">اختار منطقتك</option>
                            <option value="زهراء السلام">زهراء السلام</option>
                            <option value="شمال الدائري">شمال الدائري</option>
                            <option value="أخرى">أخرى</option>
                        </select>
                    </label>
                    {area === 'أخرى' ? <label className="darb-field">
                        <span>اسم منطقتك</span>
                        <input value={areaOther} onChange={(e) => setAreaOther(e.target.value)} placeholder="اكتب اسم المنطقة" />
                    </label> : null}

                    <label className="darb-field">
                        <span>السنة الدراسية</span>
                        <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                            <option value="">اختار</option>
                            {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </label>

                    {outsider ? <p className="darb-note is-warn">مش هيتسجل لك نقاط في المسابقة، لكن كل حاجة تانية مفتوحة لك: القراية والتفسير والأسئلة.</p> : null}
                </> : null}

                <label className="darb-field">
                    <span className="darb-field-row">
                        <span>الباسورد</span>
                        {mode === 'login' ? <button type="button" className="darb-linkbtn is-tiny"
                            onClick={() => setSent('كلم الخادم وهو بيغيّر الباسورد لك من لوحة الإجابات.')}>نسيت الباسورد؟</button> : null}
                    </span>
                    <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} dir="ltr" />
                </label>

                {mode === 'signup' ? <label className="darb-field">
                    <span>الباسورد تاني</span>
                    <input value={password2} onChange={(e) => setPassword2(e.target.value)} type="password" placeholder="••••••" autoComplete="new-password" dir="ltr" />
                </label> : null}

                {error ? <p className="darb-error">{error}</p> : null}
                {sent ? <p className="darb-note">{sent}</p> : null}

                <button type="submit" className="darb-submit is-brick" disabled={busy}>
                    {busy ? 'لحظة…' : mode === 'login' ? 'دخول' : 'اعمل الحساب'}
                </button>
            </form>
        </div>

        <p className="darb-note">
            {mode === 'login' ? 'أول مرة معانا؟' : 'عندك حساب؟'}{' '}
            <button type="button" className="darb-linkbtn" onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
                {mode === 'login' ? 'اعمل حساب' : 'ادخل'}
            </button>
        </p>
    </div>;
}
