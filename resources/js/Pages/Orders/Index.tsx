import { Link } from '@inertiajs/react';
import { ArrowRight, Package } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { MainLayout } from '@/Layouts/MainLayout';
import { formatRupiah } from '@/lib/format';
import type { Order, PageProps, PaginatedData } from '@/types';
import { cn } from '@/lib/utils';

type OrdersIndexProps = {
    orders: PaginatedData<Order>;
};

function formatStatusBadge(status: string) {
    switch (status) {
        case 'paid':
        case 'completed':
            return 'bg-caramel/15 text-espresso border-caramel/40';
        case 'failed':
        case 'cancelled':
            return 'bg-destructive/10 text-destructive border-destructive/30';
        default:
            return 'bg-cream text-dark-coffee border-warm-beige';
    }
}

export default function OrdersIndex({
    orders,
}: PageProps<OrdersIndexProps>) {
    const { t } = useLanguage();

    return (
        <MainLayout title={t('Order History — LUMÉRI Coffee', 'Riwayat Pesanan — LUMÉRI Coffee')}>
            <section className="border-b border-warm-beige/60 bg-cream py-12 sm:py-16">
                <div className="lumeri-container">
                    <p className="text-xs font-semibold tracking-[0.24em] text-caramel uppercase">
                        {t('Your Account', 'Akun Anda')}
                    </p>
                    <h1 className="mt-2 font-serif text-4xl font-medium text-espresso sm:text-5xl">
                        {t('Order History', 'Riwayat Pesanan')}
                    </h1>
                </div>
            </section>

            <section className="py-12 sm:py-16">
                <div className="lumeri-container">
                    {orders.data.length === 0 ? (
                        <div className="mx-auto max-w-lg rounded-md border border-warm-beige bg-pure-white p-10 text-center">
                            <div className="mx-auto mb-4 inline-flex size-12 items-center justify-center rounded-full bg-cream text-caramel">
                                <Package className="size-6" />
                            </div>
                            <h2 className="font-serif text-2xl font-medium text-espresso">
                                {t('No orders yet', 'Belum ada pesanan')}
                            </h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {t(
                                    'When you place an order, you can track its payment and delivery status here.',
                                    'Setelah Anda membuat pesanan, Anda dapat melacak status pembayaran dan pengiriman di sini.',
                                )}
                            </p>
                            <div className="mt-6">
                                <Link href="/shop">
                                    <Button className="bg-espresso px-6 text-cream hover:bg-dark-coffee">
                                        {t('Explore Collection', 'Jelajahi Koleksi')}
                                        <ArrowRight className="ml-1.5 size-4" />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {orders.data.map((order) => (
                                <article
                                    key={order.id}
                                    className="flex flex-col justify-between gap-4 rounded-md border border-warm-beige/70 bg-pure-white p-5 sm:flex-row sm:items-center"
                                >
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h2 className="font-serif text-xl font-medium text-espresso">
                                                {order.order_number}
                                            </h2>
                                            <span
                                                className={cn(
                                                    'rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase',
                                                    formatStatusBadge(
                                                        order.order_status,
                                                    ),
                                                )}
                                            >
                                                {order.order_status}
                                            </span>
                                            <span
                                                className={cn(
                                                    'rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase',
                                                    formatStatusBadge(
                                                        order.payment_status,
                                                    ),
                                                )}
                                            >
                                                {t('Payment:', 'Pembayaran:')} {order.payment_status}
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {t('Placed on', 'Dipesan pada')}{' '}
                                            {new Date(
                                                order.created_at,
                                            ).toLocaleDateString()}
                                            {order.items &&
                                                ` · ${order.items.length} item`}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between gap-5 sm:justify-end">
                                        <span className="text-base font-semibold text-espresso">
                                            {formatRupiah(order.total)}
                                        </span>
                                        <Link
                                            href={`/orders/${order.order_number}`}
                                        >
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="border-warm-beige text-espresso hover:border-caramel"
                                            >
                                                {t('View Details', 'Lihat Detail')}
                                            </Button>
                                        </Link>
                                    </div>
                                </article>
                            ))}

                            {orders.last_page > 1 && orders.links && (
                                <nav
                                    aria-label="Orders pagination"
                                    className="flex flex-wrap justify-center gap-1.5 pt-4"
                                >
                                    {orders.links.map((link, idx) => {
                                        const label = link.label
                                            .replace(/&laquo;/g, '«')
                                            .replace(/&raquo;/g, '»');

                                        return link.url ? (
                                            <Link
                                                key={`${label}-${idx}`}
                                                href={link.url}
                                                className={cn(
                                                    'rounded-md border px-3 py-1.5 text-xs font-medium',
                                                    link.active
                                                        ? 'border-espresso bg-espresso text-cream'
                                                        : 'border-warm-beige bg-pure-white text-espresso hover:border-caramel',
                                                )}
                                            >
                                                {label}
                                            </Link>
                                        ) : (
                                            <span
                                                key={`${label}-${idx}`}
                                                className="rounded-md border border-warm-beige/40 px-3 py-1.5 text-xs text-muted-foreground/60"
                                            >
                                                {label}
                                            </span>
                                        );
                                    })}
                                </nav>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </MainLayout>
    );
}
