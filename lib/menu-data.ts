import type { FoodCategory } from '@/lib/types';

export type PizzaSize = 'Regular' | 'Medium' | 'Large';

export interface PizzaItemDefinition {
  id: string;
  name: string;
  group: 'VEG-1' | 'VEG-2' | 'VEG-3' | 'VEG-4' | 'NEW';
  prices: Record<PizzaSize, number>;
  isNew?: boolean;
}

export const PIZZA_ITEMS: PizzaItemDefinition[] = [
  // VEG-1
  {
    id: 'pizza-cheese-mushroom',
    name: 'Cheese & Mushroom',
    group: 'VEG-1',
    prices: { Regular: 120, Medium: 220, Large: 380 },
  },
  {
    id: 'pizza-cheese-tomato',
    name: 'Cheese & Tomato',
    group: 'VEG-1',
    prices: { Regular: 120, Medium: 220, Large: 380 },
  },
  {
    id: 'pizza-cheese-corn',
    name: 'Cheese & Corn',
    group: 'VEG-1',
    prices: { Regular: 120, Medium: 220, Large: 380 },
  },
  // VEG-2
  {
    id: 'pizza-margherita',
    name: 'Margherita',
    group: 'VEG-2',
    prices: { Regular: 160, Medium: 290, Large: 440 },
  },
  {
    id: 'pizza-fresh',
    name: 'Fresh Pizza',
    group: 'VEG-2',
    prices: { Regular: 160, Medium: 290, Large: 440 },
  },
  {
    id: 'pizza-farm-fresh',
    name: 'Farm Fresh',
    group: 'VEG-2',
    prices: { Regular: 160, Medium: 290, Large: 440 },
  },
  {
    id: 'pizza-delight',
    name: 'Delight Pizza',
    group: 'VEG-2',
    prices: { Regular: 160, Medium: 290, Large: 440 },
  },
  // VEG-3
  {
    id: 'pizza-paneer-makhni',
    name: 'Paneer Makhni',
    group: 'VEG-3',
    prices: { Regular: 180, Medium: 340, Large: 490 },
  },
  {
    id: 'pizza-spicy-paneer',
    name: 'Spicy Paneer Pizza',
    group: 'VEG-3',
    prices: { Regular: 180, Medium: 340, Large: 490 },
  },
  {
    id: 'pizza-veg-delux',
    name: 'Veg Delux',
    group: 'VEG-3',
    prices: { Regular: 180, Medium: 340, Large: 490 },
  },
  {
    id: 'pizza-veg-mexican',
    name: 'Veg Mexican',
    group: 'VEG-3',
    prices: { Regular: 180, Medium: 340, Large: 490 },
  },
  {
    id: 'pizza-gourmet',
    name: 'Gourmet',
    group: 'VEG-3',
    prices: { Regular: 180, Medium: 340, Large: 490 },
  },
  // VEG-4
  {
    id: 'pizza-chilli',
    name: 'Chilli Pizza',
    group: 'VEG-4',
    prices: { Regular: 220, Medium: 460, Large: 590 },
  },
  {
    id: 'pizza-mix-veg',
    name: 'Mix Veg Pizza',
    group: 'VEG-4',
    prices: { Regular: 220, Medium: 460, Large: 590 },
  },
  {
    id: 'pizza-veg-loaded',
    name: 'Veg Loaded Pizza',
    group: 'VEG-4',
    prices: { Regular: 220, Medium: 460, Large: 590 },
  },
  // NEWLY LAUNCHED
  {
    id: 'pizza-tandoori-paneer-tikka',
    name: 'Tandoori Paneer Tikka Pizza',
    group: 'NEW',
    prices: { Regular: 180, Medium: 290, Large: 440 },
    isNew: true,
  },
  {
    id: 'pizza-spicy-achari',
    name: 'Spicy Achari Pizza',
    group: 'NEW',
    prices: { Regular: 180, Medium: 290, Large: 440 },
    isNew: true,
  },
  {
    id: 'pizza-kadhai-chaap',
    name: 'Kadhai Chap Pizza',
    group: 'NEW',
    prices: { Regular: 180, Medium: 290, Large: 440 },
    isNew: true,
  },
  {
    id: 'pizza-tandoori-chaap',
    name: 'Tandoori Chap Pizza',
    group: 'NEW',
    prices: { Regular: 180, Medium: 290, Large: 440 },
    isNew: true,
  },
];

export interface ChineseItemDefinition {
  id: string;
  name: string;
  hasHalf: boolean;
  halfPrice?: number;
  fullPrice: number;
}

