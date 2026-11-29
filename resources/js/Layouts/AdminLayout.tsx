import { type PropsWithChildren, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Coffee,
    FolderTree,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    ShoppingBag,
    Store,
    Users,
    X,
} from 'lucide-react';
import { FlashMessage } from '@/Components/shared/FlashMessage';
import { useSharedProps } from '@/Hooks/useSharedProps';
import { cn } from '@/lib/utils';

interface AdminLayoutProps extends PropsWithChildren {
    title?: string;
}

const ADMIN_NAV = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'Products', href: '/admin/products', icon: Coffee, exact: false },
    {
        label: 'Categories',
        href: '/admin/categories',
        icon: FolderTree,
        exact: false,
    },
    { label: 'Orders', href: '/admin/orders', icon: Package, exact: false },
    { label: 'Users', href: '/admin/users', icon: Users, exact: false },
];

export function AdminLayout({ title, children }: AdminLayoutProps) {
    const { auth } = useSharedProps();
    const { url } = usePage();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const isActive = (href: string, exact: boolean) => {
        if (exact) {
            return url === href;
        }

        return url.startsWith(href);
    };

    const handleLogout = () => {
        router.post('/logout');
    };

    const navContent = (
        <div className="flex h-full flex-col justify-between bg-espresso p-5 text-cream">
            <div>
                <div className="flex items-center justify-between border-b border-dark-coffee pb-5">
                    <Link href="/admin" className="block">
                        <span className="font-serif text-2xl font-semibold tracking-[0.2em] text-cream">
                            LUMÉRI
                        </span>
                        <span className="mt-0.5 block text-[10px] tracking-[0.24em] text-caramel uppercase">
                            Admin Studio
                        </span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                        className="rounded p-1 text-warm-beige hover:bg-dark-coffee lg:hidden"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                <nav aria-label="Admin navigation" className="mt-6 space-y-1.5">
                    {ADMIN_NAV.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href, item.exact);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                    'flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm transition-colors',
                                    active
                                        ? 'bg-caramel font-medium text-pure-white'
                                        : 'text-warm-beige/85 hover:bg-dark-coffee hover:text-cream',
                                )}
                            >
                                <Icon className="size-4 shrink-0" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="space-y-2 border-t border-dark-coffee pt-5">
                {auth.user && (
                    <div className="px-3 pb-2">
                        <p className="truncate text-xs font-medium text-cream">
                            {auth.user.name}
                        </p>
                        <p className="truncate text-[11px] text-warm-beige/70">
                            {auth.user.email}
                        </p>
                    </div>
                )}

                <Link
                    href="/"
                    className="flex items-center gap-3 rounded-md px-3.5 py-2 text-sm text-warm-beige/85 transition-colors hover:bg-dark-coffee hover:text-cream"
                >
                    <Store className="size-4" />
                    Storefront
                </Link>

                <Link
                    href="/shop"
                    className="flex items-center gap-3 rounded-md px-3.5 py-2 text-sm text-warm-beige/85 transition-colors hover:bg-dark-coffee hover:text-cream"
                >
                    <ShoppingBag className="size-4" />
                    View Catalog
                </Link>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-md px-3.5 py-2 text-left text-sm text-warm-beige/85 transition-colors hover:bg-destructive/20 hover:text-pure-white"
                >
                    <LogOut className="size-4" />
                    Sign Out
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            {title && <Head title={title} />}

            {/* Desktop Sidebar */}
            <aside className="hidden w-64 shrink-0 lg:block">
                <div className="sticky top-0 h-screen">{navContent}</div>
            </aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-espresso/60"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <aside className="relative z-10 w-64 max-w-[80vw]">
                        {navContent}
                    </aside>
                </div>
            )}

            {/* Main Content */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-14 items-center justify-between border-b border-warm-beige/60 bg-pure-white px-4 lg:hidden">
                    <Link
                        href="/admin"
                        className="font-serif text-xl font-semibold tracking-[0.18em] text-espresso"
                    >
                        LUMÉRI Admin
                    </Link>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open sidebar"
                        className="rounded-md p-2 text-espresso hover:bg-cream"
                    >
                        <Menu className="size-5" />
                    </button>
                </header>

                <FlashMessage />

                <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
            </div>
        </div>
    );
}
