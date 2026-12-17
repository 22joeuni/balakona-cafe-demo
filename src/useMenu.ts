import { useEffect, useState } from 'react';
import { CATEGORIES, DISHES, photos, type CatId, type Dish } from './data';
import { loadMenu, type DbItem } from './db';

export type MenuState = {
    categories: { id: CatId; name: string; note: string }[];
    dishes: Dish[];
    source: 'db' | 'bundled';
};

const bundled: MenuState = { categories: CATEGORIES, dishes: DISHES, source: 'bundled' };

// الصورة في الداتابيز بتتخزن كمفتاح من صور الموقع (مثال: koshary) عشان تفضل
// صور محلية و الصفحة المستضافة متقدرش تحمّل صور من دومين برة.
function mapItem(row: DbItem): Dish {
    const key = row.photo ?? '';
    const photo = (photos as Record<string, string>)[key];
    return {
        id: row.id,
        name: row.name,
        desc: row.description,
        price: Number(row.price),
        cat: row.category_id as CatId,
        allergens: (row.allergens ?? []) as Dish['allergens'],
        marker: (row.marker ?? undefined) as Dish['marker'],
        photo,
        popular: row.popular_rank ?? undefined,
    };
}

export function useMenu(): MenuState {
    const [state, setState] = useState<MenuState>(bundled);

    useEffect(() => {
        let alive = true;
        loadMenu()
            .then((result) => {
                if (!alive || !result) return;
                const categories = result.categories
                    .filter((row) => CATEGORIES.some((known) => known.id === row.id))
                    .map((row) => ({ id: row.id as CatId, name: row.name, note: row.note }));
                const dishes = result.items.map(mapItem).filter((dish) => dish.name && dish.price >= 0);
                if (!dishes.length) return;
                setState({ categories: categories.length ? categories : CATEGORIES, dishes, source: 'db' });
            })
            .catch(() => {});
        return () => { alive = false; };
    }, []);

    return state;
}
