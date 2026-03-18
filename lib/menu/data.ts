import type { FoodCategory, MenuItem } from '@/lib/types';
import {
  CHINESE_ITEMS,
  COFFEE_ITEMS,
  MENU_CATEGORY_ORDER,
  PIZZA_ITEMS,
  SIMPLE_MENU_ITEMS,
} from '@/lib/menu-data';

export const MENU_CATEGORIES: FoodCategory[] = MENU_CATEGORY_ORDER;

const PIZZA_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&auto=format&fit=crop&q=80';
const PIZZA_IMAGE_CHEESE_MUSHROOM =
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&auto=format&fit=crop&q=80';
const PIZZA_IMAGE_MARGHERITA =
  'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&auto=format&fit=crop&q=80';
const PIZZA_IMAGE_PANEER_MAKHNI =
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80';

const BURGER_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80';

const PASTA_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400&auto=format&fit=crop&q=80';

const CHINESE_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&auto=format&fit=crop&q=80';

const FRIES_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&auto=format&fit=crop&q=80';

const SHAKE_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&auto=format&fit=crop&q=80';

const COFFEE_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&fit=crop&q=80';

const SALAD_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&auto=format&fit=crop&q=80';

const WRAP_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&auto=format&fit=crop&q=80';

const TACOS_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&auto=format&fit=crop&q=80';

const MAGGIE_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&auto=format&fit=crop&q=80';

const GARLIC_BREAD_IMAGE_DEFAULT =
  'https://images.unsplash.com/photo-1573140401552-3fab0b24306f?w=400&auto=format&fit=crop&q=80';

export const menuItemsSeed: MenuItem[] = [
  // Pizza (use Regular price as card price)
  ...PIZZA_ITEMS.map<MenuItem>((p) => ({
    id: p.id,
    name: p.name,
    description: `${p.group} · Regular ₹${p.prices.Regular} / Medium ₹${p.prices.Medium} / Large ₹${p.prices.Large}`,
    price: p.prices.Regular,
    imageUrl:
      p.id === 'pizza-cheese-mushroom'
        ? PIZZA_IMAGE_CHEESE_MUSHROOM
        : p.id === 'pizza-margherita'
          ? PIZZA_IMAGE_MARGHERITA
          : p.id === 'pizza-paneer-makhni'
            ? PIZZA_IMAGE_PANEER_MAKHNI
            : PIZZA_IMAGE_DEFAULT,
    category: 'Pizza',
    dietary: 'veg',
    available: true,
    featured: p.group === 'NEW',
    badge: p.isNew ? 'NEW' : undefined,
  })),

  // Chinese (card shows starting price)
  ...CHINESE_ITEMS.map<MenuItem>((c) => ({
    id: c.id,
    name: c.name,
    description: c.hasHalf
      ? `Half ₹${c.halfPrice} / Full ₹${c.fullPrice}`
      : `Full ₹${c.fullPrice}`,
    price: c.hasHalf && c.halfPrice ? c.halfPrice : c.fullPrice,
    imageUrl: CHINESE_IMAGE_DEFAULT,
    category: 'Chinese',
    dietary: 'veg',
    available: true,
  })),

  // Coffee (card shows hot / cold)
  ...COFFEE_ITEMS.map<MenuItem>((c) => ({
    id: c.id,
    name: c.name,
    description: `Hot ₹${c.hotPrice} / Cold ₹${c.coldPrice}`,
    price: c.hotPrice,
    imageUrl: COFFEE_IMAGE_DEFAULT,
    category: 'Coffee',
    dietary: 'veg',
    available: true,
  })),

  // Simple one-price items
  ...SIMPLE_MENU_ITEMS.map<MenuItem>((i) => {
    let imageUrl: string | undefined;

    switch (i.category) {
      case 'Burger':
        imageUrl = BURGER_IMAGE_DEFAULT;
        break;
      case 'Pasta':
        imageUrl = PASTA_IMAGE_DEFAULT;
        break;
      case 'Sides':
        if (i.id.startsWith('stub-')) {
          imageUrl = GARLIC_BREAD_IMAGE_DEFAULT;
        } else if (i.id.startsWith('parcel-')) {
          imageUrl = GARLIC_BREAD_IMAGE_DEFAULT;
        } else {
          imageUrl = GARLIC_BREAD_IMAGE_DEFAULT;
        }
        break;
      case 'Wrap':
        imageUrl = WRAP_IMAGE_DEFAULT;
        break;
      case 'Fries':
        imageUrl = FRIES_IMAGE_DEFAULT;
        break;
      case 'Salad':
        imageUrl = SALAD_IMAGE_DEFAULT;
        break;
      case 'Beverages':
        imageUrl = SHAKE_IMAGE_DEFAULT;
        break;
      case 'Beverages':
      case 'Beverages':
      case 'Beverages':
        imageUrl =
          'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&auto=format&fit=crop&q=80';
        break;
      case 'Tacos':
        imageUrl = TACOS_IMAGE_DEFAULT;
        break;
      case 'Stubs':
        imageUrl = GARLIC_BREAD_IMAGE_DEFAULT;
        break;
      case 'Maggie':
        imageUrl = MAGGIE_IMAGE_DEFAULT;
        break;
      default:
        imageUrl = undefined;
    }

    return {
      id: i.id,
      name: i.name,
      description: '',
      price: i.price,
      category: i.category,
      dietary: 'veg',
      available: true,
      imageUrl,
    };
  }),
];

