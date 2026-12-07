'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, FileText, SlidersHorizontal, MessageSquare } from 'lucide-react';
import type { Product } from '@/_types';
import { ProductReviewsSection } from './ProductReviewsSection';

type TabKey = 'details' | 'specifications' | 'reviews';

export function ProductDetailsTabs({ product }: { product: Product }) {
  const [activeTab, setActiveTab] = useState<TabKey>('details');

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === '#reviews') {
        setActiveTab('reviews');
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const specEntries = Object.entries(product.specs || {});

  const tabs: { key: TabKey; label: string; icon: typeof FileText; badge?: number }[] = [
    { key: 'details', label: 'Product Details', icon: FileText },
    {
      key: 'specifications',
      label: 'Specifications',
      icon: SlidersHorizontal,
      badge: specEntries.length > 0 ? specEntries.length : undefined,
    },
    { key: 'reviews', label: 'Reviews', icon: MessageSquare },
  ];

  return (
    <section
      id="reviews"
      className="surface-panel mt-10 overflow-hidden shadow-sm scroll-mt-24"
    >
      {/* Tab Headers */}
      <div
        role="tablist"
        aria-label="Product information tabs"
        className="flex items-center gap-1 overflow-x-auto border-b border-border/70 bg-muted/25 px-3 pt-2 sm:px-6"
      >
        {tabs.map(({ key, label, icon: Icon, badge }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(key)}
              className={`relative inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'border-primary text-primary bg-card rounded-t-lg'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
              {badge !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-8">
        {activeTab === 'details' && (
          <div role="tabpanel" className="space-y-6">
            {product.features && product.features.length > 0 && (
              <div className="rounded-xl border border-border/70 bg-muted/30 p-4 sm:p-5">
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground">
                  Key Features
                </h3>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {product.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.descriptionHtml ? (
              <div
                className="space-y-3 text-base leading-7 text-muted-foreground [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-foreground [&_h3]:mt-3 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-foreground [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_a]:text-primary [&_a]:underline"
                dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
              />
            ) : product.description.length > 0 ? (
              <div className="space-y-3 text-base leading-7 text-muted-foreground">
                {product.description.map((desc, i) => (
                  <p key={i}>{desc}</p>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No detailed description available for this product yet.
              </p>
            )}
          </div>
        )}

        {activeTab === 'specifications' && (
          <div role="tabpanel">
            {specEntries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <tbody>
                    {specEntries.map(([key, val], idx) => (
                      <tr
                        key={key}
                        className={idx % 2 === 0 ? 'bg-muted/40' : 'bg-card'}
                      >
                        <td className="w-1/3 border border-border/70 px-4 py-3 font-semibold text-foreground">
                          {key}
                        </td>
                        <td className="border border-border/70 px-4 py-3 text-muted-foreground">
                          {val}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No technical specifications listed for this product yet.
              </p>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div role="tabpanel">
            <ProductReviewsSection product={product} embedded />
          </div>
        )}
      </div>
    </section>
  );
}
