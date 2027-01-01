import { createClient } from '@supabase/supabase-js';

type Req = { method?: string; headers: Record<string, string | string[] | undefined>; body?: unknown };
type Res = { status: (code: number) => { json: (body: unknown) => void } };

const url = process.env.SUPABASE_URL ?? '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

export default async function handler(req: Req, res: Res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
    if (!url || !serviceKey) return res.status(500).json({ error: 'السيرفر مش متظبط' });

    const raw = req.headers['authorization'] ?? req.headers['Authorization'];
    const header = Array.isArray(raw) ? raw[0] : raw;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'محتاج تسجيل دخول' });

    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

    const { data: userData, error: userError } = await admin.auth.getUser(token);
    if (userError || !userData.user) return res.status(401).json({ error: 'الجلسة انتهت، ادخل تاني' });

    const { data: me } = await admin.from('profiles').select('role').eq('id', userData.user.id).maybeSingle();
    if (me?.role !== 'admin') return res.status(403).json({ error: 'الصفحة دي للمشرف بس' });

    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as { action?: string; userId?: string; password?: string };
    const action = body?.action;

    if (action === 'list') {
        const [{ data: profiles, error: profilesError }, { data: progress }, { data: answers }] = await Promise.all([
            admin.from('profiles').select('id,name,phone,role,created_at').order('created_at', { ascending: true }),
            admin.from('progress').select('user_id,part_id'),
            admin.from('answers').select('user_id,week,qid,type,value,created_at').order('created_at', { ascending: false }),
        ]);
        if (profilesError) return res.status(500).json({ error: profilesError.message });

        const counts = new Map<string, number>();
        for (const row of progress ?? []) counts.set(row.user_id as string, (counts.get(row.user_id as string) ?? 0) + 1);

        const byUser = new Map<string, unknown[]>();
        for (const row of answers ?? []) {
            const list = byUser.get(row.user_id as string) ?? [];
            list.push({ week: row.week, qid: row.qid, type: row.type, value: row.value, created_at: row.created_at });
            byUser.set(row.user_id as string, list);
        }

        const students = (profiles ?? []).map((profile) => ({
            id: profile.id,
            name: profile.name,
            phone: profile.phone,
            role: profile.role,
            done: counts.get(profile.id as string) ?? 0,
            answers: byUser.get(profile.id as string) ?? [],
        }));
        return res.status(200).json({ students });
    }

    if (action === 'reset-password') {
        const userId = body?.userId;
        const password = body?.password ?? '';
        if (!userId || password.length < 6) return res.status(400).json({ error: 'بيانات ناقصة' });
        const { error } = await admin.auth.admin.updateUserById(userId, { password });
        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'طلب غير معروف' });
}
