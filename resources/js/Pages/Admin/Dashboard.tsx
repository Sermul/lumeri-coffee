import { Link } from '@inertiajs/react';
import {
    Coffee,
    DollarSign,
    FolderTree,
    Package,
    Users,
} from 'lucide-react';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatRupiah } from '@/lib/format';
import type { Order, PageProps } from '@/types';

type DashboardOrder = Order & {
    user?: {
        id: number;
        name: string;
        email: string;
    };
};

type DashboardProps = {
    stats: {
        totalUsers: number;
        totalProducts: number;
        totalCategories: number;
        totalOrders: number;
        totalRevenue: string;
    };
    ordersByStatus: Record<string, number>;
    recentOrders: DashboardOrder[];
};

export default function AdminDashboard({
    stats,
    ordersByStatus,
    recentOrders,
}: PageProps<DashboardProps>) {
    const statCards = [
        {
            label: 'Total Revenue (Paid)',
            value: formatRupiah(stats.totalRevenue),
            icon: DollarSign,
        },
        {
            label: 'Total Orders',
            value: stats.totalOrders,
            icon: Package,
        },
        {
            label: 'Products',
            value: stats.totalProducts,
            icon: Coffee,
        },
        {
            label: 'Categories',
            value: stats.totalCategories,
            icon: FolderTree,
        },
        {
            label: 'Registered Users',
            value: stats.totalUsers,
            icon: Users,
        },
    ];

    return (
        <AdminLayout title="Admin Dashboard — LUMÉRI Coffee">
            <div className="space-y-8">
                <div>
                    <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                        Overview
                    </p>
                    <h1 className="mt-1 font-serif text-3xl font-medium text-espresso sm:text-4xl">
                        Roastery Dashboard
                    </h1>
                </div>

                {/* Stats Grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {statCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div
                                key={card.label}
                                className="rounded-md border border-warm-beige/80 bg-pure-white p-5"
                            >
                                <div className="flex items-center justify-between text-muted-foreground">
                                    <span className="text-xs font-medium">
                                        {card.label}
                                    </span>
                                    <Icon className="size-4 text-caramel" />
                                </div>
                                <p className="mt-3 font-serif text-2xl font-semibold text-espresso">
                                    {card.value}
                                </p>
                            </div>
                        );
                    })}
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Orders by Status */}
                    <div className="rounded-md border border-warm-beige/80 bg-pure-white p-6 lg:col-span-4">
                        <h2 className="font-serif text-xl font-medium text-espresso">
                            Orders by Status
                        </h2>
                        <div className="mt-4 divide-y divide-warm-beige/40 text-sm">
                            {Object.keys(ordersByStatus).length === 0 ? (
                                <p className="py-4 text-muted-foreground">
                                    No orders recorded yet.
                                </p>
                            ) : (
                                Object.entries(ordersByStatus).map(
                                    ([status, count]) => (
                                        <div
                                            key={status}
                                            className="flex items-center justify-between py-2.5"
                                        >
                                            <span className="capitalize text-muted-foreground">
                                                {status}
                                            </span>
                                            <span className="font-semibold text-espresso">
                                                {count}
                                            </span>
                                        </div>
                                    ),
                                )
                            )}
                        </div>
                    </div>

                    {/* Recent Orders */}
                    <div className="rounded-md border border-warm-beige/80 bg-pure-white p-6 lg:col-span-8">
                        <div className="flex items-center justify-between">
                            <h2 className="font-serif text-xl font-medium text-espresso">
                                Recent Orders
                            </h2>
                            <Link
                                href="/admin/orders"
                                className="text-xs font-medium text-caramel underline underline-offset-4 hover:text-espresso"
                            >
                                View All Orders
                            </Link>
                        </div>

                        <div className="mt-4 overflow-x-auto">
                            {recentOrders.length === 0 ? (
                                <p className="py-6 text-sm text-muted-foreground">
                                    No orders have been placed yet.
                                </p>
                            ) : (
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-warm-beige/60 text-xs text-muted-foreground uppercase">
                                            <th className="py-2.5 pr-4">
                                                Order
                                            </th>
                                            <th className="py-2.5 pr-4">
                                                Customer
                                            </th>
                                            <th className="py-2.5 pr-4">
                                                Status
                                            </th>
                                            <th className="py-2.5 pr-4">
                                                Payment
                                            </th>
                                            <th className="py-2.5 text-right">
                                                Total
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-warm-beige/40">
                                        {recentOrders.map((order) => (
                                            <tr key={order.id}>
                                                <td className="py-3 pr-4 font-medium text-espresso">
                                                    <Link
                                                        href={`/admin/orders/${order.id}`}
                                                        className="hover:text-caramel"
                                                    >
                                                        {order.order_number}
                                                    </Link>
                                                </td>
                                                <td className="py-3 pr-4 text-muted-foreground">
                                                    {order.user?.name ??
                                                        order.shipping_recipient_name}
                                                </td>
                                                <td className="py-3 pr-4 capitalize text-espresso">
                                                    {order.order_status}
                                                </td>
                                                <td className="py-3 pr-4 capitalize text-muted-foreground">
                                                    {order.payment_status}
                                                </td>
                                                <td className="py-3 text-right font-semibold text-espresso">
                                                    {formatRupiah(order.total)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
