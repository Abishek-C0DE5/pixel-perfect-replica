"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Package,
  ArrowRight,
  ImagePlus,
  ArrowLeft,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Modal, Status } from "./shared";
import { useDemo } from "@/lib/dovan/store";
import { categories, money, type Product } from "@/lib/dovan/catalog";
import { adminSectionMeta } from "@/lib/dovan/management";
import { productImages } from "./images";
import { toast } from "sonner";
export function ProductForm({ product, done }: { product?: Product; done: () => void }) {
  const { setProducts } = useDemo();
  const [preview, setPreview] = useState(product ? productImages[product.image] : "");
  const [imageKey, setImageKey] = useState(product?.image ?? "avocado");
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        const price = Number(d.get("price"));
        const stock = Number(d.get("stock"));
        const original = Number(d.get("original"));
        if (price <= 0 || stock < 0 || original < price) {
          toast.error(
            "Price must be positive, original price must not be lower, and stock cannot be negative.",
          );
          return;
        }
        const highlightsRaw = String(d.get("highlights") ?? "");
        const highlights = highlightsRaw
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        const p: Product = {
          id: product?.id ?? `product-${Date.now()}`,
          name: String(d.get("name")),
          category: String(d.get("category")),
          price,
          original,
          stock,
          unit: String(d.get("unit")),
          description: String(d.get("description")),
          brand: String(d.get("brand") ?? "").trim() || undefined,
          origin: String(d.get("origin") ?? "").trim() || undefined,
          storage: String(d.get("storage") ?? "").trim() || undefined,
          shelfLife: String(d.get("shelfLife") ?? "").trim() || undefined,
          returnPolicy: String(d.get("returnPolicy") ?? "").trim() || undefined,
          highlights: highlights.length > 0 ? highlights : undefined,
          image: imageKey,
          rating: product?.rating ?? 0,
          reviews: product?.reviews ?? 0,
          status: product?.status ?? "Pending",
        };
        setProducts((old) => (product ? old.map((x) => (x.id === p.id ? p : x)) : [...old, p]));
        toast.success(product ? "Product updated." : "Product submitted for demo approval.");
        done();
      }}
    >
      <div className="form-grid">
        <label className="form-field md:col-span-2">
          Product name
          <input
            name="name"
            required
            minLength={3}
            defaultValue={product?.name}
            placeholder="e.g. Fresh Hass Avocado"
          />
        </label>
        <label className="form-field">
          Category
          <select name="category" defaultValue={product?.category}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="form-field">
          Unit
          <input
            name="unit"
            required
            defaultValue={product?.unit}
            placeholder="e.g. 500 g or 2 pcs"
          />
        </label>
        <label className="form-field">
          Selling price (Rs.)
          <input name="price" type="number" required min={1} defaultValue={product?.price} />
        </label>
        <label className="form-field">
          Original price (Rs.)
          <input name="original" type="number" required min={1} defaultValue={product?.original} />
        </label>
        <label className="form-field">
          Stock quantity
          <input name="stock" type="number" required min={0} defaultValue={product?.stock ?? 0} />
        </label>
        <label className="form-field">
          Catalog image
          <select
            value={imageKey}
            onChange={(e) => {
              setImageKey(e.target.value);
              setPreview(productImages[e.target.value]);
            }}
          >
            {Object.keys(productImages).map((key) => (
              <option key={key}>{key}</option>
            ))}
          </select>
        </label>
        <label className="form-field">
          Brand
          <input name="brand" defaultValue={product?.brand} placeholder="e.g. Dovan Fresh" />
        </label>
        <label className="form-field">
          Origin
          <input name="origin" defaultValue={product?.origin} placeholder="e.g. Kavre, Nepal" />
        </label>
        <label className="form-field">
          Storage
          <input
            name="storage"
            defaultValue={product?.storage}
            placeholder="e.g. Keep refrigerated"
          />
        </label>
        <label className="form-field">
          Shelf life
          <input name="shelfLife" defaultValue={product?.shelfLife} placeholder="e.g. 5–7 days" />
        </label>
        <label className="form-field md:col-span-2">
          Return policy
          <input
            name="returnPolicy"
            defaultValue={product?.returnPolicy}
            placeholder="e.g. Instant replacement if not fresh"
          />
        </label>
        <label className="form-field md:col-span-2">
          Highlights (one per line)
          <textarea
            name="highlights"
            rows={3}
            defaultValue={product?.highlights?.join("\n") ?? ""}
            placeholder="Handpicked ripe avocados&#10;Packed same day&#10;No artificial wax"
          />
        </label>
        <label className="form-field md:col-span-2">
          Description
          <textarea
            name="description"
            rows={4}
            required
            minLength={15}
            defaultValue={product?.description}
            placeholder="Describe the product, freshness, and storage..."
          />
        </label>
      </div>
      <div className="border border-dashed border-border p-5 rounded-md flex gap-4 items-center">
        {preview ? (
          <img
            src={preview}
            alt="Selected product"
            width={70}
            height={70}
            className="w-16 h-16 object-contain"
          />
        ) : (
          <ImagePlus size={28} className="text-muted-foreground" />
        )}
        <div className="text-xs">
          <p className="font-semibold">Product photography</p>
          <p className="text-muted-foreground mt-1">Choose a demo catalog image above.</p>
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="outline" type="button" onClick={done}>
          Cancel
        </Button>
        <Button type="submit">
          {product ? "Save changes" : "Submit product"}
          <Check />
        </Button>
      </div>
    </form>
  );
}
const STATUS_TABS = [
  { value: "All statuses", label: "All" },
  { value: "Approved", label: "Approved" },
  { value: "Pending", label: "Pending" },
  { value: "Rejected", label: "Rejected" },
] as const;