export const CHINESE_ITEMS: ChineseItemDefinition[] = [
  { id: 'chinese-spring-roll', name: 'Spring Roll', hasHalf: true, halfPrice: 50, fullPrice: 90 },
  { id: 'chinese-paneer-momos', name: 'Paneer Momos', hasHalf: true, halfPrice: 50, fullPrice: 150 },
  { id: 'chinese-cheese-burst-momos', name: 'Cheese Burst Momos', hasHalf: true, halfPrice: 80, fullPrice: 120 },
  { id: 'chinese-veg-momos', name: 'Veg Momos', hasHalf: true, halfPrice: 50, fullPrice: 100 },
  { id: 'chinese-fry-momos', name: 'Fry Momos', hasHalf: true, halfPrice: 50, fullPrice: 100 },
  { id: 'chinese-kurkure-momos', name: 'Kurkure Momos', hasHalf: true, halfPrice: 50, fullPrice: 110 },
  { id: 'chinese-veg-manchurian', name: 'Veg Manchurian', hasHalf: true, halfPrice: 90, fullPrice: 150 },
  {
    id: 'chinese-honey-chilli-potato',
    name: 'Honey Chilli Potato',
    hasHalf: true,
    halfPrice: 90,
    fullPrice: 170,
  },
  { id: 'chinese-veg-noodles', name: 'Veg Noodles', hasHalf: true, halfPrice: 50, fullPrice: 100 },
  { id: 'chinese-hakka-noodles', name: 'Hakka Noodles', hasHalf: true, halfPrice: 60, fullPrice: 100 },
  { id: 'chinese-szechuan-noodles', name: 'Szechuan Noodles', hasHalf: false, fullPrice: 100 },
  { id: 'chinese-singaporean-noodles', name: 'Singaporean Noodles', hasHalf: false, fullPrice: 100 },
  { id: 'chinese-chili-garlic-noodles', name: 'Chili Garlic Noodles', hasHalf: false, fullPrice: 100 },
];

export interface CoffeeItemDefinition {
  id: string;
  name: string;
  hotPrice: number;
  coldPrice: number;
}

export const COFFEE_ITEMS: CoffeeItemDefinition[] = [
  { id: 'coffee-simple', name: 'Simple Coffee', hotPrice: 40, coldPrice: 70 },
  { id: 'coffee-french-vanilla', name: 'French Vanilla', hotPrice: 60, coldPrice: 80 },
  { id: 'coffee-butterscotch', name: 'Butterscotch', hotPrice: 60, coldPrice: 80 },
  { id: 'coffee-hazelnut', name: 'Hazelnut', hotPrice: 60, coldPrice: 80 },
];

export interface SimpleMenuItemDefinition {
  id: string;
  name: string;
  price: number;
  category: FoodCategory;
}

