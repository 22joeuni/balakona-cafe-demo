import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CloseButton, CopyButton } from '@instinct/files';
import { AREAS, DISHES, OFFERS, SHOP, deliveryFee, money, type Dish } from './data';
import { createOrder } from './db';

export type CartItem = { id: string; qty: number };
export type Service = 'dinein' | 'pickup' | 'delivery';

export type CartEntry = {
    id: string;
    name: string;
    price: number;
    qty: number;
    isOffer: boolean;
};

export function resolveCart(items: CartItem[]): CartEntry[] {
    return items.flatMap((item) => {
        const dish: Dish | undefined = DISHES.find((d) => d.id === item.id);
        if (dish) return [{ id: dish.id, name: dish.name, price: dish.price, qty: item.qty, isOffer: false }];
        const offer = OFFERS.find((o) => o.id === item.id);
        if (offer) return [{ id: offer.id, name: offer.title, price: offer.price, qty: item.qty, isOffer: true }];
        return [];
    });
}

export const cartSubtotal = (entries: CartEntry[]) => entries.reduce((sum, entry) => sum + entry.price * entry.qty, 0);
export const cartCount = (entries: CartEntry[]) => entries.reduce((sum, entry) => sum + entry.qty, 0);

export function orderMessage(
    entries: CartEntry[], service: Service, table: string, notes: string, area: string, address: string,
) {
    const lines: string[] = ['*طلب جديد — بلكونة*'];
    const kind = service === 'dinein' ? 'تناول في المطعم' : service === 'pickup' ? 'استلام من الفرع' : 'توصيل';
    lines.push(`نوع الطلب: ${kind}`);
    if (service === 'dinein') lines.push(`رقم الترابيزة: ${table || '—'}`);
    if (service === 'pickup') lines.push('الاستلام من: ٩ شارع شريف، وسط البلد');
    if (service === 'delivery') {
        const chosen = AREAS.find((item) => item.id === area);
        lines.push(`المنطقة: ${chosen ? chosen.name : '—'}`);
        lines.push(`العنوان: ${address.trim() || '—'}`);
    }
    lines.push('————————');
    entries.forEach((entry) => {
        lines.push(`• ${entry.qty} × ${entry.name} — ${money(entry.price * entry.qty)}`);
    });
    lines.push('————————');
    const subtotal = cartSubtotal(entries);
    const fee = service === 'delivery' ? deliveryFee(area) : 0;
    if (service === 'delivery') {
        lines.push(`المجموع الفرعي: ${money(subtotal)}`);
        lines.push(`رسوم التوصيل: ${money(fee)}`);
        lines.push(`الإجمالي: ${money(subtotal + fee)}`);
    } else {
        lines.push(`الإجمالي: ${money(subtotal)}`);
    }
    if (notes.trim()) lines.push(`ملاحظات: ${notes.trim()}`);
    lines.push('');
    lines.push('الطلب جاي من صفحة المنيو على الموبايل.');
    return lines.join('\n');
}

type Props = {
    open: boolean;
    onClose: () => void;
    entries: CartEntry[];
    service: Service;
    onService: (service: Service) => void;
    table: string;
    onTable: (table: string) => void;
    area: string;
    onArea: (area: string) => void;
    address: string;
    onAddress: (address: string) => void;
    outsideCairo: boolean;
    onQty: (id: string, qty: number) => void;
    onClear: () => void;
    onBrowse: () => void;
};

