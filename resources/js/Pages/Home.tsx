import { type FormEvent, lazy, Suspense, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '@/Components/shared/ProductCard';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { MainLayout } from '@/Layouts/MainLayout';
import type { Category, PageProps, Product } from '@/types';

const CoffeeProduct3D = lazy(
    () => import('@/Components/3d/CoffeeProduct3D'),
);

type HomeProps = {
    featuredProducts: Product[];
    categories: Category[];
};

const ROASTERY_NOTES = [
    {
        index: '01',
        titleEn: 'Direct Lot Selection',
        titleId: 'Seleksi Lot Langsung',
        descriptionEn:
            'Single-origin harvests cupped each season for clean sweetness, balanced acidity, and distinct regional character.',
        descriptionId:
            'Panen single-origin yang di-cupping setiap musim untuk rasa manis yang bersih, keasaman seimbang, dan karakter khas daerah asal.',
    },
    {
        index: '02',
        titleEn: 'Small-Batch Roasting',
        titleId: 'Sangrai Skala Kecil',
        descriptionEn:
            'Every roast curve is logged and adjusted in small batches so aromatics stay bright without heavy roast bitterness.',
        descriptionId:
            'Setiap kurva sangrai dicatat dan disesuaikan dalam batch kecil agar aroma tetap cerah tanpa rasa pahit berlebih.',
    },
    {
        index: '03',
        titleEn: 'Roasted for Home Brewing',
        titleId: 'Disangrai untuk Seduhan Rumahan',
        descriptionEn:
            'Dialed for espresso, V60 pour-over, and cold brew with clear tasting notes on every bag.',
        descriptionId:
            'Disesuaikan untuk espresso, V60 pour-over, dan cold brew dengan catatan rasa yang jelas di setiap kemasan.',
    },
];

function Coffee3DSkeleton() {
    return (
        <div className="flex h-[360px] w-full items-center justify-center sm:h-[430px] lg:h-[490px]">
            <div className="flex flex-col items-center gap-3 text-center">
                <div className="size-10 animate-spin rounded-full border-2 border-warm-beige border-t-caramel" />
                <p className="text-xs tracking-widest text-muted-foreground uppercase">
                    Preparing 3D Experience
                </p>
            </div>
        </div>
    );
}

export default function Home({
    featuredProducts,
    categories,
}: PageProps<HomeProps>) {
    const { t } = useLanguage();
    const { data, setData, post, processing, errors, reset, recentlySuccessful } =
        useForm({
            email: '',
        });
    const [clientEmailError, setClientEmailError] = useState<string | null>(null);

    const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmed = data.email.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!trimmed || !emailRegex.test(trimmed)) {
            setClientEmailError('Please enter a valid email address.');
            return;
        }

        setClientEmailError(null);
        post('/newsletter', {
            preserveScroll: true,
            onSuccess: () => reset('email'),
        });
    };

    const displayedFeatured = featuredProducts.slice(0, 4);

    return (
        <MainLayout
            title={t(
                'LUMÉRI Coffee — A Little Ritual, A Better Day',
                'LUMÉRI Coffee — Ritual Kecil untuk Hari yang Lebih Baik',
            )}
        >
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-pure-white">
                <div className="lumeri-container relative py-10 sm:py-14 lg:py-16">
                    <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, ease: 'easeOut' }}
                            className="space-y-6 lg:col-span-6"
                        >
                            <h1 className="text-4xl leading-[1.1] font-bold tracking-tight text-espresso sm:text-5xl lg:text-[3.25rem]">
                                {t(
                                    'A Little Ritual, A Better Day.',
                                    'Ritual Kecil untuk Hari yang Lebih Baik.',
                                )}
                            </h1>

                            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
                                {t(
                                    'Single-origin filter beans and house espresso blends, roasted weekly in small batches.',
                                    'Biji kopi filter single-origin dan racikan espresso pilihan, disangrai mingguan dalam skala kecil.',
                                )}
                            </p>

                            <div className="flex flex-wrap items-center gap-4 pt-2">
                                <Link href="/shop">
                                    <Button
                                        size="lg"
                                        className="h-11 bg-espresso px-6 text-pure-white hover:bg-dark-coffee"
                                    >
                                        {t('Explore Collection', 'Jelajahi Koleksi')}
                                        <ArrowRight strokeWidth={1.5} className="ml-1.5 size-4" />
                                    </Button>
                                </Link>
                                <Link href="/about">
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        className="h-11 border-border bg-pure-white px-6 text-espresso hover:border-caramel hover:bg-muted"
                                    >
                                        {t('About Us', 'Tentang Kami')}
                                    </Button>
                                </Link>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
                            className="lg:col-span-6"
                        >
                            <Suspense fallback={<Coffee3DSkeleton />}>
                                <CoffeeProduct3D />
                            </Suspense>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section className="bg-[#FAFAFA] py-16 sm:py-24">
                <div className="lumeri-container">
                    <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <h2 className="text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
                            {t('Featured Roasts', 'Sangrai Unggulan')}
                        </h2>
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-2 text-sm font-medium text-espresso underline decoration-caramel/60 underline-offset-4 transition-colors hover:text-caramel"
                        >
                            {t('View All Products', 'Lihat Semua Produk')}
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    {displayedFeatured.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {displayedFeatured.map((product, index) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    index={index}
                                />
                            ))}
                        </div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="rounded-2xl bg-[#FAF8F5] p-10 text-center text-sm text-muted-foreground shadow-[0_4px_24px_-6px_rgba(43,27,22,0.05)]"
                        >
                            Featured roasts are currently being updated. Explore
                            our full catalog in the shop.
                        </motion.div>
                    )}
                </div>
            </section>

            {/* Brand Story & Categories */}
            <section className="bg-pure-white py-16 sm:py-24">
                <div className="lumeri-container">
                    <div className="grid items-center gap-12 lg:grid-cols-12">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            className="space-y-6 lg:col-span-6"
                        >
                            <h2 className="text-3xl leading-tight font-bold tracking-tight text-espresso sm:text-4xl">
                                {t(
                                    'Roasted with patience, brewed with presence.',
                                    'Disangrai dengan sabar, diseduh dengan sepenuh hati.',
                                )}
                            </h2>
                            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                                {t(
                                    "LUMÉRI Coffee began with a simple belief: coffee should never feel rushed. We roast in small batches to honor each harvest's natural character—bringing warm cacao depth, floral brightness, and quiet clarity to your table.",
                                    'LUMÉRI Coffee berawal dari keyakinan sederhana: kopi tidak seharusnya dinikmati dengan terburu-buru. Kami menyangrai dalam skala kecil untuk menjaga karakter alami setiap panen—menghadirkan kedalaman kakao hangat, aroma floral yang cerah, dan kejernihan rasa di meja Anda.',
                                )}
                            </p>

                            {/* Clean Minimal Key Metrics */}
                            <div className="grid grid-cols-3 gap-6 border-t border-black/[0.06] pt-6">
                                <div>
                                    <p className="text-2xl font-bold tracking-tight text-espresso">
                                        100%
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {t('Specialty Arabica', 'Arabika Spesialti')}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold tracking-tight text-espresso">
                                        {t('Weekly', 'Mingguan')}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {t('Small-Batch Roast', 'Sangrai Skala Kecil')}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold tracking-tight text-espresso">
                                        Rp 350k
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {t('Free Shipping Min.', 'Min. Gratis Ongkir')}
                                    </p>
                                </div>
                            </div>

                            <div className="pt-1">
                                <Link href="/about">
                                    <Button className="bg-espresso px-6 text-pure-white hover:bg-dark-coffee">
                                        {t('About Us', 'Tentang Kami')}
                                        <ArrowRight strokeWidth={1.5} className="ml-1.5 size-4" />
                                    </Button>
                                </Link>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            className="lg:col-span-6"
                        >
                            <div className="mb-4 flex items-baseline justify-between">
                                <h3 className="text-base font-semibold text-espresso">
                                    {t('Categories', 'Kategori')}
                                </h3>
                                <Link
                                    href="/shop"
                                    className="text-xs font-medium text-muted-foreground transition-colors hover:text-espresso"
                                >
                                    {t('View all', 'Lihat semua')} →
                                </Link>
                            </div>

                            <div className="divide-y divide-black/[0.07] border-y border-black/[0.07]">
                                {categories.map((category) => {
                                    const thumbMap: Record<string, string> = {
                                        'brewing-gear':
                                            '/storage/products/matte-espresso-ceramic-dripper.jpg',
                                        'cold-brew-rtd':
                                            '/storage/products/kyoto-slow-drip-reserve.jpg',
                                        'espresso-blends':
                                            '/storage/products/noir-velvet-espresso.jpg',
                                        'single-origin-beans':
                                            '/storage/products/aceh-gayo-pantan-musara.jpg',
                                    };
                                    const thumb = thumbMap[category.slug];

                                    return (
                                        <Link
                                            key={category.id}
                                            href={`/shop?category=${category.slug}`}
                                            className="group flex items-center justify-between py-3.5 transition-colors"
                                        >
                                            <div className="flex items-center gap-4">
                                                {thumb && (
                                                    <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-[#F5F3EF]">
                                                        <img
                                                            src={thumb}
                                                            alt={category.name}
                                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                        />
                                                    </div>
                                                )}
                                                <span className="text-sm font-semibold text-espresso transition-colors group-hover:text-caramel">
                                                    {category.name}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                {typeof category.products_count ===
                                                    'number' && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {category.products_count}{' '}
                                                        {t('items', 'produk')}
                                                    </span>
                                                )}
                                                <ArrowRight className="size-4 text-muted-foreground/60 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-caramel" />
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Roastery Standards */}
            <section className="bg-[#FAFAFA] py-16 sm:py-24">
                <div className="lumeri-container">
                    <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <h2 className="text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
                            {t(
                                'Honest sourcing, steady heat.',
                                'Seleksi jujur, panas yang presisi.',
                            )}
                        </h2>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        {ROASTERY_NOTES.map((item, idx) => (
                            <motion.div
                                key={item.index}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                whileHover={{ y: -6 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{
                                    duration: 0.55,
                                    delay: idx * 0.1,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="group flex flex-col justify-between rounded-2xl bg-pure-white p-7 ring-1 ring-black/[0.05] shadow-[0_8px_28px_-6px_rgba(0,0,0,0.06)] transition-all duration-300 hover:ring-caramel/30 hover:shadow-[0_22px_48px_-12px_rgba(43,27,22,0.12)]"
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-3xl font-bold tracking-tight text-espresso/15 transition-colors duration-300 group-hover:text-caramel">
                                            {item.index}
                                        </span>
                                        <span className="h-1 w-8 rounded-full bg-neutral-100 transition-all duration-300 group-hover:w-14 group-hover:bg-caramel" />
                                    </div>
                                    <h3 className="mt-5 text-lg font-semibold text-espresso">
                                        {t(item.titleEn, item.titleId)}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                        {t(item.descriptionEn, item.descriptionId)}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Promotional Section & Brand Philosophy */}
            <section className="bg-pure-white py-16 sm:py-24">
                <div className="lumeri-container grid items-center gap-10 lg:grid-cols-12">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-5 lg:col-span-7"
                    >
                        <blockquote className="text-2xl leading-relaxed font-semibold tracking-tight text-espresso sm:text-3xl">
                            &ldquo;
                            {t(
                                'Great coffee is an unhurried dialogue between origin, roast temperature, and the quiet five minutes you claim for yourself each morning.',
                                'Kopi yang baik adalah dialog tenang antara asal biji, suhu sangrai, dan lima menit hening yang Anda nikmati setiap pagi.',
                            )}
                            &rdquo;
                        </blockquote>
                        <p className="text-xs font-medium text-muted-foreground">
                            — LUMÉRI Roastery Journal
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                            {['Espresso', 'V60 Pour-Over', 'Cold Brew', 'French Press'].map(
                                (method) => (
                                    <span
                                        key={method}
                                        className="rounded-full bg-[#F5F5F4] px-3.5 py-1.5 text-xs font-medium text-espresso/85"
                                    >
                                        {method}
                                    </span>
                                ),
                            )}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -6 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                        className="rounded-3xl bg-espresso p-8 text-pure-white shadow-[0_24px_56px_-14px_rgba(43,27,22,0.32)] transition-shadow duration-300 hover:shadow-[0_28px_64px_-14px_rgba(43,27,22,0.42)] sm:p-10 lg:col-span-5"
                    >
                        <h3 className="text-2xl font-bold text-pure-white">
                            {t('Find your signature roast.', 'Temukan sangrai favorit Anda.')}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-warm-beige/85">
                            {t(
                                'Explore single-origin beans, espresso blends, cold brew reserves, and pour-over gear in our catalog.',
                                'Jelajahi biji single-origin, racikan espresso, cold brew, dan perlengkapan seduh di katalog kami.',
                            )}
                        </p>
                        <div className="mt-6">
                            <Link href="/shop">
                                <Button className="bg-pure-white px-6 text-espresso hover:bg-cream">
                                    {t('Browse Full Collection', 'Lihat Semua Koleksi')}
                                    <ArrowRight className="ml-1.5 size-4" />
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Newsletter Section (Clean Modern Split Bar) */}
            <section className="bg-pure-white pb-16 sm:pb-24">
                <div className="lumeri-container">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        className="grid items-center gap-8 rounded-3xl bg-[#F7F6F4] p-8 ring-1 ring-black/[0.04] sm:p-12 lg:grid-cols-12"
                    >
                        <div className="lg:col-span-6">
                            <h2 className="text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
                                {t('Join the LUMÉRI Journal', 'Gabung Jurnal LUMÉRI')}
                            </h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {t(
                                    'Receive seasonal roast releases, brewing notes, and roastery dispatches.',
                                    'Dapatkan info rilis sangrai musiman, catatan seduh, dan kabar roastery.',
                                )}
                            </p>
                        </div>

                        <div className="lg:col-span-6">
                            <form
                                onSubmit={handleNewsletterSubmit}
                                className="flex flex-col gap-3 sm:flex-row"
                                noValidate
                            >
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => {
                                        setData('email', e.target.value);
                                        if (clientEmailError) {
                                            setClientEmailError(null);
                                        }
                                    }}
                                    placeholder="you@example.com"
                                    aria-label="Email address"
                                    className="h-11 flex-1 rounded-xl bg-pure-white px-4 text-sm text-espresso ring-1 ring-black/[0.08] placeholder:text-muted-foreground/70 focus:ring-2 focus:ring-caramel/40 focus:outline-none"
                                />
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="h-11 rounded-xl bg-espresso px-6 text-cream hover:bg-dark-coffee disabled:opacity-60"
                                >
                                    {processing
                                        ? t('Subscribing...', 'Mengirim...')
                                        : t('Subscribe', 'Berlangganan')}
                                </Button>
                            </form>

                            {(clientEmailError || errors.email) && (
                                <p className="mt-2 text-left text-xs text-destructive">
                                    {clientEmailError ?? errors.email}
                                </p>
                            )}

                            {recentlySuccessful && (
                                <p className="mt-2 text-left text-xs text-caramel">
                                    {t('Subscription submitted.', 'Berhasil berlangganan.')}
                                </p>
                            )}
                        </div>
                    </motion.div>
                </div>
            </section>
        </MainLayout>
    );
}
