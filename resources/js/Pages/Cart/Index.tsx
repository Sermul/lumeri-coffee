import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Coffee,
    Minus,
    Plus,
    ShoppingBag,
    Trash2,
} from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { MainLayout } from '@/Layouts/MainLayout';
import { formatRupiah } from '@/lib/format';
import type { CartSummary, PageProps } from '@/types';

type CartIndexProps = {
    summary: CartSummary;
};

export default function CartIndex({ summary }: PageProps<CartIndexProps>) {
    const { t } = useLanguage();
    const { errors } = usePage<PageProps<CartIndexProps>>().props;
    const [busyItemId, setBusyItemId] = useState<number | null>(null);

    const handleUpdateQuantity = (itemId: number, nextQuantity: number) => {
        if (nextQuantity < 1 || busyItemId !== null) {
            return;
        }

        setBusyItemId(itemId);
        router.put(
            `/cart/items/${itemId}`,
            { quantity: nextQuantity },
            {
                preserveScroll: true,
                onFinish: () => setBusyItemId(null),
            },
        );
    };

    const handleRemoveItem = (itemId: number, productName: string) => {
        if (busyItemId !== null) {
            return;
        }

        if (
            !window.confirm(
                t(
                    `Remove "${productName}" from your cart?`,
                    `Hapus "${productName}" dari keranjang Anda?`,
                ),
            )
        ) {
            return;
        }

        setBusyItemId(itemId);
        router.delete(`/cart/items/${itemId}`, {
            preserveScroll: true,
            onFinish: () => setBusyItemId(null),
        });
    };

    return (
        <MainLayout title={t('Your Cart — LUMÉRI Coffee', 'Keranjang Anda — LUMÉRI Coffee')}>
            <section className="border-b border-warm-beige/60 bg-cream py-12 sm:py-16">
                <div className="lumeri-container">
                    <p className="text-xs font-semibold tracking-[0.24em] text-caramel uppercase">
                        {t('LUMÉRI Bag', 'Tas LUMÉRI')}
                    </p>
                    <h1 className="mt-2 font-serif text-4xl font-medium text-espresso sm:text-5xl">
                        {t('Shopping Cart', 'Keranjang Belanja')}
                    </h1>
                </div>
            </section>

            <section className="py-12 sm:py-16">
                <div className="lumeri-container">
                    {errors.quantity && (
                        <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                            {errors.quantity}
                        </div>
                    )}

                    {summary.items.length === 0 ? (
                        <div className="mx-auto max-w-lg rounded-md border border-warm-beige bg-pure-white p-10 text-center">
                            <div className="mx-auto mb-4 inline-flex size-12 items-center justify-center rounded-full bg-cream text-caramel">
                                <ShoppingBag className="size-6" />
                            </div>
                            <h2 className="font-serif text-2xl font-medium text-espresso">
                                {t('Your cart is empty', 'Keranjang Anda kosong')}
                            </h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {t(
                                    'Explore our specialty roasts and brewing gear to begin your ritual.',
                                    'Jelajahi kopi spesialti dan perlengkapan seduh kami untuk memulai ritual Anda.',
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
                        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                            {/* Cart Items */}
                            <div className="space-y-4 lg:col-span-8">
                                {summary.items.map((item) => {
                                    const product = item.product;
                                    const isBusy = busyItemId === item.id;
                                    const maxStock = product?.stock ?? item.quantity;

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex flex-col gap-4 rounded-md border border-warm-beige/70 bg-pure-white p-4 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="size-20 shrink-0 overflow-hidden rounded-sm bg-cream">
                                                    {product?.image ? (
                                                        <img
                                                            src={`/storage/${product.image}`}
                                                            alt={product.name}
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex size-full items-center justify-center bg-espresso/5 text-caramel">
                                                            <Coffee className="size-6" />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="space-y-1">
                                                    {product?.category && (
                                                        <p className="text-[11px] font-medium tracking-[0.14em] text-caramel uppercase">
                                                            {product.category.name}
                                                        </p>
                                                    )}
                                                    <h3 className="font-serif text-xl font-medium text-espresso">
                                                        {product ? (
                                                            <Link
                                                                href={`/products/${product.slug}`}
                                                                className="hover:text-caramel"
                                                            >
                                                                {product.name}
                                                            </Link>
                                                        ) : (
                                                            t('Unavailable Product', 'Produk Tidak Tersedia')
                                                        )}
                                                    </h3>
                                                    <p className="text-sm text-muted-foreground">
                                                        {formatRupiah(
                                                            product?.price ?? 0,
                                                        )}{' '}
                                                        {t('each', '/ item')}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                                                <div className="flex items-center rounded-md border border-warm-beige bg-cream/40">
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            isBusy ||
                                                            item.quantity <= 1
                                                        }
                                                        onClick={() =>
                                                            handleUpdateQuantity(
                                                                item.id,
                                                                item.quantity - 1,
                                                            )
                                                        }
                                                        aria-label="Decrease quantity"
                                                        className="flex size-8 items-center justify-center text-espresso hover:bg-warm-beige/40 disabled:opacity-40"
                                                    >
                                                        <Minus className="size-3.5" />
                                                    </button>
                                                    <span className="w-10 text-center text-sm font-medium text-espresso">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            isBusy ||
                                                            item.quantity >=
                                                                maxStock
                                                        }
                                                        onClick={() =>
                                                            handleUpdateQuantity(
                                                                item.id,
                                                                item.quantity + 1,
                                                            )
                                                        }
                                                        aria-label="Increase quantity"
                                                        className="flex size-8 items-center justify-center text-espresso hover:bg-warm-beige/40 disabled:opacity-40"
                                                    >
                                                        <Plus className="size-3.5" />
                                                    </button>
                                                </div>

                                                <div className="min-w-24 text-right">
                                                    <p className="text-sm font-semibold text-espresso">
                                                        {formatRupiah(
                                                            Number(
                                                                product?.price ??
                                                                    0,
                                                            ) * item.quantity,
                                                        )}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() =>
                                                        handleRemoveItem(
                                                            item.id,
                                                            product?.name ??
                                                                'item',
                                                        )
                                                    }
                                                    aria-label="Remove item"
                                                    className="rounded p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Order Summary */}
                            <aside className="rounded-md border border-warm-beige bg-pure-white p-6 lg:col-span-4">
                                <h2 className="font-serif text-2xl font-medium text-espresso">
                                    {t('Order Summary', 'Ringkasan Pesanan')}
                                </h2>

                                <div className="mt-5 space-y-3 border-t border-warm-beige/50 pt-4 text-sm">
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>
                                            {t(
                                                `Subtotal (${summary.total_quantity} items)`,
                                                `Subtotal (${summary.total_quantity} item)`,
                                            )}
                                        </span>
                                        <span className="font-medium text-espresso">
                                            {formatRupiah(summary.subtotal)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>{t('Estimated Shipping', 'Estimasi Ongkir')}</span>
                                        <span className="font-medium text-espresso">
                                            {summary.shipping_cost === 0
                                                ? t('Free', 'Gratis')
                                                : formatRupiah(
                                                      summary.shipping_cost,
                                                  )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t border-warm-beige/50 pt-3 text-base font-semibold text-espresso">
                                        <span>{t('Estimated Total', 'Estimasi Total')}</span>
                                        <span>
                                            {formatRupiah(summary.total)}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-6 space-y-3">
                                    <Link href="/checkout" className="block">
                                        <Button className="h-10 w-full bg-espresso text-cream hover:bg-dark-coffee">
                                            {t('Proceed to Checkout', 'Lanjut ke Pembayaran')}
                                            <ArrowRight className="ml-1.5 size-4" />
                                        </Button>
                                    </Link>
                                    <Link href="/shop" className="block">
                                        <Button
                                            variant="outline"
                                            className="h-10 w-full border-warm-beige text-espresso hover:border-caramel"
                                        >
                                            {t('Continue Shopping', 'Lanjut Belanja')}
                                        </Button>
                                    </Link>
                                </div>
                            </aside>
                        </div>
                    )}
                </div>
            </section>
        </MainLayout>
    );
}
