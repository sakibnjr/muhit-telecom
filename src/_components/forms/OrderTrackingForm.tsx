'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Input } from '@/_ui/input';
import { Button } from '@/_ui/button';
import { Search, CheckCircle2, Truck, Package, Phone, Clock, XCircle, Loader2 } from 'lucide-react';
import { useSiteConfig } from '@/_context/SiteConfigContext';
import { formatPrice } from '@/lib/utils';

interface TrackedOrder {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  district: string;
  deliveryType: string;
  paymentMethod: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: { id: string; name: string; price: number; quantity: number }[];
}

export function OrderTrackingForm() {
  const siteConfig = useSiteConfig();
  const searchParams = useSearchParams();
  const initialId = searchParams.get('id') || '';
  const [query, setQuery] = useState(initialId);
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  const fetchOrder = async (searchText: string) => {
    const trimmed = searchText.trim();
    if (!trimmed) return;
    setIsLoading(true);
    setNotFoundError(null);

    try {
      const res = await fetch(`/api/orders?q=${encodeURIComponent(trimmed)}`, {
        cache: 'no-store',
      });
      if (res.status === 404) {
        setResult(null);
        setNotFoundError('No order found with this Order ID or Phone Number.');
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.order) {
        throw new Error(data.error || 'Could not fetch order status.');
      }
      setResult(data.order as TrackedOrder);
    } catch (err: unknown) {
      setResult(null);
      setNotFoundError(err instanceof Error ? err.message : 'Unable to check order status right now.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      fetchOrder(initialId);
    }
  }, [initialId]);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(query);
  };

  const formattedDate = result?.createdAt
    ? new Date(result.createdAt).toLocaleString('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '';

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <form onSubmit={handleTrack} className="surface-panel flex min-w-0 flex-col gap-3 p-5 shadow-sm sm:flex-row sm:p-6">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter Order ID (e.g. MT-123456-78) or Phone Number"
          required
          className="min-w-0 flex-1"
        />
        <Button type="submit" variant="primary" size="md" disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
          ) : (
            <Search className="w-4 h-4 mr-1.5" />
          )}
          <span>{isLoading ? 'Checking...' : 'Track'}</span>
        </Button>
      </form>

      {notFoundError && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 text-center text-sm text-foreground">
          <p className="font-semibold">{notFoundError}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Double-check your Order ID or call us at {siteConfig.phone}.
          </p>
        </div>
      )}

      {result && (
        <div className="bg-card border border-border/80 rounded-xl p-6 sm:p-8 shadow-md space-y-6">
          <div className="flex flex-col justify-between gap-3 border-b border-border/60 pb-5 sm:flex-row sm:items-center">
            <div>
              <span className="text-sm text-muted-foreground">Order tracking ID</span>
              <h3 className="text-2xl font-bold tracking-tight text-primary">{result.id}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {result.customerName} · {result.phone}
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto ${
                result.status === 'Cancelled'
                  ? 'bg-destructive/10 text-destructive'
                  : result.status === 'Delivered'
                    ? 'bg-emerald-500/15 text-emerald-700'
                    : 'bg-primary/10 text-primary'
              }`}
            >
              Status: {result.status}
            </span>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Live Order Timeline
            </h4>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-foreground">Order Placed</p>
                  <p className="text-muted-foreground">{formattedDate}</p>
                </div>
              </div>

              {result.status === 'Cancelled' ? (
                <div className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-destructive">Order Cancelled</p>
                    <p className="text-muted-foreground">Contact Muhit Telecom if you need assistance.</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start gap-3">
                    {['Processing', 'Shipped', 'Delivered'].includes(result.status) ? (
                      <Package className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-bold text-foreground">Processing &amp; Packaging</p>
                      <p className="text-muted-foreground">
                        {['Processing', 'Shipped', 'Delivered'].includes(result.status)
                          ? 'Quality checked & packed at Muhit Telecom, Hili'
                          : 'Waiting for store confirmation'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    {['Shipped', 'Delivered'].includes(result.status) ? (
                      <Truck className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                    ) : (
                      <Truck className="w-5 h-5 text-muted-foreground/50 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-bold text-foreground">
                        {result.status === 'Delivered' ? 'Delivered' : 'Shipping / Delivery'}
                      </p>
                      <p className="text-muted-foreground">
                        {result.address}, {result.district}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {result.items.length > 0 && (
            <div className="border-t border-border/60 pt-4 space-y-2 text-sm">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Ordered Items
              </h4>
              {result.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span className="text-foreground">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-border/60 pt-2 font-bold">
                <span>Total Payable</span>
                <span className="text-primary">{formatPrice(result.totalAmount)}</span>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-border/60 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Questions regarding your order?</span>
            <a
              href={`tel:${siteConfig.phone}`}
              className="font-bold text-primary hover:underline flex items-center gap-1"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call: {siteConfig.phone}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
