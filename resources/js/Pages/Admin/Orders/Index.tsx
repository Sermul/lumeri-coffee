import { type FormEvent, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Eye, Search } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatRupiah } from '@/lib/format';
import type {
    Order,
    OrderStatus,
    PageProps,
    PaginatedData,
    PaymentStatus,
} from '@/types';
import { cn } from '@/lib/utils';

type AdminOrderRow = Order & {
    items_count?: number;
    user?: {
        id: number;
        name: string;
        email: string;
    };
};

type AdminOrdersIndexProps = {
    orders: PaginatedData<AdminOrderRow>;
    filters: {
        search: string;
        order_status: string;
        payment_status: string;
    };
    orderStatuses: OrderStatus[];
    paymentStatuses: PaymentStatus[];
};

export default function AdminOrdersIndex({
    orders,
    filters,
    orderStatuses,
    paymentStatuses,
}: PageProps<AdminOrdersIndexProps>) {
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilters = (next: {
        search?: string;
        order_status?: string;
        payment_status?: string;
    }) => {
        const merged = {
            search: next.search !== undefined ? next.search : filters.search,
            order_status:
                next.order_status !== undefined
                    ? next.order_status
                    : filters.order_status,
            payment_status:
                next.payment_status !== undefined
                    ? next.payment_status
                    : filters.payment_status,
        };

        const query: Record<string, string> = {};
        if (merged.search.trim()) {
            query.search = merged.search.trim();
        }
        if (merged.order_status) {
            query.order_status = merged.order_status;
        }
        if (merged.payment_status) {
            query.payment_status = merged.payment_status;
        }

        router.get('/admin/orders', query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        applyFilters({ search });
    };

    return (
        <AdminLayout title="Manage Orders — LUMÉRI Admin">
            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                        Fulfillment
                    </p>
                    <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">
                        Orders
                    </h1>
                </div>

                {/* Filters */}
                <div className="flex flex-col gap-3 rounded-md border border-warm-beige bg-pure-white p-4 lg:flex-row lg:items-center lg:justify-between">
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
                                placeholder="Order number, recipient, or customer..."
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

                    <div className="flex flex-wrap gap-3">
                        <select
                            aria-label="Filter by order status"
                            value={filters.order_status}
                            onChange={(e) =>
                                applyFilters({ order_status: e.target.value })
                            }
                            className="h-9 rounded-md border border-warm-beige bg-cream/40 px-3 text-sm capitalize text-espresso focus:border-caramel focus:outline-none"
                        >
                            <option value="">All Order Statuses</option>
                            {orderStatuses.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Filter by payment status"
                            value={filters.payment_status}
                            onChange={(e) =>
                                applyFilters({ payment_status: e.target.value })
                            }
                            className="h-9 rounded-md border border-warm-beige bg-cream/40 px-3 text-sm capitalize text-espresso focus:border-caramel focus:outline-none"
                        >
                            <option value="">All Payment Statuses</option>
                            {paymentStatuses.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-md border border-warm-beige bg-pure-white">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-warm-beige/70 bg-cream/40 text-xs text-muted-foreground uppercase">
                                <th className="px-4 py-3">Order Number</th>
                                <th className="px-4 py-3">Customer</th>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3">Order Status</th>
                                <th className="px-4 py-3">Payment</th>
                                <th className="px-4 py-3 text-right">Total</th>
                                <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-warm-beige/40">
                            {orders.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        No orders found.
                                    </td>
                                </tr>
                            ) : (
                                orders.data.map((order) => (
                                    <tr key={order.id}>
                                        <td className="px-4 py-3 font-medium text-espresso">
                                            {order.order_number}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-espresso">
                                                {order.user?.name ??
                                                    order.shipping_recipient_name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {order.user?.email ?? ''}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-muted-foreground">
                                            {new Date(
                                                order.created_at,
                                            ).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3 capitalize text-espresso">
                                            {order.order_status}
                                        </td>
                                        <td className="px-4 py-3 capitalize text-muted-foreground">
                                            {order.payment_status}
                                        </td>
                                        <td className="px-4 py-3 text-right font-semibold text-espresso">
                                            {formatRupiah(order.total)}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link
                                                href={`/admin/orders/${order.id}`}
                                                className="inline-flex items-center gap-1 rounded p-1.5 text-espresso hover:bg-cream"
                                                aria-label={`View ${order.order_number}`}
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

                {orders.last_page > 1 && orders.links && (
                    <nav className="flex flex-wrap justify-center gap-1.5">
                        {orders.links.map((link, idx) => {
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
