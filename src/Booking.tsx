import React, { useMemo, useState } from 'react';
import { CopyButton } from '@instinct/files';
import { SHOP } from './data';
import { createReservation } from './db';

const TIMES = ['١ م', '٢ م', '٣ م', '٤ م', '٥ م', '٦ م', '٧ م', '٨ م', '٩ م', '١٠ م', '١١ م'];
const TIME_VALUES = ['13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];

function bookingText(name: string, phone: string, day: string, time: string, people: string) {
    const dayLabel = day
        ? new Date(day + 'T12:00:00').toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })
        : '—';
    const timeLabel = TIMES[TIME_VALUES.indexOf(time)] ?? '—';
    const lines = [
        '*حجز ترابيزة — بلكونة*',
        `الاسم: ${name.trim()}`,
        `الموبايل: ${phone.trim()}`,
        `اليوم: ${dayLabel}`,
        `الوقت: ${timeLabel}`,
        `عدد الأفراد: ${people}`,
        '',
        'محتاج تأكيد بالتليفون.',
    ];
    return lines.join('\n');
}

export function Booking() {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [day, setDay] = useState('');
    const [time, setTime] = useState('');
    const [people, setPeople] = useState('2');

    const digits = phone.replace(/\D/g, '');
    const phoneOk = digits.length >= 10;
    const ready = name.trim().length > 1 && phoneOk && Boolean(day) && Boolean(time);

    const text = useMemo(() => bookingText(name, phone, day, time, people), [name, phone, day, time, people]);
    const href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;
    const today = new Date().toISOString().slice(0, 10);

    return <section className="bk-sec" id="booking">
        <div className="bk-head">
            <p className="bk-kicker">حجز ترابيزة</p>
            <h2 className="bk-title">تعالى تقعد معانا</h2>
            <p className="bk-note">ابعتلنا الحجز و احنا بنكلمك على نفس الرقم لتأكيده. الحجز مبيبقاش مؤكد غير بعد المكالمة.</p>
        </div>
        <div className="bk-booking">
            <div className="bk-booking-grid">
                <label className="bk-field">
                    <span>الاسم</span>
                    <input value={name} onChange={(event) => setName(event.target.value.slice(0, 60))} placeholder="اسمك زي ما تحب نناديك بيه" />
                </label>
                <label className="bk-field">
                    <span>رقم الموبايل</span>
                    <input value={phone} onChange={(event) => setPhone(event.target.value.slice(0, 20))} inputMode="tel" placeholder="01xxxxxxxxx" dir="ltr" />
                </label>
                <label className="bk-field">
                    <span>اليوم</span>
                    <input type="date" value={day} min={today} onChange={(event) => setDay(event.target.value)} dir="ltr" />
                </label>
                <div className="bk-field">
                    <span>عدد الأفراد</span>
                    <div className="bk-chips is-grid is-people">
                        {['1', '2', '3', '4', '5', '6', '7', '8+'].map((value) => <button key={value} type="button" className={`bk-chip ${people === value ? 'is-on' : ''}`} onClick={() => setPeople(value)}>{value}</button>)}
                    </div>
                </div>
            </div>
            <div className="bk-field">
                <span>الوقت</span>
                <div className="bk-chips is-times">
                    {TIMES.map((label, index) => <button key={label} type="button" className={`bk-chip is-wide ${time === TIME_VALUES[index] ? 'is-on' : ''}`} onClick={() => setTime(TIME_VALUES[index])}>{label}</button>)}
                </div>
            </div>
            {!phoneOk && digits.length > 0 && <p className="bk-warn">رقم الموبايل ناقص — اكتبه بالكامل عشان نقدر نكلمك.</p>}
            <a className={`bk-btn bk-btn-primary bk-booking-send ${ready ? '' : 'is-off'}`} href={ready ? href : undefined} target="_blank" rel="noreferrer" aria-disabled={!ready} onClick={(event) => {
                if (!ready) { event.preventDefault(); return; }
                void createReservation({ name: name.trim(), phone: phone.trim(), day, time, party_size: Number(people.replace('+', '')) });
            }}>
                ابعت طلب الحجز على واتساب
            </a>
            <div className="bk-booking-foot">
                <CopyButton text={text} label="انسخ تفاصيل الحجز" variant="ghost" />
                <span className="bk-hint">بنجهز البلكونة بكاملها بحجز مسبق بيوم.</span>
            </div>
        </div>
    </section>;
}
