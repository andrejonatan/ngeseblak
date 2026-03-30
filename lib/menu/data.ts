import type { FoodCategory, MenuItem } from '@/lib/types';
import {
  CHINESE_ITEMS,
  COFFEE_ITEMS,
  MENU_CATEGORY_ORDER,
  PIZZA_ITEMS,
  SIMPLE_MENU_ITEMS,
} from '@/lib/menu-data';

export const MENU_CATEGORIES: FoodCategory[] = MENU_CATEGORY_ORDER;

// ── Pizza ──────────────────────────────────────────────────────────────────
const PIZZA_IMAGES: Record<string, string> = {
  'pizza-cheese-mushroom': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&auto=format&fit=crop&q=80',
  'pizza-cheese-tomato': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&auto=format&fit=crop&q=80',
  'pizza-cheese-corn': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80',
  'pizza-margherita': 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&auto=format&fit=crop&q=80',
  'pizza-fresh': 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=400&auto=format&fit=crop&q=80',
  'pizza-farm-fresh': 'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=400&auto=format&fit=crop&q=80',
  'pizza-delight': 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&auto=format&fit=crop&q=80',
  'pizza-paneer-makhni': 'https://images.unsplash.com/photo-1593504049359-74330189a345?w=400&auto=format&fit=crop&q=80',
  'pizza-spicy-paneer': 'https://images.unsplash.com/photo-1555072956-7758afb20e8f?w=400&auto=format&fit=crop&q=80',
  'pizza-veg-delux': 'https://images.unsplash.com/photo-1548369937-47519962c11a?w=400&auto=format&fit=crop&q=80',
  'pizza-veg-mexican': 'https://images.unsplash.com/photo-1576458088443-04a19bb13da6?w=400&auto=format&fit=crop&q=80',
  'pizza-gourmet': 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=400&auto=format&fit=crop&q=80',
  'pizza-chilli': 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=400&auto=format&fit=crop&q=80',
  'pizza-mix-veg': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&auto=format&fit=crop&q=80',
  'pizza-veg-loaded': 'https://images.unsplash.com/photo-1506354666786-959d6d497f1a?w=400&auto=format&fit=crop&q=80',
  'pizza-tandoori-paneer-tikka': 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&auto=format&fit=crop&q=80',
  'pizza-spicy-achari': 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=400&auto=format&fit=crop&q=80',
  'pizza-kadhai-chaap': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&auto=format&fit=crop&q=80',
  'pizza-tandoori-chaap': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80',
};
const PIZZA_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&auto=format&fit=crop&q=80';

// ── Chinese ────────────────────────────────────────────────────────────────
const CHINESE_IMAGES: Record<string, string> = {
  'chinese-spring-roll': 'https://images.unsplash.com/photo-1669340781012-ae89fbac9fc3?w=400&auto=format&fit=crop&q=80',
  'chinese-paneer-momos': 'https://images.unsplash.com/photo-1656759637476-1ea88a76d104?w=400&auto=format&fit=crop&q=80',
  'chinese-cheese-burst-momos': 'https://images.unsplash.com/photo-1565311456123-0c9ace220ee2?w=400&auto=format&fit=crop&q=80',
  'chinese-steam-momos': 'https://images.unsplash.com/photo-1666613710025-4b599aad148e?w=400&auto=format&fit=crop&q=80',
  'chinese-fry-momos': 'https://images.unsplash.com/photo-1738608084602-f9543952188e?w=400&auto=format&fit=crop&q=80',
  'chinese-kurkure-momos': 'https://images.unsplash.com/photo-1648146956428-c4820b34d54e?w=400&auto=format&fit=crop&q=80',
  'chinese-veg-manchurian': 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&auto=format&fit=crop&q=80',
  'chinese-honey-chilli-potato': 'https://images.unsplash.com/photo-1676976197902-4a01ee87cd78?w=400&auto=format&fit=crop&q=80',
  'chinese-veg-noodles': 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=400&auto=format&fit=crop&q=80',
  'chinese-hakka-noodles': 'https://images.unsplash.com/photo-1617622141573-2e00d8818f3f?w=400&auto=format&fit=crop&q=80',
  'chinese-szechuan-noodles': 'https://images.unsplash.com/photo-1730043033893-1516fd37ef04?w=400&auto=format&fit=crop&q=80',
  'chinese-singaporean-noodles': 'https://images.unsplash.com/photo-1565976469782-7c92daebc42e?w=400&auto=format&fit=crop&q=80',
  'chinese-chili-garlic-noodles': 'https://images.unsplash.com/photo-1617622141573-2e00d8818f3f?w=400&auto=format&fit=crop&q=80',
};
const CHINESE_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400&auto=format&fit=crop&q=80';

