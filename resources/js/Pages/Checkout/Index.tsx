import { type FormEvent } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CreditCard, MapPin, ShieldCheck } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { MainLayout } from '@/Layouts/MainLayout';
import { formatRupiah } from '@/lib/format';
import type { Address, CartSummary, PageProps } from '@/types';

type CheckoutIndexProps = {
    summary: CartSummary;
    addresses: Address[];
    paymentMethods: string[];
};

export default function CheckoutIndex({
    summary,
    addresses,
    paymentMethods,
}: PageProps<CheckoutIndexProps>) {
    const { t } = useLanguage();
    const defaultAddressId = addresses.length > 0 ? addresses[0].id : null;

    const paymentLabels: Record<string, string> = {
        midtrans_snap: t(
            'Midtrans Snap (QRIS, Virtual Account, E-Wallet, Card)',
            'Midtrans Snap (QRIS, Virtual Account, E-Wallet, Kartu)',
        ),
    };

    const { data, setData, post, processing, errors } = useForm<{
        address_id: number | null;
        recipient_name: string;
        phone: string;
        address: string;
        city: string;
        postal_code: string;
        save_address: boolean;
        payment_method: string;
    }>({
        address_id: defaultAddressId,
        recipient_name: '',
        phone: '',
        address: '',
        city: '',
        postal_code: '',
        save_address: true,
        payment_method: paymentMethods[0] ?? 'midtrans_snap',
    });

    const pageErrors = usePage().props.errors as Record<string, string | undefined>;
    const cartError = pageErrors.cart;

    const useNewAddress = data.address_id === null;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/checkout');
    };

    return (
        <MainLayout title={t('Checkout — LUMÉRI Coffee', 'Pembayaran — LUMÉRI Coffee')}>
            <section className="border-b border-warm-beige/60 bg-cream py-10 sm:py-14">
                <div className="lumeri-container">
                    <Link
                        href="/cart"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-espresso hover:text-caramel"
                    >
                        <ArrowLeft className="size-3.5" />
                        {t('Back to Cart', 'Kembali ke Keranjang')}
                    </Link>
                    <h1 className="mt-3 font-serif text-4xl font-medium text-espresso">
                        {t('Checkout', 'Pembayaran')}
                    </h1>
                </div>
            </section>

            <section className="py-12 sm:py-16">
                <div className="lumeri-container">
                    {cartError && (
                        <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                            {cartError}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="grid gap-8 lg:grid-cols-12 lg:items-start"
                    >
                        {/* Shipping & Payment */}
                        <div className="space-y-8 lg:col-span-7">
                            {/* Shipping Address */}
                            <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                                <div className="mb-4 flex items-center gap-2">
                                    <MapPin className="size-4 text-caramel" />
                                    <h2 className="font-serif text-2xl font-medium text-espresso">
                                        {t('Shipping Address', 'Alamat Pengiriman')}
                                    </h2>
                                </div>

                                {addresses.length > 0 && (
                                    <div className="mb-6 space-y-2.5">
                                        {addresses.map((addr) => (
                                            <label
                                                key={addr.id}
                                                className={`flex cursor-pointer items-start gap-3 rounded-md border p-3.5 transition-colors ${
                                                    data.address_id === addr.id
                                                        ? 'border-caramel bg-cream/60'
                                                        : 'border-warm-beige/70 hover:border-caramel/60'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="address_choice"
                                                    checked={
                                                        data.address_id ===
                                                        addr.id
                                                    }
                                                    onChange={() =>
                                                        setData(
                                                            'address_id',
                                                            addr.id,
                                                        )
                                                    }
                                                    className="mt-1 accent-espresso"
                                                />
                                                <div className="text-sm">
                                                    <p className="font-medium text-espresso">
                                                        {addr.recipient_name} ·{' '}
                                                        {addr.phone}
                                                    </p>
                                                    <p className="text-muted-foreground">
                                                        {addr.address},{' '}
                                                        {addr.city}{' '}
                                                        {addr.postal_code}
                                                    </p>
                                                </div>
                                            </label>
                                        ))}

                                        <label
                                            className={`flex cursor-pointer items-center gap-3 rounded-md border p-3.5 text-sm transition-colors ${
                                                useNewAddress
                                                    ? 'border-caramel bg-cream/60 font-medium text-espresso'
                                                    : 'border-warm-beige/70 text-muted-foreground hover:border-caramel/60'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="address_choice"
                                                checked={useNewAddress}
                                                onChange={() =>
                                                    setData('address_id', null)
                                                }
                                                className="accent-espresso"
                                            />
                                            <span>{t('Use a new shipping address', 'Gunakan alamat pengiriman baru')}</span>
                                        </label>
                                    </div>
                                )}

                                {errors.address_id && (
                                    <p className="mb-4 text-xs text-destructive">
                                        {errors.address_id}
                                    </p>
                                )}

                                {useNewAddress && (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1 block text-xs font-medium text-espresso uppercase">
                                                {t('Recipient Name', 'Nama Penerima')}
                                            </label>
                                            <input
                                                type="text"
                                                value={data.recipient_name}
                                                onChange={(e) =>
                                                    setData(
                                                        'recipient_name',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3 text-sm text-espresso focus:border-caramel focus:outline-none"
                                            />
                                            {errors.recipient_name && (
                                                <p className="mt-1 text-xs text-destructive">
                                                    {errors.recipient_name}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-xs font-medium text-espresso uppercase">
                                                {t('Phone', 'No. Telepon')}
                                            </label>
                                            <input
                                                type="text"
                                                value={data.phone}
                                                onChange={(e) =>
                                                    setData(
                                                        'phone',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3 text-sm text-espresso focus:border-caramel focus:outline-none"
                                            />
                                            {errors.phone && (
                                                <p className="mt-1 text-xs text-destructive">
                                                    {errors.phone}
                                                </p>
                                            )}
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="mb-1 block text-xs font-medium text-espresso uppercase">
                                                {t('Street Address', 'Alamat Lengkap')}
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={data.address}
                                                onChange={(e) =>
                                                    setData(
                                                        'address',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-md border border-warm-beige bg-cream/40 p-3 text-sm text-espresso focus:border-caramel focus:outline-none"
                                            />
                                            {errors.address && (
                                                <p className="mt-1 text-xs text-destructive">
                                                    {errors.address}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-xs font-medium text-espresso uppercase">
                                                {t('City', 'Kota')}
                                            </label>
                                            <input
                                                type="text"
                                                value={data.city}
                                                onChange={(e) =>
                                                    setData(
                                                        'city',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3 text-sm text-espresso focus:border-caramel focus:outline-none"
                                            />
                                            {errors.city && (
                                                <p className="mt-1 text-xs text-destructive">
                                                    {errors.city}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-xs font-medium text-espresso uppercase">
                                                {t('Postal Code', 'Kode Pos')}
                                            </label>
                                            <input
                                                type="text"
                                                value={data.postal_code}
                                                onChange={(e) =>
                                                    setData(
                                                        'postal_code',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3 text-sm text-espresso focus:border-caramel focus:outline-none"
                                            />
                                            {errors.postal_code && (
                                                <p className="mt-1 text-xs text-destructive">
                                                    {errors.postal_code}
                                                </p>
                                            )}
                                        </div>

                                        <label className="flex items-center gap-2 text-sm text-muted-foreground sm:col-span-2">
                                            <input
                                                type="checkbox"
                                                checked={data.save_address}
                                                onChange={(e) =>
                                                    setData(
                                                        'save_address',
                                                        e.target.checked,
                                                    )
                                                }
                                                className="size-4 accent-espresso"
                                            />
                                            <span>
                                                {t('Save this address to my profile', 'Simpan alamat ini ke profil saya')}
                                            </span>
                                        </label>
                                    </div>
                                )}
                            </div>

                            {/* Payment Method (Midtrans Snap) */}
                            <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                                <div className="mb-3 flex items-center gap-2">
                                    <CreditCard className="size-4 text-caramel" />
                                    <h2 className="font-serif text-2xl font-medium text-espresso">
                                        {t('Payment Method', 'Metode Pembayaran')}
                                    </h2>
                                </div>

                                <div className="mb-4 flex items-start gap-2.5 rounded-md border border-caramel/30 bg-cream/60 p-3 text-xs text-dark-coffee">
                                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-caramel" />
                                    <span>
                                        {t(
                                            'Secured by Midtrans Snap (Sandbox Mode). After placing your order, you can choose QRIS, Virtual Account, E-Wallet, or Card on the payment popup.',
                                            'Diproses aman melalui Midtrans Snap (Mode Sandbox). Setelah membuat pesanan, Anda dapat memilih QRIS, Virtual Account, E-Wallet, atau Kartu di jendela pembayaran.',
                                        )}
                                    </span>
                                </div>

                                <div className="space-y-2.5">
                                    {paymentMethods.map((method) => (
                                        <label
                                            key={method}
                                            className={`flex cursor-pointer items-center gap-3 rounded-md border p-3.5 text-sm transition-colors ${
                                                data.payment_method === method
                                                    ? 'border-caramel bg-cream/60 font-medium text-espresso'
                                                    : 'border-warm-beige/70 text-muted-foreground hover:border-caramel/60'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                checked={
                                                    data.payment_method ===
                                                    method
                                                }
                                                onChange={() =>
                                                    setData(
                                                        'payment_method',
                                                        method,
                                                    )
                                                }
                                                className="accent-espresso"
                                            />
                                            <span>
                                                {paymentLabels[method] ??
                                                    method}
                                            </span>
                                        </label>
                                    ))}
                                </div>

                                {errors.payment_method && (
                                    <p className="mt-2 text-xs text-destructive">
                                        {errors.payment_method}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Order Summary */}
                        <aside className="rounded-md border border-warm-beige bg-pure-white p-6 lg:col-span-5">
                            <h2 className="font-serif text-2xl font-medium text-espresso">
                                {t('Order Summary', 'Ringkasan Pesanan')}
                            </h2>

                            <ul className="mt-4 divide-y divide-warm-beige/40">
                                {summary.items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex justify-between py-3 text-sm"
                                    >
                                        <div>
                                            <p className="font-medium text-espresso">
                                                {item.product?.name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {t('Qty:', 'Jml:')} {item.quantity} ×{' '}
                                                {formatRupiah(
                                                    item.product?.price ?? 0,
                                                )}
                                            </p>
                                        </div>
                                        <span className="font-medium text-espresso">
                                            {formatRupiah(
                                                Number(
                                                    item.product?.price ?? 0,
                                                ) * item.quantity,
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-4 space-y-2.5 border-t border-warm-beige/60 pt-4 text-sm">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Subtotal</span>
                                    <span className="text-espresso">
                                        {formatRupiah(summary.subtotal)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>{t('Shipping', 'Ongkos Kirim')}</span>
                                    <span className="text-espresso">
                                        {summary.shipping_cost === 0
                                            ? t('Free', 'Gratis')
                                            : formatRupiah(
                                                  summary.shipping_cost,
                                              )}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-warm-beige/60 pt-3 text-base font-semibold text-espresso">
                                    <span>Total</span>
                                    <span>{formatRupiah(summary.total)}</span>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="mt-6 h-11 w-full bg-espresso text-cream hover:bg-dark-coffee disabled:opacity-60"
                            >
                                {processing
                                    ? t('Placing Order...', 'Memproses Pesanan...')
                                    : t('Confirm & Place Order', 'Konfirmasi & Buat Pesanan')}
                            </Button>
                        </aside>
                    </form>
                </div>
            </section>
        </MainLayout>
    );
}
