import React, { useState } from 'react';
import { Callout, TextLink } from '@instinct/files';
import { OFFERS, SHOP, money, type CatId, type Dish } from './data';
import { useMenu } from './useMenu';
import qr1 from './qr/table-1.png';
import qr2 from './qr/table-2.png';
import qr3 from './qr/table-3.png';
import qr4 from './qr/table-4.png';
import qr5 from './qr/table-5.png';
import qr6 from './qr/table-6.png';
import qr7 from './qr/table-7.png';
import qr8 from './qr/table-8.png';

const QR = [qr1, qr2, qr3, qr4, qr5, qr6, qr7, qr8];

export function SectionHead({ label, title, note }: { label: string; title: string; note?: string }) {
    return <div className="bk-head">
        <p className="bk-kicker">{label}</p>
        <h2 className="bk-title">{title}</h2>
        {note && <p className="bk-note">{note}</p>}
    </div>;
}

function Badges({ dish }: { dish: Dish }) {
    return <span className="bk-badges">
        {dish.marker && <span className={`bk-badge ${dish.marker === 'نباتي' ? 'is-veg' : 'is-hot'}`}>{dish.marker}</span>}
        {dish.allergens?.map((allergen) => <span key={allergen} className="bk-badge is-allergen">{allergen}</span>)}
    </span>;
}

function AddButton({ id, qty, onAdd, small }: { id: string; qty: number; onAdd: (id: string) => void; small?: boolean }) {
    return <button type="button" className={`bk-add ${small ? 'is-small' : ''} ${qty > 0 ? 'is-in' : ''}`} onClick={() => onAdd(id)} aria-label={`ضيف ${id} للسلة`}>
        {qty > 0 ? <><span className="bk-add-n">{qty}</span><span className="bk-add-x">+</span></> : '+'}
    </button>;
}

export function Popular({ onAdd, qtyOf }: { onAdd: (id: string) => void; qtyOf: (id: string) => number }) {
    const { dishes } = useMenu();
    const popular = dishes.filter((dish) => dish.popular).sort((a, b) => (a.popular as number) - (b.popular as number));
    return <section className="bk-sec" id="popular">
        <SectionHead label="الأكثر طلباً" title="اللي الناس بتطلبه كل يوم" note="الأرقام دي من آخر ٣٠ يوم في المحل." />
        <div className="bk-rail">
            {popular.map((dish, index) => <article key={dish.id} className="bk-rail-card">
                <div className="bk-rail-photo">
                    <img src={dish.photo} alt={dish.name} loading="lazy" />
                    <span className="bk-rank">{index + 1}</span>
                </div>
                <h3>{dish.name}</h3>
                <div className="bk-rail-foot">
                    <span className="bk-price">{money(dish.price)}</span>
                    <AddButton id={dish.id} qty={qtyOf(dish.id)} onAdd={onAdd} small />
                </div>
            </article>)}
        </div>
    </section>;
}