// ── Coffee ─────────────────────────────────────────────────────────────────
const COFFEE_IMAGES: Record<string, string> = {
  'coffee-simple': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&fit=crop&q=80',
  'coffee-french-vanilla': 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&auto=format&fit=crop&q=80',
  'coffee-butterscotch': 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&auto=format&fit=crop&q=80',
  'coffee-hazelnut': 'https://images.unsplash.com/photo-1723489205728-c9f37daa0c23?w=400&auto=format&fit=crop&q=80',
};
const COFFEE_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&fit=crop&q=80';

// ── Burgers ────────────────────────────────────────────────────────────────
const BURGER_IMAGES: Record<string, string> = {
  'burger-aloo-tikki': 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&auto=format&fit=crop&q=80',
  'burger-vegless': 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400&auto=format&fit=crop&q=80',
  'burger-chips': 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&auto=format&fit=crop&q=80',
  'burger-paneer-jalapeno': 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&auto=format&fit=crop&q=80',
  'burger-paneer-ginger': 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400&auto=format&fit=crop&q=80',
  'burger-maharaja': 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400&auto=format&fit=crop&q=80',
};
const BURGER_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80';

// ── Pasta ──────────────────────────────────────────────────────────────────
const PASTA_IMAGES: Record<string, string> = {
  'pasta-red-sauce': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&auto=format&fit=crop&q=80',
  'pasta-white-sauce': 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=400&auto=format&fit=crop&q=80',
  'pasta-mixed-sauce': 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400&auto=format&fit=crop&q=80',
  'pasta-jumbo': 'https://images.unsplash.com/photo-1576402738587-4f748fff5ba1?w=400&auto=format&fit=crop&q=80',
  'pasta-makhni': 'https://images.unsplash.com/photo-1598866594230-a7c12756260f?w=400&auto=format&fit=crop&q=80',
  'pasta-tandoori': 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400&auto=format&fit=crop&q=80',
};
const PASTA_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&auto=format&fit=crop&q=80';

// ── Sides ──────────────────────────────────────────────────────────────────
const SIDES_IMAGES: Record<string, string> = {
  'side-ginger-parcel': 'https://images.unsplash.com/photo-1687426287944-c27277283892?w=400&auto=format&fit=crop&q=80',
  'side-paneer-parcel': 'https://images.unsplash.com/photo-1695288007407-b6241f172870?w=400&auto=format&fit=crop&q=80',
  'parcel-cheese-corn': 'https://images.unsplash.com/photo-1584949602321-8ce8e1e72486?w=400&auto=format&fit=crop&q=80',
  'parcel-spicy-paneer': 'https://images.unsplash.com/photo-1598973443287-55fb8e2c55c2?w=400&auto=format&fit=crop&q=80',
};
const SIDES_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1619531040576-f9416740661d?w=400&auto=format&fit=crop&q=80';

// ── Wraps ──────────────────────────────────────────────────────────────────
const WRAP_IMAGES: Record<string, string> = {
  'wrap-paneer': 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&auto=format&fit=crop&q=80',
  'wrap-veggie': 'https://images.unsplash.com/photo-1666493243525-cd8ad9d26a86?w=400&auto=format&fit=crop&q=80',
  'wrap-paneer-jalapeno': 'https://images.unsplash.com/photo-1574343635105-4cf2ea136b8b?w=400&auto=format&fit=crop&q=80',
};
const WRAP_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&auto=format&fit=crop&q=80';

// ── Fries ──────────────────────────────────────────────────────────────────
const FRIES_IMAGES: Record<string, string> = {
  'fries-french': 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=400&auto=format&fit=crop&q=80',
  'fries-peri-peri': 'https://images.unsplash.com/photo-1630431341973-02e1b662ec35?w=400&auto=format&fit=crop&q=80',
  'fries-cheesy': 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=400&auto=format&fit=crop&q=80',
  'fries-saucy': 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&auto=format&fit=crop&q=80',
};
const FRIES_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&auto=format&fit=crop&q=80';

// ── Salad ──────────────────────────────────────────────────────────────────
const SALAD_IMAGES: Record<string, string> = {
  'salad-saucy': 'https://images.unsplash.com/photo-1564192794924-a463ad3ddff6?w=400&auto=format&fit=crop&q=80',
  'salad-crispy': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&auto=format&fit=crop&q=80',
};
const SALAD_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&auto=format&fit=crop&q=80';

