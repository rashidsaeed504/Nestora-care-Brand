import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShieldCheck, Sparkles } from 'lucide-react';
import { homeConfig } from '@/config/home';
import { CloudDivider } from '@/components/ui/CloudDivider';
import {
  fetchHomepageReviews,
  fetchOverallReviewStats,
  type HomepageReviewItem,
} from '@/lib/reviews';

export const CustomerReviewsSection: React.FC = () => {
  const [reviews, setReviews] = useState<HomepageReviewItem[]>([]);
  const [stats, setStats] = useState<{ avg: number; count: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [revData, statsData] = await Promise.all([
          fetchHomepageReviews(6),
          fetchOverallReviewStats(),
        ]);
        if (isMounted) {
          setReviews(revData);
          setStats(statsData);
        }
      } catch (err) {
        console.warn('[CustomerReviewsSection] Failed to load reviews:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  // Blueprint hard rule: Hide the whole section until at least 3 real reviews with text exist.
  // Never show sample or placeholder reviews.
  if (loading || reviews.length < homeConfig.reviewsSection.minReviewsToShow) {
    return null;
  }

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const cardBgColors = [
    'bg-peach-light text-cocoa',
    'bg-sage-light text-cocoa',
    'bg-sand text-cocoa',
    'bg-peach/30 text-cocoa',
    'bg-sage-light/60 text-cocoa',
    'bg-cream text-cocoa',
  ];

  return (
    <section className="relative bg-cream pb-24 pt-12 md:pb-32 md:pt-16">
      {/* Seamless Soft Wave Divider */}
      <div className="pointer-events-none absolute bottom-full left-0 right-0 z-10">
        <CloudDivider fillColor="#FBF4EA" position="bottom" variant="soft-wave" />
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {/* Section Header */}
        <div className="mb-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end md:mb-14">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{homeConfig.reviewsSection.badge}</span>
            </div>
            <h2 className="mt-1 font-heading text-3xl font-extrabold text-cocoa sm:text-4xl md:text-5xl">
              {homeConfig.reviewsSection.heading}
            </h2>
            <p className="mt-2 text-sm text-cocoa/80 sm:text-base">
              {homeConfig.reviewsSection.subtext}
            </p>
          </div>

          {/* Rating Summary Box */}
          {stats && stats.count >= 3 && (
            <div className="flex items-center gap-4 rounded-3xl bg-sand/60 px-5 py-3">
              <div className="text-center">
                <span className="font-heading text-3xl font-black text-forest">
                  {stats.avg.toFixed(1)}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className="h-4 w-4 fill-forest text-forest"
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-cocoa/70">
                  Based on {stats.count} verified reviews
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Reviews Cards: Phone = scroll-snap row with peek, Desktop = 3 columns */}
        <div className="flex gap-4 overflow-x-auto pb-4 pt-1 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible sm:pb-0 snap-x snap-mandatory scrollbar-none">
          {reviews.map((rev, index) => {
            const isExpanded = expandedIds.has(rev.id);
            const bgClass = cardBgColors[index % cardBgColors.length];

            return (
              <div
                key={rev.id}
                className={`w-[85vw] shrink-0 snap-start sm:w-auto flex flex-col justify-between rounded-4xl p-6 sm:p-7 ${bgClass} transition-transform duration-200 hover:-translate-y-1`}
              >
                <div>
                  {/* Stars + Verified Purchase Chip */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= rev.rating
                              ? 'fill-forest text-forest'
                              : 'text-cocoa/20'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-forest">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Verified purchase</span>
                    </div>
                  </div>

                  {/* Title if present */}
                  {rev.title && (
                    <h3 className="mt-3 font-heading text-base font-bold text-cocoa">
                      "{rev.title}"
                    </h3>
                  )}

                  {/* Body text with clamp and toggle */}
                  <p
                    className={`mt-2 font-body text-sm leading-relaxed text-cocoa/85 ${
                      isExpanded ? '' : 'line-clamp-4'
                    }`}
                  >
                    "{rev.body}"
                  </p>

                  {rev.body.length > 150 && (
                    <button
                      onClick={() => toggleExpand(rev.id)}
                      className="mt-1 text-xs font-bold text-forest underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                    >
                      {isExpanded ? 'Show less' : 'Read more'}
                    </button>
                  )}
                </div>

                {/* Reviewer & Product info (Zero borders: subtle tinted block) */}
                <div className="mt-6 flex items-center justify-between rounded-2xl bg-cream/65 px-3.5 py-2.5 text-xs">
                  <span className="font-bold text-cocoa">{rev.reviewer_name}</span>
                  {rev.product && (
                    <Link
                      to={`/product/${rev.product.slug}`}
                      className="font-medium text-forest hover:underline truncate max-w-[150px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
                    >
                      {rev.product.name}
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
