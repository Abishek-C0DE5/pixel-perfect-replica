"use client";

import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveBannerImage } from "@/components/dovan/images";
import type { HeroSlide } from "@/lib/dovan/cms";

export function HeroCarousel({
  slides,
  activeIndex = 0,
  onSlideChange,
  className = "",
}: {
  slides: HeroSlide[];
  activeIndex?: number;
  onSlideChange?: (index: number) => void;
  autoPlay?: boolean;
  className?: string;
}) {
  const count = slides.length;
  if (count === 0) return null;

  const current = Math.min(Math.max(activeIndex, 0), count - 1);
  const slide = slides[current];
  if (!slide) return null;

  return (
    <section className={`hero ${className}`.trim()} aria-label="Featured banner">
      <div className="hero-slide">
        <img
          src={resolveBannerImage(slide.image)}
          alt={`${slide.titleLine1} ${slide.titleLine2} ${slide.highlight}`}
          width={1536}
          height={768}
          fetchPriority="high"
        />
        <div className="hero-copy">
          {slide.eyebrow && (
            <div className="hero-eyebrow">
              <Leaf size={13} /> {slide.eyebrow}
            </div>
          )}
          <h1>
            {slide.titleLine1}
            {(slide.titleLine2 || slide.highlight) && <br />}
            {slide.titleLine2} {slide.highlight && <span>{slide.highlight}</span>}
          </h1>
          {slide.description && <p>{slide.description}</p>}
          {slide.ctaLabel && (
            <Button asChild className="h-10 px-6 text-xs">
              <Link href={slide.ctaHref || "/shop"}>
                {slide.ctaLabel}
                <ArrowRight size={15} />
              </Link>
            </Button>
          )}
        </div>
      </div>

      {onSlideChange && count > 1 && (
        <div className="hero-footer">
          {slides.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`hero-dot ${idx === current ? "active" : ""}`}
              aria-label={`Select slide ${idx + 1}`}
              aria-current={idx === current ? "true" : undefined}
              onClick={() => onSlideChange(idx)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
