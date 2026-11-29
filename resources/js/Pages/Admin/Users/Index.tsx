import { type FormEvent, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Eye, Search } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { AdminLayout } from '@/Layouts/AdminLayout';
import type { PageProps, PaginatedData, UserRole } from '@/types';
import { cn } from '@/lib/utils';

type AdminUserRow = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    created_at: string;
    orders_count?: number;
};

type AdminUsersIndexProps = {
    users: PaginatedData<AdminUserRow>;
    filters: {
        search: string;
        role: string;
    };
    roles: UserRole[];
};

export default function AdminUsersIndex({
    users,
    filters,
    roles,
}: PageProps<AdminUsersIndexProps>) {
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilters = (nextSearch: string, nextRole: string) => {
        const query: Record<string, string> = {};
        if (nextSearch.trim()) {
            query.search = nextSearch.trim();
        }
        if (nextRole) {
            query.role = nextRole;
        }

        router.get('/admin/users', query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        applyFilters(search, filters.role);
    };

    return (
        <AdminLayout title="Manage Users — LUMÉRI Admin">
            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                        Accounts
                    </p>
                    <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">
                        Users
                    </h1>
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
                                placeholder="Search name or email..."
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
                        aria-label="Filter by role"
                        value={filters.role}
                        onChange={(e) => applyFilters(search, e.target.value)}
                        className="h-9 rounded-md border border-warm-beige bg-cream/40 px-3 text-sm capitalize text-espresso focus:border-caramel focus:outline-none"
                    >
                        <option value="">All Roles</option>
                        {roles.map((role) => (
                            <option key={role} value={role}>
                                {role}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-md border border-warm-beige bg-pure-white">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-warm-beige/70 bg-cream/40 text-xs text-muted-foreground uppercase">
                                <th className="px-4 py-3">Name</th>
                                <th className="px-4 py-3">Email</th>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3">Orders</th>
                                <th className="px-4 py-3">Registered</th>
                                <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-warm-beige/40">
                            {users.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        No users found.
                                    </td>
                                </tr>
                            ) : (
                                users.data.map((user) => (
                                    <tr key={user.id}>
                                        <td className="px-4 py-3 font-medium text-espresso">
                                            {user.name}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {user.email}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={cn(
                                                    'rounded-full px-2.5 py-0.5 text-[11px] font-medium uppercase',
                                                    user.role === 'admin'
                                                        ? 'bg-caramel/15 text-caramel'
                                                        : 'bg-cream text-espresso',
                                                )}
                                            >
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-espresso">
                                            {user.orders_count ?? 0}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-muted-foreground">
                                            {new Date(
                                                user.created_at,
                                            ).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link
                                                href={`/admin/users/${user.id}`}
                                                className="inline-flex items-center rounded p-1.5 text-espresso hover:bg-cream"
                                                aria-label={`View ${user.name}`}
                                            >
                                                <Eye className="size-4" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {users.last_page > 1 && users.links && (
                    <nav className="flex flex-wrap justify-center gap-1.5">
                        {users.links.map((link, idx) => {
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
