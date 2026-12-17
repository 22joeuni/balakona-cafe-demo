// الاتصال بـ Supabase. لو الإعدادات فاضية، الموقع بيشتغل بالبيانات المبنية معاه
// (المنيو من data.ts) و الطلبات بتروح واتساب بس.
//
// بعد ما المطعم يعمل مشروع Supabase، حط الـ URL و الـ publishable key هنا،
// و ضيف نفس الـ URL في file.json تحت "origins" عشان الصفحة المستضافة تقدر تكلمه.

export const SUPA = {
    url: 'https://bnzmqkizjbykkrrhldpz.supabase.co',
    key: 'sb_publishable_CQCg1nv6BK5lTBYfc-qSQw_reS4zobF',
};

export const isConfigured = () => Boolean(SUPA.url && SUPA.key);

export type Session = { token: string; email: string };

type Query = Record<string, string>;

const rest = (path: string, query: Query = {}) => {
    const search = new URLSearchParams(query).toString();
    return `${SUPA.url.replace(/\/$/, '')}/rest/v1/${path}${search ? `?${search}` : ''}`;
};

function headers(token?: string, extra: Record<string, string> = {}) {
    return {
        apikey: SUPA.key,
        Authorization: `Bearer ${token || SUPA.key}`,
        'Content-Type': 'application/json',
        ...extra,
    };
}

async function call(url: string, init: RequestInit) {
    const response = await fetch(url, init);
    if (!response.ok) {
        const body = await response.text();
        throw new Error(`${response.status} ${body.slice(0, 180)}`);
    }
    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

// ---------- المنيو (قراءة عامة) ----------
export type DbCategory = { id: string; name: string; note: string; sort_order: number };
export type DbItem = {
    id: string; category_id: string; name: string; description: string; price: number;
    photo: string | null; available: boolean; allergens: string[]; marker: string | null;
    popular_rank: number | null; sort_order: number;
};

export async function loadMenu(): Promise<{ categories: DbCategory[]; items: DbItem[] } | null> {
    if (!isConfigured()) return null;
    try {
        const [categories, items] = await Promise.all([
            call(rest('menu_categories', { select: '*', order: 'sort_order.asc' }), { headers: headers() }),
            call(rest('menu_items', { select: '*', order: 'sort_order.asc' }), { headers: headers() }),
        ]);
        if (!Array.isArray(items) || items.length === 0) return null;
        return { categories, items };
    } catch {
        return null;
    }
}

// ---------- الأوردرات (إضافة عامة) ----------
export type OrderPayload = {
    type: 'dinein' | 'pickup' | 'delivery';
    table_number?: string | null;
    area?: string | null;
    address?: string | null;
    subtotal: number;
    delivery_fee: number;
    total: number;
    notes?: string | null;
    lines: { item_id: string | null; name: string; unit_price: number; quantity: number }[];
};

export async function createOrder(payload: OrderPayload): Promise<boolean> {
    if (!isConfigured()) return false;
    // بنعمل الـ id في المتصفح عشان نقدر نضيف سطور الأوردر من غير ما نقرا الأوردر
    // تاني — الزائر مش مسموح له يقرا orders، و ده بيخلي الإدخال يتم في خطوتين.
    const id = newId();
    try {
        await call(rest('orders'), {
            method: 'POST',
            headers: headers(undefined, { Prefer: 'return=minimal' }),
            body: JSON.stringify({
                id,
                type: payload.type,
                table_number: payload.table_number || null,
                area: payload.area || null,
                address: payload.address || null,
                subtotal: payload.subtotal,
                delivery_fee: payload.delivery_fee,
                total: payload.total,
                notes: payload.notes || null,
            }),
        });
        await call(rest('order_items'), {
            method: 'POST',
            headers: headers(undefined, { Prefer: 'return=minimal' }),
            body: JSON.stringify(payload.lines.map((line) => ({ ...line, order_id: id }))),
        });
        return true;
    } catch {
        return false;
    }
}

function newId(): string {
    const c = typeof crypto !== 'undefined' ? crypto : undefined;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
    const bytes = new Uint8Array(16);
    if (c && typeof c.getRandomValues === 'function') c.getRandomValues(bytes);
    else for (let i = 0; i < 16; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

// ---------- الحجوزات (إضافة عامة) ----------
export async function createReservation(payload: { name: string; phone: string; day: string; time: string; party_size: number }): Promise<boolean> {
    if (!isConfigured()) return false;
    try {
        await call(rest('reservations'), {
            method: 'POST',
            headers: headers(undefined, { Prefer: 'return=minimal' }),
            body: JSON.stringify(payload),
        });
        return true;
    } catch {
        return false;
    }
}

// ---------- الدخول (المحرر) ----------
export async function signIn(email: string, password: string): Promise<Session> {
    const response = await fetch(`${SUPA.url.replace(/\/$/, '')}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: SUPA.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.access_token) {
        throw new Error(body?.error_description || body?.msg || 'الايميل أو الباسورد مش مظبوط');
    }
    return { token: body.access_token, email };
}

// ---------- الإدارة (قراءة و تعديل) ----------
export type AdminOrder = {
    id: string; type: string; table_number: string | null; area: string | null; address: string | null;
    subtotal: number; delivery_fee: number; total: number; notes: string | null; status: string; created_at: string;
    order_items?: { name: string; quantity: number; unit_price: number }[];
};

export type AdminReservation = {
    id: string; name: string; phone: string; day: string; time: string; party_size: number; status: string; created_at: string;
};

export const listOrders = (token: string): Promise<AdminOrder[]> =>
    call(rest('orders', { select: '*,order_items(name,quantity,unit_price)', order: 'created_at.desc', limit: '60' }), { headers: headers(token) });

export const setOrderStatus = (token: string, id: string, status: string) =>
    call(rest('orders', { id: `eq.${id}` }), { method: 'PATCH', headers: headers(token, { Prefer: 'return=minimal' }), body: JSON.stringify({ status }) });

export const listReservations = (token: string): Promise<AdminReservation[]> =>
    call(rest('reservations', { select: '*', order: 'day.desc,time.desc', limit: '60' }), { headers: headers(token) });

export const setReservationStatus = (token: string, id: string, status: string) =>
    call(rest('reservations', { id: `eq.${id}` }), { method: 'PATCH', headers: headers(token, { Prefer: 'return=minimal' }), body: JSON.stringify({ status }) });

export const updateItem = (token: string, id: string, patch: Partial<Pick<DbItem, 'name' | 'description' | 'price' | 'available'>>) =>
    call(rest('menu_items', { id: `eq.${id}` }), { method: 'PATCH', headers: headers(token, { Prefer: 'return=minimal' }), body: JSON.stringify(patch) });

export async function ping(): Promise<{ ok: boolean; detail: string }> {
    if (!isConfigured()) return { ok: false, detail: 'مفيش مشروع متظبط' };
    try {
        const response = await fetch(rest('menu_categories', { select: 'id', limit: '1' }), { headers: headers() });
        return { ok: response.ok, detail: `${response.status}` };
    } catch (error) {
        return { ok: false, detail: String(error).slice(0, 120) };
    }
}
