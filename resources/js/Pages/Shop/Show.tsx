import { type FormEvent, useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    Coffee,
    Minus,
    Plus,
    ShoppingBag,
} from 'lucide-react';
import { ProductCard } from '@/Components/shared/ProductCard';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { useSharedProps } from '@/Hooks/useSharedProps';
import { MainLayout } from '@/Layouts/MainLayout';
import { formatRupiah } from '@/lib/format';
import type { PageProps, Product } from '@/types';

type ShopShowProps = {
    product: Product;
    relatedProducts: Product[];
};

export default function ShopShow({
    product,
    relatedProducts,
}: PageProps<ShopShowProps>) {
    const { t } = useLanguage();
    const { auth } = useSharedProps();
    const isOutOfStock = product.stock <= 0;

    const { data, setData, post, processing, errors, recentlySuccessful } =
        useForm({
            product_id: product.id,
            quantity: 1,
        });
    const [clientError, setClientError] = useState<string | null>(null);

    const handleQuantityChange = (nextQuantity: number) => {
        if (isOutOfStock) {
            return;
        }

        const clamped = Math.max(1, Math.min(product.stock, nextQuantity));
        setData('quantity', clamped);
        if (clientError) {
            setClientError(null);
        }
    };

    const handleAddToCart = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!auth.user) {
            router.visit('/login');
            return;
        }

        if (isOutOfStock) {
            setClientError(t('This product is currently out of stock.', 'Produk ini sedang habis.'));
            return;
        }

        if (data.quantity < 1 || data.quantity > product.stock) {
            setClientError(
                t(
                    `Please choose a quantity between 1 and ${product.stock}.`,
                    `Silakan pilih jumlah antara 1 dan ${product.stock}.`,
                ),
            );
            return;
        }

        setClientError(null);
        post('/cart/items', {
            preserveScroll: true,
        });
    };

    return (
        <MainLayout title={`${product.name} — LUMÉRI Coffee`}>
            <section className="py-10 sm:py-16">
                <div className="lumeri-container">
                    {/* Breadcrumb */}
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-8 flex items-center gap-2 text-xs text-muted-foreground"
                    >
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-1.5 font-medium text-espresso transition-colors hover:text-caramel"
                        >
                            <ArrowLeft className="size-3.5" />
                            {t('Back to Shop', 'Kembali ke Toko')}
                        </Link>
                        {product.category && (
                            <>
                                <span>/</span>
                                <Link
                                    href={`/shop?category=${product.category.slug}`}
                                    className="transition-colors hover:text-espresso"
                                >
                                    {product.category.name}
                                </Link>
                            </>
                        )}
                    </nav>

                    {/* Product Detail Grid */}
                    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
                        {/* Product Image */}
                        <div className="lg:col-span-6">
                            <div className="overflow-hidden rounded-md border border-warm-beige/70 bg-pure-white">
                                {product.image ? (
                                    <img
                                        src={`/storage/${product.image}`}
                                        alt={product.name}
                                        className="aspect-[4/3] w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 bg-espresso/5 text-dark-coffee">
                                        <Coffee className="size-12 text-caramel" />
                                        <span className="text-xs tracking-[0.22em] uppercase">
                                            LUMÉRI Specialty Roast
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Product Info & Add to Cart */}
                        <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
                            {product.category && (
                                <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                                    {product.category.name}
                                </p>
                            )}

                            <h1 className="font-serif text-3xl font-medium text-espresso sm:text-4xl lg:text-5xl">
                                {product.name}
                            </h1>

                            <div className="flex items-center gap-4">
                                <span className="text-2xl font-semibold text-espresso">
                                    {formatRupiah(product.price)}
                                </span>
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                                        isOutOfStock
                                            ? 'bg-destructive/10 text-destructive'
                                            : 'bg-warm-beige/40 text-espresso'
                                    }`}
                                >
                                    {isOutOfStock
                                        ? t('Out of Stock', 'Stok Habis')
                                        : t(`${product.stock} available in stock`, `${product.stock} tersedia`)}
                                </span>
                            </div>

                            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                                {product.description}
                            </p>

                            <form
                                onSubmit={handleAddToCart}
                                className="space-y-4 border-t border-warm-beige/60 pt-6"
                            >
                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex items-center rounded-md border border-warm-beige bg-pure-white">
                                        <button
                                            type="button"
                                            disabled={
                                                isOutOfStock ||
                                                data.quantity <= 1
                                            }
                                            onClick={() =>
                                                handleQuantityChange(
                                                    data.quantity - 1,
                                                )
                                            }
                                            aria-label="Decrease quantity"
                                            className="flex size-10 items-center justify-center text-espresso transition-colors hover:bg-cream disabled:opacity-40"
                                        >
                                            <Minus className="size-4" />
                                        </button>

                                        <input
                                            type="number"
                                            min={1}
                                            max={Math.max(1, product.stock)}
                                            disabled={isOutOfStock}
                                            value={data.quantity}
                                            onChange={(e) =>
                                                handleQuantityChange(
                                                    Number(e.target.value) || 1,
                                                )
                                            }
                                            aria-label="Quantity"
                                            className="h-10 w-14 border-x border-warm-beige/60 bg-transparent text-center text-sm font-medium text-espresso focus:outline-none disabled:opacity-40"
                                        />

                                        <button
                                            type="button"
                                            disabled={
                                                isOutOfStock ||
                                                data.quantity >= product.stock
                                            }
                                            onClick={() =>
                                                handleQuantityChange(
                                                    data.quantity + 1,
                                                )
                                            }
                                            aria-label="Increase quantity"
                                            className="flex size-10 items-center justify-center text-espresso transition-colors hover:bg-cream disabled:opacity-40"
                                        >
                                            <Plus className="size-4" />
                                        </button>
                                    </div>

                                    <Button
                                        type="submit"
                                        size="lg"
                                        disabled={isOutOfStock || processing}
                                        className="h-10 flex-1 bg-espresso px-6 text-cream hover:bg-dark-coffee disabled:opacity-50 sm:flex-none"
                                    >
                                        <ShoppingBag className="mr-2 size-4" />
                                        {isOutOfStock
                                            ? t('Out of Stock', 'Stok Habis')
                                            : processing
                                              ? t('Adding...', 'Menambahkan...')
                                              : auth.user
                                                ? t('Add to Cart', 'Tambah ke Keranjang')
                                                : t('Login to Order', 'Masuk untuk Memesan')}
                                    </Button>
                                </div>

                                {(clientError ||
                                    errors.quantity ||
                                    errors.product_id) && (
                                    <p className="text-xs text-destructive">
                                        {clientError ??
                                            errors.quantity ??
                                            errors.product_id}
                                    </p>
                                )}

                                {recentlySuccessful && (
                                    <div className="flex items-center gap-2 text-xs font-medium text-caramel">
                                        <Check className="size-4" />
                                        <span>{t('Added to your cart.', 'Ditambahkan ke keranjang Anda.')}</span>
                                        <Link
                                            href="/cart"
                                            className="underline underline-offset-4 hover:text-espresso"
                                        >
                                            {t('View Cart', 'Lihat Keranjang')}
                                        </Link>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>

                    {/* Related Products */}
                    {relatedProducts.length > 0 && (
                        <div className="mt-20 border-t border-warm-beige/60 pt-14">
                            <div className="mb-8">
                                <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                                    {t('You May Also Enjoy', 'Mungkin Anda Juga Suka')}
                                </p>
                                <h2 className="mt-2 font-serif text-3xl font-medium text-espresso">
                                    {t('Related Roasts', 'Kopi Terkait')}
                                </h2>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {relatedProducts.map((related) => (
                                    <ProductCard
                                        key={related.id}
                                        product={related}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </MainLayout>
    );
}
