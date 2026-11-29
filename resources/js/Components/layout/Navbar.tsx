import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    LogOut,
    Menu,
    Package,
    ShieldCheck,
    ShoppingBag,
    User as UserIcon,
    X,
} from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { useSharedProps } from '@/Hooks/useSharedProps';
import { useUiStore } from '@/stores/useUiStore';
import { cn } from '@/lib/utils';

export function Navbar() {
    const { auth, cartCount } = useSharedProps();
    const { url } = usePage();
    const { locale, setLocale, t } = useLanguage();
    const { mobileMenuOpen, setMobileMenuOpen, toggleMobileMenu } =
        useUiStore();
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const accountMenuRef = useRef<HTMLDivElement>(null);

    const navLinks = [
        { label: t('Home', 'Beranda'), href: '/' },
        { label: t('Shop', 'Katalog'), href: '/shop' },
        { label: t('About Us', 'Tentang Kami'), href: '/about' },
        { label: t('Contact', 'Kontak'), href: '/contact' },
    ];

    const user = auth.user;
    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
    }, [url, setMobileMenuOpen]);

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (
                accountMenuRef.current &&
                !accountMenuRef.current.contains(event.target as Node)
            ) {
                setAccountMenuOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setAccountMenuOpen(false);
                setMobileMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [setMobileMenuOpen]);

    const handleLogout = () => {
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
        router.post('/logout');
    };

    const isActiveLink = (href: string) => {
        if (href === '/') {
            return url === '/';
        }

        return url.startsWith(href);
    };

    return (
        <header className="sticky top-0 z-40 border-b border-border/80 bg-pure-white/95 backdrop-blur-md">
            <div className="lumeri-container flex h-16 items-center justify-between gap-4 sm:h-20">
                <Link
                    href="/"
                    className="group flex items-baseline gap-2 focus:outline-none"
                >
                    <span className="font-serif text-2xl font-semibold tracking-[0.2em] text-espresso transition-colors group-hover:text-caramel sm:text-[1.65rem]">
                        LUMÉRI
                    </span>
                    <span className="hidden text-[10px] font-medium tracking-[0.28em] text-muted-foreground uppercase sm:inline">
                        Coffee
                    </span>
                </Link>

                <nav
                    aria-label="Primary navigation"
                    className="hidden items-center gap-8 md:flex"
                >
                    {navLinks.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'relative py-1 text-sm tracking-wide transition-colors',
                                isActiveLink(item.href)
                                    ? 'font-medium text-espresso after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:bg-caramel'
                                    : 'text-muted-foreground hover:text-espresso',
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-2 sm:gap-3">
                    <div
                        role="group"
                        aria-label={t('Language switcher', 'Pilihan bahasa')}
                        className="inline-flex items-center rounded-full bg-[#FAF8F5] p-0.5 text-[11px] font-semibold"
                    >
                        <button
                            type="button"
                            onClick={() => setLocale('id')}
                            className={cn(
                                'rounded-full px-2.5 py-1 transition-all',
                                locale === 'id'
                                    ? 'bg-espresso text-pure-white shadow-xs'
                                    : 'text-muted-foreground hover:text-espresso',
                            )}
                        >
                            ID
                        </button>
                        <button
                            type="button"
                            onClick={() => setLocale('en')}
                            className={cn(
                                'rounded-full px-2.5 py-1 transition-all',
                                locale === 'en'
                                    ? 'bg-espresso text-pure-white shadow-xs'
                                    : 'text-muted-foreground hover:text-espresso',
                            )}
                        >
                            EN
                        </button>
                    </div>

                    <Link
                        href="/cart"
                        aria-label={`Shopping cart with ${cartCount} items`}
                        className="relative inline-flex size-9 items-center justify-center rounded-full text-espresso transition-colors hover:bg-muted"
                    >
                        <ShoppingBag strokeWidth={1.5} className="size-[1.15rem]" />
                        {cartCount > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-caramel px-1 text-[10px] font-semibold leading-4 text-pure-white">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    <div className="hidden items-center gap-2 md:flex">
                        {user ? (
                            <div className="relative" ref={accountMenuRef}>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setAccountMenuOpen((prev) => !prev)
                                    }
                                    aria-expanded={accountMenuOpen}
                                    aria-haspopup="menu"
                                    className="inline-flex items-center gap-2 rounded-full border border-border bg-pure-white px-3.5 py-1.5 text-sm font-medium text-espresso transition-colors hover:border-caramel"
                                >
                                    <UserIcon strokeWidth={1.5} className="size-4 text-caramel" />
                                    <span className="max-w-32 truncate">
                                        {user.name}
                                    </span>
                                    <ChevronDown
                                        strokeWidth={1.5}
                                        className={cn(
                                            'size-3.5 text-muted-foreground transition-transform',
                                            accountMenuOpen && 'rotate-180',
                                        )}
                                    />
                                </button>

                                {accountMenuOpen && (
                                    <div
                                        role="menu"
                                        className="absolute right-0 mt-2 w-52 rounded-md border border-warm-beige bg-pure-white py-1.5 shadow-sm"
                                    >
                                        <div className="border-b border-warm-beige/50 px-3.5 py-2">
                                            <p className="truncate text-xs font-medium text-espresso">
                                                {user.name}
                                            </p>
                                            <p className="truncate text-[11px] text-muted-foreground">
                                                {user.email}
                                            </p>
                                        </div>

                                        <Link
                                            href="/profile"
                                            role="menuitem"
                                            className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-espresso transition-colors hover:bg-cream"
                                        >
                                            <UserIcon className="size-4 text-muted-foreground" />
                                            {t('Profile', 'Profil')}
                                        </Link>

                                        <Link
                                            href="/orders"
                                            role="menuitem"
                                            className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-espresso transition-colors hover:bg-cream"
                                        >
                                            <Package className="size-4 text-muted-foreground" />
                                            {t('Orders', 'Pesanan')}
                                        </Link>

                                        {isAdmin && (
                                            <Link
                                                href="/admin"
                                                role="menuitem"
                                                className="flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-caramel transition-colors hover:bg-cream"
                                            >
                                                <ShieldCheck className="size-4" />
                                                {t('Admin Dashboard', 'Dashboard Admin')}
                                            </Link>
                                        )}

                                        <div className="my-1 border-t border-warm-beige/50" />

                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/5"
                                        >
                                            <LogOut className="size-4" />
                                            {t('Sign Out', 'Keluar')}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="px-3 py-1.5 text-sm font-medium text-espresso transition-colors hover:text-caramel"
                                >
                                    {t('Login', 'Masuk')}
                                </Link>
                                <Link href="/register">
                                    <Button
                                        size="sm"
                                        className="bg-espresso px-4 text-cream hover:bg-dark-coffee"
                                    >
                                        {t('Register', 'Daftar')}
                                    </Button>
                                </Link>
                            </>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={toggleMobileMenu}
                        aria-expanded={mobileMenuOpen}
                        aria-label={
                            mobileMenuOpen ? 'Close menu' : 'Open menu'
                        }
                        className="inline-flex size-9 items-center justify-center rounded-md text-espresso transition-colors hover:bg-warm-beige/40 md:hidden"
                    >
                        {mobileMenuOpen ? (
                            <X className="size-5" />
                        ) : (
                            <Menu className="size-5" />
                        )}
                    </button>
                </div>
            </div>

            {mobileMenuOpen && (
                <div className="border-t border-warm-beige/60 bg-cream md:hidden">
                    <div className="lumeri-container space-y-4 py-5">
                        <nav
                            aria-label="Mobile navigation"
                            className="flex flex-col space-y-2"
                        >
                            {navLinks.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={cn(
                                        'rounded-md px-3 py-2 text-sm transition-colors',
                                        isActiveLink(item.href)
                                            ? 'bg-warm-beige/50 font-medium text-espresso'
                                            : 'text-muted-foreground hover:bg-warm-beige/30 hover:text-espresso',
                                    )}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>

                        <div className="border-t border-warm-beige/60 pt-4">
                            {user ? (
                                <div className="space-y-1">
                                    <div className="px-3 pb-2">
                                        <p className="text-sm font-medium text-espresso">
                                            {user.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {user.email}
                                        </p>
                                    </div>
                                    <Link
                                        href="/profile"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block rounded-md px-3 py-2 text-sm text-espresso hover:bg-warm-beige/30"
                                    >
                                        {t('Profile', 'Profil')}
                                    </Link>
                                    <Link
                                        href="/orders"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block rounded-md px-3 py-2 text-sm text-espresso hover:bg-warm-beige/30"
                                    >
                                        {t('Orders', 'Pesanan')}
                                    </Link>
                                    {isAdmin && (
                                        <Link
                                            href="/admin"
                                            onClick={() =>
                                                setMobileMenuOpen(false)
                                            }
                                            className="block rounded-md px-3 py-2 text-sm font-medium text-caramel hover:bg-warm-beige/30"
                                        >
                                            {t('Admin Dashboard', 'Dashboard Admin')}
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="block w-full rounded-md px-3 py-2 text-left text-sm text-destructive hover:bg-destructive/5"
                                    >
                                        {t('Sign Out', 'Keluar')}
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    <Link
                                        href="/login"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        <Button
                                            variant="outline"
                                            className="w-full border-warm-beige bg-pure-white text-espresso hover:bg-warm-beige/30"
                                        >
                                            {t('Login', 'Masuk')}
                                        </Button>
                                    </Link>
                                    <Link
                                        href="/register"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        <Button className="w-full bg-espresso text-cream hover:bg-dark-coffee">
                                            {t('Register', 'Daftar')}
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