export const SIMPLE_MENU_ITEMS: SimpleMenuItemDefinition[] = [
  // Burgers
  { id: 'burger-aloo-tikki', name: 'Aloo Tikki Burger', price: 40, category: 'Burger' },
  { id: 'burger-vegless', name: 'Vegless Burger', price: 90, category: 'Burger' },
  { id: 'burger-chips', name: 'Chips Burger', price: 80, category: 'Burger' },
  { id: 'burger-paneer-jalapeno', name: 'Paneer Jalapeno Burger', price: 80, category: 'Burger' },
  { id: 'burger-paneer-ginger', name: 'Paneer Ginger Burger', price: 120, category: 'Burger' },
  { id: 'burger-maharaja', name: 'Maharaja Burger', price: 120, category: 'Burger' },

  // Pasta
  { id: 'pasta-red-sauce', name: 'Red Sauce Pasta', price: 90, category: 'Pasta' },
  { id: 'pasta-white-sauce', name: 'White Sauce Pasta', price: 90, category: 'Pasta' },
  { id: 'pasta-mixed-sauce', name: 'Mixed Sauce Pasta', price: 140, category: 'Pasta' },
  { id: 'pasta-jumbo', name: 'Jumbo Pasta', price: 130, category: 'Pasta' },
  { id: 'pasta-makhni', name: 'Makhni Pasta', price: 110, category: 'Pasta' },
  { id: 'pasta-tandoori', name: 'Tandoori Pasta', price: 140, category: 'Pasta' },

  // Sides
  { id: 'side-ginger-parcel', name: 'Ginger Parcel', price: 60, category: 'Sides' },
  { id: 'side-paneer-parcel', name: 'Paneer Parcel', price: 80, category: 'Sides' },

  // Wrap
  { id: 'wrap-paneer', name: 'Paneer Wrap', price: 110, category: 'Wrap' },
  { id: 'wrap-veggie', name: 'Veggie Wrap', price: 80, category: 'Wrap' },
  { id: 'wrap-paneer-jalapeno', name: 'Paneer Jalapeno Wrap', price: 120, category: 'Wrap' },

  // Fries
  { id: 'fries-french', name: 'French Fries', price: 60, category: 'Fries' },
  { id: 'fries-peri-peri', name: 'Peri Peri Fries', price: 90, category: 'Fries' },
  { id: 'fries-cheesy', name: 'Cheesy Fries', price: 95, category: 'Fries' },
  { id: 'fries-softy', name: 'Softy Fries', price: 95, category: 'Fries' },

  // Salad
  { id: 'salad-softy', name: 'Softy Salad', price: 90, category: 'Salad' },
  { id: 'salad-crispy', name: 'Crispy Salad', price: 110, category: 'Salad' },

  // Shakes
  { id: 'shake-butter', name: 'Butter Shake', price: 90, category: 'Beverages' },
  { id: 'shake-vanilla', name: 'Vanilla Shake', price: 80, category: 'Beverages' },
  { id: 'shake-chocolate', name: 'Chocolate Shake', price: 90, category: 'Beverages' },
  { id: 'shake-mango', name: 'Mango Shake', price: 90, category: 'Beverages' },
  { id: 'shake-strawberry', name: 'Strawberry Shake', price: 90, category: 'Beverages' },
  { id: 'shake-oreo', name: 'Oreo Shake', price: 90, category: 'Beverages' },
  { id: 'shake-kitkat', name: 'KitKat Shake', price: 100, category: 'Beverages' },

  // Drinks
  { id: 'drink-fresh-lime', name: 'Fresh Lime', price: 60, category: 'Beverages' },
  { id: 'drink-mint-mojito', name: 'Mint Mojito', price: 70, category: 'Beverages' },
  { id: 'drink-watermelon', name: 'Watermelon Cooler', price: 90, category: 'Beverages' },
  { id: 'drink-green-apple', name: 'Green Apple Cooler', price: 90, category: 'Beverages' },
  { id: 'drink-blue-curacao', name: 'Blue Curacao Cooler', price: 90, category: 'Beverages' },
  { id: 'drink-coke', name: 'Coke', price: 50, category: 'Beverages' },
  { id: 'drink-sprite', name: 'Sprite', price: 50, category: 'Beverages' },

  // Lassi
  { id: 'lassi-meethi', name: 'Meethi Lassi', price: 60, category: 'Beverages' },
  { id: 'lassi-namkeen', name: 'Namkeen Lassi', price: 50, category: 'Beverages' },

  // Tacos
  { id: 'tacos-cheese-paneer', name: 'Cheese & Paneer Taco', price: 130, category: 'Tacos' },
  { id: 'tacos-cheese-corn', name: 'Cheese & Corn Taco', price: 130, category: 'Tacos' },
  { id: 'tacos-mix-veg', name: 'Mix Veg Taco', price: 150, category: 'Tacos' },

  // Stubs
  { id: 'stub-stuffed-garlic-bread', name: 'Stuffed Garlic Bread', price: 120, category: 'Stubs' },
  { id: 'stub-plain-garlic-bread', name: 'Plain Garlic Bread', price: 90, category: 'Stubs' },
  { id: 'stub-california-pocket', name: 'California Pocket', price: 80, category: 'Stubs' },

  // Maggie
  { id: 'maggie-plain', name: 'Plain Maggie', price: 60, category: 'Maggie' },
  { id: 'maggie-masala', name: 'Masala Maggie', price: 80, category: 'Maggie' },
  { id: 'maggie-cheese', name: 'Cheese Maggie', price: 110, category: 'Maggie' },
  { id: 'maggie-tandoori', name: 'Tandoori Maggie', price: 130, category: 'Maggie' },

  // Parcel (moved into Sides in UI)
  { id: 'parcel-cheese-corn', name: 'Cheese & Corn Parcel', price: 60, category: 'Sides' },
  { id: 'parcel-spicy-paneer', name: 'Spicy Paneer Parcel', price: 80, category: 'Sides' },

  // Kullar Chai
  { id: 'kullar-chai-simple', name: 'Simple Kullar Chai', price: 30, category: 'Beverages' },
  { id: 'kullar-chai-elaichi', name: 'Elaichi Kullar Chai', price: 50, category: 'Beverages' },
  { id: 'kullar-chai-adrak', name: 'Adrak Kullar Chai', price: 50, category: 'Beverages' },
];

export const MENU_CATEGORY_ORDER: FoodCategory[] = [
  'Pizza',
  'Burger',
  'Pasta',
  'Chinese',
  'Sides',
  'Wrap',
  'Fries',
  'Salad',
  'Tacos',
  'Stubs',
  'Maggie',
  'Coffee',
  'Beverages',
];

