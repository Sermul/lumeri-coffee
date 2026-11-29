import { type FormEvent, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { MainLayout } from '@/Layouts/MainLayout';

export default function Contact() {
    const { t } = useLanguage();
    const { data, setData, post, processing, errors, reset, recentlySuccessful } =
        useForm({
            email: '',
        });
    const [clientError, setClientError] = useState<string | null>(null);

    const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmed = data.email.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!trimmed || !emailRegex.test(trimmed)) {
            setClientError(
                t(
                    'Please enter a valid email address.',
                    'Masukkan alamat email yang valid.',
                ),
            );
            return;
        }

        setClientError(null);
        post('/newsletter', {
            preserveScroll: true,
            onSuccess: () => reset('email'),
        });
    };

    return (
        <MainLayout title={`${t('Contact', 'Kontak')} — LUMÉRI Coffee`}>
            <section className="bg-pure-white py-16 sm:py-24">
                <div className="lumeri-container max-w-5xl">
                    {/* Clean Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className="max-w-2xl"
                    >
                        <h1 className="text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
                            {t('Contact', 'Kontak')}
                        </h1>
                        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                            {t(
                                'Questions about an order, wholesale beans, or our latest roasts? Reach the right place below.',
                                'Pertanyaan seputar pesanan, kebutuhan kopi, atau rilis sangrai terbaru? Temukan akses cepatnya di bawah ini.',
                            )}
                        </p>
                    </motion.div>

                    {/* Clean 3-Column Editorial Contact Grid (No Heavy Boxes) */}
                    <div className="mt-14 grid gap-10 border-t border-black/10 pt-10 sm:grid-cols-3">
                        <div className="space-y-2.5">
                            <h2 className="text-sm font-semibold text-espresso">
                                {t('Order & Account Support', 'Pesanan & Akun')}
                            </h2>
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {t(
                                    'Track payment status, shipping details, and past purchases.',
                                    'Pantau status pembayaran, pengiriman, dan riwayat pembelian.',
                                )}
                            </p>
                            <div className="flex flex-col items-start gap-1.5 pt-1 text-sm">
                                <Link
                                    href="/orders"
                                    className="font-medium text-espresso underline decoration-black/25 underline-offset-4 transition-colors hover:text-caramel hover:decoration-caramel"
                                >
                                    {t('View Order History', 'Lihat Riwayat Pesanan')}
                                </Link>
                                <Link
                                    href="/profile"
                                    className="font-medium text-espresso underline decoration-black/25 underline-offset-4 transition-colors hover:text-caramel hover:decoration-caramel"
                                >
                                    {t('Manage Account', 'Kelola Akun')}
                                </Link>
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            <h2 className="text-sm font-semibold text-espresso">
                                {t('Roastery & Catalog', 'Roastery & Katalog')}
                            </h2>
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {t(
                                    'Explore small-batch single origins, espresso blends, and brewing gear.',
                                    'Jelajahi koleksi single-origin, espresso blend, dan alat seduh.',
                                )}
                            </p>
                            <div className="flex flex-col items-start gap-1.5 pt-1 text-sm">
                                <Link
                                    href="/shop"
                                    className="font-medium text-espresso underline decoration-black/25 underline-offset-4 transition-colors hover:text-caramel hover:decoration-caramel"
                                >
                                    {t('Browse Shop', 'Buka Katalog')}
                                </Link>
                                <Link
                                    href="/about"
                                    className="font-medium text-espresso underline decoration-black/25 underline-offset-4 transition-colors hover:text-caramel hover:decoration-caramel"
                                >
                                    {t('About LUMÉRI', 'Tentang LUMÉRI')}
                                </Link>
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            <h2 className="text-sm font-semibold text-espresso">
                                {t('Roasting Studio', 'Studio Roastery')}
                            </h2>
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                LUMÉRI Coffee Roastery
                                <br />
                                {t(
                                    'Specialty Tasting & Roasting Studio',
                                    'Studio Sangrai & Cicip Kopi Spesialti',
                                )}
                            </p>
                            <p className="pt-1 text-xs text-muted-foreground">
                                {t(
                                    'Roasted fresh weekly in small batches.',
                                    'Disangrai segar setiap minggu.',
                                )}
                            </p>
                        </div>
                    </div>

                    {/* Clean Minimalist Roastery Dispatch Bar */}
                    <div className="mt-16 border-t border-black/10 pt-12">
                        <div className="grid items-start gap-6 lg:grid-cols-12">
                            <div className="lg:col-span-5">
                                <h2 className="text-lg font-semibold text-espresso">
                                    {t('Roastery Updates', 'Kabar Roastery')}
                                </h2>
                                <p className="mt-1.5 text-sm text-muted-foreground">
                                    {t(
                                        'Get notified when new seasonal harvests and roasts arrive.',
                                        'Dapatkan pemberitahuan saat panen musiman dan sangrai baru tersedia.',
                                    )}
                                </p>
                            </div>

                            <div className="lg:col-span-7">
                                <form
                                    onSubmit={handleSubscribe}
                                    className="flex flex-col gap-3 sm:flex-row"
                                    noValidate
                                >
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => {
                                            setData('email', e.target.value);
                                            if (clientError) {
                                                setClientError(null);
                                            }
                                        }}
                                        placeholder="you@example.com"
                                        aria-label="Email address"
                                        className="h-11 flex-1 rounded-lg border border-black/15 bg-pure-white px-4 text-sm text-espresso placeholder:text-muted-foreground/60 focus:border-espresso focus:outline-none"
                                    />
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="h-11 rounded-lg bg-espresso px-6 text-sm font-medium text-pure-white hover:bg-dark-coffee disabled:opacity-60"
                                    >
                                        {processing
                                            ? t('Sending...', 'Mengirim...')
                                            : t('Subscribe', 'Berlangganan')}
                                    </Button>
                                </form>

                                {(clientError || errors.email) && (
                                    <p className="mt-2 text-xs text-destructive">
                                        {clientError ?? errors.email}
                                    </p>
                                )}

                                {recentlySuccessful && (
                                    <p className="mt-2 text-xs text-espresso">
                                        {t(
                                            'Thank you — your email has been registered.',
                                            'Terima kasih — email Anda telah terdaftar.',
                                        )}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </MainLayout>
    );
}
