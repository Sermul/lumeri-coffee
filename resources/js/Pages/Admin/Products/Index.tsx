import { type FormEvent, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Coffee, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatRupiah } from '@/lib/format';
import type { Category, PageProps, PaginatedData, Product } from '@/types';
import { cn } from '@/lib/utils';

type AdminProductsIndexProps = {
    products: PaginatedData<Product>;
    categories: Category[];
    filters: {
        search: string;
        category_id: number | null;
    };
};

export default function AdminProductsIndex({
    products,
    categories,
    filters,
}: PageProps<AdminProductsIndexProps>) {
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilters = (nextSearch: string, nextCategoryId: number | null) => {
        const query: Record<string, string | number> = {};
        if (nextSearch.trim()) {
            query.search = nextSearch.trim();
        }
        if (nextCategoryId && nextCategoryId > 0) {
            query.category_id = nextCategoryId;
        }

        router.get('/admin/products', query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        applyFilters(search, filters.category_id);
    };

    const handleDelete = (product: Product) => {
        if (!window.confirm(`Delete product "${product.name}"?`)) {
            return;
        }

        router.delete(`/admin/products/${product.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Manage Products — LUMÉRI Admin">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                            Catalog Management
                        </p>
                        <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">
                            Products
                        </h1>
                    </div>

                    <Link href="/admin/products/create">
                        <Button className="bg-espresso text-cream hover:bg-dark-coffee">
                            <Plus className="mr-1.5 size-4" />
                            Add Product
                        </Button>
                    </Link>
                </div>

                {/* Filters */}
                <div className="flex flex-col gap-3 rounded-md border border-warm-beige bg-pure-white p-4 sm:flex-row sm:items-center sm:justify-between">
                    <form
                        onSubmit={handleSearch}
                        className="flex flex-1 items-center gap-2"
                    >
                        <div className="relative flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search product name or slug..."
                                className="h-9 w-full rounded-md border border-warm-beige bg-cream/40 pr-3 pl-9 text-sm text-espresso focus:border-caramel focus:outline-none"
                            />
                        </div>
                        <Button
                            type="submit"
                            size="sm"
                            variant="outline"
                            className="h-9 border-warm-beige text-espresso"
                        >
                            Search
                        </Button>
                    </form>

                    <select
                        aria-label="Filter by category"
                        value={filters.category_id ?? ''}
                        onChange={(e) =>
                            applyFilters(
                                search,
                                e.target.value ? Number(e.target.value) : null,
                            )
                        }
                        className="h-9 rounded-md border border-warm-beige bg-cream/40 px-3 text-sm text-espresso focus:border-caramel focus:outline-none"
                    >
                        <option value="">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-md border border-warm-beige bg-pure-white">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-warm-beige/70 bg-cream/40 text-xs text-muted-foreground uppercase">
                                <th className="px-4 py-3">Product</th>
                                <th className="px-4 py-3">Category</th>
                                <th className="px-4 py-3">Price</th>
                                <th className="px-4 py-3">Stock</th>
                                <th className="px-4 py-3">Featured</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-warm-beige/40">
                            {products.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        No products found.
                                    </td>
                                </tr>
                            ) : (
                                products.data.map((product) => (
                                    <tr key={product.id}>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="size-10 shrink-0 overflow-hidden rounded bg-cream">
                                                    {product.image ? (
                                                        <img
                                                            src={`/storage/${product.image}`}
                                                            alt={product.name}
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex size-full items-center justify-center text-caramel">
                                                            <Coffee className="size-4" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-espresso">
                                                        {product.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {product.slug}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {product.category?.name ?? '—'}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-espresso">
                                            {formatRupiah(product.price)}
                                        </td>
                                        <td className="px-4 py-3 text-espresso">
                                            {product.stock}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={cn(
                                                    'rounded-full px-2.5 py-0.5 text-[11px] font-medium',
                                                    product.is_featured
                                                        ? 'bg-caramel/15 text-caramel'
                                                        : 'bg-cream text-muted-foreground',
                                                )}
                                            >
                                                {product.is_featured
                                                    ? 'Featured'
                                                    : 'Standard'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <Link
                                                    href={`/admin/products/${product.id}/edit`}
                                                    className="rounded p-1.5 text-espresso hover:bg-cream"
                                                    aria-label={`Edit ${product.name}`}
                                                >
                                                    <Edit2 className="size-4" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(product)
                                                    }
                                                    className="rounded p-1.5 text-destructive hover:bg-destructive/10"
                                                    aria-label={`Delete ${product.name}`}
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {products.last_page > 1 && products.links && (
                    <nav className="flex flex-wrap justify-center gap-1.5">
                        {products.links.map((link, idx) => {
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
                                            : 'border-warm-beige bg-pure-white text-espresso',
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
        </AdminLayout>
    );
}
