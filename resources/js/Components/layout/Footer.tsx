import { Link } from '@inertiajs/react';
import { Mail, MapPin } from 'lucide-react';
import { useLanguage } from '@/Contexts/LanguageContext';

const SOCIAL_LINKS = [
    {
        name: 'Instagram',
        href: 'https://instagram.com',
        hoverClass:
            'hover:border-[#DD2A7B] hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
                aria-hidden="true"
            >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
        ),
    },
    {
        name: 'Facebook',
        href: 'https://facebook.com',
        hoverClass: 'hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
                aria-hidden="true"
            >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
            </svg>
        ),
    },
    {
        name: 'YouTube',
        href: 'https://youtube.com',
        hoverClass: 'hover:border-[#FF0000] hover:bg-[#FF0000] hover:text-white',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
                aria-hidden="true"
            >
                <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                <path d="m10 15 5-3-5-3v6z" />
            </svg>
        ),
    },
    {
        name: 'X (Twitter)',
        href: 'https://x.com',
        hoverClass: 'hover:border-white/50 hover:bg-[#000000] hover:text-white',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
                aria-hidden="true"
            >
                <path d="M4 4l16 16" />
                <path d="M20 4L4 20" />
            </svg>
        ),
    },
];

export function Footer() {
    const year = new Date().getFullYear();
    const { t } = useLanguage();

    return (
        <footer className="border-t border-dark-coffee bg-espresso text-cream">
            <div className="lumeri-container py-14 sm:py-16">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
                    {/* Brand & Social */}
                    <div className="space-y-4 lg:col-span-4">
                        <Link
                            href="/"
                            className="inline-flex items-baseline gap-2"
                        >
                            <span className="font-serif text-2xl font-semibold tracking-[0.2em] text-pure-white">
                                LUMÉRI
                            </span>
                            <span className="text-[10px] tracking-[0.26em] text-caramel uppercase">
                                Coffee
                            </span>
                        </Link>
                        <p className="max-w-sm text-sm leading-relaxed text-warm-beige/80">
                            {t(
                                'Small-batch specialty coffee roasted with precision. Single-origin harvests, expressive espresso blends, and tactile brewing rituals.',
                                'Kopi spesialti sangrai skala kecil dengan presisi. Panen single-origin, racikan espresso berkarakter, dan ritual seduh yang tenang.',
                            )}
                        </p>

                        <div className="flex items-center gap-2.5 pt-2">
                            {SOCIAL_LINKS.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={social.name}
                                    className={`inline-flex size-9 items-center justify-center rounded-full border border-warm-beige/25 bg-dark-coffee/60 text-warm-beige transition-all duration-200 ${social.hoverClass}`}
                                >
                                    {social.icon}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Shop */}
                    <div className="space-y-3.5 lg:col-span-3">
                        <h3 className="font-sans text-xs font-semibold tracking-[0.2em] text-caramel uppercase">
                            {t('Collection', 'Koleksi')}
                        </h3>
                        <ul className="space-y-2.5 text-sm text-warm-beige/80">
                            <li>
                                <Link
                                    href="/shop"
                                    className="transition-colors hover:text-pure-white"
                                >
                                    {t('All Coffee', 'Semua Kopi')}
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/shop?category=single-origin-beans"
                                    className="transition-colors hover:text-pure-white"
                                >
                                    Single Origin Beans
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/shop?category=espresso-blends"
                                    className="transition-colors hover:text-pure-white"
                                >
                                    Espresso Blends
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/shop?category=cold-brew-rtd"
                                    className="transition-colors hover:text-pure-white"
                                >
                                    Cold Brew &amp; RTD
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/shop?category=brewing-gear"
                                    className="transition-colors hover:text-pure-white"
                                >
                                    Brewing Gear
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Company & Account */}
                    <div className="space-y-3.5 lg:col-span-2">
                        <h3 className="font-sans text-xs font-semibold tracking-[0.2em] text-caramel uppercase">
                            {t('Company', 'Perusahaan')}
                        </h3>
                        <ul className="space-y-2.5 text-sm text-warm-beige/80">
                            <li>
                                <Link
                                    href="/about"
                                    className="transition-colors hover:text-pure-white"
                                >
                                    {t('About Us', 'Tentang Kami')}
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/contact"
                                    className="transition-colors hover:text-pure-white"
                                >
                                    {t('Contact', 'Kontak')}
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/cart"
                                    className="transition-colors hover:text-pure-white"
                                >
                                    {t('Shopping Cart', 'Keranjang Belanja')}
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/orders"
                                    className="transition-colors hover:text-pure-white"
                                >
                                    {t('Order History', 'Riwayat Pesanan')}
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/profile"
                                    className="transition-colors hover:text-pure-white"
                                >
                                    {t('My Account', 'Akun Saya')}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Roastery Info */}
                    <div className="space-y-3.5 lg:col-span-3">
                        <h3 className="font-sans text-xs font-semibold tracking-[0.2em] text-caramel uppercase">
                            {t('Roastery & Support', 'Roastery & Bantuan')}
                        </h3>
                        <div className="space-y-3 text-sm text-warm-beige/80">
                            <div className="flex items-start gap-2.5">
                                <MapPin
                                    strokeWidth={1.5}
                                    className="mt-0.5 size-4 shrink-0 text-caramel"
                                />
                                <span>
                                    {t(
                                        'LUMÉRI Coffee Roastery · Specialty Tasting & Roasting Studio',
                                        'LUMÉRI Coffee Roastery · Studio Sangrai & Cicip Kopi Spesialti',
                                    )}
                                </span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Mail
                                    strokeWidth={1.5}
                                    className="size-4 shrink-0 text-caramel"
                                />
                                <Link
                                    href="/contact"
                                    className="underline decoration-caramel/50 underline-offset-4 transition-colors hover:text-pure-white"
                                >
                                    {t('Contact & Inquiries', 'Kontak & Pertanyaan')}
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-dark-coffee pt-6 text-xs text-warm-beige/65 sm:flex-row sm:items-center">
                    <p>
                        &copy; {year} LUMÉRI Coffee.{' '}
                        {t('All rights reserved.', 'Hak cipta dilindungi.')}
                    </p>
                    <p className="tracking-wider uppercase">
                        {t(
                            'Specialty Coffee & Interactive Craft',
                            'Kopi Spesialti & Pengalaman Interaktif',
                        )}
                    </p>
                </div>
            </div>
        </footer>
    );
}
