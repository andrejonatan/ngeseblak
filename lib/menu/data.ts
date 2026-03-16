import type { FoodCategory, MenuItem } from '@/lib/types';

export const MENU_CATEGORIES: FoodCategory[] = [
  'Starters',
  'Pizza',
  'Burgers',
  'Pasta',
  'Sushi',
  'Indian',
  'Desserts',
  'Beverages',
];

export const menuItemsSeed: MenuItem[] = [
  {
    id: 'm1',
    name: 'Truffle Parmesan Fries',
    description: 'Crispy fries, truffle oil, parmesan, parsley.',
    price: 279,
    category: 'Starters',
    dietary: 'veg',
    available: true,
    featured: true,
    imageUrl:
      'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=1200&q=70',
  },
  {
    id: 'm2',
    name: 'Signature Blossom Pizza',
    description: 'Gold-crust margherita with basil & mozzarella.',
    price: 499,
    category: 'Pizza',
    dietary: 'veg',
    available: true,
    featured: true,
    imageUrl:
      'https://images.unsplash.com/photo-1548365328-8b849e6f7f1d?auto=format&fit=crop&w=1200&q=70',
  },
  {
    id: 'm3',
    name: 'Smoky Chicken Burger',
    description: 'Charred chicken, smoked mayo, pickles, brioche.',
    price: 389,
    category: 'Burgers',
    dietary: 'non-veg',
    available: true,
    featured: true,
    imageUrl:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=70',
  },
  {
    id: 'm4',
    name: 'Creamy Alfredo Pasta',
    description: 'Rich parmesan alfredo with garlic & herbs.',
    price: 429,
    category: 'Pasta',
    dietary: 'veg',
    available: true,
    imageUrl:
      'https://images.unsplash.com/photo-1521389508051-d7ffb5dc8f8f?auto=format&fit=crop&w=1200&q=70',
  },
  {
    id: 'm5',
    name: 'Salmon Nigiri (6 pcs)',
    description: 'Fresh salmon nigiri with soy & wasabi.',
    price: 699,
    category: 'Sushi',
    dietary: 'non-veg',
    available: true,
    imageUrl:
      'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=1200&q=70',
  },
  {
    id: 'm6',
    name: 'Butter Chicken (with naan)',
    description: 'Classic creamy tomato gravy, charcoal finish.',
    price: 599,
    category: 'Indian',
    dietary: 'non-veg',
    available: true,
    imageUrl:
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=1200&q=70',
  },
  {
    id: 'm7',
    name: 'Saffron Cheesecake',
    description: 'Silky cheesecake with saffron glaze.',
    price: 349,
    category: 'Desserts',
    dietary: 'veg',
    available: true,
    featured: true,
    imageUrl:
      'https://images.unsplash.com/photo-1505253216365-28f2f0999f9a?auto=format&fit=crop&w=1200&q=70',
  },
  {
    id: 'm8',
    name: 'Cold Brew Tonic',
    description: 'Cold brew, citrus tonic, orange peel.',
    price: 229,
    category: 'Beverages',
    dietary: 'veg',
    available: true,
    imageUrl:
      'https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=1200&q=70',
  },
];

