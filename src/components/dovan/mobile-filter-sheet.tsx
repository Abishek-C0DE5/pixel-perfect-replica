"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { categories, type Product } from "@/lib/dovan/catalog";

export type AvailabilityFilter = "all" | "in-stock" | "out-of-stock";

export type FilterValues = {
  category?: string;
  minPrice: number;
  maxPrice: number;
  availability: AvailabilityFilter;
  minRating: number;
  deals?: boolean;
};

type MobileFilterSheetProps = {
  open: boolean;
  onClose: () => void;
  values: FilterValues;
  onApply: (next: FilterValues) => void;
  products: Product[];
  searchQuery?: string;
};

const PRICE_MIN = 0;
const PRICE_MAX = 500;
const PRICE_STEP = 10;

export function countActiveFilters(v: FilterValues): number {
  let count = 0;
  if (v.category) count += 1;
  if (v.minPrice > PRICE_MIN || v.maxPrice < PRICE_MAX) count += 1;
  if (v.availability !== "all") count += 1;
  if (v.minRating > 0) count += 1;
  if (v.deals) count += 1;
  return count;
}

export function MobileFilterSheet({
  open,
  onClose,
  values,
  onApply,
  products,
  searchQuery,
}: MobileFilterSheetProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const [draft, setDraft] = useState<FilterValues>(values);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartY = useRef<number | null>(null);

  // Sync open/close transitions and body scroll lock
  useEffect(() => {
    if (open) {
      setDraft(values);
      setDragOffset(0);
      setMounted(true);
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setVisible(true));
      });
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = prevOverflow;
      };
    }

    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), 300);
    return () => window.clearTimeout(timer);
  }, [open, values, onClose]);

  const previewCount = useMemo(() => {
    const qLower = searchQuery?.toLowerCase();
    return products.filter((p) => {
      if (p.status !== "Approved") return false;
      if (draft.category && p.category !== draft.category) return false;
      if (qLower && !p.name.toLowerCase().includes(qLower)) return false;
      if (p.price < draft.minPrice || p.price > draft.maxPrice) return false;
      if (draft.availability === "in-stock" && p.stock <= 0) return false;
      if (draft.availability === "out-of-stock" && p.stock > 0) return false;
      if (draft.minRating > 0 && p.rating < draft.minRating) return false;
      if (draft.deals && p.original <= p.price) return false;
      return true;
    }).length;
  }, [products, draft, searchQuery]);

  const activeDraftCount = useMemo(() => countActiveFilters(draft), [draft]);

  if (!mounted) return null;

  const minPercent = ((draft.minPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;
  const maxPercent = ((draft.maxPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

  const handleTouchStart = (e: React.TouchEvent) => {
    dragStartY.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragStartY.current === null) return;
    const currentY = e.touches[0]?.clientY ?? dragStartY.current;
    const delta = currentY - dragStartY.current;
    if (delta > 0) {
      setDragOffset(delta);
    }
  };

  const handleTouchEnd = () => {
    if (dragOffset > 80) {
      setDragOffset(0);
      onClose();
    } else {
      setDragOffset(0);
    }
    dragStartY.current = null;
  };

  const handleClearAll = () => {
    setDraft({
      category: undefined,
      minPrice: PRICE_MIN,
      maxPrice: PRICE_MAX,
      availability: "all",
      minRating: 0,
      deals: undefined,
    });
  };

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  return (
    <div
      className={`mobile-filter-overlay md:hidden${visible ? " is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-filter-title"
    >
      <div className="mobile-filter-backdrop" onClick={onClose} aria-hidden="true" />

      <div
        className={`mobile-filter-sheet${visible ? " is-open" : ""}`}
        style={
          dragOffset > 0
            ? { transform: `translateY(${dragOffset}px)`, transition: "none" }
            : undefined
        }
      >
        {/* Fixed Header + Swipe Handle */}
        <div
          className="shrink-0 border-b border-border bg-white px-4 pt-2.5 pb-3.5"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 id="mobile-filter-title" className="text-[17px] font-bold text-foreground">
                Filters
              </h2>
              {activeDraftCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-secondary text-primary text-[11px] font-bold">
                  {activeDraftCount} active
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="w-9 h-9 rounded-full bg-white border border-border/80 text-foreground grid place-items-center active:scale-95 transition-transform"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 space-y-6">
          {/* Categories */}
          <section aria-labelledby="filter-cat-heading">
            <h3
              id="filter-cat-heading"
              className="text-[13px] font-bold text-foreground mb-2.5"
            >
              Categories
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, category: undefined }))}
                className={`px-3 py-2.5 rounded-xl border text-left text-xs font-semibold transition-all active:scale-[0.98] ${
                  !draft.category
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-white text-foreground border-border/80"
                }`}
              >
                All products
              </button>
              {categories.map((c) => {
                const selected = draft.category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        category: prev.category === c ? undefined : c,
                      }))
                    }
                    className={`px-3 py-2.5 rounded-xl border text-left text-xs font-semibold transition-all active:scale-[0.98] truncate ${
                      selected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-white text-foreground border-border/80"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Price Range (Dual-Thumb Slider + Min/Max Inputs) */}
          <section aria-labelledby="filter-price-heading" className="pt-4 border-t border-border/70">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 id="filter-price-heading" className="text-[13px] font-bold text-foreground">
                Price range
              </h3>
              <span className="text-xs font-semibold text-primary">
                Rs. {draft.minPrice} – Rs. {draft.maxPrice}
              </span>
            </div>

            <div className="dual-range-wrap my-4">
              <div className="dual-range-track" />
              <div
                className="dual-range-fill"
                style={{
                  left: `${minPercent}%`,
                  right: `${100 - maxPercent}%`,
                }}
              />
              <input
                type="range"
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={PRICE_STEP}
                value={draft.minPrice}
                aria-label="Minimum price"
                onChange={(e) => {
                  const nextMin = Math.min(Number(e.target.value), draft.maxPrice - PRICE_STEP);
                  setDraft((prev) => ({ ...prev, minPrice: Math.max(PRICE_MIN, nextMin) }));
                }}
                className="dual-range-input"
              />
              <input
                type="range"
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={PRICE_STEP}
                value={draft.maxPrice}
                aria-label="Maximum price"
                onChange={(e) => {
                  const nextMax = Math.max(Number(e.target.value), draft.minPrice + PRICE_STEP);
                  setDraft((prev) => ({ ...prev, maxPrice: Math.min(PRICE_MAX, nextMax) }));
                }}
                className="dual-range-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3">
              <label className="block">
                <span className="text-[11px] font-medium text-muted-foreground block mb-1">
                  Min price
                </span>
                <div className="flex items-center h-9 rounded-xl border border-border bg-white px-3 gap-1.5">
                  <span className="text-xs font-semibold text-muted-foreground shrink-0">Rs.</span>
                  <input
                    type="number"
                    min={PRICE_MIN}
                    max={draft.maxPrice - PRICE_STEP}
                    value={draft.minPrice}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setDraft((prev) => ({
                        ...prev,
                        minPrice: Math.max(PRICE_MIN, Math.min(val, prev.maxPrice - PRICE_STEP)),
                      }));
                    }}
                    className="w-full !border-0 !bg-transparent !p-0 !shadow-none text-xs font-semibold text-foreground focus:outline-none"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-[11px] font-medium text-muted-foreground block mb-1">
                  Max price
                </span>
                <div className="flex items-center h-9 rounded-xl border border-border bg-white px-3 gap-1.5">
                  <span className="text-xs font-semibold text-muted-foreground shrink-0">Rs.</span>
                  <input
                    type="number"
                    min={draft.minPrice + PRICE_STEP}
                    max={PRICE_MAX}
                    value={draft.maxPrice}
                    onChange={(e) => {
                      const val = Number(e.target.value) || PRICE_MAX;
                      setDraft((prev) => ({
                        ...prev,
                        maxPrice: Math.min(PRICE_MAX, Math.max(val, prev.minPrice + PRICE_STEP)),
                      }));
                    }}
                    className="w-full !border-0 !bg-transparent !p-0 !shadow-none text-xs font-semibold text-foreground focus:outline-none"
                  />
                </div>
              </label>
            </div>
          </section>

          {/* Availability & Deals */}
          <section
            aria-labelledby="filter-avail-heading"
            className="pt-4 border-t border-border/70 space-y-3"
          >
            <h3 id="filter-avail-heading" className="text-[13px] font-bold text-foreground">
              Availability
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["all", "All items"],
                  ["in-stock", "In Stock"],
                  ["out-of-stock", "Out of Stock"],
                ] as const
              ).map(([val, label]) => {
                const selected = draft.availability === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, availability: val }))}
                    className={`px-2.5 py-2 rounded-xl border text-center text-xs font-semibold transition-all active:scale-[0.98] ${
                      selected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-white text-foreground border-border/80"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Special Deals Toggle Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(draft.deals)}
              onClick={() =>
                setDraft((prev) => ({ ...prev, deals: prev.deals ? undefined : true }))
              }
              className="w-full flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-white px-3.5 py-2.5 active:scale-[0.99] transition-transform"
            >
              <div className="text-left">
                <span className="text-xs font-semibold text-foreground block">
                  Special deals only
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Show discounted products
                </span>
              </div>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  draft.deals ? "bg-primary justify-end" : "bg-border justify-start"
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
              </span>
            </button>
          </section>

          {/* Rating */}
          <section aria-labelledby="filter-rating-heading" className="pt-4 border-t border-border/70">
            <h3 id="filter-rating-heading" className="text-[13px] font-bold text-foreground mb-2.5">
              Customer rating
            </h3>
            <div className="space-y-2">
              {(
                [
                  [4.8, "4.8★ & above", "Top-rated picks"],
                  [4, "4★ & above", "Highly rated"],
                  [3, "3★ & above", "Good & above"],
                ] as const
              ).map(([ratingVal, label, hint]) => {
                const selected = draft.minRating === ratingVal;
                return (
                  <button
                    key={ratingVal}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        minRating: prev.minRating === ratingVal ? 0 : ratingVal,
                      }))
                    }
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-all active:scale-[0.99] ${
                      selected
                        ? "border-primary bg-secondary/40"
                        : "border-border/80 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-0.5 text-amber-500">
                        <Star size={14} className="fill-amber-400 text-amber-400" />
                      </span>
                      <div>
                        <span className="text-xs font-bold text-foreground">{label}</span>
                        <span className="text-[11px] text-muted-foreground ml-2">{hint}</span>
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border grid place-items-center shrink-0 ${
                        selected
                          ? "bg-primary border-primary text-primary-foreground"
                          : "bg-white border-border"
                      }`}
                    >
                      {selected && <Check size={12} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Fixed Bottom Footer */}
        <div className="shrink-0 border-t border-border bg-white px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleClearAll}
            className="h-11 px-4 rounded-xl text-xs font-semibold shrink-0"
          >
            Clear All
          </Button>
          <Button
            type="button"
            onClick={handleApply}
            className="h-11 flex-1 rounded-xl text-xs font-bold"
          >
            Apply Filters ({previewCount})
          </Button>
        </div>
      </div>
    </div>
  );
}
