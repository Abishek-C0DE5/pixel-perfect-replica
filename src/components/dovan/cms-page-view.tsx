"use client";

import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb, Empty } from "@/components/dovan/shared";
import { useDemo } from "@/lib/dovan/store";

export function CmsPageView({ slug }: { slug: string }) {
  const { pages } = useDemo();
  const page = pages.find((p) => p.slug === slug && p.status === "Published");

  if (!page) {
    return (
      <main className="container-dovan py-8">
        <Breadcrumb items={["Pages", "Not found"]} />
        <Empty
          title="Page not found"
          text="This page may be a draft or does not exist yet."
          icon={FileText}
        />
      </main>
    );
  }

  const paragraphs = page.content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <main className="container-dovan py-6">
      <Breadcrumb items={[page.title]} />
      <article className="mt-4 rounded-xl border border-border bg-card p-8 md:p-12">
        {page.eyebrow && (
          <span className="inline-block text-[11px] font-semibold tracking-wider text-primary uppercase mb-3">
            {page.eyebrow}
          </span>
        )}
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{page.title}</h1>
        {page.excerpt && (
          <p className="text-base text-muted-foreground max-w-2xl mb-8 leading-relaxed">
            {page.excerpt}
          </p>
        )}
        <div className="space-y-4 max-w-3xl text-sm leading-7 text-foreground/90">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        {page.ctaLabel && (
          <div className="mt-8 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
            <Button asChild>
              <Link href={page.ctaHref || "/shop"}>
                {page.ctaLabel}
                <ArrowRight size={15} />
              </Link>
            </Button>
            <span className="text-xs text-muted-foreground">
              Updated {page.updatedAt} · {page.template} template
            </span>
          </div>
        )}
      </article>
    </main>
  );
}
