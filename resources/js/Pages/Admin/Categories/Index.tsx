import { type FormEvent, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { AdminLayout } from '@/Layouts/AdminLayout';
import type { Category, PageProps, PaginatedData } from '@/types';
import { cn } from '@/lib/utils';

type AdminCategoriesIndexProps = {
    categories: PaginatedData<Category>;
    filters: {
        search: string;
    };
};

export default function AdminCategoriesIndex({
    categories,
    filters,
}: PageProps<AdminCategoriesIndexProps>) {
    const [search, setSearch] = useState(filters.search ?? '');

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get(
            '/admin/categories',
            search.trim() ? { search: search.trim() } : {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const handleDelete = (category: Category) => {
        if (!window.confirm(`Delete category "${category.name}"?`)) {
            return;
        }

        router.delete(`/admin/categories/${category.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Manage Categories — LUMÉRI Admin">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                            Catalog Management
                        </p>
                        <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">
                            Categories
                        </h1>
                    </div>

                    <Link href="/admin/categories/create">
                        <Button className="bg-espresso text-cream hover:bg-dark-coffee">
                            <Plus className="mr-1.5 size-4" />
                            Add Category
                        </Button>
                    </Link>
                </div>

                <div className="rounded-md border border-warm-beige bg-pure-white p-4">
                    <form
                        onSubmit={handleSearch}
                        className="flex items-center gap-2 sm:max-w-sm"
                    >
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search category name..."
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
                </div>

                <div className="overflow-x-auto rounded-md border border-warm-beige bg-pure-white">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-warm-beige/70 bg-cream/40 text-xs text-muted-foreground uppercase">
                                <th className="px-4 py-3">Name</th>
                                <th className="px-4 py-3">Slug</th>
                                <th className="px-4 py-3">Products</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-warm-beige/40">
                            {categories.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        No categories found.
                                    </td>
                                </tr>
                            ) : (
                                categories.data.map((category) => (
                                    <tr key={category.id}>
                                        <td className="px-4 py-3 font-medium text-espresso">
                                            {category.name}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {category.slug}
                                        </td>
                                        <td className="px-4 py-3 text-espresso">
                                            {category.products_count ?? 0}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <Link
                                                    href={`/admin/categories/${category.id}/edit`}
                                                    className="rounded p-1.5 text-espresso hover:bg-cream"
                                                    aria-label={`Edit ${category.name}`}
                                                >
                                                    <Edit2 className="size-4" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(category)
                                                    }
                                                    className="rounded p-1.5 text-destructive hover:bg-destructive/10"
                                                    aria-label={`Delete ${category.name}`}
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

                {categories.last_page > 1 && categories.links && (
                    <nav className="flex flex-wrap justify-center gap-1.5">
                        {categories.links.map((link, idx) => {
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