function resolveInitialStatus(section: string, statusParam: string | null) {
  const normalized = (statusParam ?? "").toLowerCase();
  if (section === "pending-products" || normalized === "pending") return "Pending";
  if (section === "approved-products" || normalized === "approved") return "Approved";
  if (section === "rejected-products" || normalized === "rejected") return "Rejected";
  return "All statuses";
}

export function ProductManagement({
  role,
  section,
}: {
  role: "admin" | "seller";
  section: string;
}) {
  const { products, setProducts } = useDemo();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(() => resolveInitialStatus(section, statusParam));
  const [editing, setEditing] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Product | null>(null);
  const [sortBy, setSortBy] = useState<"default" | "name" | "price-asc" | "price-desc" | "stock">("default");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setStatus(resolveInitialStatus(section, statusParam));
    setPage(1);
  }, [section, statusParam]);

  const filtered = products
    .filter(
      (p) =>
        (p.name + " " + p.category).toLowerCase().includes(q.toLowerCase()) &&
        (status === "All statuses" || p.status === status),
    )
    .sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "stock") return a.stock - b.stock;
      return 0;
    });
  const rows = filtered.slice((page - 1) * 6, page * 6);
  const isAdmin = role === "admin";
  const update = (id: string, value: string) => {
    setProducts((old) => old.map((p) => (p.id === id ? { ...p, status: value } : p)));
    toast.success(`Product ${value.toLowerCase()}.`);
  };
  return (
    <>
      <div className={isAdmin ? "admin-flat-section" : "space-y-3"}>
        {role === "seller" ? (
          <div className="flex flex-col md:flex-row md:flex-wrap md:items-center md:justify-between gap-3">
            <div
              className="tabs !m-0 !border-b-0 max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="tablist"
              aria-label="Product approval status"
            >
              {STATUS_TABS.map((tab) => {
                const count =
                  tab.value === "All statuses"
                    ? products.length
                    : products.filter((p) => p.status === tab.value).length;
                const active = status === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={active ? "active shrink-0" : "shrink-0"}
                    onClick={() => {
                      setStatus(tab.value);
                      setPage(1);
                    }}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <input
                className="h-8 md:h-9 flex-1 min-w-[140px] max-w-[210px] md:w-[220px] md:flex-none text-xs"
                placeholder="Search products..."
                aria-label="Search management products"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
              />
              <Button size="sm" className="h-8 px-2.5 text-xs w-fit shrink-0" onClick={() => setAdding(true)}>
                <Plus size={13} />
                Add product
              </Button>
            </div>
          </div>
        ) : (
          <div className="admin-header-bar !mb-0">
            <div>
              <h1>Products</h1>
              <p>{adminSectionMeta["products"]?.description}</p>
            </div>
            <div className="admin-header-controls !flex !flex-wrap items-center gap-2 w-full md:w-auto">
              <div className="flex items-center gap-2 w-full md:contents">
                <div className="admin-toolbar-search flex-1 min-w-[140px] max-w-[210px] md:!w-[220px] md:!flex-none !h-8 md:!h-9">
                  <Search size={13} />
                  <input
                    placeholder="Search products..."
                    aria-label="Search management products"
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setPage(1);
                    }}
                  />
                </div>
                <Button
                  size="sm"
                  className="h-8 px-2.5 text-xs w-fit shrink-0 md:order-last"
                  onClick={() => setAdding(true)}
                >
                  <Plus size={13} />
                  Add product
                </Button>
              </div>
              <Select
                value={status}
                onValueChange={(value) => {
                  setStatus(value);
                  setPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Product status filter"
                  className="h-8 w-auto min-w-[120px] md:w-[135px] bg-background text-xs"
                >
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All statuses" className="text-xs">
                    All statuses
                  </SelectItem>
                  <SelectItem value="Approved" className="text-xs">
                    Approved
                  </SelectItem>
                  <SelectItem value="Pending" className="text-xs">
                    Pending
                  </SelectItem>
                  <SelectItem value="Rejected" className="text-xs">
                    Rejected
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={sortBy}
                onValueChange={(value) => {
                  setSortBy(value as typeof sortBy);
                  setPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Sort products"
                  className="h-8 w-auto min-w-[125px] md:w-[145px] bg-background text-xs"
                >
                  <SelectValue placeholder="Sort: Default" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default" className="text-xs">
                    Sort: Default
                  </SelectItem>
                  <SelectItem value="name" className="text-xs">
                    Name (A–Z)
                  </SelectItem>
                  <SelectItem value="price-asc" className="text-xs">
                    Price: Low to high
                  </SelectItem>
                  <SelectItem value="price-desc" className="text-xs">
                    Price: High to low
                  </SelectItem>
                  <SelectItem value="stock" className="text-xs">
                    Stock: Low first
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
        {/* Mobile Product Cards */}
        <div className="md:hidden space-y-3">
          {rows.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-border bg-white p-3.5 space-y-3"
            >
              <div className="flex items-start gap-3">
                <img
                  src={productImages[p.image]}
                  alt={p.name}
                  width={44}
                  height={44}
                  className="w-11 h-11 rounded-lg object-contain border border-border/60 p-1 shrink-0 bg-white"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground leading-snug truncate">
                        {p.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {p.unit} · {p.category}
                      </p>
                    </div>
                    <Status value={p.status} />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-border/70">
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-bold text-foreground">{money(p.price)}</span>
                  <span className={p.stock < 20 ? "text-warning font-medium" : "text-muted-foreground"}>
                    {p.stock} units
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {role === "admin" && p.status === "Pending" && (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Approve ${p.name}`}
                        onClick={() => update(p.id, "Approved")}
                      >
                        <Check size={15} className="text-primary" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Reject ${p.name}`}
                        onClick={() => update(p.id, "Rejected")}
                      >
                        <X size={15} className="text-destructive" />
                      </Button>
                    </>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    aria-label={`Edit ${p.name}`}
                    onClick={() => setEditing(p)}
                  >
                    <Pencil size={15} />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    aria-label={`Delete ${p.name}`}
                    onClick={() => setRemoving(p)}
                  >
                    <Trash2 size={15} className="text-muted-foreground" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={`hidden md:block ${isAdmin ? "admin-table-wrap" : "table-wrap"}`}>
          <table className={isAdmin ? "admin-table" : "data-table"}>
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>STOCK</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="table-product">
                      <img src={productImages[p.image]} alt={p.name} width={38} height={38} />
                      <div className="font-medium">
                        {p.name}
                        <p className="text-[10px] text-muted-foreground font-normal mt-1">
                          {p.unit}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="text-foreground text-[11px]">{p.category}</td>
                  <td className="font-semibold">{money(p.price)}</td>
                  <td>
                    <span className={p.stock < 20 ? "text-warning" : ""}>{p.stock} units</span>
                  </td>
                  <td>
                    <Status value={p.status} />
                  </td>
                  <td>
                    <div className="flex gap-1">
                      {role === "admin" && p.status === "Pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Approve ${p.name}`}
                            onClick={() => update(p.id, "Approved")}
                          >
                            <Check className="text-primary" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Reject ${p.name}`}
                            onClick={() => update(p.id, "Rejected")}
                          >
                            <X className="text-destructive" />
                          </Button>
                        </>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Edit ${p.name}`}
                        onClick={() => setEditing(p)}
                      >
                        <Pencil size={15} />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Delete ${p.name}`}
                        onClick={() => setRemoving(p)}
                      >
                        <Trash2 size={15} className="text-muted-foreground" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && (
            <div className="admin-empty">
              <div className="admin-empty-icon">
                <Package size={18} />
              </div>
              <h3>No products match your filters</h3>
              <p>Try a different search term or reset your active filters.</p>
              <div className="flex gap-2 mt-1">
                {(q || status !== "All statuses") && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setQ("");
                      setStatus("All statuses");
                      setPage(1);
                    }}
                  >
                    Clear filters
                  </Button>
                )}
                <Button size="sm" onClick={() => setAdding(true)}>
                  <Plus size={14} />
                  Add product
                </Button>
              </div>
            </div>
          )}
        </div>
        {isAdmin && (
          <div className="admin-mobile-list">
            {rows.map((p) => (
              <div className="admin-mobile-row" key={`m-${p.id}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="table-product min-w-0">
                    <img src={productImages[p.image]} alt={p.name} width={38} height={38} />
                    <div className="min-w-0">
                      <div className="font-medium text-sm truncate">{p.name}</div>
                      <div className="text-[11px] text-muted-foreground">{p.category} · {p.unit}</div>
                    </div>
                  </div>
                  <Status value={p.status} />
                </div>
                <div className="flex items-center justify-between text-xs pt-1">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">{money(p.price)}</span>
                    <span className={p.stock < 20 ? "text-warning" : "text-muted-foreground"}>
                      {p.stock} units
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {p.status === "Pending" && (
                      <>
                        <Button variant="ghost" size="icon" aria-label={`Approve ${p.name}`} onClick={() => update(p.id, "Approved")}>
                          <Check className="text-primary" size={14} />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Reject ${p.name}`} onClick={() => update(p.id, "Rejected")}>
                          <X className="text-destructive" size={14} />
                        </Button>
                      </>
                    )}
                    <Button size="icon" variant="ghost" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}>
                      <Pencil size={14} />
                    </Button>
                    <Button size="icon" variant="ghost" aria-label={`Delete ${p.name}`} onClick={() => setRemoving(p)}>
                      <Trash2 size={14} className="text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            {!rows.length && (
              <div className="admin-empty">
                <div className="admin-empty-icon">
                  <Package size={18} />
                </div>
                <h3>No products match your filters</h3>
                <p>Try a different search term or reset your active filters.</p>
              </div>
            )}
          </div>
        )}
        <div className={isAdmin ? "admin-pagination" : "flex justify-end items-center border-t border-border pt-5 mt-3 text-[11px] text-muted-foreground"}>
          {isAdmin && (
            <span>
              Showing {filtered.length === 0 ? 0 : (page - 1) * 6 + 1}–{Math.min(page * 6, filtered.length)} of {filtered.length} products
            </span>
          )}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              disabled={page === 1}
              aria-label="Previous products"
              onClick={() => setPage(page - 1)}
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              disabled={page * 6 >= filtered.length}
              aria-label="Next products"
              onClick={() => setPage(page + 1)}
            >
              <ArrowRight />
            </Button>
          </div>
        </div>
      </div>
      {(editing || adding) && (
        <Modal
          title={editing ? "Edit product" : "Add a new product"}
          close={() => {
            setEditing(null);
            setAdding(false);
          }}
        >
          <ProductForm
            {...(editing ? { product: editing } : {})}
            done={() => {
              setEditing(null);
              setAdding(false);
            }}
          />
        </Modal>
      )}
      {removing && (
        <Modal title="Remove this product?" close={() => setRemoving(null)}>
          <p className="text-sm text-muted-foreground leading-7">
            {removing.name} will be removed from this demo catalog.
          </p>
          <div className="flex gap-3 justify-end mt-6">
            <Button variant="outline" onClick={() => setRemoving(null)}>
              Keep product
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setProducts((old) => old.filter((p) => p.id !== removing.id));
                setRemoving(null);
                toast.success("Product removed.");
              }}
            >
              Remove product
              <Trash2 />
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
