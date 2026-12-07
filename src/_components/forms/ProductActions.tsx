'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ShoppingCart, Zap, MessageSquare, Plus, Minus } from 'lucide-react';
import type { Product } from '@/_types';
import { useCart } from '@/_context/CartContext';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/_ui/button';

export function ProductActions({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const addedFeedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addToCart } = useCart();
  const router = useRouter();

  useEffect(() => () => {
    if (addedFeedbackTimer.current) clearTimeout(addedFeedbackTimer.current);
  }, []);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setIsAdded(true);
    if (addedFeedbackTimer.current) clearTimeout(addedFeedbackTimer.current);
    addedFeedbackTimer.current = setTimeout(() => setIsAdded(false), 1600);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    router.push('/checkout');
  };

  const handleWhatsAppOrder = () => {
    const total = formatPrice(product.price * quantity);
    const msg = encodeURIComponent(
      `Hello! I would like to order from Muhit Telecom:\n\nProduct: ${product.title}\nQuantity: ${quantity}\nPrice: ${total}\n\nPlease confirm availability and delivery schedule.`
    );
    window.open(`https://wa.me/8801910755835?text=${msg}`, '_blank');
  };

  return (
    <div className="space-y-3.5 pt-1">
      {/* Quantity Selector */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Quantity
        </span>
        <div className="inline-flex items-center rounded-lg border border-border bg-background">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex size-9 cursor-pointer items-center justify-center rounded-l-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Decrease quantity"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="w-9 text-center text-sm font-semibold text-foreground">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            className="flex size-9 cursor-pointer items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Increase quantity"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
        <span className="text-xs text-muted-foreground">
          {product.stock} available
        </span>
      </div>

      {/* Main Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <Button
          variant="primary"
          size="lg"
          onClick={handleAddToCart}
          aria-label={isAdded ? `${product.title} added to cart` : `Add ${product.title} to cart`}
          aria-live="polite"
          className={`w-full h-11 rounded-xl text-sm font-semibold shadow-xs cursor-pointer ${
            isAdded ? 'from-emerald-700 to-emerald-800' : ''
          }`}
        >
          {isAdded ? <Check className="size-4" /> : <ShoppingCart className="size-4" />}
          <span>{isAdded ? 'Added to Cart' : 'Add to Cart'}</span>
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={handleBuyNow}
          className="w-full h-11 rounded-xl border-border bg-background text-sm font-semibold text-foreground hover:bg-muted cursor-pointer"
        >
          <Zap className="size-4 text-amber-500" />
          <span>Buy Now</span>
        </Button>
      </div>

      {/* WhatsApp Quick Order */}
      <button
        type="button"
        onClick={handleWhatsAppOrder}
        className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-50/50 px-4 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 hover:border-emerald-600/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
      >
        <MessageSquare className="size-3.5" />
        <span>Order via WhatsApp · 01910-755835</span>
      </button>
    </div>
  );
}
