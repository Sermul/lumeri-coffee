import { type FormEvent } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatRupiah } from '@/lib/format';
import type { Order, OrderStatus, PageProps, PaymentStatus } from '@/types';

type AdminOrderDetail = Order & {
    user?: {
        id: number;
        name: string;
        email: string;
        role: string;
    };
};

type AdminOrdersShowProps = {
    order: AdminOrderDetail;
    orderStatuses: OrderStatus[];
    paymentStatuses: PaymentStatus[];
};

const ORDER_ALLOWED_NEXT: Record<OrderStatus, OrderStatus[]> = {
    pending: ['pending', 'processing', 'cancelled'],
    processing: ['processing', 'shipped', 'cancelled'],
    shipped: ['shipped', 'completed'],
    completed: ['completed'],
    cancelled: ['cancelled'],
};

const PAYMENT_ALLOWED_NEXT: Record<PaymentStatus, PaymentStatus[]> = {
    pending: ['pending', 'paid', 'failed'],
    paid: ['paid', 'refunded'],
    failed: ['failed', 'pending', 'paid'],
    refunded: ['refunded'],
};

export default function AdminOrdersShow({
    order,
}: PageProps<AdminOrdersShowProps>) {
    const { data, setData, patch, processing, errors } = useForm({
        order_status: order.order_status,
        payment_status: order.payment_status,
    });

    const isOrderTerminal =
        order.order_status === 'completed' ||
        order.order_status === 'cancelled';
    const isPaymentTerminal = order.payment_status === 'refunded';

    const allowedOrderOptions = ORDER_ALLOWED_NEXT[order.order_status] ?? [
        order.order_status,
    ];
    const allowedPaymentOptions = PAYMENT_ALLOWED_NEXT[
        order.payment_status
    ] ?? [order.payment_status];

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        patch(`/admin/orders/${order.id}/status`, {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title={`Order ${order.order_number} — LUMÉRI Admin`}>
            <div className="space-y-6">
                <div>
                    <Link
                        href="/admin/orders"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-espresso hover:text-caramel"
                    >
                        <ArrowLeft className="size-3.5" />
                        Back to Orders
                    </Link>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="font-serif text-3xl font-medium text-espresso">
                                Order {order.order_number}
                            </h1>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Placed on{' '}
                                {new Date(order.created_at).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                    {/* Items, Customer, Shipping */}
                    <div className="space-y-6 lg:col-span-8">
                        <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                            <h2 className="font-serif text-xl font-medium text-espresso">
                                Order Items (Snapshot)
                            </h2>
                            <ul className="mt-4 divide-y divide-warm-beige/40 text-sm">
                                {(order.items ?? []).map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between py-3"
                                    >
                                        <div>
                                            <p className="font-medium text-espresso">
                                                {item.product_name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                Qty: {item.quantity} ×{' '}
                                                {formatRupiah(item.price)}
                                            </p>
                                        </div>
                                        <span className="font-semibold text-espresso">
                                            {formatRupiah(item.subtotal)}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-4 space-y-2 border-t border-warm-beige/60 pt-4 text-sm">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Subtotal</span>
                                    <span className="text-espresso">
                                        {formatRupiah(order.subtotal)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Shipping</span>
                                    <span className="text-espresso">
                                        {formatRupiah(order.shipping_cost)}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-warm-beige/60 pt-2 text-base font-semibold text-espresso">
                                    <span>Total</span>
                                    <span>{formatRupiah(order.total)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2">
                            <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                                <h2 className="font-serif text-xl font-medium text-espresso">
                                    Customer
                                </h2>
                                {order.user ? (
                                    <div className="mt-3 space-y-1 text-sm">
                                        <p className="font-medium text-espresso">
                                            {order.user.name}
                                        </p>
                                        <p className="text-muted-foreground">
                                            {order.user.email}
                                        </p>
                                        <Link
                                            href={`/admin/users/${order.user.id}`}
                                            className="inline-block pt-2 text-xs font-medium text-caramel underline underline-offset-4 hover:text-espresso"
                                        >
                                            View Customer Profile
                                        </Link>
                                    </div>
                                ) : (
                                    <p className="mt-3 text-sm text-muted-foreground">
                                        Customer record unavailable.
                                    </p>
                                )}
                            </div>

                            <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                                <h2 className="font-serif text-xl font-medium text-espresso">
                                    Shipping Address (Snapshot)
                                </h2>
                                <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                                    <p className="font-medium text-espresso">
                                        {order.shipping_recipient_name} ·{' '}
                                        {order.shipping_phone}
                                    </p>
                                    <p>{order.shipping_address}</p>
                                    <p>
                                        {order.shipping_city},{' '}
                                        {order.shipping_postal_code}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Status Management Form */}
                    <aside className="rounded-md border border-warm-beige bg-pure-white p-6 lg:col-span-4">
                        <h2 className="font-serif text-xl font-medium text-espresso">
                            Update Status
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Cancelling an order automatically restores product
                            stock once.
                        </p>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                                    Order Status
                                </label>
                                <select
                                    disabled={isOrderTerminal}
                                    value={data.order_status}
                                    onChange={(e) =>
                                        setData(
                                            'order_status',
                                            e.target.value as OrderStatus,
                                        )
                                    }
                                    className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3 text-sm capitalize text-espresso focus:border-caramel focus:outline-none disabled:opacity-60"
                                >
                                    {allowedOrderOptions.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                                {errors.order_status && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {errors.order_status}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                                    Payment Status
                                </label>
                                <select
                                    disabled={isPaymentTerminal}
                                    value={data.payment_status}
                                    onChange={(e) =>
                                        setData(
                                            'payment_status',
                                            e.target.value as PaymentStatus,
                                        )
                                    }
                                    className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3 text-sm capitalize text-espresso focus:border-caramel focus:outline-none disabled:opacity-60"
                                >
                                    {allowedPaymentOptions.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                                {errors.payment_status && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {errors.payment_status}
                                    </p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                disabled={
                                    processing ||
                                    (isOrderTerminal && isPaymentTerminal)
                                }
                                className="w-full bg-espresso text-cream hover:bg-dark-coffee disabled:opacity-50"
                            >
                                {processing ? 'Updating...' : 'Save Status'}
                            </Button>
                        </form>
                    </aside>
                </div>
            </div>
        </AdminLayout>
    );
}
