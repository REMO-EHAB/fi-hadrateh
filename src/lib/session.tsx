import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { phoneToEmail, supabase, supabaseReady } from './supabase';

export type Profile = {
    id: string; name: string; phone: string; role: 'student' | 'admin';
    area?: string | null; grade?: string | null;
    avatar_url?: string | null; avatar_key?: string | null;
};
export type SignupExtra = { area?: string; grade?: string; photo?: string | null; avatar?: string | null };

type SessionValue = {
    ready: boolean;
    configured: boolean;
    user: User | null;
    profile: Profile | null;
    isAdmin: boolean;
    done: string[];
    progressReady: boolean;
    togglePart: (partId: string) => Promise<void>;
    signUp: (name: string, phone: string, password: string, extra?: SignupExtra) => Promise<void>;
    signIn: (phone: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
    reloadProfile: () => Promise<void>;
};

const SessionContext = createContext<SessionValue | null>(null);

export function useSession(): SessionValue {
    const value = useContext(SessionContext);
    if (!value) throw new Error('useSession outside provider');
    return value;
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [done, setDone] = useState<string[]>([]);
    const [ready, setReady] = useState(false);
    const [progressReady, setProgressReady] = useState(false);

    useEffect(() => {
        if (!supabaseReady) { setReady(true); return; }
        supabase.auth.getSession().then(({ data }) => {
            setSession(data.session ?? null);
            setReady(true);
        });
        const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
        return () => sub.subscription.unsubscribe();
    }, []);

    const loadProfile = useCallback(async (user: User | null) => {
        if (!user) { setProfile(null); return; }
        const { data } = await supabase.from('profiles').select('id,name,phone,role,area,grade,avatar_url,avatar_key').eq('id', user.id).maybeSingle();
        setProfile((data as Profile | null) ?? null);
    }, []);

    useEffect(() => { void loadProfile(session?.user ?? null); }, [session?.user, loadProfile]);

    useEffect(() => {
        let alive = true;
        const user = session?.user;
        if (!user) { setDone([]); setProgressReady(false); return; }
        setProgressReady(false);
        supabase.from('progress').select('part_id').eq('user_id', user.id).then(({ data, error }) => {
            if (!alive) return;
            if (!error && data) setDone(data.map((row) => row.part_id as string));
            setProgressReady(true);
        });
        return () => { alive = false; };
    }, [session?.user]);

    const togglePart = useCallback(async (partId: string) => {
        const user = session?.user;
        if (!user) return;
        const isDone = done.includes(partId);
        setDone((prev) => (isDone ? prev.filter((id) => id !== partId) : [...prev, partId]));
        const query = isDone
            ? supabase.from('progress').delete().eq('user_id', user.id).eq('part_id', partId)
            : supabase.from('progress').upsert({ user_id: user.id, part_id: partId });
        const { error } = await query;
        if (error) setDone((prev) => (isDone ? [...prev, partId] : prev.filter((id) => id !== partId)));
    }, [done, session?.user]);

    const signUp = useCallback(async (name: string, phone: string, password: string, extra?: SignupExtra) => {
        const email = phoneToEmail(phone);
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name: name.trim(),
                    phone: phone.trim(),
                    area: extra?.area?.trim() ?? '',
                    grade: extra?.grade ?? '',
                    avatar_key: extra?.avatar ?? '',
                },
            },
        });
        if (error) throw new Error(translate(error.message));

        // الصورة بترفع كملف في التخزين بعد ما الحساب يتعمل، وبعدها بتتحفظ في البروفايل
        const user = data.user;
        if (!user || !extra?.photo) return;
        try {
            const blob = await (await fetch(extra.photo)).blob();
            const path = `${user.id}/photo.jpg`;
            const up = await supabase.storage.from('avatars').upload(path, blob, {
                upsert: true, contentType: 'image/jpeg', cacheControl: '31536000',
            });
            if (up.error) return;
            const { data: pub } = supabase.storage.from('avatars').getPublicUrl(path);
            const { error: upErr } = await supabase.from('profiles').update({ avatar_url: pub.publicUrl }).eq('id', user.id);
            if (!upErr) await loadProfile(user);
        } catch {
            // لو الرفع فشل، الحساب بيفضل تمام والصورة تتضاف بعدين
        }
    }, [loadProfile]);

    const signIn = useCallback(async (phone: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({ email: phoneToEmail(phone), password });
        if (error) throw new Error(translate(error.message));
    }, []);

    const signOut = useCallback(async () => { await supabase.auth.signOut(); }, []);

    const reloadProfile = useCallback(async () => { await loadProfile(session?.user ?? null); }, [loadProfile, session?.user]);

    const value = useMemo<SessionValue>(() => ({
        ready,
        configured: supabaseReady,
        user: session?.user ?? null,
        profile,
        isAdmin: profile?.role === 'admin',
        done,
        progressReady,
        togglePart,
        signUp,
        signIn,
        signOut,
        reloadProfile,
    }), [ready, session?.user, profile, done, progressReady, togglePart, signUp, signIn, signOut, reloadProfile]);

    return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

function translate(message: string): string {
    if (/Invalid login credentials/i.test(message)) return 'الرقم أو الباسورد غلط.';
    if (/already registered|already been registered/i.test(message)) return 'الرقم ده متسجل قبل كده. جرّب تدخل.';
    if (/Password should be at least/i.test(message)) return 'الباسورد لازم ٦ حروف أو أرقام على الأقل.';
    if (/rate limit|too many/i.test(message)) return 'محاولات كتير. استنى شوية وجرّب تاني.';
    return message;
}
