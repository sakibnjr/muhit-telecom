export interface ProductTrustBadge {
  icon: "truck" | "refresh" | "shield" | "award" | "zap" | "check" | "store" | "headphones";
  title: string;
  subtitle: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  title_bn: string;
  sku?: string;
  category: string;
  brand: string;
  price: number;
  regularPrice: number;
  priceRange?: string;
  stock: number;
  stockStatus?: string;
  rating: number;
  reviewsCount: number;
  image: string;
  images: string[];
  featured?: boolean;
  newArrival?: boolean;
  hotDeal?: boolean;
  warranty: string;
  shortDesc: string;
  shortDesc_bn: string;
  description: string[];
  descriptionHtml?: string;
  features?: string[];
  trustBadges?: ProductTrustBadge[];
  specs: Record<string, string>;
  tags: string[];
  seoTitle?: string;
  seoDescription?: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  title_bn: string;
  iconName: string;
  tagline: string;
  description: string;
  estimatedTime: string;
  startingPrice: number;
  warrantyDays: number;
  features: string[];
  commonIssues: string[];
  popularDevices: string[];
  image: string;
}

export interface Category {
  id: string;
  name: string;
  name_bn: string;
  slug: string;
  icon: string;
  itemCount: number;
  image: string;
  description: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderDetails {
  orderId: string;
  customerName: string;
  phone: string;
  altPhone?: string;
  address: string;
  district: string;
  deliveryType: 'store_pickup' | 'local_hili' | 'courier_cod';
  paymentMethod: 'cod' | 'bkash' | 'store_pay';
  notes?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
  status: 'Pending' | 'Confirmed' | 'In Repair / Processing' | 'Shipped' | 'Delivered';
}

export interface CustomerReview {
  id: string;
  name: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase?: boolean;
  serviceOrProduct: string;
}

