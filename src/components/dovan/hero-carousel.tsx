"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveBannerImage } from "@/components/dovan/images";
import type { HeroSlide } from "@/lib/dovan/cms";

export function HeroCarousel({
  slides,
  activeIndex,
  onSlideChange,
  autoPlay = true,
  className = "",
}: {
  slides: HeroSlide[];
  activeIndex?: number;
  onSlideChange?: (index: number) => void;
  autoPlay?: boolean;
  className?: string;
}) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = slides.length;
  const current =
    count === 0 ? 0 : Math.min(activeIndex ?? internalIndex, count - 1);

  const goTo = (next: number) => {
    if (count === 0) return;
    const normalized = ((next % count) + count) % count;
    if (onSlideChange) onSlideChange(normalized);
    else setInternalIndex(normalized);
  };

  useEffect(() => {
    if (!autoPlay || paused || count <= 1) return;
    const timer = window.setInterval(() => {
      goTo(current + 1);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [autoPlay, paused, count, current]);

  if (count === 0) return null;

  return (
    <section
      className={`hero ${className}`.trim()}
      aria-roledescription="carousel"
      aria-label="Featured banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 40) {
          goTo(delta < 0 ? current + 1 : current - 1);
        }
      }}
    >
      <div
        className="hero-track"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((slide, idx) => (
          <div className="hero-slide" key={slide.id} aria-hidden={idx !== current}>
            <img
              src={resolveBannerImage(slide.image)}
              alt={`${slide.titleLine1} ${slide.titleLine2} ${slide.highlight}`}
              width={1536}
              height={768}
              fetchPriority={idx === 0 ? "high" : "auto"}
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
              {slide.badgeText && (
                <div className="mt-5 flex items-center gap-2 text-[10px] text-primary">
                  <span className="flex -space-x-1">
                    <span className="h-5 w-5 bg-background rounded-full grid place-items-center">
                      <Leaf size={11} />
                    </span>
                    <span className="h-5 w-5 bg-secondary rounded-full grid place-items-center">
                      <BadgeCheck size={12} />
                    </span>
                  </span>
                  {slide.badgeText}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <div className="hero-footer">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                className={`hero-dot ${idx === current ? "active" : ""}`}
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={idx === current ? "true" : undefined}
                onClick={() => goTo(idx)}
              />
            ))}
          </div>
          <div className="hero-controls">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full bg-background/90 backdrop-blur-xs"
              aria-label="Previous slide"
              onClick={() => goTo(current - 1)}
            >
              <ChevronLeft size={15} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full bg-background/90 backdrop-blur-xs"
              aria-label="Next slide"
              onClick={() => goTo(current + 1)}
            >
              <ChevronRight size={15} />
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
