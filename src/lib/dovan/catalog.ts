export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  original: number;
  unit: string;
  rating: number;
  reviews: number;
  image: string;
  badge?: string;
  stock: number;
  status: string;
  description: string;
  brand?: string;
  origin?: string;
  storage?: string;
  shelfLife?: string;
  returnPolicy?: string;
  highlights?: string[];
};
export const categories = [
  "Fruits & Vegetables",
  "Dairy & Eggs",
  "Meat & Seafood",
  "Bakery",
  "Pantry Essentials",
  "Beverages",
  "Snacks & Sweets",
  "Household",
];
export const money = (value: number) => `Rs. ${value.toLocaleString("en-US")}`;
export function cartTotal(cart: Record<string, number>, products: Product[]) {
  return products.reduce((sum, p) => sum + p.price * (cart[p.id] ?? 0), 0);
}
export function changeQuantity(
  cart: Record<string, number>,
  id: string,
  amount: number,
  stock: number,
): Record<string, number> {
  const next = { ...cart };
  const quantity = Math.max(0, Math.min(stock, (cart[id] ?? 0) + amount));
  if (quantity === 0) delete next[id];
  else next[id] = quantity;
  return next;
}
export type DemoOrder = {
  id: string;
  date: string;
  total: number;
  status: string;
  items: { id: string; quantity: number }[];
  address: string;
  payment: string;
};
export const initialOrders: DemoOrder[] = [
  {
    id: "DV-10482",
    date: "Nov 27, 2026",
    total: 1840,
    status: "Delivered",
    items: [
      { id: "avocado", quantity: 2 },
      { id: "milk", quantity: 1 },
    ],
    address: "Lazimpat, Kathmandu",
    payment: "Cash on delivery",
  },
  {
    id: "DV-10491",
    date: "Nov 28, 2026",
    total: 960,
    status: "Preparing",
    items: [
      { id: "bread", quantity: 1 },
      { id: "eggs", quantity: 1 },
    ],
    address: "Lazimpat, Kathmandu",
    payment: "Cash on delivery",
  },
];
export const initialProducts: Product[] = [
  {
    id: "avocado",
    name: "Fresh Hass Avocado",
    category: categories[0] ?? "",
    price: 320,
    original: 400,
    unit: "2 pcs",
    rating: 4.8,
    reviews: 124,
    image: "avocado",
    badge: "20% OFF",
    stock: 48,
    status: "Approved",
    description:
      "Creamy, perfectly ripe Hass avocados, handpicked for their rich flavor. A delicious addition to salads, toast, and your everyday meals.",
  },
  {
    id: "banana",
    name: "Organic Bananas",
    category: categories[0] ?? "",
    price: 120,
    original: 150,
    unit: "1 dozen",
    rating: 4.7,
    reviews: 86,
    image: "banana",
    badge: "ORGANIC",
    stock: 86,
    status: "Approved",
    description:
      "Naturally sweet, farm-fresh bananas. Grown with care and selected at just the right ripeness for your fruit bowl.",
  },
  {
    id: "strawberry",
    name: "Sweet Strawberries",
    category: categories[0] ?? "",
    price: 280,
    original: 350,
    unit: "250 g",
    rating: 4.9,
    reviews: 95,
    image: "strawberry",
    badge: "20% OFF",
    stock: 24,
    status: "Approved",
    description:
      "Juicy, bright strawberries bursting with sweetness. Carefully packed to stay fresh from the farm to your doorstep.",
  },
  {
    id: "milk",
    name: "Fresh Whole Milk",
    category: categories[1] ?? "",
    price: 110,
    original: 130,
    unit: "1 litre",
    rating: 4.8,
    reviews: 210,
    image: "milk",
    stock: 105,
    status: "Approved",
    description:
      "Fresh pasteurized whole milk from trusted local dairy farms. Rich, wholesome, and perfect for your morning cup.",
  },
  {
    id: "bread",
    name: "Artisan Sourdough Bread",
    category: categories[3] ?? "",
    price: 250,
    original: 300,
    unit: "500 g",
    rating: 4.9,
    reviews: 67,
    image: "bread",
    badge: "BESTSELLER",
    stock: 18,
    status: "Approved",
    description:
      "Slow-fermented artisan sourdough with a crisp golden crust and a soft, airy center. Baked fresh every morning.",
  },
  {
    id: "eggs",
    name: "Free Range Brown Eggs",
    category: categories[1] ?? "",
    price: 240,
    original: 280,
    unit: "6 pcs",
    rating: 4.8,
    reviews: 142,
    image: "eggs",
    stock: 76,
    status: "Approved",
    description:
      "Farm-fresh brown eggs from free-range hens, carefully checked and packed. A wholesome kitchen essential.",
  },
  {
    id: "tomato",
    name: "Vine-Ripened Tomatoes",
    category: categories[0] ?? "",
    price: 90,
    original: 120,
    unit: "500 g",
    rating: 4.6,
    reviews: 58,
    image: "tomato",
    badge: "25% OFF",
    stock: 54,
    status: "Approved",
    description:
      "Vibrant, vine-ripened tomatoes with a naturally sweet flavor. Freshly picked for salads and everyday cooking.",
  },
  {
    id: "broccoli",
    name: "Fresh Green Broccoli",
    category: categories[0] ?? "",
    price: 160,
    original: 200,
    unit: "500 g",
    rating: 4.7,
    reviews: 72,
    image: "broccoli",
    badge: "ORGANIC",
    stock: 36,
    status: "Approved",
    description:
      "Fresh, crisp green broccoli, full of goodness. Perfect for roasting, steaming, and your favorite stir-fry.",
  },
  {
    id: "orange",
    name: "Sweet Navel Oranges",
    category: categories[0] ?? "",
    price: 220,
    original: 260,
    unit: "1 kg",
    rating: 4.8,
    reviews: 102,
    image: "orange",
    stock: 62,
    status: "Approved",
    description:
      "Sweet, juicy oranges with a refreshing citrus flavor. Hand-selected for quality and natural goodness.",
  },
];
