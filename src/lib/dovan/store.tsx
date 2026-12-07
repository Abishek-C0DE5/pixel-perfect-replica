"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { toast } from "sonner";
import {
  initialProducts,
  initialOrders,
  changeQuantity,
  type Product,
  type DemoOrder,
} from "./catalog";
import { initialHeroSlides, initialPages, type HeroSlide, type CmsPage } from "./cms";

export type DemoProfile = {
  name: string;
  email: string;
  phone: string;
  username?: string;
  gender?: string;
  avatarUrl?: string;
};

export type ProductQuestion = {
  id: string;
  productId: string;
  author: string;
  question: string;
  askedAt: string;
  answer?: string;
  answeredBy?: string;
};

export type PromoOffer = {
  code: string;
  badge: string;
  title: string;
  desc: string;
  expiry: string;
  type: "percent" | "flat" | "free-delivery" | "points";
  value: number;
  minSubtotal?: number;
};

export const PROMO_OFFERS: PromoOffer[] = [
  {
    code: "FRESH20",
    badge: "20% OFF",
    title: "Fresh produce savings",
    desc: "20% off seasonal fruits & vegetables on orders above Rs. 1,000.",
    expiry: "Valid until Dec 15, 2026",
    type: "percent",
    value: 20,
    minSubtotal: 1000,
  },
  {
    code: "WELCOME100",
    badge: "Rs. 100 OFF",
    title: "First basket bonus",
    desc: "Flat Rs. 100 off your everyday grocery essentials.",
    expiry: "Valid until Dec 31, 2026",
    type: "flat",
    value: 100,
  },
  {
    code: "FREESHIP",
    badge: "FREE DELIVERY",
    title: "Free valley delivery",
    desc: "Waive the delivery fee on your next Kathmandu Valley order.",
    expiry: "Valid until Dec 20, 2026",
    type: "free-delivery",
    value: 0,
  },
  {
    code: "WEEKEND15",
    badge: "15% OFF",
    title: "Weekend bakery & dairy",
    desc: "15% off artisan sourdough, fresh milk, and farm eggs.",
    expiry: "Weekends only",
    type: "percent",
    value: 15,
  },
  {
    code: "BONUS200",
    badge: "+200 PTS",
    title: "Loyalty bonus points",
    desc: "Claim 200 bonus points instantly to your Dovan balance.",
    expiry: "One-time claim",
    type: "points",
    value: 200,
  },
];

export function calculatePromoDiscount(
  code: string | null,
  subtotal: number,
  baseDelivery: number,
): { discount: number; delivery: number; offer: PromoOffer | null } {
  if (!code || subtotal <= 0) return { discount: 0, delivery: baseDelivery, offer: null };
  const offer = PROMO_OFFERS.find((o) => o.code === code.toUpperCase()) ?? null;
  if (!offer) return { discount: 0, delivery: baseDelivery, offer: null };
  if (offer.minSubtotal && subtotal < offer.minSubtotal) {
    return { discount: 0, delivery: baseDelivery, offer };
  }
  if (offer.type === "percent") {
    return {
      discount: Math.round((subtotal * offer.value) / 100),
      delivery: baseDelivery,
      offer,
    };
  }
  if (offer.type === "flat") {
    return {
      discount: Math.min(subtotal, offer.value),
      delivery: baseDelivery,
      offer,
    };
  }
  if (offer.type === "free-delivery") {
    return { discount: 0, delivery: 0, offer };
  }
  return { discount: 0, delivery: baseDelivery, offer };
}

export type SavedAddress = {
  id: number;
  label: string;
  name: string;
  phone: string;
  address: string;
  province?: string;
  municipality?: string;
  district?: string;
  tole?: string;
  street?: string;
  latitude?: number;
  longitude?: number;
};

const initialAddresses: SavedAddress[] = [
  {
    id: 1,
    label: "Home",
    name: "Abishek Stha",
    phone: "9841234567",
    address: "House 24, Lazimpat Road, Kathmandu",
    province: "Bagmati Province",
    municipality: "Kathmandu Metropolitan City",
    district: "Kathmandu",
    tole: "Lazimpat",
    street: "House 24, Lazimpat Road",
  },
];
const initialProfile: DemoProfile = {
  name: "Abishek Stha",
  email: "abishek.stha@example.com",
  phone: "9841234567",
  username: "abishek.stha",
  gender: "Prefer not to say",
  avatarUrl:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80",
};

