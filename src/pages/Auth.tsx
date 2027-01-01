import React, { useState } from 'react';
import { useSession } from '../lib/session';

export function Auth() {
    const { signIn, signUp } = useSession();
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState('');

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError('');
        setSent('');
        if (mode === 'signup' && name.trim().length < 3) { setError('اكتب اسمك بالكامل.'); return; }
        if (phone.replace(/\D/g, '').length < 9) { setError('رقم الموبايل مش كامل.'); return; }
        if (password.length < 6) { setError('الباسورد لازم ٦ حروف أو أرقام على الأقل.'); return; }
        setBusy(true);
        try {
            if (mode === 'signup') {
                await signUp(name, phone, password);
                setSent('اتعمل حسابك. لو الموقع طلب تأكيد، ريمون بيفعّله من اللوحة.');
                setMode('login');
                setPassword('');
            } else {
                await signIn(phone, password);
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : 'حصلت مشكلة');
        } finally {
            setBusy(false);
        }
    };

    return <div className="darb-page">

        <section className="darb-gate">
            <div className="darb-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5c2.6-1.2 5.4-1.2 8 .5 2.6-1.7 5.4-1.7 8-.5v12c-2.6-1.2-5.4-1.2-8 .5-2.6-1.7-5.4-1.7-8-.5v-12Z" /><path d="M12 6v12" /></svg>
            </div>
            <h1 className="darb-gate-word"><span className="darb-gate-word-in">في</span><span>حضرته</span></h1>
            <p className="darb-gate-sub">رحلة سنة في كلمة الله</p>
            <div className="darb-gate-rule" aria-hidden="true">✦</div>
        </section>

        <div className="darb-card">
        <p className="darb-eyebrow" style={{ textAlign: 'center' }}>مسابقة القراءة</p>
        <h2 className="darb-gate-title">{mode === 'login' ? 'ادخل على حسابك' : 'اعمل حساب جديد'}</h2>
        <p className="darb-sub" style={{ textAlign: 'center', marginBottom: 14 }}>الموبايل والباسورد بس. من غير إيميل.</p>
        <form className="darb-form" onSubmit={submit}>
            {mode === 'signup' ? <label className="darb-field">
                <span>اسمك</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم بالكامل" autoComplete="name" />
            </label> : null}
            <label className="darb-field">
                <span>رقم الموبايل</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" inputMode="tel" autoComplete="tel" dir="ltr" />
            </label>
            <label className="darb-field">
                <span>الباسورد</span>
                <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} dir="ltr" />
            </label>
            {error ? <p className="darb-error">{error}</p> : null}
            {sent ? <p className="darb-note">{sent}</p> : null}
            <button type="submit" className="darb-submit is-brick" disabled={busy}>{busy ? 'لحظة…' : mode === 'login' ? 'دخول' : 'تسجيل'}</button>
        </form>
        </div>

        <p className="darb-note">
            {mode === 'login' ? 'أول مرة معانا؟' : 'عندك حساب؟'}{' '}
            <button type="button" className="darb-linkbtn" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setSent(''); }}>
                {mode === 'login' ? 'اعمل حساب' : 'ادخل'}
            </button>
        </p>
        <p className="darb-note">نسيت الباسورد؟ ريمون بيغيّره لك من لوحة الإجابات.</p>
    </div>;
}