// ── Ice Cream ──────────────────────────────────────────────────────────────
const ICECREAM_IMAGES: Record<string, string> = {
  'icecream-vanilla': 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&auto=format&fit=crop&q=80',
  'icecream-chocolate': 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&auto=format&fit=crop&q=80',
  'icecream-strawberry': 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400&auto=format&fit=crop&q=80',
  'icecream-tuti-fruti': 'https://images.unsplash.com/photo-1488900128323-21503983a07e?w=400&auto=format&fit=crop&q=80',
};
const ICECREAM_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&auto=format&fit=crop&q=80';

// ── Beverages ──────────────────────────────────────────────────────────────
const BEVERAGE_IMAGES: Record<string, string> = {
  'shake-butterscotch': 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?w=400&auto=format&fit=crop&q=80',
  'shake-vanilla': 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=400&auto=format&fit=crop&q=80',
  'shake-chocolate': 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=400&auto=format&fit=crop&q=80',
  'shake-mango': 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?w=400&auto=format&fit=crop&q=80',
  'shake-strawberry': 'https://images.unsplash.com/photo-1726765809820-80c09e800f3b?w=400&auto=format&fit=crop&q=80',
  'shake-oreo': 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&auto=format&fit=crop&q=80',
  'shake-kitkat': 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=400&auto=format&fit=crop&q=80',
  'shake-pan': 'https://images.unsplash.com/photo-1664472688479-167c2b9ff0f7?w=400&auto=format&fit=crop&q=80',
  'shake-choco': 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=400&auto=format&fit=crop&q=80',
  'drink-fresh-lime': 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&auto=format&fit=crop&q=80',
  'drink-mint-mojito': 'https://images.unsplash.com/photo-1546171753-97d7676e4602?w=400&auto=format&fit=crop&q=80',
  'drink-watermelon': 'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?w=400&auto=format&fit=crop&q=80',
  'drink-green-apple': 'https://images.unsplash.com/photo-1570696516188-ade861b84a49?w=400&auto=format&fit=crop&q=80',
  'drink-blue-curacao': 'https://images.unsplash.com/photo-1551782450-3939704166fc?w=400&auto=format&fit=crop&q=80',
  'drink-coke': 'https://images.unsplash.com/photo-1629654613528-5d0a2e4166de?w=400&auto=format&fit=crop&q=80',
  'drink-sprite': 'https://images.unsplash.com/photo-1721780793069-5576631f1b46?w=400&auto=format&fit=crop&q=80',
  'drink-water': 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&auto=format&fit=crop&q=80',
  'lassi-meethi': 'https://images.unsplash.com/photo-1738986589529-4e64555b399a?w=400&auto=format&fit=crop&q=80',
  'lassi-namkeen': 'https://images.unsplash.com/photo-1692620609860-be6717812f71?w=400&auto=format&fit=crop&q=80',
  'kullar-chai-simple': 'https://images.unsplash.com/photo-1630748662359-40a2105640c7?w=400&auto=format&fit=crop&q=80',
  'kullar-chai-adrak': 'https://images.unsplash.com/photo-1666196389175-630e3b80ad91?w=400&auto=format&fit=crop&q=80',
  'kullar-chai-elaichi': 'https://images.unsplash.com/photo-1708782340355-5402aaf57201?w=400&auto=format&fit=crop&q=80',
};
const BEVERAGE_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&auto=format&fit=crop&q=80';

// ── Tacos ──────────────────────────────────────────────────────────────────
const TACOS_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1703073185774-a38e4e68c205?w=400&auto=format&fit=crop&q=80';

// ── Stubs ──────────────────────────────────────────────────────────────────
const STUBS_IMAGES: Record<string, string> = {
  'stub-plain-garlic-bread': 'https://images.unsplash.com/photo-1573140401552-3fab0b24306f?w=400&auto=format&fit=crop&q=80',
  'stub-stuffed-garlic-bread': 'https://images.unsplash.com/photo-1772223460178-409a9ae69c99?w=400&auto=format&fit=crop&q=80',
  'stub-calzone-pocket': 'https://images.unsplash.com/photo-1753656681797-3234c89d6d4d?w=400&auto=format&fit=crop&q=80',
};
const STUBS_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1573140401552-3fab0b24306f?w=400&auto=format&fit=crop&q=80';

