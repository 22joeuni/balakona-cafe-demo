import hero from './photos/hero.jpg';
import heroWide from './photos/hero-wide.jpg';
import kosharyPhoto from './photos/koshary.jpg';
import fulPhoto from './photos/ful.jpg';
import breakfastPhoto from './photos/breakfast.jpg';
import falafelPhoto from './photos/falafel.jpg';
import falafelPlatePhoto from './photos/falafel-plate.jpg';
import molokhiaPhoto from './photos/molokhia.jpg';
import mahshiPhoto from './photos/mahshi.jpg';
import koftaPhoto from './photos/kofta.jpg';
import tahiniPhoto from './photos/tahini.jpg';
import omaliPhoto from './photos/omali.jpg';
import kunafaPhoto from './photos/kunafa.jpg';
import basbousaPhoto from './photos/basbousa.jpg';
import ricePuddingPhoto from './photos/rice-pudding.jpg';
import coffeePhoto from './photos/coffee.jpg';
import teaPhoto from './photos/tea.jpg';
import juicePhoto from './photos/juice.jpg';

import babaPhoto from './photos/baba-ghanoug.jpg';
import bamiaPhoto from './photos/bamia.jpg';
import chickenPhoto from './photos/chicken.jpg';
import fattahPhoto from './photos/fattah.jpg';
import karkadePhoto from './photos/karkade.jpg';
import lattePhoto from './photos/latte.jpg';
import mangoPhoto from './photos/mango-juice.jpg';
import mesaaPhoto from './photos/mesaa.jpg';

export const photos = {
    hero,
    heroWide,
    koshary: kosharyPhoto,
    ful: fulPhoto,
    breakfast: breakfastPhoto,
    falafel: falafelPhoto,
    falafelPlate: falafelPlatePhoto,
    molokhia: molokhiaPhoto,
    mahshi: mahshiPhoto,
    kofta: koftaPhoto,
    tahini: tahiniPhoto,
    omali: omaliPhoto,
    kunafa: kunafaPhoto,
    basbousa: basbousaPhoto,
    ricePudding: ricePuddingPhoto,
    coffee: coffeePhoto,
    tea: teaPhoto,
    juice: juicePhoto,
    baba: babaPhoto,
    bamia: bamiaPhoto,
    chicken: chickenPhoto,
    fattah: fattahPhoto,
    karkade: karkadePhoto,
    latte: lattePhoto,
    mango: mangoPhoto,
    mesaa: mesaaPhoto,
};

export const SHOP = {
    name: 'بلكونة',
    latin: 'BALKONA',
    tagline: 'قهوة و مطبخ بيتي على بلكونة في وسط البلد',
    address: '٩ شارع شريف، الدور الرابع، وسط البلد، القاهرة',
    landmark: 'فوق فرع البنك، جنب سينما ريفولي',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=30.04573,31.24088',
    phone: '+20 100 123 4567',
    phoneHref: 'tel:+201001234567',
    whatsapp: '201001234567',
    // الديمو: بدّل الرقم ده برقم المطعم الحقيقي في سطر واحد
    hours: [
        { days: 'السبت للخميس', time: 'من ٨:٠٠ الصبح لـ ١:٠٠ بعد نص الليل' },
        { days: 'الجمعة', time: 'من ٩:٠٠ الصبح لـ ٢:٠٠ بعد نص الليل' },
    ],
    kitchenNote: 'المطبخ بيستقبل آخر أوردر ١٢:٣٠ بالليل',
};

export type CatId = 'breakfast' | 'home' | 'grill' | 'mezze' | 'dessert' | 'drinks';

export const CATEGORIES: { id: CatId; name: string; note: string }[] = [
    { id: 'breakfast', name: 'فطار', note: 'من ٨ الصبح لـ ١ الضهر' },
    { id: 'home', name: 'أكل بيتي', note: 'طول اليوم' },
    { id: 'grill', name: 'مشاوي', note: 'من ٢ الضهر لـ ١٢:٣٠ بالليل' },
    { id: 'mezze', name: 'مقبلات و سلطات', note: 'تتقدم مع أي طبق' },
    { id: 'dessert', name: 'حلويات', note: 'تتعمل في المحل' },
    { id: 'drinks', name: 'مشروبات', note: 'قهوة بلدي و عصير طازج' },
];

export type Marker = 'نباتي' | 'حار' | 'حار جداً';
export type Allergen = 'جلوتين' | 'ألبان' | 'مكسرات' | 'سمسم' | 'بيض' | 'أسماك';

