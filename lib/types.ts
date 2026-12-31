export interface MarketUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "seller" | "admin" | string;
  sellerStatus?: "none" | "pending" | "approved" | "rejected" | string;
  profileImage?: string;
  image?: string | null;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  listingCount?: number;
  createdAt?: string;
}

export interface ListingSeller {
  id: string;
  name: string;
  businessName?: string;
  profileImage?: string;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName?: string;
  condition: string;
  location: string;
  sellerId: string;
  seller?: ListingSeller | null;
  status: string;
  isFeatured?: boolean;
  views?: number;
  rejectionReason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Pagination {
  page: number;
  pageSize: number;
  totalResults: number;
  totalPages: number;
}

export interface OrderListingSnapshot {
  title: string;
  image?: string;
  price?: number;
  condition?: string;
  location?: string;
}

export interface Order {
  _id: string;
  orderId: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  currency?: string;
  status: string;
  paymentStatus: string;
  shippingAddress?: {
    fullName?: string;
    phone?: string;
    address?: string;
    city?: string;
    note?: string;
  } | string | null;
  listing?: OrderListingSnapshot | null;
  buyer?: { id: string; name: string; email: string; phone?: string } | null;
  seller?: {
    id: string;
    name: string;
    email?: string;
    businessName?: string;
    profileImage?: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Payment {
  _id: string;
  orderId: string;
  userId: string;
  sellerId?: string;
  listingId?: string;
  amount: number;
  currency?: string;
  method?: string;
  status: string;
  paymentStatus?: string;
  sessionId?: string | null;
  transactionId?: string | null;
  paymentIntentId?: string | null;
  customerEmail?: string | null;
  paymentDate?: string | null;
  createdAt?: string;
  buyer?: { id: string; name: string; email: string } | null;
  seller?: { id: string; name: string; email: string; businessName?: string } | null;
  order?: { _id: string; status: string; paymentStatus: string; listingTitle?: string; listingImage?: string } | null;
}

export interface Review {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt?: string;
  reviewer?: { id: string; name: string; profileImage?: string };
  listing?: { title?: string; image?: string };
}

export interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  read: boolean;
  createdAt: string;
}