export function Offers({ onAdd, qtyOf }: { onAdd: (id: string) => void; qtyOf: (id: string) => number }) {
    return <section className="bk-sec" id="offers">
        <SectionHead label="العروض" title="عروض الشهر" note="كل عرض له وقته و شروطه، و بيقفل لما الوقت يخلص." />
        <div className="bk-offers">
            {OFFERS.map((offer) => <article key={offer.id} className="bk-offer">
                <div className="bk-offer-photo">
                    <img src={offer.photo} alt={offer.title} loading="lazy" />
                    <span className="bk-save">توفير {offer.was - offer.price} ج.م</span>
                </div>
                <div className="bk-offer-body">
                    <h3>{offer.title}</h3>
                    <p className="bk-offer-line">{offer.line}</p>
                    <ul className="bk-offer-list">
                        {offer.includes.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                    <p className="bk-offer-when">{offer.when}</p>
                    <p className="bk-offer-terms">{offer.terms}</p>
                    <div className="bk-offer-foot">
                        <span className="bk-price"><s>{money(offer.was)}</s> {money(offer.price)}</span>
                        <button type="button" className={`bk-btn bk-btn-primary bk-btn-sm ${qtyOf(offer.id) > 0 ? 'is-in' : ''}`} onClick={() => onAdd(offer.id)}>
                            {qtyOf(offer.id) > 0 ? `في السلة (${qtyOf(offer.id)})` : 'ضيف العرض'}
                        </button>
                    </div>
                </div>
            </article>)}
        </div>
    </section>;
}

export function Menu({ onAdd, qtyOf }: { onAdd: (id: string) => void; qtyOf: (id: string) => number }) {
    const menu = useMenu();
    const [cat, setCat] = useState<CatId>('home');
    const categories = menu.categories;
    const current = categories.find((item) => item.id === cat) ?? categories[0];
    const dishes = menu.dishes.filter((dish) => dish.cat === cat);
    return <section className="bk-sec" id="menu">
        <SectionHead label="المنيو" title="كل حاجة بنعملها" note="الأسعار بالجنيه المصري و شاملة الضريبة." />
        <div className="bk-tabs" role="tablist" aria-label="أقسام المنيو">
            {categories.map((item) => <button key={item.id} type="button" role="tab" aria-selected={cat === item.id} className={`bk-tab ${cat === item.id ? 'is-on' : ''}`} onClick={() => setCat(item.id)}>
                {item.name}
                <span className="bk-tab-n">{menu.dishes.filter((dish) => dish.cat === item.id).length}</span>
            </button>)}
        </div>
        <p className="bk-cat-note">{current.note}</p>
        <div className="bk-dishes">
            {dishes.map((dish) => <article key={dish.id} className="bk-dish">
                {dish.photo
                    ? <img className="bk-dish-photo" src={dish.photo} alt={dish.name} loading="lazy" />
                    : <span className="bk-dish-nophoto" aria-hidden="true">
                        <span className="bk-dish-ring" />
                        <span className="bk-dish-initial">{dish.name.slice(0, 1)}</span>
                        <span className="bk-dish-mark">بلكونة</span>
                    </span>}
                <div className="bk-dish-body">
                    <div className="bk-dish-top">
                        <h3>{dish.name}</h3>
                        <span className="bk-price">{money(dish.price)}</span>
                    </div>
                    <p className="bk-dish-desc">{dish.desc}</p>
                    <div className="bk-dish-foot">
                        <Badges dish={dish} />
                        <AddButton id={dish.id} qty={qtyOf(dish.id)} onAdd={onAdd} />
                    </div>
                </div>
            </article>)}
        </div>
        <Callout title="عندك حساسية؟" tone="note">قولنا وقت الأوردر في خانة الملاحظات. المطبخ بيستخدم دقيق و سمسم في أكتر من طبق، فمش بنقدر نضمن إن الأطباق متخلطة في مطبخ منفصل.</Callout>
    </section>;
}

export function TableQr({ table, onPick }: { table: string; onPick: (table: string) => void }) {
    const picked = Number(table);
    const active = picked >= 1 && picked <= 8 ? picked : 1;
    return <section className="bk-sec" id="qr">
        <SectionHead label="كود الترابيزة" title="امسح الكود و اطلب من مكانك" note="كل ترابيزة ليها كود مطبوع بيفتح صفحة الطلب. على دومين المطعم الكود بيسجل رقم الترابيزة لوحده." />
        <div className="bk-qr">
            <div className="bk-qr-img">
                <img src={QR[active - 1]} alt={`كود QR لترابيزة رقم ${active}`} />
                <span className="bk-qr-tag">ترابيزة {active}</span>
            </div>
            <div className="bk-qr-body">
                <p className="bk-qr-line">دوس على رقم الترابيزة عشان تشوف الكود بتاعها زي ما هو مطبوع على الاستاند. الكود بيتعمل من رابط الصفحة + رقم الترابيزة.</p>
                <div className="bk-chips is-grid">
                    {QR.map((_, index) => <button key={index} type="button" className={`bk-chip ${active === index + 1 ? 'is-on' : ''}`} onClick={() => onPick(String(index + 1))}>{index + 1}</button>)}
                </div>
                <p className="bk-qr-hint">على رابط الملف ده، الصفحة بتفتح من غير ما تقرا رقم الترابيزة من الكود — اختار ترابيزة <b>{active}</b> من فوق في «اطلب من مكانك» و هتتسجل في السلة.</p>
            </div>
        </div>
    </section>;
}

export function Visit() {
    return <section className="bk-sec" id="visit">
        <SectionHead label="الفرع" title="تعالى نقعد معانا" />
        <div className="bk-visit">
            <div className="bk-visit-col">
                <h3>العنوان</h3>
                <p>{SHOP.address}</p>
                <p className="bk-hint">{SHOP.landmark}</p>
                <a className="bk-btn bk-btn-outline" href={SHOP.mapUrl} target="_blank" rel="noreferrer">افتح على الخريطة</a>
                <p className="bk-hint">الدور الرابع، فيه أسانسير. البلكونة مسموح فيها التدخين.</p>
            </div>
            <div className="bk-visit-col">
                <h3>المواعيد</h3>
                <ul className="bk-hours">
                    {SHOP.hours.map((row) => <li key={row.days}><span>{row.days}</span><span className="bk-hours-time">{row.time}</span></li>)}
                </ul>
                <p className="bk-hint">{SHOP.kitchenNote}</p>
                <h3>التليفون</h3>
                <p><bdi dir="ltr">{SHOP.phone}</bdi></p>
                <p className="bk-hint">للاستعلام عن حجز البلكونة بكاملها، كلمنا قبلها بيوم.</p>
            </div>
        </div>
        <p className="bk-credit">الصور الفوتوغرافية للأطباق من ويكيميديا كومنز بترخيص حر، و مستخدمة هنا للعرض التجريبي. الأطباق اللي ملهاش صورة حقيقية متقدمة بكارت تصميم بالهوية و مش بصورة طبق تاني. الأسعار و المواعيد محدثة {new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}.</p>
    </section>;
}

export function OrderNote() {
    return <TextLink href={SHOP.mapUrl}>بلكونة على الخريطة</TextLink>;
}
