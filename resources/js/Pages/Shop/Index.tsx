import { type FormEvent, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/Components/shared/ProductCard';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { MainLayout } from '@/Layouts/MainLayout';
import type { Category, PageProps, PaginatedData, Product } from '@/types';
import { cn } from '@/lib/utils';

type ShopFilters = {
    search: string;
    category: string;
    sort: 'latest' | 'price_asc' | 'price_desc' | 'name_asc';
};

type ShopIndexProps = {
    products: PaginatedData<Product>;
    categories: Category[];
    filters: ShopFilters;
};

const SORT_OPTIONS: { value: ShopFilters['sort']; label: string }[] = [
    { value: 'latest', label: 'Newest Arrivals' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'name_asc', label: 'Name: A–Z' },
];

function formatPaginationLabel(label: string): string {
    return label
        .replace(/&laquo;/g, '«')
        .replace(/&raquo;/g, '»')
        .replace(/&amp;/g, '&');
}

export default function ShopIndex({
    products,
    categories,
    filters,
}: PageProps<ShopIndexProps>) {
    const { t } = useLanguage();
    const [searchInput, setSearchInput] = useState(filters.search ?? '');

    const applyFilters = (next: Partial<ShopFilters>) => {
        const merged = {
            search: next.search !== undefined ? next.search : filters.search,
            category:
                next.category !== undefined ? next.category : filters.category,
            sort: next.sort !== undefined ? next.sort : filters.sort,
        };

        const query: Record<string, string> = {};
        if (merged.search.trim()) {
            query.search = merged.search.trim();
        }
        if (merged.category) {
            query.category = merged.category;
        }
        if (merged.sort && merged.sort !== 'latest') {
            query.sort = merged.sort;
        }

        router.get('/shop', query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        applyFilters({ search: searchInput });
    };

    const handleReset = () => {
        setSearchInput('');
        router.get(
            '/shop',
            {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const hasActiveFilters =
        Boolean(filters.search) ||
        Boolean(filters.category) ||
        filters.sort !== 'latest';

    return (
        <MainLayout title={`${t('Shop Collection', 'Katalog Kopi')} — LUMÉRI Coffee`}>
            {/* Editorial Header */}
            <section className="bg-pure-white py-12 sm:py-16">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="lumeri-container"
                >
                    <h1 className="text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
                        {t('Our Coffee Collection', 'Koleksi Kopi Kami')}
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {t(
                            'Explore single-origin harvests, balanced espresso blends, cold brew reserves, and precision pour-over essentials.',
                            'Jelajahi panen single-origin, racikan espresso seimbang, cold brew pilihan, dan perlengkapan seduh presisi.',
                        )}
                    </p>
                </motion.div>
            </section>

            {/* Filters & Catalog */}
            <section className="bg-pure-white py-10 sm:py-14">
                <div className="lumeri-container space-y-8">
                    {/* Search & Sort Bar */}
                    <div className="flex flex-col gap-4 rounded-2xl bg-pure-white p-4 shadow-[0_4px_20px_-6px_rgba(0,0,0,0.06)] sm:flex-row sm:items-center sm:justify-between">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex flex-1 items-center gap-2"
                        >
                            <div className="relative flex-1 sm:max-w-sm">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    type="search"
                                    value={searchInput}
                                    onChange={(e) =>
                                        setSearchInput(e.target.value)
                                    }
                                    placeholder="Search coffee or tasting notes..."
                                    aria-label="Search products"
                                    className="h-9 w-full rounded-xl bg-pure-white pr-3 pl-9 text-sm text-espresso shadow-xs placeholder:text-muted-foreground/70 focus:ring-2 focus:ring-caramel/30 focus:outline-none"
                                />
                            </div>
                            <Button
                                type="submit"
                                size="sm"
                                className="h-9 rounded-xl bg-espresso px-4 text-cream hover:bg-dark-coffee"
                            >
                                Search
                            </Button>
                        </form>

                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <SlidersHorizontal className="size-3.5 text-caramel" />
                                <span>Sort</span>
                            </div>
                            <select
                                aria-label="Sort products"
                                value={filters.sort}
                                onChange={(e) =>
                                    applyFilters({
                                        sort: e.target
                                            .value as ShopFilters['sort'],
                                    })
                                }
                                className="h-9 rounded-xl bg-pure-white px-3 text-sm text-espresso shadow-xs focus:ring-2 focus:ring-caramel/30 focus:outline-none"
                            >
                                {SORT_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Category Pills */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => applyFilters({ category: '' })}
                                className={cn(
                                    'rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200',
                                    !filters.category
                                        ? 'bg-espresso text-cream shadow-sm'
                                        : 'bg-[#FAF8F5] text-espresso hover:bg-cream',
                                )}
                            >
                                All Roasts
                            </button>

                            {categories.map((category) => {
                                const isActive =
                                    filters.category === category.slug;

                                return (
                                    <button
                                        key={category.id}
                                        type="button"
                                        onClick={() =>
                                            applyFilters({
                                                category: category.slug,
                                            })
                                        }
                                        className={cn(
                                            'rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200',
                                            isActive
                                                ? 'bg-espresso text-cream shadow-sm'
                                                : 'bg-[#FAF8F5] text-espresso hover:bg-cream',
                                        )}
                                    >
                                        {category.name}
                                        {typeof category.products_count ===
                                            'number' && (
                                            <span
                                                className={cn(
                                                    'ml-1.5 text-[10px]',
                                                    isActive
                                                        ? 'text-warm-beige'
                                                        : 'text-muted-foreground',
                                                )}
                                            >
                                                ({category.products_count})
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span>
                                Showing {products.data.length} of{' '}
                                {products.total} products
                            </span>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="inline-flex items-center gap-1 font-medium text-caramel hover:text-espresso"
                                >
                                    <X className="size-3.5" />
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Product Grid */}
                    {products.data.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {products.data.map((product, index) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    index={index}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl bg-[#FAF8F5] p-12 text-center shadow-[0_4px_24px_-6px_rgba(43,27,22,0.05)]">
                            <p className="font-serif text-2xl text-espresso">
                                No matching roasts found
                            </p>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Try adjusting your search term or selecting
                                another category.
                            </p>
                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleReset}
                                    className="mt-5 border-warm-beige text-espresso hover:border-caramel"
                                >
                                    Clear All Filters
                                </Button>
                            )}
                        </div>
                    )}

                    {/* Pagination */}
                    {products.last_page > 1 && products.links && (
                        <nav
                            aria-label="Catalog pagination"
                            className="flex flex-wrap items-center justify-center gap-1.5 pt-4"
                        >
                            {products.links.map((link, index) => {
                                const label = formatPaginationLabel(link.label);

                                if (!link.url) {
                                    return (
                                        <span
                                            key={`${label}-${index}`}
                                            className="rounded-md border border-warm-beige/40 px-3 py-1.5 text-xs text-muted-foreground/60"
                                        >
                                            {label}
                                        </span>
                                    );
                                }

                                return (
                                    <Link
                                        key={`${label}-${index}`}
                                        href={link.url}
                                        preserveScroll
                                        className={cn(
                                            'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                                            link.active
                                                ? 'border-espresso bg-espresso text-cream'
                                                : 'border-warm-beige bg-pure-white text-espresso hover:border-caramel',
                                        )}
                                    >
                                        {label}
                                    </Link>
                                );
                            })}
                        </nav>
                    )}
                </div>
            </section>
        </MainLayout>
    );
}
