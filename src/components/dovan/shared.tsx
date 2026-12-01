"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Grid2X2,
  Heart,
  Home,
  MapPin,
  Menu,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useDemo } from "@/lib/dovan/store";
import { cartTotal, money, type Product } from "@/lib/dovan/catalog";
import { productImages } from "./images";
import { toast } from "sonner";

export type ShopSearch = {
  q?: string;
  category?: string;
  deals?: boolean;
  sort?: string;
};

export function shopHref(search?: ShopSearch): string {
  if (!search) return "/shop";
  const params = new URLSearchParams();
  if (search.q) params.set("q", search.q);
  if (search.category) params.set("category", search.category);
  if (search.deals) params.set("deals", "true");
  if (search.sort) params.set("sort", search.sort);
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Dovan home">
      dovan
      <span className="brand-dot" />
    </Link>
  );
}

export function RoleSwitcher() {
  const router = useRouter();
  const { setRole } = useDemo();
  const pathname = usePathname() ?? "/";
  const role = pathname.startsWith("/admin")
    ? "Admin"
    : pathname.startsWith("/seller")
      ? "Seller"
      : pathname.startsWith("/delivery")
        ? "Delivery"
        : "Customer";

  return (
    <div className="flex items-center gap-1">
      <span className="text-[10px] opacity-70">Demo:</span>
      <select
        className="role-select"
        aria-label="Demo role"
        value={role}
        onChange={(e) => {
          const r = e.target.value;
          setRole(r);
          if (r === "Customer") router.push("/");
          else if (r === "Admin") router.push("/admin/overview");
          else if (r === "Seller") router.push("/seller/overview");
          else router.push("/delivery/overview");
        }}
      >
        <option>Customer</option>
        <option>Admin</option>
        <option>Seller</option>
        <option>Delivery</option>
      </select>
    </div>
  );
}

