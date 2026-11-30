export type UserRole = 'customer' | 'admin';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}

export interface FlashMessages {
    success: string | null;
    error: string | null;
}

export interface SharedProps {
    auth: {
        user: AuthUser | null;
    };
    cartCount: number;
    flash: FlashMessages;
    [key: string]: unknown;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & SharedProps;

export interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    products_count?: number;
}

export interface Product {
    id: number;
    category_id: number;
    name: string;
    slug: string;
    description: string;
    price: string;
    stock: number;
    image: string | null;
    model_3d_path: string | null;
    is_featured: boolean;
    category?: Category;
}

export interface CartItem {
    id: number;
    cart_id: number;
    product_id: number;
    quantity: number;
    product?: Product;
}

export interface CartSummary {
    items: CartItem[];
    subtotal: number;
    shipping_cost: number;
    total: number;
    total_quantity: number;
}

export interface Address {
    id: number;
    recipient_name: string;
    phone: string;
    address: string;
    city: string;
    postal_code: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type OrderStatus =
    | 'pending'
    | 'processing'
    | 'shipped'
    | 'completed'
    | 'cancelled';

export interface OrderItem {
    id: number;
    order_id: number;
    product_id: number | null;
    product_name: string;
    price: string;
    quantity: number;
    subtotal: string;
    product?: Pick<Product, 'id' | 'slug' | 'image'> | null;
}

export interface Order {
    id: number;
    order_number: string;
    shipping_recipient_name: string;
    shipping_phone: string;
    shipping_address: string;
    shipping_city: string;
    shipping_postal_code: string;
    subtotal: string;
    shipping_cost: string;
    total: string;
    payment_method: string;
    payment_status: PaymentStatus;
    order_status: OrderStatus;
    midtrans_transaction_id?: string | null;
    midtrans_transaction_status?: string | null;
    midtrans_payment_type?: string | null;
    paid_at?: string | null;
    created_at: string;
    items?: OrderItem[];
}

export interface MidtransSnapResult {
    transaction_id?: string;
    order_id?: string;
    gross_amount?: string;
    payment_type?: string;
    transaction_status?: string;
    status_message?: string;
}

declare global {
    interface Window {
        snap?: {
            pay: (
                snapToken: string,
                options?: {
                    onSuccess?: (result: MidtransSnapResult) => void;
                    onPending?: (result: MidtransSnapResult) => void;
                    onError?: (result: MidtransSnapResult) => void;
                    onClose?: () => void;
                },
            ) => void;
        };
    }
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from?: number | null;
    to?: number | null;
    links?: PaginationLink[];
    next_page_url: string | null;
    prev_page_url: string | null;
}
