import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { MainLayout } from '@/Layouts/MainLayout';
import { formatRupiah } from '@/lib/format';
import type { Order, PageProps } from '@/types';

type OrderShowProps = {
    order: Order;
    isSimulatedPayment: boolean;
};

export default function OrderShow({
    order,
    isSimulatedPayment,
}: PageProps<OrderShowProps>) {
    const { errors } = usePage<PageProps<OrderShowProps>>().props;
    const [simulating, setSimulating] = useState(false);

    const canSimulatePayment =
        isSimulatedPayment &&
        order.order_status !== 'cancelled' &&
        order.order_status !== 'completed' &&
        (order.payment_status === 'pending' ||
            order.payment_status === 'failed');

    const handleSimulatePayment = (result: 'paid' | 'failed') => {
        if (simulating) {
            return;
        }

        setSimulating(true);
        router.post(
            `/orders/${order.order_number}/simulate-payment`,
            { result },
            {
                preserveScroll: true,
                onFinish: () => setSimulating(false),
            },
        );
    };

    return (
        <MainLayout title={`Order ${order.order_number} — LUMÉRI Coffee`}>
            <section className="border-b border-warm-beige/60 bg-cream py-10 sm:py-14">
                <div className="lumeri-container">
                    <Link
                        href="/orders"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-espresso hover:text-caramel"
                    >
                        <ArrowLeft className="size-3.5" />
                        Back to Order History
                    </Link>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="font-serif text-3xl font-medium text-espresso sm:text-4xl">
                                Order {order.order_number}
                            </h1>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Placed on{' '}
                                {new Date(order.created_at).toLocaleString()}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs font-medium uppercase">
                            <span className="rounded-full border border-warm-beige bg-pure-white px-3 py-1 text-espresso">
                                Order: {order.order_status}
                            </span>
                            <span className="rounded-full border border-caramel/40 bg-pure-white px-3 py-1 text-caramel">
                                Payment: {order.payment_status}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-12 sm:py-16">
                <div className="lumeri-container grid gap-8 lg:grid-cols-12 lg:items-start">
                    {/* Items & Shipping Snapshot */}
                    <div className="space-y-6 lg:col-span-8">
                        <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                            <h2 className="font-serif text-2xl font-medium text-espresso">
                                Ordered Items
                            </h2>

                            <ul className="mt-4 divide-y divide-warm-beige/40">
                                {(order.items ?? []).map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between gap-4 py-3.5 text-sm"
                                    >
                                        <div>
                                            {item.product?.slug ? (
                                                <Link
                                                    href={`/products/${item.product.slug}`}
                                                    className="font-medium text-espresso hover:text-caramel"
                                                >
                                                    {item.product_name}
                                                </Link>
                                            ) : (
                                                <p className="font-medium text-espresso">
                                                    {item.product_name}
                                                </p>
                                            )}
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
                        </div>

                        <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                            <h2 className="font-serif text-2xl font-medium text-espresso">
                                Shipping Details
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

                    {/* Totals & Simulated Payment */}
                    <aside className="space-y-6 lg:col-span-4">
                        <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                            <h2 className="font-serif text-2xl font-medium text-espresso">
                                Payment Summary
                            </h2>
                            <div className="mt-4 space-y-2.5 border-t border-warm-beige/50 pt-4 text-sm">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Method</span>
                                    <span className="text-espresso">
                                        {order.payment_method}
                                    </span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Subtotal</span>
                                    <span className="text-espresso">
                                        {formatRupiah(order.subtotal)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Shipping</span>
                                    <span className="text-espresso">
                                        {Number(order.shipping_cost) === 0
                                            ? 'Free'
                                            : formatRupiah(order.shipping_cost)}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-warm-beige/50 pt-3 text-base font-semibold text-espresso">
                                    <span>Total</span>
                                    <span>{formatRupiah(order.total)}</span>
                                </div>
                            </div>
                        </div>

                        {canSimulatePayment && (
                            <div className="rounded-md border border-caramel/40 bg-pure-white p-6">
                                <div className="mb-3 flex items-start gap-2.5">
                                    <ShieldAlert className="mt-0.5 size-4 shrink-0 text-caramel" />
                                    <div>
                                        <h3 className="font-serif text-xl font-medium text-espresso">
                                            Simulated Payment (Demo Only)
                                        </h3>
                                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                            No real payment gateway is
                                            connected. Choose a simulated
                                            outcome for testing.
                                        </p>
                                    </div>
                                </div>

                                {errors.payment && (
                                    <p className="mb-3 text-xs text-destructive">
                                        {errors.payment}
                                    </p>
                                )}

                                <div className="mt-4 flex flex-col gap-2.5">
                                    <Button
                                        type="button"
                                        disabled={simulating}
                                        onClick={() =>
                                            handleSimulatePayment('paid')
                                        }
                                        className="w-full bg-espresso text-cream hover:bg-dark-coffee disabled:opacity-60"
                                    >
                                        <CheckCircle2 className="mr-1.5 size-4" />
                                        {simulating
                                            ? 'Processing...'
                                            : 'Simulate Paid'}
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={simulating}
                                        onClick={() =>
                                            handleSimulatePayment('failed')
                                        }
                                        className="w-full border-destructive/40 text-destructive hover:bg-destructive/5 disabled:opacity-60"
                                    >
                                        <XCircle className="mr-1.5 size-4" />
                                        Simulate Failed
                                    </Button>
                                </div>
                            </div>
                        )}
                    </aside>
                </div>
            </section>
        </MainLayout>
    );
}