// ── Maggie ─────────────────────────────────────────────────────────────────
const MAGGIE_IMAGES: Record<string, string> = {
  'maggie-plain': 'https://images.unsplash.com/photo-1585478259715-1c195ae2b568?w=400&auto=format&fit=crop&q=80',
  'maggie-masala': 'https://images.unsplash.com/photo-1749409247614-ed616a5bf223?w=400&auto=format&fit=crop&q=80',
  'maggie-cheese': 'https://images.unsplash.com/photo-1585410304004-56ae05651552?w=400&auto=format&fit=crop&q=80',
  'maggie-tandoori': 'https://images.unsplash.com/photo-1622289211869-4bf123249abf?w=400&auto=format&fit=crop&q=80',
};
const SANDWICH_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&auto=format&fit=crop&q=80';
const MAGGIE_IMAGE_DEFAULT = 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&auto=format&fit=crop&q=80';

export const menuItemsSeed: MenuItem[] = [
  // Pizza
  ...PIZZA_ITEMS.map<MenuItem>((p) => ({
    id: p.id,
    name: p.name,
    description: `${p.group} · Regular ₹${p.prices.Regular} / Medium ₹${p.prices.Medium} / Large ₹${p.prices.Large}`,
    price: p.prices.Regular,
    imageUrl: PIZZA_IMAGES[p.id] ?? PIZZA_IMAGE_DEFAULT,
    category: 'Pizza',
    dietary: 'veg',
    available: true,
    featured: p.group === 'NEW',
    badge: p.isNew ? 'NEW' : undefined,
  })),

  // Chinese
  ...CHINESE_ITEMS.map<MenuItem>((c) => ({
    id: c.id,
    name: c.name,
    description: c.hasHalf
      ? `Half ₹${c.halfPrice} / Full ₹${c.fullPrice}`
      : `Full ₹${c.fullPrice}`,
    price: c.hasHalf && c.halfPrice ? c.halfPrice : c.fullPrice,
    imageUrl: CHINESE_IMAGES[c.id] ?? CHINESE_IMAGE_DEFAULT,
    category: 'Chinese',
    dietary: 'veg',
    available: true,
  })),

  // Coffee
  ...COFFEE_ITEMS.map<MenuItem>((c) => ({
    id: c.id,
    name: c.name,
    description: `Hot ₹${c.hotPrice} / Cold ₹${c.coldPrice}`,
    price: c.hotPrice,
    imageUrl: COFFEE_IMAGES[c.id] ?? COFFEE_IMAGE_DEFAULT,
    category: 'Coffee',
    dietary: 'veg',
    available: true,
  })),

  // Simple one-price items
  ...SIMPLE_MENU_ITEMS.map<MenuItem>((i) => {
    let imageUrl: string | undefined;
    switch (i.category) {
      case 'Burger':
        imageUrl = BURGER_IMAGES[i.id] ?? BURGER_IMAGE_DEFAULT;
        break;
      case 'Pasta':
        imageUrl = PASTA_IMAGES[i.id] ?? PASTA_IMAGE_DEFAULT;
        break;
      case 'Sides':
        imageUrl = SIDES_IMAGES[i.id] ?? SIDES_IMAGE_DEFAULT;
        break;
      case 'Wrap':
        imageUrl = WRAP_IMAGES[i.id] ?? WRAP_IMAGE_DEFAULT;
        break;
      case 'Fries':
        imageUrl = FRIES_IMAGES[i.id] ?? FRIES_IMAGE_DEFAULT;
        break;
      case 'Salad':
        imageUrl = SALAD_IMAGES[i.id] ?? SALAD_IMAGE_DEFAULT;
        break;
      case 'Ice Cream':
        imageUrl = ICECREAM_IMAGES[i.id] ?? ICECREAM_IMAGE_DEFAULT;
        break;
      case 'Beverages':
        imageUrl = BEVERAGE_IMAGES[i.id] ?? BEVERAGE_IMAGE_DEFAULT;
        break;
      case 'Tacos':
        imageUrl = TACOS_IMAGE_DEFAULT;
        break;
      case 'Stubs':
        imageUrl = STUBS_IMAGES[i.id] ?? STUBS_IMAGE_DEFAULT;
        break;
      case 'Maggie':
        imageUrl = MAGGIE_IMAGES[i.id] ?? MAGGIE_IMAGE_DEFAULT;
        break;
      case 'Sandwich':
        imageUrl = SANDWICH_IMAGE_DEFAULT;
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