export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  return (
    <div className="modal-overlay" onClick={close}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-heading">
          <h2>{title}</h2>
          <Button variant="ghost" size="icon" onClick={close} aria-label="Close dialog">
            <X />
          </Button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function Header() {
  const { cart, products, favorites, location, setLocation, add } = useDemo();
  const [search, setSearch] = useState("");
  const [locationOpen, setLocationOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartItems = products.filter((p) => (cart[p.id] ?? 0) > 0);
  const subtotal = cartTotal(cart, products);
  const delivery = subtotal >= 2000 || subtotal === 0 ? 0 : 100;

  return (
    <>
      <header className="bg-background">
        <div className="container-dovan header-main">
          <Brand />
          <Button
            variant="ghost"
            className="header-location px-0"
            onClick={() => setLocationOpen(true)}
          >
            <MapPin size={20} />
            <div className="text-left">
              <span className="block text-[10px] text-muted-foreground font-normal">
                Delivering to
              </span>
              <span className="flex gap-2 items-center text-xs">
                {location}
                <ChevronDown size={12} />
              </span>
            </div>
          </Button>
          <form
            className="searchbox"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(shopHref({ q: search }));
            }}
          >
            <Search size={18} className="ml-3 text-muted-foreground" />
            <input
              aria-label="Search products"
              placeholder="Search for fruits, groceries and more..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button type="submit" size="sm">
              Search
            </Button>
          </form>
          <div className="header-actions">
            <div className="relative">
              <Button
                variant="ghost"
                className="header-action account p-0"
                onClick={() => setAccountOpen(!accountOpen)}
              >
                <UserRound size={21} />
                <span className="label text-left">
                  <span className="block text-[10px] font-normal text-muted-foreground">
                    Hello, Abishek
                  </span>
                  <span className="text-xs">My account</span>
                </span>
              </Button>
              {accountOpen && (
                <div className="absolute right-0 top-10 z-50 w-44 border border-border bg-background p-3 rounded-md shadow-sm">
                  <Link
                    href="/account/profile"
                    className="block p-2 text-xs"
                    onClick={() => setAccountOpen(false)}
                  >
                    My profile
                  </Link>
                  <Link
                    href="/account/orders"
                    className="block p-2 text-xs"
                    onClick={() => setAccountOpen(false)}
                  >
                    My orders
                  </Link>
                  <Link
                    href="/account/rewards"
                    className="block p-2 text-xs"
                    onClick={() => setAccountOpen(false)}
                  >
                    Rewards & points
                  </Link>
                </div>
              )}
            </div>
            <Link className="header-action" href="/account/favorites" aria-label="Favorites">
              <span className="relative inline-flex shrink-0">
                <Heart size={21} />
                {favorites.length > 0 && <b className="counter">{favorites.length}</b>}
              </span>
            </Link>
            <button
              type="button"
              className="header-action text-left cursor-pointer"
              aria-label="Shopping cart"
              onClick={() => setCartOpen(true)}
            >
              <span className="relative inline-flex shrink-0">
                <ShoppingCart size={22} />
                {totalItems > 0 && <b className="counter">{totalItems}</b>}
              </span>
              <span className="label">
                <span className="block text-[10px] text-muted-foreground">My cart</span>
                <strong className="text-xs">{money(subtotal)}</strong>
              </span>
            </button>
          </div>
        </div>
        <div className="nav-row">
          <nav className="container-dovan nav-inner">
            <Link href="/shop" className="nav-category">
              <Menu size={16} /> All categories <ChevronDown size={12} />
            </Link>
            <Link href="/" className={pathname === "/" ? "active" : ""}>
              Home
            </Link>
            <Link href="/shop">Shop all</Link>
            <Link href={shopHref({ deals: true })} className="flex items-center gap-1.5">
              <span className="text-warning">ϟ</span> Special deals
            </Link>
            <Link href={shopHref({ sort: "new" })}>New arrivals</Link>
            <Link href={shopHref({ category: "Fruits & Vegetables" })} className="nav-extra">
              Fresh & organic
            </Link>
            <Link href="/account/rewards" className="nav-extra">
              Rewards
            </Link>
            <span className="ml-auto hidden lg:flex gap-2 items-center text-muted-foreground text-[11px]">
              <ShieldCheck size={14} /> Quality you can trust
            </span>
          </nav>
        </div>
      </header>
      {locationOpen && (
        <Modal title="Your delivery location" close={() => setLocationOpen(false)}>
          <p className="text-muted-foreground text-sm mb-5">
            Choose where you would like your fresh finds delivered.
          </p>
          {["Kathmandu", "Lalitpur", "Bhaktapur", "Pokhara"].map((city) => (
            <Button
              key={city}
              variant="outline"
              className="w-full mb-3 justify-between"
              onClick={() => {
                setLocation(city);
                setLocationOpen(false);
                toast.success(`Delivery location updated to ${city}`);
              }}
            >
              {city}
              {location === city ? <Check /> : <MapPin />}
            </Button>
          ))}
        </Modal>
      )}
      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent side="right" className="flex flex-col w-full sm:max-w-md p-0 gap-0">
          <SheetHeader className="px-6 py-5 border-b border-border text-left">
            <SheetTitle className="text-base font-bold">
              Your basket ({totalItems})
            </SheetTitle>
            <SheetDescription className="text-xs">
              {subtotal >= 2000
                ? "You qualify for free delivery."
                : subtotal > 0
                  ? `Add ${money(2000 - subtotal)} more for free delivery.`
                  : "Free delivery on orders over Rs. 2,000."}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {!cartItems.length ? (
              <div className="py-12">
                <Empty
                  title="Your basket is waiting"
                  text="Fill it with fresh favorites and everyday goodness."
                  icon={ShoppingBag}
                />
              </div>
            ) : (
              <div className="divide-y divide-border">
                {cartItems.map((p) => (
                  <div key={p.id} className="flex gap-3 py-4 items-center">
                    <Link
                      href={`/product/${p.id}`}
                      onClick={() => setCartOpen(false)}
                      className="shrink-0"
                    >
                      <img
                        src={productImages[p.image]}
                        alt={p.name}
                        className="w-16 h-16 object-contain rounded-md bg-muted p-1"
                        width={64}
                        height={64}
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${p.id}`}
                        onClick={() => setCartOpen(false)}
                        className="text-xs font-semibold block truncate hover:text-primary"
                      >
                        {p.name}
                      </Link>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {p.unit} · {money(p.price)}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <Quantity value={cart[p.id] ?? 0} onChange={(n) => add(p.id, n)} />
                        <strong className="text-xs">
                          {money(p.price * (cart[p.id] ?? 0))}
                        </strong>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground shrink-0"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => add(p.id, -(cart[p.id] ?? 0))}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          {cartItems.length > 0 && (
            <div className="border-t border-border px-6 py-5 bg-muted/40 space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Delivery</span>
                <span className={delivery === 0 ? "text-primary font-medium" : ""}>
                  {delivery === 0 ? "Free" : money(delivery)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold border-t border-border pt-3">
                <span>Total</span>
                <span>{money(subtotal + delivery)}</span>
              </div>
              <Button asChild className="w-full h-11">
                <Link href="/checkout" onClick={() => setCartOpen(false)}>
                  Proceed to checkout
                  <ArrowRight size={15} />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full h-10 text-xs"
              >
                <Link href="/cart" onClick={() => setCartOpen(false)}>
                  View full basket
                </Link>
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

export function Footer() {
  const [email, setEmail] = useState("");
  return (
    <footer className="footer">
      <div className="container-dovan">
        <div className="newsletter">
          <div>
            <h3>A little freshness in your inbox.</h3>
            <p>Be the first to know about fresh arrivals, special offers, and more.</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("You’re on the list! Thank you for subscribing.");
              setEmail("");
            }}
          >
            <input
              aria-label="Newsletter email"
              placeholder="Your email address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" className="h-11">
              Subscribe <ArrowRight />
            </Button>
          </form>
        </div>
        <div className="footer-grid">
          <div>
            <Brand />
            <p>
              Your everyday essentials, thoughtfully chosen. Fresh groceries and a little more joy,
              delivered to your door.
            </p>
            <div className="flex gap-2 text-primary text-xs">
              <MapPin size={15} /> Kathmandu, Nepal
            </div>
          </div>
          <div>
            <h4>Explore Dovan</h4>
            <Link href="/shop">Shop all products</Link>
            <Link href={shopHref({ deals: true })}>Special deals</Link>
            <Link href={shopHref({ sort: "new" })}>New arrivals</Link>
            <Link href="/account/rewards">Dovan rewards</Link>
          </div>
          <div>
            <h4>Here to help</h4>
            <Link href="/account/support">Contact & support</Link>
            <Link href="/account/orders">Track your order</Link>
            <Link href="/account/addresses">Delivery addresses</Link>
            <Link href="/account/settings">Account settings</Link>
          </div>
          <div>
            <h4>Grow with us</h4>
            <Link href="/seller/overview">Become a seller</Link>
            <Link href="/delivery/overview">Delivery partners</Link>
            <Link href="/account/referrals">Refer a friend</Link>
            <Link href="/admin/overview">Admin center</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Dovan. All rights reserved.</span>
          <span>Demo storefront · All products, prices, and records are demonstration data.</span>
          <span className="flex items-center gap-2">
            <ShieldCheck size={13} /> Safe & secure shopping
          </span>
        </div>
      </div>
    </footer>
  );
}

export function MobileNav() {
  const pathname = usePathname() ?? "/";
  return (
    <nav className="mobile-nav">
      <Link href="/" className={pathname === "/" ? "active" : ""}>
        <Home />
        Home
      </Link>
      <Link href="/shop" className={pathname === "/shop" ? "active" : ""}>
        <Grid2X2 />
        Shop
      </Link>
      <Link href="/account/favorites" className={pathname === "/account/favorites" ? "active" : ""}>
        <Heart />
        Favorites
      </Link>
      <Link href="/cart" className={pathname === "/cart" ? "active" : ""}>
        <ShoppingBag />
        Cart
      </Link>
      <Link
        href="/account/profile"
        className={
          pathname.startsWith("/account") && pathname !== "/account/favorites" ? "active" : ""
        }
      >
        <UserRound />
        Account
      </Link>
    </nav>
  );
}

export function ProductCard({ product: p }: { product: Product }) {
  const { add, favorite, favorites, cart } = useDemo();
  const liked = favorites.includes(p.id);
  return (
    <article className="product-card">
      {p.badge && <span className="product-badge">{p.badge}</span>}
      <Button
        size="icon"
        variant="ghost"
        className={`favorite ${liked ? "is-favorite" : ""}`}
        aria-label={`${liked ? "Remove" : "Add"} ${p.name} ${liked ? "from" : "to"} favorites`}
        onClick={() => favorite(p.id)}
      >
        <Heart size={15} fill={liked ? "currentColor" : "none"} />
      </Button>
      <Link href={`/product/${p.id}`} className="product-image">
        <img src={productImages[p.image]} alt={p.name} loading="lazy" width={220} height={220} />
      </Link>
      <p className="category">{p.category}</p>
      <Link href={`/product/${p.id}`}>
        <h3>{p.name}</h3>
      </Link>
      <p className="unit">{p.unit}</p>
      <div className="product-rating">
        <Star />
        <span>{p.rating}</span>
        <span className="text-muted-foreground">({p.reviews})</span>
      </div>
      <div className="flex justify-between items-center mt-3 gap-1">
        <div className="product-price">
          {money(p.price)}
          <del>{money(p.original)}</del>
        </div>
        <Button
          className="add-small"
          size="icon"
          variant="secondary"
          onClick={() => add(p.id)}
          aria-label={`Add ${p.name} to cart`}
          disabled={p.stock === 0}
        >
          {cart[p.id] ? <Check size={13} /> : <Plus size={14} />}
        </Button>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard product={p} key={p.id} />
      ))}
    </div>
  );
}

export function SectionHeading({
  title,
  subtitle,
  search = {},
}: {
  title: string;
  subtitle?: string;
  search?: ShopSearch;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <Link href={shopHref(search)} className="view-all">
        View all
        <ArrowRight size={14} />
      </Link>
    </div>
  );
}

export function Quantity({
  value,
  onChange,
}: {
  value: number;
  onChange: (amount: number) => void;
}) {
  return (
    <div className="quantity">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Decrease quantity"
        onClick={() => onChange(-1)}
      >
        <Minus size={12} />
      </Button>
      <span>{value}</span>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Increase quantity"
        onClick={() => onChange(1)}
      >
        <Plus size={12} />
      </Button>
    </div>
  );
}

export function Breadcrumb({ items }: { items: string[] }) {
  return (
    <div className="breadcrumb">
      <Link href="/">Home</Link>
      {items.map((x, i) => (
        <span key={i} className="flex items-center gap-2">
          <ChevronRight size={12} />
          {x}
        </span>
      ))}
    </div>
  );
}

export function Status({ value }: { value: string }) {
  return (
    <span
      className={`status ${["Pending", "Preparing", "Assigned", "In transit", "Open", "Pending review"].includes(value) ? "pending" : ""} ${["Rejected", "Cancelled", "Offline"].includes(value) ? "rejected" : ""}`}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {value}
    </span>
  );
}

export function Empty({
  title,
  text,
  icon = ShoppingBag,
}: {
  title: string;
  text: string;
  icon?: typeof ShoppingBag;
}) {
  const Icon = icon;
  return (
    <div className="empty-state">
      <Icon size={40} strokeWidth={1.3} />
      <h2>{title}</h2>
      <p>{text}</p>
      <Button asChild>
        <Link href="/shop">
          Explore fresh finds
          <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