export function CartSheet(props: Props) {
    const { open, onClose, entries, service, onService, table, onTable, area, onArea, address, onAddress, outsideCairo, onQty, onClear, onBrowse } = props;
    const ref = useRef<HTMLDialogElement>(null);
    const [notes, setNotes] = useState('');

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) {
            dialog.showModal();
            requestAnimationFrame(() => dialog.scrollIntoView({ block: 'center' }));
        }
        if (!open && dialog.open) dialog.close();
    }, [open]);

    const subtotal = cartSubtotal(entries);
    const fee = service === 'delivery' ? deliveryFee(area) : 0;
    const count = cartCount(entries);
    const text = orderMessage(entries, service, table, notes, area, address);
    const href = useMemo(() => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`, [text]);

    const persist = () => {
        void createOrder({
            type: service,
            table_number: service === 'dinein' ? table : null,
            area: service === 'delivery' ? (AREAS.find((item) => item.id === area)?.name ?? null) : null,
            address: service === 'delivery' ? address : null,
            subtotal,
            delivery_fee: fee,
            total: subtotal + fee,
            notes: notes.trim() || null,
            lines: entries.map((entry) => ({ item_id: entry.isOffer ? null : entry.id, name: entry.name, unit_price: entry.price, quantity: entry.qty })),
        });
    };

    const ready = count > 0
        && (service === 'dinein' ? table.trim().length > 0 : true)
        && (service === 'delivery' ? (area.length > 0 && address.trim().length > 3 && !outsideCairo) : true);

    return (
        <dialog ref={ref} className="bk-root bk-sheet" aria-labelledby="bk-sheet-title" onClose={onClose} onClick={(event) => {
            if (event.target === ref.current) onClose();
        }}>
            <div className="bk-sheet-inner">
                <div className="bk-sheet-head">
                    <div>
                        <p className="bk-kicker">الطلب</p>
                        <h2 id="bk-sheet-title">{count > 0 ? `${count} صنف في السلة` : 'السلة فاضية'}</h2>
                    </div>
                    <CloseButton label="اقفل السلة" onClick={onClose} />
                </div>

                <div className="bk-seg bk-seg-3" role="group" aria-label="نوع الطلب">
                    <button type="button" className={`bk-seg-btn ${service === 'dinein' ? 'is-on' : ''}`} aria-pressed={service === 'dinein'} onClick={() => onService('dinein')}>في المطعم</button>
                    <button type="button" className={`bk-seg-btn ${service === 'pickup' ? 'is-on' : ''}`} aria-pressed={service === 'pickup'} onClick={() => onService('pickup')}>استلام</button>
                    <button type="button" className={`bk-seg-btn ${service === 'delivery' ? 'is-on' : ''}`} aria-pressed={service === 'delivery'} onClick={() => onService('delivery')}>توصيل</button>
                </div>

                {service === 'dinein' && (
                    <label className="bk-field">
                        <span>رقم الترابيزة</span>
                        <input value={table} onChange={(event) => onTable(event.target.value.replace(/[^\d]/g, '').slice(0, 2))} inputMode="numeric" placeholder="٤" dir="ltr" />
                    </label>
                )}

                {service === 'pickup' && <p className="bk-hint">هتيجي تستلم من الكاشير في ٩ شارع شريف. بنجهز الأوردر في ١٥–٢٠ دقيقة.</p>}

                {service === 'delivery' && (
                    <div className="bk-delivery">
                        <p className="bk-delivery-note">التوصيل في القاهرة بس، رسوم حسب المنطقة.</p>
                        <div className="bk-chips is-grid is-areas">
                            {AREAS.map((item) => <button key={item.id} type="button" className={`bk-area ${area === item.id ? 'is-on' : ''}`} onClick={() => onArea(item.id)}>
                                <span>{item.name}</span>
                                <span className="bk-area-fee">{item.fee} ج.م</span>
                            </button>)}
                        </div>
                        <label className="bk-field">
                            <span>العنوان بالتفصيل</span>
                            <input value={address} onChange={(event) => onAddress(event.target.value.slice(0, 120))} placeholder="مثال: ١٢ شارع طلعت حرب، الدور الثالث، شقة ٥" />
                        </label>
                        {outsideCairo && <p className="bk-warn">التوصيل في القاهرة بس. العنوان اللي كتبته برة القاهرة، فمش هنقدر نوصله. لو انت في القاهرة، اكتب اسم المنطقة و الشارع.</p>}
                        {!outsideCairo && area && <p className="bk-hint">رسوم التوصيل لـ {AREAS.find((item) => item.id === area)?.name}: {deliveryFee(area)} ج.م</p>}
                    </div>
                )}

                {count === 0 ? (
                    <div className="bk-empty">
                        <p>لسه مضفتش حاجة. المنيو قدامك على طول، و تقدر تختار من الأكثر طلباً أو من العروض.</p>
                        <button type="button" className="bk-btn bk-btn-primary" onClick={() => { onClose(); onBrowse(); }}>روح للمنيو</button>
                    </div>
                ) : (
                    <>
                        <ul className="bk-lines">
                            {entries.map((entry) => (
                                <li key={entry.id} className="bk-line">
                                    <div className="bk-line-main">
                                        <span className="bk-line-name">{entry.name}</span>
                                        <span className="bk-line-price">{money(entry.price * entry.qty)}</span>
                                    </div>
                                    <div className="bk-line-ctl">
                                        <button type="button" className="bk-step" aria-label={`قلل ${entry.name}`} onClick={() => onQty(entry.id, entry.qty - 1)}>−</button>
                                        <span className="bk-qty" aria-live="polite">{entry.qty}</span>
                                        <button type="button" className="bk-step" aria-label={`زود ${entry.name}`} onClick={() => onQty(entry.id, entry.qty + 1)}>+</button>
                                        <span className="bk-unit">{money(entry.price)} للحبة</span>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <label className="bk-field">
                            <span>ملاحظات للمطبخ (اختياري)</span>
                            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} placeholder="مثال: بدون شطة، الطلب يستلم على مرتين" />
                        </label>

                        <div className="bk-totals">
                            <div className="bk-total-row"><span>المجموع</span><span>{money(subtotal)}</span></div>
                            {service === 'delivery' && <div className="bk-total-row"><span>التوصيل</span><span>{area ? money(fee) : 'اختار المنطقة'}</span></div>}
                            <div className="bk-total"><span>الإجمالي</span><strong>{money(subtotal + fee)}</strong></div>
                        </div>
                        <p className="bk-hint">السعر نهائي و شامل الضريبة. {service === 'delivery' ? 'الدفع كاش أو إنستاباي للمندوب.' : 'الحساب بيتدفع في المطعم أو عند الاستلام.'}</p>

                        {!ready && service === 'dinein' && <p className="bk-warn">اكتب رقم الترابيزة الأول عشان الطلب يوصل صح.</p>}
                        {!ready && service === 'delivery' && !outsideCairo && <p className="bk-warn">اختار المنطقة و اكتب العنوان بالتفصيل.</p>}

                        <a className={`bk-btn bk-btn-primary bk-send ${ready ? '' : 'is-off'}`} href={ready ? href : undefined} target="_blank" rel="noreferrer" aria-disabled={!ready} onClick={(event) => { if (!ready) { event.preventDefault(); return; } persist(); }}>
                            ابعت الطلب على واتساب
                        </a>
                        <div className="bk-sheet-foot">
                            <CopyButton text={text} label="انسخ الطلب" variant="ghost" />
                            <button type="button" className="bk-btn bk-btn-quiet" onClick={onClear}>فضّي السلة</button>
                        </div>
                        <p className="bk-hint">بيفتح واتساب و الرسالة مكتوبة جاهزة — انت بس بتدوس إرسال.</p>
                    </>
                )}
            </div>
        </dialog>
    );
}
