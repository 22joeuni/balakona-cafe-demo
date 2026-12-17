import React, { useCallback, useEffect, useState } from 'react';
import { Link } from '@instinct/files';
import {
    isConfigured, listOrders, listReservations, ping, setOrderStatus, setReservationStatus, signIn,
    updateItem, type AdminOrder, type AdminReservation, type Session,
} from './db';
import { CATEGORIES, money } from './data';
import { useMenu } from './useMenu';

const ORDER_STATUS: { value: string; label: string }[] = [
    { value: 'new', label: 'جديد' },
    { value: 'preparing', label: 'بيتجهز' },
    { value: 'done', label: 'خلص' },
    { value: 'cancelled', label: 'ملغي' },
];

const RES_STATUS: { value: string; label: string }[] = [
    { value: 'new', label: 'جديد' },
    { value: 'confirmed', label: 'متأكد' },
    { value: 'seated', label: 'قاعد' },
    { value: 'cancelled', label: 'ملغي' },
];

const typeLabel = (type: string) => (type === 'dinein' ? 'في المطعم' : type === 'pickup' ? 'استلام' : 'توصيل');

function when(iso: string) {
    const date = new Date(iso);
    return date.toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function AdminPage() {
    const [session, setSession] = useState<Session | null>(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [tab, setTab] = useState<'orders' | 'reservations' | 'menu'>('orders');
    const [orders, setOrders] = useState<AdminOrder[]>([]);
    const [reservations, setReservations] = useState<AdminReservation[]>([]);
    const [note, setNote] = useState('');
    const menu = useMenu();

    const refresh = useCallback(async (current: Session) => {
        setBusy(true);
        setError('');
        try {
            const [nextOrders, nextRes] = await Promise.all([listOrders(current.token), listReservations(current.token)]);
            setOrders(nextOrders ?? []);
            setReservations(nextRes ?? []);
            setNote(`آخر تحديث ${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`);
        } catch (problem) {
            setError(String(problem).slice(0, 160));
        } finally {
            setBusy(false);
        }
    }, []);

    useEffect(() => {
        if (session) void refresh(session);
    }, [session, refresh]);

    if (!isConfigured()) {
        return <div className="bk-root bk-admin">
            <div className="bk-admin-bar">
                <div>
                    <p className="bk-kicker">لوحة المطعم</p>
                    <h1 className="bk-admin-title">محتاجة مشروع Supabase</h1>
                </div>
                <Link className="bk-btn bk-btn-outline bk-btn-sm" to="/">رجوع للموقع</Link>
            </div>
            <div className="bk-admin-setup">
                <p>لوحة الإدارة بتشتغل على مشروع Supabase خاص بالمطعم. لحد ما المشروع يتربط، الموقع شغال عادي بمنيو مدمج مع الصفحة و الطلبات بتروح واتساب بس.</p>
                <ol>
                    <li>اعمل مشروع جديد على Supabase و استنى الداتابيز تجهز.</li>
                    <li>افتح SQL Editor و شغّل ملف <bdi dir="ltr">supabase/schema.sql</bdi> اللي في مجلد المشروع.</li>
                    <li>من Authentication → Users اعمل مستخدم للكاشير بالايميل و الباسورد، و بعدها شغّل السطر اللي في آخر ملف السكيما عشان تضيفه كمحرر.</li>
                    <li>ابعتلنا Project URL و الـ publishable (anon) key.</li>
                </ol>
                <p className="bk-hint">بعد كده بنحط الاتنين في <bdi dir="ltr">src/db.ts</bdi> و نضيف الدومين في <bdi dir="ltr">file.json</bdi> تحت origins، و الصفحة بتبدأ تقرا من الداتابيز.</p>
            </div>
        </div>;
    }

    if (!session) {
        return <div className="bk-root bk-admin">
            <div className="bk-admin-bar">
                <div>
                    <p className="bk-kicker">لوحة المطعم</p>
                    <h1 className="bk-admin-title">دخول الفريق</h1>
                </div>
                <Link className="bk-btn bk-btn-outline bk-btn-sm" to="/">رجوع للموقع</Link>
            </div>
            <form className="bk-admin-login" onSubmit={(event) => {
                event.preventDefault();
                setBusy(true);
                setError('');
                signIn(email.trim(), password)
                    .then((next) => { setSession(next); setPassword(''); })
                    .catch((problem) => setError(String(problem).slice(0, 160)))
                    .finally(() => setBusy(false));
            }}>
                <label className="bk-field">
                    <span>الايميل</span>
                    <input value={email} onChange={(event) => setEmail(event.target.value)} inputMode="email" dir="ltr" autoComplete="username" />
                </label>
                <label className="bk-field">
                    <span>الباسورد</span>
                    <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} dir="ltr" autoComplete="current-password" />
                </label>
                {error && <p className="bk-warn">{error}</p>}
                <button type="submit" className="bk-btn bk-btn-primary" disabled={busy || !email || !password}>{busy ? 'بيدخل…' : 'دخول'}</button>
                <p className="bk-hint">الدخول للمحررين بس. الزوار مش بيعملوا حساب.</p>
            </form>
        </div>;
    }

    const newOrders = orders.filter((order) => order.status === 'new').length;

    return <div className="bk-root bk-admin">
        <div className="bk-admin-bar">
            <div>
                <p className="bk-kicker">لوحة المطعم</p>
                <h1 className="bk-admin-title">الطلبات و الحجوزات</h1>
                <p className="bk-hint">{note || '—'}{newOrders ? ` · ${newOrders} طلب جديد` : ''}</p>
            </div>
            <div className="bk-admin-actions">
                <button type="button" className="bk-btn bk-btn-outline bk-btn-sm" onClick={() => void refresh(session)} disabled={busy}>{busy ? 'بيحدث…' : 'تحديث'}</button>
                <button type="button" className="bk-btn bk-btn-quiet" onClick={() => setSession(null)}>خروج</button>
            </div>
        </div>

        <div className="bk-seg bk-seg-3 bk-admin-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'orders'} className={`bk-seg-btn ${tab === 'orders' ? 'is-on' : ''}`} onClick={() => setTab('orders')}>طلبات ({orders.length})</button>
            <button type="button" role="tab" aria-selected={tab === 'reservations'} className={`bk-seg-btn ${tab === 'reservations' ? 'is-on' : ''}`} onClick={() => setTab('reservations')}>حجوزات ({reservations.length})</button>
            <button type="button" role="tab" aria-selected={tab === 'menu'} className={`bk-seg-btn ${tab === 'menu' ? 'is-on' : ''}`} onClick={() => setTab('menu')}>المنيو</button>
        </div>

        {error && <p className="bk-warn">{error}</p>}

        {tab === 'orders' && <div className="bk-admin-list">
            {orders.length === 0 && <p className="bk-hint">مفيش طلبات لسه. الطلبات اللي بتتبعت من الموقع بتظهر هنا.</p>}
            {orders.map((order) => <article key={order.id} className={`bk-card is-${order.status}`}>
                <div className="bk-card-head">
                    <span className={`bk-status is-${order.status}`}>{ORDER_STATUS.find((s) => s.value === order.status)?.label ?? order.status}</span>
                    <span className="bk-card-type">{typeLabel(order.type)}</span>
                    <span className="bk-card-when">{when(order.created_at)}</span>
                </div>
                <p className="bk-card-where">
                    {order.type === 'dinein' && `ترابيزة ${order.table_number ?? '—'}`}
                    {order.type === 'pickup' && 'استلام من الفرع'}
                    {order.type === 'delivery' && `${order.area ?? '—'} — ${order.address ?? '—'}`}
                </p>
                <ul className="bk-card-lines">
                    {(order.order_items ?? []).map((line, index) => <li key={index}><span>{line.quantity} × {line.name}</span><span>{money(line.unit_price * line.quantity)}</span></li>)}
                </ul>
                {order.notes && <p className="bk-card-note">ملاحظات: {order.notes}</p>}
                <div className="bk-card-foot">
                    <span className="bk-card-total">{money(order.total)}{order.delivery_fee ? ` (توصيل ${order.delivery_fee})` : ''}</span>
                    <div className="bk-card-btns">
                        {ORDER_STATUS.filter((status) => status.value !== order.status).map((status) => <button key={status.value} type="button" className="bk-btn bk-btn-outline bk-btn-sm" onClick={() => {
                            setOrderStatus(session.token, order.id, status.value)
                                .then(() => setOrders((current) => current.map((row) => (row.id === order.id ? { ...row, status: status.value } : row))))
                                .catch((problem) => setError(String(problem).slice(0, 160)));
                        }}>{status.label}</button>)}
                    </div>
                </div>
            </article>)}
        </div>}

        {tab === 'reservations' && <div className="bk-admin-list">
            {reservations.length === 0 && <p className="bk-hint">مفيش حجوزات لسه.</p>}
            {reservations.map((reservation) => <article key={reservation.id} className={`bk-card is-${reservation.status}`}>
                <div className="bk-card-head">
                    <span className={`bk-status is-${reservation.status}`}>{RES_STATUS.find((s) => s.value === reservation.status)?.label ?? reservation.status}</span>
                    <span className="bk-card-type">{reservation.day} · {reservation.time?.slice(0, 5)}</span>
                    <span className="bk-card-when">{reservation.party_size} أفراد</span>
                </div>
                <p className="bk-card-where">{reservation.name}</p>
                <div className="bk-card-foot">
                    <a className="bk-btn bk-btn-outline bk-btn-sm" href={`tel:${reservation.phone.replace(/\s/g, '')}`} dir="ltr">{reservation.phone}</a>
                    <div className="bk-card-btns">
                        {RES_STATUS.filter((status) => status.value !== reservation.status).map((status) => <button key={status.value} type="button" className="bk-btn bk-btn-outline bk-btn-sm" onClick={() => {
                            setReservationStatus(session.token, reservation.id, status.value)
                                .then(() => setReservations((current) => current.map((row) => (row.id === reservation.id ? { ...row, status: status.value } : row))))
                                .catch((problem) => setError(String(problem).slice(0, 160)));
                        }}>{status.label}</button>)}
                    </div>
                </div>
            </article>)}
        </div>}

        {tab === 'menu' && <div className="bk-admin-list">
            {CATEGORIES.map((category) => {
                const items = menu.dishes.filter((dish) => dish.cat === category.id);
                if (!items.length) return null;
                return <div key={category.id} className="bk-admin-group">
                    <h2 className="bk-admin-group-title">{category.name} <span>{items.length}</span></h2>
                    {items.map((dish) => <MenuRow key={dish.id} dish={dish} token={session.token} onError={setError} />)}
                </div>;
            })}
        </div>}
    </div>;
}

function MenuRow({ dish, token, onError }: { dish: { id: string; name: string; desc: string; price: number }; token: string; onError: (message: string) => void }) {
    const [name, setName] = useState(dish.name);
    const [desc, setDesc] = useState(dish.desc);
    const [price, setPrice] = useState(String(dish.price));
    const [available, setAvailable] = useState(true);
    const [saved, setSaved] = useState('');

    const dirty = name !== dish.name || desc !== dish.desc || Number(price) !== dish.price;

    return <div className={`bk-mrow ${available ? '' : 'is-off'}`}>
        <div className="bk-mrow-top">
            <input className="bk-mrow-name" value={name} onChange={(event) => setName(event.target.value)} aria-label="اسم الصنف" />
            <input className="bk-mrow-price" value={price} onChange={(event) => setPrice(event.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" aria-label="السعر" dir="ltr" />
            <button type="button" className={`bk-toggle ${available ? 'is-on' : ''}`} aria-pressed={available} onClick={() => {
                const next = !available;
                setAvailable(next);
                updateItem(token, dish.id, { available: next }).catch((problem) => onError(String(problem).slice(0, 160)));
            }}>{available ? 'متاح' : 'مقفول'}</button>
        </div>
        <textarea className="bk-mrow-desc" value={desc} onChange={(event) => setDesc(event.target.value)} rows={1} aria-label="الوصف" />
        <div className="bk-mrow-foot">
            <button type="button" className="bk-btn bk-btn-primary bk-btn-sm" disabled={!dirty} onClick={() => {
                updateItem(token, dish.id, { name: name.trim(), description: desc.trim(), price: Number(price) })
                    .then(() => setSaved('اتحفظ'))
                    .catch((problem) => onError(String(problem).slice(0, 160)));
            }}>احفظ</button>
            <span className="bk-hint">{saved}</span>
        </div>
    </div>;
}