type Store = {
  products: Product[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
  cart: Record<string, number>;
  add: (id: string, amount?: number) => void;
  clearCart: () => void;
  favorites: string[];
  favorite: (id: string) => void;
  orders: DemoOrder[];
  setOrders: Dispatch<SetStateAction<DemoOrder[]>>;
  heroSlides: HeroSlide[];
  setHeroSlides: Dispatch<SetStateAction<HeroSlide[]>>;
  pages: CmsPage[];
  setPages: Dispatch<SetStateAction<CmsPage[]>>;
  profile: DemoProfile;
  setProfile: Dispatch<SetStateAction<DemoProfile>>;
  addresses: SavedAddress[];
  setAddresses: Dispatch<SetStateAction<SavedAddress[]>>;
  productQuestions: ProductQuestion[];
  setProductQuestions: Dispatch<SetStateAction<ProductQuestion[]>>;
  location: string;
  setLocation: (v: string) => void;
  role: string;
  setRole: (v: string) => void;
  points: number;
  setPoints: Dispatch<SetStateAction<number>>;
  appliedPromo: string | null;
  setAppliedPromo: Dispatch<SetStateAction<string | null>>;
  claimedBonusCodes: string[];
  applyPromo: (rawCode: string) => { ok: boolean; message: string };
};

const Context = createContext<Store | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [orders, setOrders] = useState(initialOrders);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(initialHeroSlides);
  const [pages, setPages] = useState<CmsPage[]>(initialPages);
  const [profile, setProfile] = useState<DemoProfile>(initialProfile);
  const [addresses, setAddresses] = useState<SavedAddress[]>(initialAddresses);
  const [productQuestions, setProductQuestions] = useState<ProductQuestion[]>([]);
  const [location, setLocation] = useState("Kathmandu");
  const [role, setRole] = useState("Customer");
  const [points, setPoints] = useState(1250);
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [claimedBonusCodes, setClaimedBonusCodes] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("dovan-demo-v1");
      if (saved) {
        const v = JSON.parse(saved);
        if (v.cart) setCart(v.cart);
        if (Array.isArray(v.favorites)) setFavorites(v.favorites);
        if (Array.isArray(v.orders)) setOrders(v.orders);
        if (Array.isArray(v.products)) setProducts(v.products);
        if (Array.isArray(v.heroSlides) && v.heroSlides.length > 0) setHeroSlides(v.heroSlides);
        if (Array.isArray(v.pages)) setPages(v.pages);
        if (v.profile && typeof v.profile.name === "string") {
          setProfile({ ...initialProfile, ...v.profile });
        }
        if (Array.isArray(v.addresses)) setAddresses(v.addresses);
        if (Array.isArray(v.productQuestions)) setProductQuestions(v.productQuestions);
        if (v.location) setLocation(v.location);
        if (typeof v.points === "number") setPoints(v.points);
        if (typeof v.appliedPromo === "string") setAppliedPromo(v.appliedPromo);
        if (Array.isArray(v.claimedBonusCodes)) setClaimedBonusCodes(v.claimedBonusCodes);
      }
    } catch {
      /* Invalid saved demo state is safely replaced. */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      try {
        window.localStorage?.setItem?.(
          "dovan-demo-v1",
          JSON.stringify({
            cart,
            favorites,
            orders,
            products,
            heroSlides,
            pages,
            profile,
            addresses,
            productQuestions,
            location,
            points,
            appliedPromo,
            claimedBonusCodes,
          }),
        );
      } catch {
        /* Storage may be unavailable in restricted browsing contexts. */
      }
    }
  }, [
    ready,
    cart,
    favorites,
    orders,
    products,
    heroSlides,
    pages,
    profile,
    addresses,
    productQuestions,
    location,
    points,
    appliedPromo,
    claimedBonusCodes,
  ]);

  const add = (id: string, amount = 1) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    setCart((old) => changeQuantity(old, id, amount, product.stock));
    if (amount > 0) toast.success(`${product.name} added to cart`);
  };

  const favorite = (id: string) =>
    setFavorites((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));

  const applyPromo = (rawCode: string): { ok: boolean; message: string } => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      return { ok: false, message: "Please enter an offer code." };
    }
    const offer = PROMO_OFFERS.find((o) => o.code === normalized);
    if (!offer) {
      return { ok: false, message: `Offer code "${normalized}" is not valid.` };
    }
    if (offer.type === "points") {
      if (claimedBonusCodes.includes(offer.code)) {
        return { ok: false, message: `${offer.code} has already been claimed.` };
      }
      setPoints((p) => p + offer.value);
      setClaimedBonusCodes((old) => [...old, offer.code]);
      return { ok: true, message: `+${offer.value} bonus points added to your account!` };
    }
    setAppliedPromo(offer.code);
    return { ok: true, message: `${offer.code} applied — ${offer.badge} on your next basket!` };
  };

  return (
    <Context.Provider
      value={{
        products,
        setProducts,
        cart,
        add,
        clearCart: () => {
          setCart({});
          setAppliedPromo(null);
        },
        favorites,
        favorite,
        orders,
        setOrders,
        heroSlides,
        setHeroSlides,
        pages,
        setPages,
        profile,
        setProfile,
        addresses,
        setAddresses,
        productQuestions,
        setProductQuestions,
        location,
        setLocation,
        role,
        setRole,
        points,
        setPoints,
        appliedPromo,
        setAppliedPromo,
        claimedBonusCodes,
        applyPromo,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useDemo() {
  const context = useContext(Context);
  if (!context) throw new Error("DemoProvider is required");
  return context;
}