export type Dish = {
    id: string;
    name: string;
    desc: string;
    price: number;
    cat: CatId;
    allergens?: Allergen[];
    marker?: Marker;
    photo?: string;
    popular?: number;
};

export const DISHES: Dish[] = [
    // فطار
    { id: 'ful', name: 'فول مدمس بلدي', desc: 'فول على الطريقة البلدية بزيت حار و ليمون، مع عيش بلدي سخن', price: 55, cat: 'breakfast', allergens: ['جلوتين'], marker: 'نباتي', popular: 2, photo: photos.ful },
    { id: 'ful-tahina', name: 'فول بالطحينة', desc: 'فول مضروب بالطحينة و الكمون، يتقدم في طبق فخار', price: 65, cat: 'breakfast', allergens: ['سمسم', 'جلوتين'], marker: 'نباتي' },
    { id: 'taameya', name: 'طعمية بلدي (٤ حبات)', desc: 'طعمية خضرا بالكزبرة، مقرمشة من برة و طرية من جوة', price: 40, cat: 'breakfast', allergens: ['جلوتين'], marker: 'نباتي', popular: 5, photo: photos.falafel },
    { id: 'taameya-cheese', name: 'طعمية محشية بالجبنة', desc: '٤ حبات محشية جبنة رومي و فلفل أخضر', price: 55, cat: 'breakfast', allergens: ['ألبان', 'جلوتين'], marker: 'نباتي', photo: photos.falafelPlate },
    { id: 'eggs-basterma', name: 'بيض عيون بالبسطرمة', desc: '٣ بيضات على الطاسة مع بسطرمة بلدية', price: 85, cat: 'breakfast', allergens: ['بيض', 'ألبان'] },
    { id: 'shakshuka', name: 'شكشوكة بلدي', desc: 'طماطم و فلفل أخضر و بيض، مع رغيف عيش', price: 70, cat: 'breakfast', allergens: ['بيض', 'جلوتين'], marker: 'حار' },
    { id: 'gebna-arish', name: 'جبنة قريش بالزيتون', desc: 'قريش طازة بزيت الزيتون و الطماطم و الخيار', price: 60, cat: 'breakfast', allergens: ['ألبان'], marker: 'نباتي' },
    { id: 'sogok', name: 'سجق بلدي بالطماطم', desc: 'سجق إسكندراني على الطاسة بصوص طماطم', price: 80, cat: 'breakfast', marker: 'حار' },
    { id: 'feteer', name: 'فطير مشلتت بالعسل', desc: 'فطير سخن بالعسل النحل و القشطة البلدي', price: 95, cat: 'breakfast', allergens: ['ألبان', 'جلوتين'], marker: 'نباتي' },
    { id: 'kebda', name: 'كبدة إسكندراني', desc: 'كبدة بالليمون و الفلفل الحار و التوم', price: 85, cat: 'breakfast', marker: 'حار جداً' },

    // أكل بيتي
    { id: 'koshary-big', name: 'كشري بلدي (طبق كبير)', desc: 'رز و مكرونة و عدس و حمص، بصوص طماطم و بصل مقرمش و دقة', price: 85, cat: 'home', allergens: ['جلوتين'], marker: 'نباتي', popular: 1, photo: photos.koshary },
    { id: 'koshary-small', name: 'كشري بلدي (طبق وسط)', desc: 'نفس الطبق بحجم أصغر، مع دقة زيادة لو حبيت', price: 65, cat: 'home', allergens: ['جلوتين'], marker: 'نباتي', photo: photos.koshary },
    { id: 'molokhia-chicken', name: 'ملوخية بالدجاج', desc: 'ملوخية مفرومة ناعم بالتوابل، مع ربع فرخة و رز', price: 195, cat: 'home', popular: 4, photo: photos.molokhia },
    { id: 'molokhia-lamb', name: 'ملوخية باللحمة الضاني', desc: 'ملوخية باللحمة الضاني و رز مصري', price: 265, cat: 'home', photo: photos.molokhia },
    { id: 'fatta-lamb', name: 'فتة باللحمة الضاني', desc: 'فتة بالخل و التوم، رز محمر، و لحمة ضاني', price: 320, cat: 'home', allergens: ['ألبان', 'جلوتين'], photo: photos.fattah },
    { id: 'fatta-sada', name: 'فتة بالخل و التوم', desc: 'فتة ناشفة بالخل و التوم و السمنة', price: 130, cat: 'home', allergens: ['ألبان', 'جلوتين'], marker: 'نباتي', photo: photos.fattah },
    { id: 'mahshi-waraq', name: 'محشي ورق عنب (١٢ حبة)', desc: 'ورق عنب محشي بالرز و الخضرة، بزيت الزيتون', price: 150, cat: 'home', marker: 'نباتي', photo: photos.mahshi },
    { id: 'mahshi-kousa', name: 'محشي كوسة و باذنجان', desc: '٦ حبات محشي بالرز في الصلصة', price: 140, cat: 'home', marker: 'نباتي' },
    { id: 'roz-moammar', name: 'رز معمر باللبن', desc: 'رز في الفرن باللبن و السمنة البلدي', price: 95, cat: 'home', allergens: ['ألبان'], marker: 'نباتي' },
    { id: 'bashamel', name: 'مكرونة بشاميل', desc: 'مكرونة بالبشاميل و اللحمة المفرومة، محمرة من فوق', price: 165, cat: 'home', allergens: ['ألبان', 'جلوتين'] },
    { id: 'bamia', name: 'بامية باللحمة', desc: 'بامية بلدي بالصلصة و اللحمة، مع رز', price: 210, cat: 'home', photo: photos.bamia },
    { id: 'mesaa', name: 'مسقعة بلدي', desc: 'باذنجان و طماطم و فلفل في الفرن', price: 120, cat: 'home', marker: 'نباتي', photo: photos.mesaa },

    // مشاوي
    { id: 'kebap', name: 'كباب ضاني (ربع كيلو)', desc: 'كباب على الفحم، مع عيش و سلطة و طحينة', price: 320, cat: 'grill', allergens: ['جلوتين'] },
    { id: 'kofta', name: 'كفتة مشوية (ربع كيلو)', desc: 'كفتة بلدي بالبقدونس و البصل، على الفحم', price: 240, cat: 'grill', allergens: ['جلوتين'], popular: 3, photo: photos.kofta },
    { id: 'chicken-grill', name: 'ربع فرخة مشوية', desc: 'فرخة متبلة على الفحم، مع عيش و طحينة', price: 165, cat: 'grill', allergens: ['ألبان', 'جلوتين'], photo: photos.chicken },
    { id: 'shish', name: 'شيش طاووق', desc: 'صدور فراخ متبلة بالليمون و الزبادي', price: 210, cat: 'grill', allergens: ['ألبان'] },
    { id: 'hamam', name: 'حمام محشي (فردة)', desc: 'حمام بلدي محشي بالرز، على الفحم', price: 290, cat: 'grill', allergens: ['جلوتين'] },
    { id: 'riyesh', name: 'ريش ضاني (نص كيلو)', desc: 'ريش مشوية على الفحم بالملح و الفلفل', price: 480, cat: 'grill' },
    { id: 'grill-mix', name: 'مشاوي مشكلة لشخصين', desc: 'كباب و كفتة و شيش و ريش، مع ٢ عيش و سلطة كبيرة', price: 690, cat: 'grill', allergens: ['ألبان', 'جلوتين'] },

    // مقبلات و سلطات
    { id: 'salad-baladi', name: 'سلطة بلدي', desc: 'طماطم و خيار و بصل و بقدونس بزيت الزيتون', price: 55, cat: 'mezze', marker: 'نباتي' },
    { id: 'tahina', name: 'طحينة', desc: 'طحينة بالليمون و التوم', price: 45, cat: 'mezze', allergens: ['سمسم'], marker: 'نباتي', photo: photos.tahini },
    { id: 'baba-ghanoug', name: 'بابا غنوج', desc: 'باذنجان مشوي بالطحينة و الليمون', price: 60, cat: 'mezze', allergens: ['سمسم'], marker: 'نباتي', photo: photos.baba },
    { id: 'hommos', name: 'حمص بالطحينة', desc: 'حمص مهروس بالطحينة و الليمون، بزيت الزيتون', price: 65, cat: 'mezze', allergens: ['سمسم'], marker: 'نباتي' },
    { id: 'waraq-bzeit', name: 'ورق عنب بزيت (بارد)', desc: '٨ حبات ورق عنب بزيت الزيتون و الليمون', price: 110, cat: 'mezze', marker: 'نباتي', photo: photos.mahshi },
    { id: 'torshi', name: 'مخلل مشكل', desc: 'مخلل بلدي بالجزر و الفلفل', price: 30, cat: 'mezze', marker: 'حار' },

    // حلويات
    { id: 'om-ali', name: 'أم علي', desc: 'أم علي بالمكسرات و اللبن، تتقدم سخنة في طبق فخار', price: 120, cat: 'dessert', allergens: ['ألبان', 'مكسرات', 'جلوتين'], popular: 6, photo: photos.omali },
    { id: 'kunafa', name: 'كنافة بالكريمة', desc: 'كنافة ناعمة بالكريمة و الفستق', price: 130, cat: 'dessert', allergens: ['ألبان', 'مكسرات', 'جلوتين'], photo: photos.kunafa },
    { id: 'basbousa', name: 'بسبوسة بالقشطة', desc: 'بسبوسة بالسمنة البلدي و القشطة', price: 95, cat: 'dessert', allergens: ['ألبان', 'جلوتين'], photo: photos.basbousa },
    { id: 'roz-belaban', name: 'رز بلبن', desc: 'رز بلبن بالقرفة و المكسرات', price: 70, cat: 'dessert', allergens: ['ألبان', 'مكسرات'], photo: photos.ricePudding },
    { id: 'kunafa-manga', name: 'كنافة بالمانجا', desc: 'موسمية، بنقدمها في الصيف بس', price: 140, cat: 'dessert', allergens: ['ألبان', 'مكسرات', 'جلوتين'] },

    // مشروبات
    { id: 'turkish', name: 'قهوة تركي', desc: 'سادة، مظبوط، أو زيادة — على الرملة', price: 55, cat: 'drinks', popular: 7, photo: photos.coffee },
    { id: 'espresso', name: 'إسبريسو', desc: 'شوت إسبريسو من بن محمص في المحل', price: 60, cat: 'drinks' },
    { id: 'cappuccino', name: 'كابتشينو', desc: 'إسبريسو و لبن مبخر و رغوة', price: 90, cat: 'drinks', allergens: ['ألبان'] },
    { id: 'latte', name: 'لاتيه', desc: 'إسبريسو مع لبن ساقع أو سخن', price: 95, cat: 'drinks', allergens: ['ألبان'], photo: photos.latte },
    { id: 'french', name: 'قهوة فرنساوي', desc: 'قهوة باللبن على البخار، حلوة شوية', price: 65, cat: 'drinks', allergens: ['ألبان'] },
    { id: 'tea', name: 'شاي كشري', desc: 'شاي فتلة بلدي، سخن', price: 30, cat: 'drinks' },
    { id: 'tea-mint', name: 'شاي بالنعناع', desc: 'شاي أحمر أو أخضر بنعناع طازج', price: 40, cat: 'drinks', marker: 'نباتي', photo: photos.tea },
    { id: 'karkade', name: 'كركديه', desc: 'ساقع أو سخن، على حسب الجو', price: 45, cat: 'drinks', marker: 'نباتي', photo: photos.karkade },
    { id: 'tamarhindi', name: 'تمر هندي', desc: 'تمر هندي بارد بالليمون', price: 45, cat: 'drinks', marker: 'نباتي' },
    { id: 'asab', name: 'عصير قصب', desc: 'قصب طازج معصور في المحل', price: 35, cat: 'drinks', marker: 'نباتي' },
    { id: 'orange', name: 'عصير برتقال طازج', desc: 'برتقال بلدي معصور في المحل', price: 95, cat: 'drinks', marker: 'نباتي', photo: photos.juice },
    { id: 'manga', name: 'عصير مانجو', desc: 'مانجو موسمية باللبن أو من غير', price: 110, cat: 'drinks', allergens: ['ألبان'], marker: 'نباتي', photo: photos.mango },
    { id: 'lemon-mint', name: 'ليمون بالنعناع', desc: 'ليمون طازج و نعناع و تلج', price: 55, cat: 'drinks', marker: 'نباتي' },
    { id: 'soda-lemon', name: 'صودا ليمون', desc: 'صودا بالليمون و النعناع', price: 60, cat: 'drinks', marker: 'نباتي' },
    { id: 'water', name: 'مياه معدنية (٦٠٠ مل)', desc: 'ساقعة أو برة التلاجة', price: 15, cat: 'drinks' },
];

