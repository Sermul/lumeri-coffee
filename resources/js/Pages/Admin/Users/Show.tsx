import { type FormEvent } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { useSharedProps } from '@/Hooks/useSharedProps';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatRupiah } from '@/lib/format';
import type { Order, PageProps, PaginatedData, UserRole } from '@/types';

type AdminUserShowProps = {
    targetUser: {
        id: number;
        name: string;
        email: string;
        role: UserRole;
        created_at: string;
    };
    orders: PaginatedData<Order & { items_count?: number }>;
    roles: UserRole[];
};

export default function AdminUsersShow({
    targetUser,
    orders,
    roles,
}: PageProps<AdminUserShowProps>) {
    const { auth } = useSharedProps();
    const isSelf = auth.user?.id === targetUser.id;

    const { data, setData, patch, processing, errors } = useForm({
        role: targetUser.role,
    });

    const handleRoleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        patch(`/admin/users/${targetUser.id}/role`, {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title={`${targetUser.name} — LUMÉRI Admin`}>
            <div className="space-y-6">
                <div>
                    <Link
                        href="/admin/users"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-espresso hover:text-caramel"
                    >
                        <ArrowLeft className="size-3.5" />
                        Back to Users
                    </Link>

                    <h1 className="mt-2 font-serif text-3xl font-medium text-espresso">
                        {targetUser.name}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {targetUser.email} · Joined{' '}
                        {new Date(targetUser.created_at).toLocaleDateString()}
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                    {/* Order History */}
                    <div className="rounded-md border border-warm-beige bg-pure-white p-6 lg:col-span-8">
                        <h2 className="font-serif text-xl font-medium text-espresso">
                            Order History
                        </h2>

                        {orders.data.length === 0 ? (
                            <p className="mt-4 text-sm text-muted-foreground">
                                This user has not placed any orders yet.
                            </p>
                        ) : (
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-warm-beige/60 text-xs text-muted-foreground uppercase">
                                            <th className="py-2.5 pr-4">
                                                Order
                                            </th>
                                            <th className="py-2.5 pr-4">
                                                Date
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
                                        {orders.data.map((order) => (
                                            <tr key={order.id}>
                                                <td className="py-3 pr-4 font-medium text-espresso">
                                                    <Link
                                                        href={`/admin/orders/${order.id}`}
                                                        className="hover:text-caramel"
                                                    >
                                                        {order.order_number}
                                                    </Link>
                                                </td>
                                                <td className="py-3 pr-4 text-xs text-muted-foreground">
                                                    {new Date(
                                                        order.created_at,
                                                    ).toLocaleDateString()}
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
                            </div>
                        )}
                    </div>

                    {/* Role Management */}
                    <aside className="rounded-md border border-warm-beige bg-pure-white p-6 lg:col-span-4">
                        <h2 className="font-serif text-xl font-medium text-espresso">
                            Role Management
                        </h2>

                        <div className="mt-3 flex items-start gap-2.5 rounded-md border border-caramel/30 bg-cream/60 p-3 text-xs text-dark-coffee">
                            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-caramel" />
                            <span>
                                Administrators cannot demote their own account
                                or the last remaining administrator.
                            </span>
                        </div>

                        <form
                            onSubmit={handleRoleSubmit}
                            className="mt-5 space-y-4"
                        >
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                                    Account Role
                                </label>
                                <select
                                    disabled={isSelf}
                                    value={data.role}
                                    onChange={(e) =>
                                        setData(
                                            'role',
                                            e.target.value as UserRole,
                                        )
                                    }
                                    className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3 text-sm capitalize text-espresso focus:border-caramel focus:outline-none disabled:opacity-60"
                                >
                                    {roles.map((role) => (
                                        <option key={role} value={role}>
                                            {role}
                                        </option>
                                    ))}
                                </select>
                                {errors.role && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {errors.role}
                                    </p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                disabled={processing || isSelf}
                                className="w-full bg-espresso text-cream hover:bg-dark-coffee disabled:opacity-50"
                            >
                                {processing ? 'Updating...' : 'Update Role'}
                            </Button>
                        </form>
                    </aside>
                </div>
            </div>
        </AdminLayout>
    );
}
