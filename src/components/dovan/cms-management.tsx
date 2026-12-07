"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { HeroCarousel } from "@/components/dovan/hero-carousel";
import { heroBannerImages, resolveBannerImage } from "@/components/dovan/images";
import { Modal, Status } from "@/components/dovan/shared";
import { slugify, type CmsPage, type HeroSlide } from "@/lib/dovan/cms";
import { adminSectionMeta } from "@/lib/dovan/management";
import { useDemo } from "@/lib/dovan/store";

const emptySlide: Omit<HeroSlide, "id"> = {
  eyebrow: "",
  titleLine1: "New season.",
  titleLine2: "Fresh",
  highlight: "arrivals.",
  description: "Handpicked produce and everyday essentials delivered straight to your door.",
  ctaLabel: "Shop fresh now",
  ctaHref: "/shop",
  badgeText: "Freshness you can count on.",
  image: "fresh-market",
  status: "Published",
};

const emptyPage: Omit<CmsPage, "id" | "updatedAt"> = {
  title: "",
  slug: "",
  status: "Published",
  template: "Standard",
  eyebrow: "",
  excerpt: "",
  content: "",
  ctaLabel: "Shop now",
  ctaHref: "/shop",
};

export function HeroBannerManager() {
  const { heroSlides, setHeroSlides, pages } = useDemo();
  const [previewIndex, setPreviewIndex] = useState(0);
  const [editing, setEditing] = useState<HeroSlide | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Omit<HeroSlide, "id">>(emptySlide);

  const safeIndex = heroSlides.length === 0 ? 0 : Math.min(previewIndex, heroSlides.length - 1);
  const activeSlide = heroSlides[safeIndex];

  const openCreate = () => {
    setEditing(null);
    setForm(emptySlide);
    setCreating(true);
  };

  const openEdit = (slide: HeroSlide) => {
    setCreating(false);
    setEditing(slide);
    setForm({
      eyebrow: slide.eyebrow,
      titleLine1: slide.titleLine1,
      titleLine2: slide.titleLine2,
      highlight: slide.highlight,
      description: slide.description,
      ctaLabel: slide.ctaLabel,
      ctaHref: slide.ctaHref,
      badgeText: slide.badgeText,
      image: slide.image,
      status: slide.status,
    });
  };

  const closeModal = () => {
    setEditing(null);
    setCreating(false);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((f) => ({ ...f, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const saveSlide = (e: FormEvent) => {
    e.preventDefault();
    if (!form.titleLine1.trim()) {
      toast.error("Please enter a primary headline.");
      return;
    }
    if (editing) {
      setHeroSlides((prev) =>
        prev.map((s) => (s.id === editing.id ? { ...form, id: editing.id } : s)),
      );
      toast.success("Banner slide updated");
    } else {
      const next: HeroSlide = { ...form, id: `slide-${Date.now()}` };
      setHeroSlides((prev) => {
        const updated = [...prev, next];
        setPreviewIndex(updated.length - 1);
        return updated;
      });
      toast.success("New banner slide added");
    }
    closeModal();
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= heroSlides.length) return;
    setHeroSlides((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      if (!moved) return prev;
      next.splice(target, 0, moved);
      return next;
    });
    setPreviewIndex(target);
  };

  const toggleStatus = (id: string) => {
    setHeroSlides((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === "Published" ? "Draft" : "Published" } : s,
      ),
    );
  };

  const removeSlide = (id: string) => {
    if (heroSlides.length <= 1) {
      toast.error("Keep at least one hero slide.");
      return;
    }
    setHeroSlides((prev) => prev.filter((s) => s.id !== id));
    setPreviewIndex(0);
    toast.success("Slide removed");
  };

  return (
    <div className="space-y-6">
      <div className="data-panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Live slideable hero preview</h2>
            <p className="text-xs text-muted-foreground">
              Slide through banners using the arrows or dots. Published slides appear on the
              storefront homepage.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeSlide && (
              <Button variant="outline" size="sm" onClick={() => openEdit(activeSlide)}>
                <Pencil size={13} />
                Edit slide {safeIndex + 1}
              </Button>
            )}
            <Button size="sm" onClick={openCreate}>
              <Plus size={14} />
              Add slide
            </Button>
          </div>
        </div>

        <HeroCarousel
          slides={heroSlides}
          activeIndex={safeIndex}
          onSlideChange={setPreviewIndex}
          autoPlay={false}
          className="rounded-lg"
        />

        {activeSlide && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground pt-1">
            <span>
              Viewing slide {safeIndex + 1} of {heroSlides.length}:{" "}
              <strong className="text-foreground">
                {activeSlide.titleLine1} {activeSlide.titleLine2} {activeSlide.highlight}
              </strong>
            </span>
            <Status value={activeSlide.status} />
          </div>
        )}
      </div>

      <div className="data-panel">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-sm font-bold">All hero slides ({heroSlides.length})</h3>
          <Link
            href="/"
            className="text-xs font-semibold text-primary inline-flex items-center gap-1"
          >
            Preview storefront <ExternalLink size={12} />
          </Link>
        </div>

        <div className="divide-y divide-border">
          {heroSlides.map((slide, index) => (
            <div
              key={slide.id}
              className={`py-3 flex flex-wrap items-center gap-4 ${
                index === safeIndex ? "bg-muted/40 -mx-3 px-3 rounded-md" : ""
              }`}
            >
              <button
                type="button"
                className="shrink-0 cursor-pointer rounded overflow-hidden border border-border"
                onClick={() => setPreviewIndex(index)}
                title="Preview this slide"
              >
                <img
                  src={resolveBannerImage(slide.image)}
                  alt={slide.titleLine1}
                  className="w-24 h-14 object-cover"
                  width={96}
                  height={56}
                />
              </button>
              <div className="flex-1 min-w-[200px]">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    #{index + 1}
                  </span>
                  <button
                    type="button"
                    className="text-sm font-semibold text-left hover:text-primary cursor-pointer"
                    onClick={() => setPreviewIndex(index)}
                  >
                    {slide.titleLine1} {slide.titleLine2} {slide.highlight}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-xl">
                  {slide.eyebrow} · CTA: {slide.ctaLabel} ({slide.ctaHref})
                </p>
              </div>
              <button
                type="button"
                className="cursor-pointer"
                onClick={() => toggleStatus(slide.id)}
                title="Click to toggle Published / Draft"
              >
                <Status value={slide.status} />
              </button>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={index === 0}
                  aria-label="Move slide up"
                  onClick={() => moveSlide(index, -1)}
                >
                  <ArrowUp size={14} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={index === heroSlides.length - 1}
                  aria-label="Move slide down"
                  onClick={() => moveSlide(index, 1)}
                >
                  <ArrowDown size={14} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Toggle visibility"
                  onClick={() => toggleStatus(slide.id)}
                >
                  {slide.status === "Published" ? <Eye size={14} /> : <EyeOff size={14} />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Edit slide"
                  onClick={() => openEdit(slide)}
                >
                  <Pencil size={14} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  aria-label="Delete slide"
                  onClick={() => removeSlide(slide.id)}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {(creating || editing) && (
        <Modal title={editing ? "Edit hero slide" : "Add new hero slide"} close={closeModal}>
          <form onSubmit={saveSlide} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span>Eyebrow label</span>
                <input
                  value={form.eyebrow}
                  onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
                  placeholder="FRESH PICKS. EVERY DAY."
                />
              </label>
              <label className="block space-y-1">
                <span>Status</span>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as HeroSlide["status"] })
                  }
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1">
                <span>Headline line 1</span>
                <input
                  value={form.titleLine1}
                  onChange={(e) => setForm({ ...form, titleLine1: e.target.value })}
                  required
                />
              </label>
              <label className="block space-y-1">
                <span>Headline line 2</span>
                <input
                  value={form.titleLine2}
                  onChange={(e) => setForm({ ...form, titleLine2: e.target.value })}
                />
              </label>
              <label className="block space-y-1">
                <span>Highlighted word</span>
                <input
                  value={form.highlight}
                  onChange={(e) => setForm({ ...form, highlight: e.target.value })}
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span>Description</span>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span>Button label</span>
                <input
                  value={form.ctaLabel}
                  onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                />
              </label>
              <label className="block space-y-1">
                <span>Button link</span>
                <input
                  value={form.ctaHref}
                  onChange={(e) => setForm({ ...form, ctaHref: e.target.value })}
                  list="dovan-cms-links"
                />
                <datalist id="dovan-cms-links">
                  <option value="/shop" />
                  <option value="/shop?deals=true" />
                  <option value="/shop?sort=new" />
                  {pages.map((p) => (
                    <option key={p.id} value={`/pages/${p.slug}`} />
                  ))}
                </datalist>
              </label>
            </div>
            <label className="block space-y-1">
              <span>Bottom badge text</span>
              <input
                value={form.badgeText}
                onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
              />
            </label>
            <div className="grid grid-cols-2 gap-3 items-end">
              <label className="block space-y-1">
                <span>Background preset</span>
                <select
                  value={heroBannerImages[form.image] ? form.image : "custom"}
                  onChange={(e) => {
                    if (e.target.value !== "custom") {
                      setForm({ ...form, image: e.target.value });
                    }
                  }}
                >
                  {Object.keys(heroBannerImages).map((key) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
                  {!heroBannerImages[form.image] && <option value="custom">Custom image</option>}
                </select>
              </label>
              <label className="block space-y-1">
                <span>Or upload image</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} />
              </label>
            </div>
            <label className="block space-y-1">
              <span>Image URL (optional)</span>
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="fresh-market or https://..."
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit">
                <ImageIcon size={14} />
                {editing ? "Save slide" : "Add slide"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export function PagesManager() {
  const { pages, setPages } = useDemo();
  const [filter, setFilter] = useState<"All" | "Published" | "Draft">("All");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<CmsPage | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Omit<CmsPage, "id" | "updatedAt">>(emptyPage);

  const visible = pages.filter((p) => {
    const matchStatus = filter === "All" || p.status === filter;
    const q = query.trim().toLowerCase();
    const matchQuery = !q || p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyPage);
    setCreating(true);
  };

  const openEdit = (page: CmsPage) => {
    setCreating(false);
    setEditing(page);
    setForm({
      title: page.title,
      slug: page.slug,
      status: page.status,
      template: page.template,
      eyebrow: page.eyebrow,
      excerpt: page.excerpt,
      content: page.content,
      ctaLabel: page.ctaLabel,
      ctaHref: page.ctaHref,
    });
  };

  const closeModal = () => {
    setEditing(null);
    setCreating(false);
  };

  const savePage = (e: FormEvent) => {
    e.preventDefault();
    const cleanSlug = slugify(form.slug || form.title);
    if (!form.title.trim() || !cleanSlug) {
      toast.error("Please enter a page title and slug.");
      return;
    }
    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    if (editing) {
      setPages((prev) =>
        prev.map((p) =>
          p.id === editing.id ? { ...form, slug: cleanSlug, id: editing.id, updatedAt: today } : p,
        ),
      );
      toast.success(`Page "${form.title}" updated`);
    } else {
      const next: CmsPage = {
        ...form,
        slug: cleanSlug,
        id: `page-${Date.now()}`,
        updatedAt: today,
      };
      setPages((prev) => [next, ...prev]);
      toast.success(`Page "${form.title}" created`);
    }
    closeModal();
  };

  const toggleStatus = (id: string) => {
    setPages((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: p.status === "Published" ? "Draft" : "Published" } : p,
      ),
    );
  };

  const deletePage = (id: string) => {
    setPages((prev) => prev.filter((p) => p.id !== id));
    toast.success("Page deleted");
  };

  return (
    <div className="admin-flat-section">
      <div className="admin-header-bar !mb-0">
        <div>
          <h1>Pages</h1>
          <p>{adminSectionMeta["pages"]?.description}</p>
        </div>
        <div className="admin-header-controls !flex !flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="admin-toolbar-search flex-1 min-w-[140px] max-w-[210px] md:!w-[220px] md:!flex-none !h-8 md:!h-9">
            <Search size={13} />
            <input
              placeholder="Search pages or slugs..."
              aria-label="Search CMS pages"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button size="sm" className="h-8 px-2.5 text-xs w-fit shrink-0" onClick={openCreate}>
            <Plus size={13} />
            Add new page
          </Button>
        </div>
      </div>
      <div className="tabs !m-0 !border-b-0 overflow-x-auto" role="tablist" aria-label="Page status">
        {(["All", "Published", "Draft"] as const).map((tab) => {
          const count =
            tab === "All" ? pages.length : pages.filter((p) => p.status === tab).length;
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? "active shrink-0" : "shrink-0"}
              onClick={() => setFilter(tab)}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>PAGE</th>
              <th>URL SLUG</th>
              <th>TEMPLATE</th>
              <th>VISIBILITY</th>
              <th>UPDATED</th>
              <th className="text-right">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((page) => (
              <tr key={page.id}>
                <td className="whitespace-normal max-w-sm">
                  <strong className="block font-medium text-foreground">{page.title}</strong>
                  <span className="block text-[11px] text-muted-foreground mt-0.5">
                    {page.excerpt}
                  </span>
                </td>
                <td className="font-mono text-[11px] text-muted-foreground">/pages/{page.slug}</td>
                <td className="text-muted-foreground text-xs">{page.template}</td>
                <td>
                  <button
                    type="button"
                    className="cursor-pointer"
                    onClick={() => toggleStatus(page.id)}
                    title="Click to toggle Published / Draft"
                  >
                    <Status value={page.status} />
                  </button>
                </td>
                <td className="text-xs text-muted-foreground">{page.updatedAt}</td>
                <td>
                  <div className="flex justify-end gap-1">
                    {page.status === "Published" && (
                      <Button asChild variant="ghost" size="icon" aria-label={`View ${page.title}`}>
                        <Link href={`/pages/${page.slug}`}>
                          <ExternalLink size={14} />
                        </Link>
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${page.title}`}
                      onClick={() => openEdit(page)}
                    >
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      aria-label={`Delete ${page.title}`}
                      onClick={() => deletePage(page.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && (
          <div className="admin-empty">
            <div className="admin-empty-icon">
              <FileText size={18} />
            </div>
            <h3>No pages match your filter</h3>
            <p>Adjust your search or create a new storefront page.</p>
            <div className="flex gap-2 mt-1">
              {(query || filter !== "All") && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setFilter("All");
                  }}
                >
                  Clear filters
                </Button>
              )}
              <Button size="sm" onClick={openCreate}>
                <Plus size={14} />
                Add new page
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="admin-mobile-list">
        {visible.map((page) => (
          <div className="admin-mobile-row" key={`m-${page.id}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium text-sm">{page.title}</div>
                <div className="font-mono text-[11px] text-muted-foreground">/pages/{page.slug}</div>
              </div>
              <button
                type="button"
                className="cursor-pointer shrink-0"
                onClick={() => toggleStatus(page.id)}
              >
                <Status value={page.status} />
              </button>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{page.template} · {page.updatedAt}</span>
              <div className="flex items-center gap-1">
                {page.status === "Published" && (
                  <Button asChild variant="ghost" size="icon" aria-label={`View ${page.title}`}>
                    <Link href={`/pages/${page.slug}`}>
                      <ExternalLink size={14} />
                    </Link>
                  </Button>
                )}
                <Button variant="ghost" size="icon" aria-label={`Edit ${page.title}`} onClick={() => openEdit(page)}>
                  <Pencil size={14} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  aria-label={`Delete ${page.title}`}
                  onClick={() => deletePage(page.id)}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="admin-empty">
            <div className="admin-empty-icon">
              <FileText size={18} />
            </div>
            <h3>No pages match your filter</h3>
            <p>Adjust your search or create a new storefront page.</p>
          </div>
        )}
      </div>

      {(creating || editing) && (
        <Modal title={editing ? `Edit page: ${editing.title}` : "Add new page"} close={closeModal}>
          <form onSubmit={savePage} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span>Page title</span>
                <input
                  value={form.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setForm((f) => ({
                      ...f,
                      title: nextTitle,
                      slug: editing ? f.slug : slugify(nextTitle),
                    }));
                  }}
                  placeholder="About Dovan"
                  required
                />
              </label>
              <label className="block space-y-1">
                <span>Permalink slug</span>
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                  placeholder="about-dovan"
                  required
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1">
                <span>Status</span>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as CmsPage["status"] })
                  }
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span>Template</span>
                <select
                  value={form.template}
                  onChange={(e) =>
                    setForm({ ...form, template: e.target.value as CmsPage["template"] })
                  }
                >
                  <option value="Standard">Standard</option>
                  <option value="Landing">Landing</option>
                  <option value="Promo">Promo</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span>Eyebrow</span>
                <input
                  value={form.eyebrow}
                  onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
                  placeholder="OUR STORY"
                />
              </label>
            </div>
            <div className="admin-form-section space-y-3">
              <div className="admin-form-section-title">Content &amp; call to action</div>
              <label className="block space-y-1">
                <span>Excerpt / subtitle</span>
                <input
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  placeholder="Short summary shown under the page heading"
                />
              </label>
              <label className="block space-y-1">
                <span>Page content</span>
                <textarea
                  rows={5}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Write your page content here. Separate paragraphs with a blank line."
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span>CTA button label</span>
                  <input
                    value={form.ctaLabel}
                    onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                  />
                </label>
                <label className="block space-y-1">
                  <span>CTA button link</span>
                  <input
                    value={form.ctaHref}
                    onChange={(e) => setForm({ ...form, ctaHref: e.target.value })}
                  />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit">
                <FileText size={14} />
                {editing ? "Update page" : "Publish page"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