export type Offer = {
    id: string;
    title: string;
    line: string;
    includes: string[];
    price: number;
    was: number;
    when: string;
    terms: string;
    photo: string;
};

export const OFFERS: Offer[] = [
    {
        id: 'offer-breakfast',
        title: 'فطار بلكونة',
        line: 'فطار كامل لشخص، أرخص من إنك تطلبه لوحده',
        includes: ['فول مدمس بلدي', 'طعمية ٤ حبات', 'شاي بالنعناع', 'عيش بلدي'],
        price: 95,
        was: 130,
        when: 'كل يوم من ٨ لـ ١١ الصبح',
        terms: 'للفطار بس، مش مع عروض تانية، و الكمية محدودة كل يوم',
        photo: photos.breakfast,
    },
    {
        id: 'offer-lunch',
        title: 'غدا البيت',
        line: 'طبق أكل بيتي مع سلطة و مشروب',
        includes: ['أي طبق من أكل بيتي', 'سلطة بلدي', 'ليمون بالنعناع'],
        price: 245,
        was: 290,
        when: 'الأحد للخميس من ١ لـ ٤ العصر',
        terms: 'بيتطبق على أطباق أكل بيتي لحد ٢٠٠ جنيه، مش على المشاوي',
        photo: photos.molokhia,
    },
    {
        id: 'offer-night',
        title: 'قعدة الشلة',
        line: 'أربع مشروبات و حلويتين، لقعدة بعد العشا',
        includes: ['٤ مشروبات سخنة أو ساقعة', '٢ حلويات من اختيارك', '٢ مياه معدنية'],
        price: 420,
        was: 500,
        when: 'من ٩ بالليل لـ ١٢:٣٠',
        terms: 'لـ ٤ أفراد، الحلويات من قايمة الحلويات الأساسية',
        photo: photos.kunafa,
    },
];

