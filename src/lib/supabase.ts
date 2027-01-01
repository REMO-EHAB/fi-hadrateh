import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseReady = Boolean(url && anon);

export const supabase = createClient(url ?? 'http://localhost', anon ?? 'anon', {
    auth: { persistSession: true, autoRefreshToken: true },
});

/* The contest signs people in with a phone number and a password.
   Supabase's password auth is keyed by email, so the phone maps to a stable
   internal address the student never sees. */
export function phoneToEmail(raw: string): string {
    return `${normalizePhone(raw)}@phone.fi-hadrateh.app`;
}

export function normalizePhone(raw: string): string {
    const digits = raw
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace(/\D/g, '');
    if (digits.startsWith('0020')) return digits.slice(2);
    if (digits.startsWith('20')) return digits;
    if (digits.startsWith('0')) return `20${digits.slice(1)}`;
    if (digits.length === 10 && digits.startsWith('1')) return `20${digits}`;
    return digits;
}
