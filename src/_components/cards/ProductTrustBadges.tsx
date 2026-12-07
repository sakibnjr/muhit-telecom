import {
  Award,
  CheckCircle2,
  Headphones,
  RefreshCw,
  ShieldCheck,
  Store,
  Truck,
  Zap,
} from "lucide-react";
import type { Product, ProductTrustBadge } from "@/_types";

const ICON_MAP = {
  truck: { Icon: Truck, color: "text-primary" },
  refresh: { Icon: RefreshCw, color: "text-emerald-700" },
  shield: { Icon: ShieldCheck, color: "text-accent" },
  award: { Icon: Award, color: "text-amber-600" },
  zap: { Icon: Zap, color: "text-orange-600" },
  check: { Icon: CheckCircle2, color: "text-emerald-600" },
  store: { Icon: Store, color: "text-primary" },
  headphones: { Icon: Headphones, color: "text-sky-600" },
};

export function ProductTrustBadges({
  warranty,
  trustBadges,
}: Pick<Product, "warranty" | "trustBadges">) {
  const badges: ProductTrustBadge[] =
    trustBadges && trustBadges.length > 0
      ? trustBadges.slice(0, 3)
      : [
          { icon: "truck", title: "Cash on Delivery", subtitle: "All Bangladesh" },
          { icon: "refresh", title: "7-Day Replacement", subtitle: "Defect Guarantee" },
          {
            icon: "shield",
            title: warranty || "1 Year Warranty Support",
            subtitle: "Official Support",
          },
        ];

  return (
    <div className="grid grid-cols-1 gap-3 border-t border-border/60 pt-5 sm:grid-cols-3">
      {badges.map((badge, idx) => {
        const entry = ICON_MAP[badge.icon] ?? ICON_MAP.shield;
        const Icon = entry.Icon;
        return (
          <div key={idx} className="flex items-start gap-2.5 text-left">
            <Icon className={`mt-0.5 size-4 shrink-0 ${entry.color}`} />
            <div className="min-w-0">
              <span className="block text-xs font-semibold text-foreground leading-snug">
                {badge.title}
              </span>
              {badge.subtitle && (
                <span className="block text-[11px] text-muted-foreground leading-snug">
                  {badge.subtitle}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
