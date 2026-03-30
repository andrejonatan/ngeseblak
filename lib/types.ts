export type FoodCategory =
  | 'Pizza'
  | 'Burger'
  | 'Pasta'
  | 'Chinese'
  | 'Sides'
  | 'Wrap'
  | 'Fries'
  | 'Salad'
  | 'Shake'
  | 'Drinks'
  | 'Lassi'
  | 'Coffee'
  | 'Tacos'
  | 'Stubs'
  | 'Maggie'
  | 'Parcel'
  | 'Kullar Chai'
  | 'Ice Cream'
  | 'Beverages'
  | 'Sandwich';

export type Dietary = 'veg' | 'non-veg';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number; // INR
  imageUrl?: string;
  category: FoodCategory;
  dietary: Dietary;
  spicy?: 0 | 1 | 2 | 3;
  available: boolean;
  featured?: boolean;
  badge?: 'NEW';
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface Address {
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  pincode: string;
}

export interface OrderLine {
  itemId: string;
  name: string;
  unitPrice: number;
  qty: number;
}

export interface Order {
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  orderType: 'delivery' | 'pickup' | 'dine-in';
  address?: Address;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  tax: number;
  deliveryFee: number;
  total: number;
}

