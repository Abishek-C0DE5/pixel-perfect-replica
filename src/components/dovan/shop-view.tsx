"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductGrid, Empty, shopHref, type ShopSearch } from "@/components/dovan/shared";
import { useDemo } from "@/lib/dovan/store";
import { categories, money } from "@/lib/dovan/catalog";

export function ShopView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { products } = useDemo();

  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const deals = searchParams.get("deals") === "true" ? true : undefined;
  const sortParam = searchParams.get("sort") ?? undefined;

  const params: ShopSearch = {
    ...(q ? { q } : {}),
    ...(category ? { category } : {}),
    ...(deals ? { deals: true } : {}),
    ...(sortParam ? { sort: sortParam } : {}),
  };

  const [maxPrice, setMaxPrice] = useState(500);
  const [available, setAvailable] = useState(false);
  const [rated, setRated] = useState(false);
  const [filters, setFilters] = useState(false);
  const [page, setPage] = useState(1);
  const sort = params.sort ?? "featured";
  const filterKey = `${q ?? ""}|${category ?? ""}|${deals ?? ""}|${sort}|${maxPrice}|${available}|${rated}|${page}`;

  const filtered = products
    .filter(
      (p) =>
        p.status === "Approved" &&
        (!params.category || p.category === params.category) &&
        (!params.q || p.name.toLowerCase().includes(params.q.toLowerCase())) &&
        p.price <= maxPrice &&
        (!available || p.stock > 0) &&
        (!rated || p.rating >= 4.8) &&
        (!params.deals || p.original > p.price),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "rating"
            ? b.rating - a.rating
            : sort === "new"
              ? b.id.localeCompare(a.id)
              : 0,
    );

  const pageProducts = filtered.slice((page - 1) * 8, page * 8);
  const update = (values: ShopSearch) => {
    setPage(1);
    router.push(shopHref(values));
  };

  return (
    <main className="container-dovan pt-6">
      <h1 className="page-title">
        {params.q
          ? `Results for “${params.q}”`
          : (params.category ?? (params.deals ? "Special deals" : "Fresh finds for every day"))}
      </h1>
      <p className="page-subtitle">
        Good food, thoughtful essentials, and your next favorite find.
      </p>
      <div className="listing-layout">
        <aside className={`listing-filters ${filters ? "open" : ""}`}>
          <div className="filter-block pt-0">
            <h3>Categories</h3>
            <label>
              <input
                type="radio"
                name="category"
                checked={!params.category}
                onChange={() => {
                  const { category: _removed, ...rest } = params;
                  update(rest);
                }}
              />
              All products
            </label>
            {categories.map((c) => (
              <label key={c}>
                <input
                  type="radio"
                  name="category"
                  checked={params.category === c}
                  onChange={() => update({ ...params, category: c })}
                />
                {c}
              </label>
            ))}
          </div>
          <div className="filter-block">
            <h3>Price range</h3>
            <input
              type="range"
              min={0}
              max={500}
              step={10}
              value={maxPrice}
              aria-label="Maximum price"
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(1);
              }}
              className="w-full"
            />
            <div className="flex justify-between text-xs mt-3">
              <span>Rs. 0</span>
              <span>{money(maxPrice)}</span>
            </div>
          </div>
          <div className="filter-block">
            <h3>Availability & rating</h3>
            <label>
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => {
                  setAvailable(e.target.checked);
                  setPage(1);
                }}
              />
              In stock only
            </label>
            <label>
              <input
                type="checkbox"
                checked={rated}
                onChange={(e) => {
                  setRated(e.target.checked);
                  setPage(1);
                }}
              />
              4.8 stars & above
            </label>
          </div>
          <Button
            variant="ghost"
            className="mt-3 text-xs"
            onClick={() => {
              setMaxPrice(500);
              setAvailable(false);
              setRated(false);
              update({});
            }}
          >
            Clear filters <X size={12} />
          </Button>
        </aside>
        <section>
          <div className="flex justify-between items-center gap-3 mb-6">
            <span className="text-xs text-muted-foreground">{filtered.length} products found</span>
            <Button
              variant="outline"
              size="sm"
              className="md:hidden"
              onClick={() => setFilters(!filters)}
            >
              <SlidersHorizontal />
              Filters
            </Button>
            <Select value={sort} onValueChange={(nextSort) => update({ ...params, sort: nextSort })}>
              <SelectTrigger
                aria-label="Sort products"
                className="h-9 w-[176px] rounded-lg bg-background text-xs font-medium"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end" className="rounded-xl">
                <SelectItem value="featured" className="text-xs rounded-lg">
                  Sort: Featured
                </SelectItem>
                <SelectItem value="low" className="text-xs rounded-lg">
                  Price: Low to high
                </SelectItem>
                <SelectItem value="high" className="text-xs rounded-lg">
                  Price: High to low
                </SelectItem>
                <SelectItem value="rating" className="text-xs rounded-lg">
                  Top rated
                </SelectItem>
                <SelectItem value="new" className="text-xs rounded-lg">
                  Newest arrivals
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          {pageProducts.length ? (
            <ProductGrid products={pageProducts} animateKey={filterKey} />
          ) : (
            <div key={`empty-${filterKey}`} className="product-grid-empty-enter">
              <Empty
                title="No fresh finds here yet"
                text="Try another category or a wider price range."
              />
            </div>
          )}
          <div className="flex justify-end items-center mt-8 text-xs text-muted-foreground">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <ArrowLeft />
              </Button>
              <Button variant="secondary" size="icon">
                {page}
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={page * 8 >= filtered.length}
                onClick={() => setPage(page + 1)}
              >
                <ArrowRight />
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
