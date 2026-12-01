"use client";

import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/lib/dovan/store";
import type { Product } from "@/lib/dovan/catalog";

type ReviewItem = {
  id: string;
  author: string;
  rating: number;
  title: string;
  text: string;
  date: string;
  verified: boolean;
};

export function ProductDetailsSection({ product: p }: { product: Product }) {
  const highlights = p.highlights?.length
    ? p.highlights
    : [`${p.name} (${p.unit})`, `${p.category} · Packed fresh`];

  const specs = [
    ["Brand", p.brand || "Dovan Fresh"],
    ["Category", p.category],
    ["Pack size", p.unit],
    ["SKU", p.id.toUpperCase()],
    ["Origin", p.origin || "Local farms"],
    ["Storage", p.storage || "Keep cool and dry"],
    ...(p.shelfLife ? [["Shelf life", p.shelfLife]] : []),
    ["Return policy", p.returnPolicy || "Instant replacement on delivery"],
  ];

  return (
    <section className="mt-12 pt-8 border-t border-border">
      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-foreground mb-2.5">Product details</h2>
            <p className="text-sm text-foreground/90 leading-7">{p.description}</p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground mb-2.5">Highlights</h3>
            <ul className="list-disc pl-5 space-y-2 text-sm font-medium text-foreground/90">
              {highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-5">
          <h2 className="text-lg font-bold text-foreground mb-3">Specifications</h2>
          <dl className="divide-y divide-border border-y border-border text-sm">
            {specs.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="font-medium text-foreground/75">{label}</dt>
                <dd className="font-semibold text-foreground text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function ProductReviewsSection({ product: p }: { product: Product }) {
  const { profile } = useDemo();
  const [selectedStars, setSelectedStars] = useState(0);
  const [hoverStars, setHoverStars] = useState(0);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [reviews, setReviews] = useState<ReviewItem[]>([
    {
      id: "rev-1",
      author: "Sita K.",
      rating: 5,
      title: "Fresh and carefully packed",
      text: "Arrived crisp and well-packed. Will definitely order again.",
      date: "Nov 26, 2026",
      verified: true,
    },
    {
      id: "rev-2",
      author: "Aarav S.",
      rating: 5,
      title: "Great everyday quality",
      text: "Good quality and delivered right on time.",
      date: "Nov 22, 2026",
      verified: true,
    },
    {
      id: "rev-3",
      author: "Nisha R.",
      rating: 4,
      title: "Good value for the pack size",
      text: "Clean packaging and fresh taste. Delivery was smooth.",
      date: "Nov 18, 2026",
      verified: true,
    },
    {
      id: "rev-4",
      author: "Bikash G.",
      rating: 5,
      title: "Consistent freshness",
      text: "Ordered twice this week and both batches were great.",
      date: "Nov 14, 2026",
      verified: true,
    },
  ]);

  const canSubmit =
    selectedStars > 0 && title.trim().length > 0 && text.trim().length > 0;

  const submitReview = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: profile.name || "Abishek S.",
        rating: selectedStars,
        title: title.trim(),
        text: text.trim(),
        date: "Just now",
        verified: true,
      },
      ...prev,
    ]);
    setSelectedStars(0);
    setHoverStars(0);
    setTitle("");
    setText("");
    toast.success("Your review has been posted.");
  };

  const visibleReviews = showAll ? reviews : reviews.slice(0, 2);
  const ratingBars = [
    [5, 76],
    [4, 16],
    [3, 5],
    [2, 2],
    [1, 1],
  ] as const;

  return (
    <section className="mt-10 pt-8 border-t border-border">
      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-foreground">Ratings &amp; reviews</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Verified customer ratings for {p.name}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <strong className="text-4xl font-bold text-foreground block leading-none">
                {p.rating}
              </strong>
              <div className="flex items-center gap-0.5 text-warning mt-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={13} fill="currentColor" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground block mt-1">
                {p.reviews + reviews.length - 4} reviews
              </span>
            </div>

            <div className="flex-1 space-y-1.5">
              {ratingBars.map(([stars, pct]) => (
                <div key={stars} className="flex items-center gap-2 text-xs">
                  <span className="w-3 text-foreground/80 font-medium">{stars}</span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <form className="lg:col-span-7 space-y-3" onSubmit={submitReview}>
          <div>
            <h3 className="text-sm font-bold text-foreground">Rate this product</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Tell others what you think
            </p>
          </div>

          <div className="flex items-center gap-1.5 py-1" role="radiogroup" aria-label="Select star rating">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= (hoverStars || selectedStars);
              return (
                <button
                  key={star}
                  type="button"
                  aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                  aria-checked={selectedStars === star}
                  role="radio"
                  className="p-1 cursor-pointer transition-transform hover:scale-110"
                  onMouseEnter={() => setHoverStars(star)}
                  onMouseLeave={() => setHoverStars(0)}
                  onClick={() => setSelectedStars(star)}
                >
                  <Star
                    size={26}
                    className={active ? "text-warning" : "text-border"}
                    fill={active ? "currentColor" : "none"}
                  />
                </button>
              );
            })}
            {selectedStars > 0 && (
              <span className="text-xs font-semibold text-foreground ml-2">
                {selectedStars} / 5
              </span>
            )}
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Review heading (e.g. Fresh and crisp)"
            aria-label="Review heading"
          />
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Describe your experience..."
            aria-label="Review description"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-muted-foreground">
              Select stars, heading, and description to post.
            </span>
            <Button type="submit" size="sm" disabled={!canSubmit}>
              Post review
            </Button>
          </div>
        </form>
      </div>

      <div className="mt-8 pt-6 border-t border-border">
        <div className="flex items-center justify-between gap-3 mb-2">
          <h3 className="text-sm font-bold text-foreground">
            Customer comments ({reviews.length})
          </h3>
          {reviews.length > 2 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-primary font-semibold"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? "Show less" : `See all reviews (${reviews.length})`}
            </Button>
          )}
        </div>

        <div className="divide-y divide-border">
          {visibleReviews.map((item) => (
            <div className="py-4" key={item.id}>
              <div className="flex flex-wrap items-center gap-3">
                <strong className="text-sm text-foreground">{item.author}</strong>
                {item.verified && (
                  <span className="text-primary text-[11px] font-medium">
                    Verified purchase
                  </span>
                )}
                <span className="text-warning text-xs">
                  {"★".repeat(item.rating)}
                  {"☆".repeat(5 - item.rating)}
                </span>
                <span className="text-[11px] text-muted-foreground ml-auto">{item.date}</span>
              </div>
              <p className="text-sm font-semibold text-foreground mt-2">{item.title}</p>
              <p className="text-sm text-foreground/80 mt-1 leading-6">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProductQuestionsSection({ product: p }: { product: Product }) {
  const { productQuestions, setProductQuestions, profile, role } = useDemo();
  const [questionText, setQuestionText] = useState("");
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [showAll, setShowAll] = useState(false);

  const customQuestions = productQuestions.filter((q) => q.productId === p.id);
  const defaultQuestions = [
    {
      id: `default-qa-1-${p.id}`,
      productId: p.id,
      author: "Ramesh T.",
      question: `Is ${p.name} packed fresh on the day of delivery?`,
      askedAt: "2 days ago",
      answer: "Yes, orders are packed fresh on the morning of your delivery slot.",
      answeredBy: "Dovan Fresh Hub · Seller",
    },
    {
      id: `default-qa-2-${p.id}`,
      productId: p.id,
      author: "Priya M.",
      question: "Can I choose a same-day delivery time window?",
      askedAt: "5 days ago",
      answer: "Yes, you can pick your preferred delivery slot at checkout.",
      answeredBy: "Dovan Fresh Hub · Seller",
    },
  ];
  const allQuestions = [...customQuestions, ...defaultQuestions];
  const visibleQuestions = showAll ? allQuestions : allQuestions.slice(0, 3);
  const canReply = role === "Seller" || role === "Admin";
  const canAsk = questionText.trim().length >= 5;

  const askSeller = (e: FormEvent) => {
    e.preventDefault();
    if (!canAsk) return;
    setProductQuestions((prev) => [
      {
        id: `qa-${Date.now()}`,
        productId: p.id,
        author: profile.name.split(" ")[0] || "Customer",
        question: questionText.trim(),
        askedAt: "Just now",
      },
      ...prev,
    ]);
    setQuestionText("");
    toast.success("Question sent to the seller.");
  };

  const submitReply = (e: FormEvent, id: string) => {
    e.preventDefault();
    const ans = replyText.trim();
    if (!ans) return;
    setProductQuestions((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, answer: ans, answeredBy: role === "Admin" ? "Admin" : "Seller" } : q,
      ),
    );
    setReplyingId(null);
    setReplyText("");
    toast.success("Reply posted.");
  };

  return (
    <section className="mt-10 pt-8 border-t border-border">
      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Questions about this product ({allQuestions.length})
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Answered by {p.brand || "Dovan Fresh"} · Usually replies within 2 hours
            </p>
          </div>

          <form onSubmit={askSeller} className="space-y-3">
            <textarea
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder={`Have a question about ${p.name}? Ask the seller directly...`}
              aria-label="Ask seller a question"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-muted-foreground">
                Minimum 5 characters to submit.
              </span>
              <Button type="submit" size="sm" disabled={!canAsk}>
                Ask seller
              </Button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-center justify-between gap-3 mb-2">
            <h3 className="text-sm font-bold text-foreground">
              Customer Q&amp;A ({allQuestions.length})
            </h3>
            {allQuestions.length > 3 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-primary font-semibold"
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? "Show less" : `View all (${allQuestions.length})`}
              </Button>
            )}
          </div>

          <div className="divide-y divide-border">
            {visibleQuestions.map((item) => (
              <div key={item.id} className="py-4 space-y-2.5">
                <div className="flex items-start gap-2.5 text-sm">
                  <span className="px-1.5 py-0.5 rounded bg-secondary text-primary text-[11px] font-bold shrink-0">
                    Q
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">{item.question}</p>
                    <span className="text-[11px] text-muted-foreground">
                      {item.author} · {item.askedAt}
                    </span>
                  </div>
                </div>
                {item.answer ? (
                  <div className="flex items-start gap-2.5 text-sm pl-1">
                    <span className="px-1.5 py-0.5 rounded bg-muted text-foreground text-[11px] font-bold shrink-0">
                      A
                    </span>
                    <div className="flex-1">
                      <p className="text-foreground/85">{item.answer}</p>
                      <span className="text-[11px] text-primary font-medium">
                        {item.answeredBy ?? "Seller"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="pl-8 space-y-2">
                    <p className="text-xs text-muted-foreground">Awaiting seller reply</p>
                    {canReply &&
                      (replyingId === item.id ? (
                        <form
                          onSubmit={(e) => submitReply(e, item.id)}
                          className="flex gap-2 items-center"
                        >
                          <input
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write seller answer..."
                            className="flex-1 !py-1.5 text-xs"
                            required
                          />
                          <Button type="submit" size="sm">
                            Post
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setReplyingId(null)}
                          >
                            Cancel
                          </Button>
                        </form>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setReplyingId(item.id);
                            setReplyText("");
                          }}
                        >
                          Reply as {role}
                        </Button>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