export const POPULAR = DISHES.filter((dish) => dish.popular).sort((a, b) => (a.popular as number) - (b.popular as number));

export const money = (value: number) => `${value} ج.م`;


export type Area = { id: string; name: string; fee: number; zone: string };

// رسوم التوصيل داخل القاهرة بس، من وسط البلد للضواحي البعيدة
export const AREAS: Area[] = [
    { id: 'downtown', name: 'وسط البلد و جاردن سيتي', fee: 20, zone: 'قلب القاهرة' },
    { id: 'zamalek', name: 'الزمالك و جاردن سيتي', fee: 25, zone: 'قلب القاهرة' },
    { id: 'dokki', name: 'الدقي و المهندسين و العجوزة', fee: 30, zone: 'غرب القاهرة' },
    { id: 'maadi', name: 'المعادي و دار السلام', fee: 30, zone: 'جنوب القاهرة' },
    { id: 'heliopolis', name: 'مصر الجديدة و هليوبوليس', fee: 35, zone: 'شرق القاهرة' },
    { id: 'nasr', name: 'مدينة نصر و العباسية', fee: 35, zone: 'شرق القاهرة' },
    { id: 'shubra', name: 'شبرا و روض الفرج', fee: 35, zone: 'شمال القاهرة' },
    { id: 'sayeda', name: 'السيدة زينب و مصر القديمة', fee: 30, zone: 'جنوب القاهرة' },
    { id: 'mokattam', name: 'المقطم و الهضبة', fee: 40, zone: 'جنوب شرق' },
    { id: 'ain-shams', name: 'عين شمس و المرج', fee: 45, zone: 'شمال شرق' },
    { id: 'rehab', name: 'الرحاب و مدينتي', fee: 55, zone: 'شرق القاهرة' },
    { id: 'tagamoa', name: 'التجمع الخامس و القاهرة الجديدة', fee: 55, zone: 'شرق القاهرة' },
    { id: 'october', name: '٦ أكتوبر و الشيخ زايد', fee: 60, zone: 'غرب القاهرة' },
    { id: 'helwan', name: 'حلوان و المعصرة', fee: 50, zone: 'جنوب القاهرة' },
];

// لو العنوان فيه اسم محافظة أو مدينة برة القاهرة، بنرفض الأوردر
export const OUTSIDE_CAIRO = [
    'الجيزة', 'الهرم', 'فيصل', 'إمبابة', 'المنصورة', 'طنطا', 'الإسكندرية', 'اسكندرية',
    'بورسعيد', 'السويس', 'الإسماعيلية', 'اسمعيلية', 'الفيوم', 'بني سويف', 'المنيا',
    'أسيوط', 'اسيوط', 'سوهاج', 'قنا', 'الأقصر', 'الاقصر', 'أسوان', 'اسوان', 'دمياط',
    'كفر الشيخ', 'دمنهور', 'البحيرة', 'مرسى مطروح', 'مطروح', 'الغردقة', 'الغردقه',
    'شرم الشيخ', 'العين السخنة', 'بنها', 'شبين الكوم', 'المنوفية', 'الشرقية', 'الزقازيق',
    'بلبيس', 'العاشر من رمضان', 'القليوبية', 'الواحات',
];

export const deliveryFee = (areaId: string) => AREAS.find((area) => area.id === areaId)?.fee ?? 0;
