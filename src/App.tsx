import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Closing, FileCard, Link, Route, Routes, useLocalState } from '@instinct/files';
import { AREAS, OUTSIDE_CAIRO, SHOP, deliveryFee, money, photos } from './data';
import { CartSheet, cartCount, cartSubtotal, resolveCart, type CartItem, type Service } from './Cart';
import { Menu, Offers, Popular, SectionHead, TableQr, Visit } from './Sections';
import { Booking } from './Booking';
import { AdminPage } from './Admin';

function cairoClock() {
    const format = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false,
    });
    const parts = format.formatToParts(new Date());
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '0';
    const weekday = get('weekday');
    const minutes = Number(get('hour')) * 60 + Number(get('minute'));
    const friday = weekday === 'Fri';
    const openAt = friday ? 9 * 60 : 8 * 60;
    const closeAt = friday ? 26 * 60 : 25 * 60;
    const now = minutes < openAt ? minutes + 24 * 60 : minutes;
    const isOpen = now >= openAt && now < closeAt;
    return { isOpen, closesAt: friday ? '٢:٠٠ ص' : '١:٠٠ ص', opensAt: friday ? '٩:٠٠ ص' : '٨:٠٠ ص' };
}

function PublicPage() {
    const [items, setItems] = useState<CartItem[]>([]);
    const [open, setOpen] = useState(false);
    const [service, setService, serviceSaved] = useLocalState<Service>('bk.service.v2', 'dinein');
    const [table, setTable, tableSaved] = useLocalState('bk.table.v2', '');
    const [area, setArea, areaSaved] = useLocalState('bk.area.v1', '');
    const [address, setAddress, addressSaved] = useLocalState('bk.address.v1', '');
    const [fromQr, setFromQr] = useState(false);
    const [clock, setClock] = useState(cairoClock);

    useEffect(() => {
        const timer = window.setInterval(() => setClock(cairoClock()), 60000);
        return () => window.clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!tableSaved.ready) return;
        const param = new URLSearchParams(window.location.search).get('table');
        if (!param) return;
        const value = param.replace(/[^\d]/g, '').slice(0, 2);
        if (!value) return;
        setService('dinein');
        if (value !== table) setTable(value);
        setFromQr(true);
    }, [tableSaved.ready, serviceSaved.ready]);

    const entries = useMemo(() => resolveCart(items), [items]);
    const count = cartCount(entries);
    const subtotal = cartSubtotal(entries);
    const fee = service === 'delivery' ? deliveryFee(area) : 0;
    const total = subtotal + fee;
    const outsideCairo = useMemo(() => OUTSIDE_CAIRO.some((place) => address.includes(place)), [address]);
    const areaName = AREAS.find((item) => item.id === area)?.name ?? '';

    const qtyOf = useCallback((id: string) => items.find((item) => item.id === id)?.qty ?? 0, [items]);

    const add = useCallback((id: string) => {
        setItems((current) => {
            const found = current.find((item) => item.id === id);
            if (found) return current.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item));
            return [...current, { id, qty: 1 }];
        });
    }, []);

    const setQty = useCallback((id: string, qty: number) => {
        setItems((current) => (qty <= 0 ? current.filter((item) => item.id !== id) : current.map((item) => (item.id === id ? { ...item, qty } : item))));
    }, []);

    const scrollTo = (id: string) => {
        const node = document.getElementById(id);
        if (node) node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const serviceLabel = service === 'dinein'
        ? (table ? `ترابيزة ${table}` : 'تناول في المطعم')
        : service === 'pickup'
            ? 'استلام من الفرع'
            : (areaName ? `توصيل · ${areaName}` : 'توصيل في القاهرة');

    return <>
        <div className="bk-root">
            <header className="bk-hero">
                <picture>
                    <source media="(min-width: 768px)" srcSet={photos.heroWide} />
                    <img className="bk-hero-img" src={photos.hero} alt="طبق كشري بلدي على ترابيزة خشب و حواليه أطباق صغيرة" />
                </picture>
                <div className="bk-hero-shade" aria-hidden="true" />
                <div className="bk-hero-top">
                    <span className={`bk-open ${clock.isOpen ? 'is-open' : 'is-closed'}`}>
                        <span className="bk-dot" aria-hidden="true" />
                        {clock.isOpen ? `مفتوح دلوقتي · يقفل ${clock.closesAt}` : `مقفول · يفتح ${clock.opensAt}`}
                    </span>
                    <button type="button" className="bk-cartpill" onClick={() => setOpen(true)}>
                        السلة
                        {count > 0 && <span className="bk-cartpill-n">{count}</span>}
                    </button>
                </div>
                <div className="bk-hero-text">
                    <p className="bk-latin">{SHOP.latin}</p>
                    <h1>بلكونة</h1>
                    <p className="bk-tag">{SHOP.tagline}</p>
                    <p className="bk-hero-addr">{SHOP.address}</p>
                </div>
            </header>

            <div className="bk-actions">
                <button type="button" className="bk-btn bk-btn-primary bk-actions-main" onClick={() => scrollTo('order')}>اطلب من ترابيزتك</button>
                <button type="button" className="bk-btn bk-btn-outline" onClick={() => scrollTo('menu')}>شوف المنيو</button>
                <button type="button" className="bk-btn bk-btn-outline" onClick={() => scrollTo('booking')}>احجز ترابيزة</button>
            </div>

            <section className="bk-service" id="order">
                <SectionHead label="اطلب من مكانك" title="انت قاعد معانا، هتيجي تستلم، ولا نوصلك؟" />
                <div className="bk-service-body">
                {fromQr && table && <p className="bk-qr-banner">جاي من كود الترابيزة — سجلنا ترابيزة {table} و انت مش محتاج تكتبها.</p>}
                <div className="bk-seg bk-seg-3" role="group" aria-label="نوع الطلب">
                    <button type="button" className={`bk-seg-btn ${service === 'dinein' ? 'is-on' : ''}`} aria-pressed={service === 'dinein'} onClick={() => setService('dinein')}>في المطعم</button>
                    <button type="button" className={`bk-seg-btn ${service === 'pickup' ? 'is-on' : ''}`} aria-pressed={service === 'pickup'} onClick={() => setService('pickup')}>استلام</button>
                    <button type="button" className={`bk-seg-btn ${service === 'delivery' ? 'is-on' : ''}`} aria-pressed={service === 'delivery'} onClick={() => setService('delivery')}>توصيل</button>
                </div>

                {service === 'dinein' && <div className="bk-table">
                    <label className="bk-field">
                        <span>رقم الترابيزة</span>
                        <input value={table} onChange={(event) => setTable(event.target.value.replace(/[^\d]/g, '').slice(0, 2))} inputMode="numeric" placeholder="٤" dir="ltr" />
                    </label>
                    <div className="bk-chips is-grid" aria-label="اختيار سريع لرقم الترابيزة">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <button key={n} type="button" className={`bk-chip ${table === String(n) ? 'is-on' : ''}`} onClick={() => setTable(String(n))}>{n}</button>)}
                    </div>
                    <p className="bk-hint">الرقم مطبوع على استاند الترابيزة. لو مش لاقيه، نادي على أي حد من الفريق.</p>
                </div>}

                {service === 'pickup' && <div className="bk-pickup">
                    <p>الاستلام من الكاشير على ٩ شارع شريف. بنجهز الأوردر في ١٥–٢٠ دقيقة و بنكلمك لما يبقى جاهز.</p>
                    <p className="bk-hint">الدفع عند الاستلام، كاش أو إنستاباي.</p>
                </div>}

                {service === 'delivery' && <div className="bk-delivery">
                    <p className="bk-delivery-note">التوصيل في القاهرة بس، و الرسوم بتتحدد حسب المنطقة.</p>
                    <div className="bk-chips is-grid is-areas">
                        {AREAS.map((item) => <button key={item.id} type="button" className={`bk-area ${area === item.id ? 'is-on' : ''}`} onClick={() => setArea(item.id)}>
                            <span>{item.name}</span>
                            <span className="bk-area-fee">{item.fee} ج.م</span>
                        </button>)}
                    </div>
                    <label className="bk-field">
                        <span>العنوان بالتفصيل</span>
                        <input value={address} onChange={(event) => setAddress(event.target.value.slice(0, 120))} placeholder="مثال: ١٢ شارع طلعت حرب، الدور الثالث، شقة ٥" />
                    </label>
                    {outsideCairo
                        ? <p className="bk-warn">التوصيل في القاهرة بس. العنوان اللي كتبته برة القاهرة، فمش هنقدر نوصله. لو انت في القاهرة، اكتب اسم المنطقة و الشارع.</p>
                        : <p className="bk-hint">{area ? `رسوم التوصيل لـ ${areaName}: ${deliveryFee(area)} ج.م` : 'اختار المنطقة عشان نحسب رسوم التوصيل.'}</p>}
                </div>}

                <div className="bk-service-foot">
                    <button type="button" className="bk-btn bk-btn-primary" onClick={() => setOpen(true)}>
                        {count > 0 ? `راجع الطلب · ${money(total)}` : 'افتح السلة'}
                    </button>
                    <span className="bk-hint">{serviceLabel}</span>
                </div>
                </div>
            </section>

            <Popular onAdd={add} qtyOf={qtyOf} />
            <Offers onAdd={add} qtyOf={qtyOf} />
            <Menu onAdd={add} qtyOf={qtyOf} />

            <div className="bk-cartbar">
                <div>
                    <p className="bk-cartbar-count">{count > 0 ? `${count} صنف · ${money(total)}` : 'السلة فاضية'}</p>
                    <p className="bk-hint">{serviceLabel}{service === 'delivery' && fee > 0 ? ` · شامل ${fee} ج.م توصيل` : ''}</p>
                </div>
                <button type="button" className="bk-btn bk-btn-primary" onClick={() => setOpen(true)}>راجع الطلب</button>
            </div>

            <Booking />
            <TableQr table={table} onPick={(value) => { setTable(value); setService('dinein'); }} />
            <Visit />

            <footer className="bk-footer">
                <p className="bk-latin">BALKONA</p>
                <p>بلكونة — كافيه و مطعم مصري. {SHOP.address}</p>
                <Link className="bk-admin-link" to="/admin">لوحة المطعم</Link>
                <p className="bk-hint">الموقع ده نموذج تجريبي لصفحة منيو و أوردرات لمطعم مصري. الأطباق و الأسعار حقيقية الطابع، و أرقام التليفون و الواتساب بتتغير في سطر واحد.</p>
            </footer>
        </div>

        <CartSheet
            open={open}
            onClose={() => setOpen(false)}
            entries={entries}
            service={service}
            onService={setService}
            table={table}
            onTable={setTable}
            area={area}
            onArea={setArea}
            address={address}
            onAddress={setAddress}
            outsideCairo={outsideCairo}
            onQty={setQty}
            onClear={() => setItems([])}
            onBrowse={() => scrollTo('menu')}
        />
        <Closing>الأسعار بالجنيه المصري و شاملة الضريبة. رسوم التوصيل بتتحدد حسب المنطقة و بتظهر في الإجمالي قبل الإرسال. الأوردر و الحجز بيتبعتوا على واتساب المطعم و مش بيتدفعوا على الصفحة.</Closing>
    </>;
}



export function App() {
    return <FileCard lang="ar" dir="rtl">
        <Routes>
            <Route path="/" element={<PublicPage />} />
            <Route path="/admin" element={<AdminPage />} />
        </Routes>
    </FileCard>;
}
