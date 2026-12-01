import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Clock,
    CreditCard,
    RefreshCw,
    ShieldCheck,
    XCircle,
} from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { MainLayout } from '@/Layouts/MainLayout';
import { formatRupiah } from '@/lib/format';
import { translatePaymentMessage } from '@/lib/paymentMessages';
import type { Order, PageProps } from '@/types';

type OrderShowProps = {
    order: Order;
    canPay: boolean;
    snapToken: string | null;
    midtransClientKey: string;
    midtransConfigured?: boolean;
    midtransIsProduction: boolean;
    paymentError: string | null;
};

type PaymentFeedback = {
    type: 'success' | 'pending' | 'error' | 'info';
    message: string;
};

export default function OrderShow({
    order,
    canPay,
    snapToken,
    midtransClientKey,
    midtransConfigured = true,
    midtransIsProduction,
    paymentError,
}: PageProps<OrderShowProps>) {
    const { t } = useLanguage();
    const { errors } = usePage<PageProps<OrderShowProps>>().props;
    const isMidtransConfigured =
        Boolean(midtransClientKey) && midtransConfigured;

    const [activeSnapToken, setActiveSnapToken] = useState<string | null>(
        snapToken,
    );
    const [refreshingToken, setRefreshingToken] = useState(false);
    const [openingSnap, setOpeningSnap] = useState(false);
    const [feedback, setFeedback] = useState<PaymentFeedback | null>(null);

    useEffect(() => {
        setActiveSnapToken(snapToken);
    }, [snapToken]);

    const reloadOrderFromServer = () => {
        router.reload({
            only: ['order', 'canPay', 'snapToken', 'paymentError'],
        });
    };

    const openSnapPopup = (token: string) => {
        if (!window.snap) {
            setFeedback({
                type: 'error',
                message: t(
                    'Midtrans Snap script is not loaded. Ensure MIDTRANS_CLIENT_KEY is configured and refresh the page.',
                    'Script Midtrans Snap belum dimuat. Pastikan MIDTRANS_CLIENT_KEY sudah dikonfigurasi lalu muat ulang halaman.',
                ),
            });
            return;
        }

        setOpeningSnap(true);
        window.snap.pay(token, {
            onSuccess: () => {
                setOpeningSnap(false);
                setFeedback({
                    type: 'success',
                    message: t(
                        'Payment submitted! Syncing final status from Midtrans webhook...',
                        'Pembayaran berhasil dikirim! Menyinkronkan status akhir dari webhook Midtrans...',
                    ),
                });
                reloadOrderFromServer();
            },
            onPending: () => {
                setOpeningSnap(false);
                setFeedback({
                    type: 'pending',
                    message: t(
                        'Payment is pending. Please complete your payment using the instructions provided.',
                        'Pembayaran tertunda. Silakan selesaikan pembayaran sesuai instruksi yang diberikan.',
                    ),
                });
                reloadOrderFromServer();
            },
            onError: () => {
                setOpeningSnap(false);
                setFeedback({
                    type: 'error',
                    message: t(
                        'Payment failed or Snap token expired. You can refresh the payment token and try again.',
                        'Pembayaran gagal atau token Snap kedaluwarsa. Anda dapat memperbarui token pembayaran dan mencoba lagi.',
                    ),
                });
                reloadOrderFromServer();
            },
            onClose: () => {
                setOpeningSnap(false);
                setFeedback({
                    type: 'info',
                    message: t(
                        'Payment window was closed before completion. You can click Pay Now anytime while the order is pending.',
                        'Jendela pembayaran ditutup sebelum selesai. Anda dapat menekan Bayar Sekarang kapan saja selama pesanan masih tertunda.',
                    ),
                });
            },
        });
    };

    const handleRefreshToken = async (openAfterRefresh = false) => {
        if (!isMidtransConfigured || refreshingToken) {
            return;
        }

        setRefreshingToken(true);
        setFeedback(null);

        try {
            const response = await axios.post<{ snapToken: string }>(
                `/orders/${order.order_number}/snap-token`,
            );
            const nextToken = response.data.snapToken;
            setActiveSnapToken(nextToken);

            if (openAfterRefresh && nextToken) {
                openSnapPopup(nextToken);
            } else {
                setFeedback({
                    type: 'info',
                    message: t(
                        'Payment token refreshed. Click Pay Now to continue.',
                        'Token pembayaran diperbarui. Klik Bayar Sekarang untuk melanjutkan.',
                    ),
                });
            }
        } catch (error) {
            const backendError = axios.isAxiosError<{
                errors?: { payment?: string[] };
            }>(error)
                ? error.response?.data?.errors?.payment?.[0]
                : undefined;

            setFeedback({
                type: 'error',
                message: backendError
                    ? translatePaymentMessage(backendError, t)
                    : t(
                          'Unable to refresh payment token right now. Please try again shortly.',
                          'Gagal memperbarui token pembayaran saat ini. Silakan coba lagi sebentar.',
                      ),
            });
        } finally {
            setRefreshingToken(false);
        }
    };

    const handlePayNow = () => {
        if (
            !canPay ||
            !isMidtransConfigured ||
            refreshingToken ||
            openingSnap
        ) {
            return;
        }

        if (activeSnapToken) {
            openSnapPopup(activeSnapToken);
            return;
        }

        void handleRefreshToken(true);
    };

    const getPaymentBadge = () => {
        if (order.payment_status === 'paid') {
            return {
                label: t('Paid', 'Lunas'),
                classes:
                    'border-emerald-300 bg-emerald-50 text-emerald-800',
            };
        }

        if (order.midtrans_transaction_status === 'expire') {
            return {
                label: t('Expired', 'Kedaluwarsa'),
                classes: 'border-amber-300 bg-amber-50 text-amber-800',
            };
        }

        if (order.payment_status === 'failed') {
            return {
                label: t('Failed', 'Gagal'),
                classes: 'border-destructive/40 bg-destructive/10 text-destructive',
            };
        }

        if (order.payment_status === 'refunded') {
            return {
                label: t('Refunded', 'Dikembalikan'),
                classes: 'border-warm-beige bg-cream text-espresso',
            };
        }

        return {
            label: t('Pending', 'Menunggu Pembayaran'),
            classes: 'border-caramel/40 bg-pure-white text-caramel',
        };
    };

    const getOrderStatusLabel = () => {
        switch (order.order_status) {
            case 'processing':
                return t('Processing', 'Diproses');
            case 'shipped':
                return t('Shipped', 'Dikirim');
            case 'completed':
                return t('Completed', 'Selesai');
            case 'cancelled':
                return t('Cancelled', 'Dibatalkan');
            default:
                return t('Pending', 'Menunggu');
        }
    };

    const paymentBadge = getPaymentBadge();
    const rawPaymentError =
        errors.payment ?? (isMidtransConfigured ? paymentError : null);
    const translatedPaymentError = rawPaymentError
        ? translatePaymentMessage(rawPaymentError, t)
        : null;

    return (
        <MainLayout
            title={t(
                `Order ${order.order_number} — LUMÉRI Coffee`,
                `Pesanan ${order.order_number} — LUMÉRI Coffee`,
            )}
        >
            <section className="border-b border-warm-beige/60 bg-cream py-10 sm:py-14">
                <div className="lumeri-container">
                    <Link
                        href="/orders"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-espresso hover:text-caramel"
                    >
                        <ArrowLeft className="size-3.5" />
                        {t(
                            'Back to Order History',
                            'Kembali ke Riwayat Pesanan',
                        )}
                    </Link>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="font-serif text-3xl font-medium text-espresso sm:text-4xl">
                                {t('Order', 'Pesanan')} {order.order_number}
                            </h1>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {t('Placed on', 'Dipesan pada')}{' '}
                                {new Date(order.created_at).toLocaleString()}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs font-medium uppercase">
                            <span
                                className={`rounded-full border px-3 py-1 ${
                                    order.order_status === 'cancelled'
                                        ? 'border-destructive/40 bg-destructive/10 text-destructive'
                                        : 'border-warm-beige bg-pure-white text-espresso'
                                }`}
                            >
                                {t('Order:', 'Pesanan:')} {getOrderStatusLabel()}
                            </span>
                            <span
                                className={`rounded-full border px-3 py-1 ${paymentBadge.classes}`}
                            >
                                {t('Payment:', 'Pembayaran:')}{' '}
                                {paymentBadge.label}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-12 sm:py-16">
                <div className="lumeri-container grid gap-8 lg:grid-cols-12 lg:items-start">
                    {/* Items & Shipping Snapshot */}
                    <div className="space-y-6 lg:col-span-8">
                        <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                            <h2 className="font-serif text-2xl font-medium text-espresso">
                                {t('Ordered Items', 'Produk Dipesan')}
                            </h2>

                            <ul className="mt-4 divide-y divide-warm-beige/40">
                                {(order.items ?? []).map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between gap-4 py-3.5 text-sm"
                                    >
                                        <div>
                                            {item.product?.slug ? (
                                                <Link
                                                    href={`/products/${item.product.slug}`}
                                                    className="font-medium text-espresso hover:text-caramel"
                                                >
                                                    {item.product_name}
                                                </Link>
                                            ) : (
                                                <p className="font-medium text-espresso">
                                                    {item.product_name}
                                                </p>
                                            )}
                                            <p className="text-xs text-muted-foreground">
                                                {t('Qty:', 'Jml:')}{' '}
                                                {item.quantity} ×{' '}
                                                {formatRupiah(item.price)}
                                            </p>
                                        </div>
                                        <span className="font-semibold text-espresso">
                                            {formatRupiah(item.subtotal)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                            <h2 className="font-serif text-2xl font-medium text-espresso">
                                {t('Shipping Details', 'Detail Pengiriman')}
                            </h2>
                            <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                                <p className="font-medium text-espresso">
                                    {order.shipping_recipient_name} ·{' '}
                                    {order.shipping_phone}
                                </p>
                                <p>{order.shipping_address}</p>
                                <p>
                                    {order.shipping_city},{' '}
                                    {order.shipping_postal_code}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Totals & Midtrans Payment */}
                    <aside className="space-y-6 lg:col-span-4">
                        <div className="rounded-md border border-warm-beige bg-pure-white p-6">
                            <h2 className="font-serif text-2xl font-medium text-espresso">
                                {t('Payment Summary', 'Ringkasan Pembayaran')}
                            </h2>
                            <div className="mt-4 space-y-2.5 border-t border-warm-beige/50 pt-4 text-sm">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>{t('Method', 'Metode')}</span>
                                    <span className="text-espresso">
                                        {order.midtrans_payment_type ??
                                            order.payment_method}
                                    </span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Subtotal</span>
                                    <span className="text-espresso">
                                        {formatRupiah(order.subtotal)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>{t('Shipping', 'Ongkos Kirim')}</span>
                                    <span className="text-espresso">
                                        {Number(order.shipping_cost) === 0
                                            ? t('Free', 'Gratis')
                                            : formatRupiah(order.shipping_cost)}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-warm-beige/50 pt-3 text-base font-semibold text-espresso">
                                    <span>Total</span>
                                    <span>{formatRupiah(order.total)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Status Card */}
                        {order.payment_status === 'paid' && (
                            <div className="rounded-md border border-emerald-300 bg-emerald-50/70 p-6">
                                <div className="flex items-start gap-2.5">
                                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-700" />
                                    <div>
                                        <h3 className="font-serif text-xl font-medium text-emerald-900">
                                            {t(
                                                'Payment Confirmed',
                                                'Pembayaran Dikonfirmasi',
                                            )}
                                        </h3>
                                        <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                                            {t(
                                                'Your payment has been verified. Our roastery team will prepare your order shortly.',
                                                'Pembayaran Anda telah diverifikasi. Tim roastery kami akan segera menyiapkan pesanan Anda.',
                                            )}
                                        </p>
                                        {order.paid_at && (
                                            <p className="mt-2 text-[11px] font-medium text-emerald-700">
                                                {t('Paid at:', 'Dibayar pada:')}{' '}
                                                {new Date(
                                                    order.paid_at,
                                                ).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {order.payment_status === 'failed' && (
                            <div className="rounded-md border border-destructive/30 bg-destructive/5 p-6">
                                <div className="flex items-start gap-2.5">
                                    <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
                                    <div>
                                        <h3 className="font-serif text-xl font-medium text-espresso">
                                            {order.midtrans_transaction_status ===
                                            'expire'
                                                ? t(
                                                      'Payment Expired',
                                                      'Pembayaran Kedaluwarsa',
                                                  )
                                                : t(
                                                      'Payment Failed / Cancelled',
                                                      'Pembayaran Gagal / Dibatalkan',
                                                  )}
                                        </h3>
                                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                            {order.order_status === 'cancelled'
                                                ? t(
                                                      'This order has been cancelled and reserved stock has been restored.',
                                                      'Pesanan ini telah dibatalkan dan stok produk telah dikembalikan.',
                                                  )
                                                : t(
                                                      'The transaction could not be completed.',
                                                      'Transaksi tidak dapat diselesaikan.',
                                                  )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {canPay && (
                            <div className="rounded-md border border-caramel/40 bg-pure-white p-6">
                                <div className="mb-3 flex items-start gap-2.5">
                                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-caramel" />
                                    <div>
                                        <h3 className="font-serif text-xl font-medium text-espresso">
                                            {t(
                                                'Midtrans Snap Payment',
                                                'Pembayaran Midtrans Snap',
                                            )}
                                        </h3>
                                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                            {midtransIsProduction
                                                ? t(
                                                      'Complete your payment securely via Midtrans.',
                                                      'Selesaikan pembayaran Anda secara aman melalui Midtrans.',
                                                  )
                                                : t(
                                                      'Sandbox Mode: Complete payment via Midtrans Snap. Final status is updated automatically via webhook.',
                                                      'Mode Sandbox: Selesaikan pembayaran melalui Midtrans Snap. Status akhir diperbarui otomatis melalui webhook.',
                                                  )}
                                        </p>
                                    </div>
                                </div>

                                {!isMidtransConfigured && (
                                    <div className="mb-3 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                                        <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700" />
                                        <span>
                                            {t(
                                                'Payment cannot be completed yet because Midtrans configuration is not available.',
                                                'Pembayaran belum dapat dilakukan karena konfigurasi Midtrans belum tersedia.',
                                            )}
                                        </span>
                                    </div>
                                )}

                                {translatedPaymentError && (
                                    <div className="mb-3 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs leading-relaxed text-destructive">
                                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                                        <span>{translatedPaymentError}</span>
                                    </div>
                                )}

                                {feedback && (
                                    <div
                                        className={`mb-3 flex items-start gap-2 rounded-md border p-2.5 text-xs ${
                                            feedback.type === 'success'
                                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                                : feedback.type === 'pending'
                                                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                                                  : feedback.type === 'error'
                                                    ? 'border-destructive/30 bg-destructive/10 text-destructive'
                                                    : 'border-warm-beige bg-cream/60 text-espresso'
                                        }`}
                                    >
                                        <Clock className="mt-0.5 size-3.5 shrink-0" />
                                        <span>{feedback.message}</span>
                                    </div>
                                )}

                                <div className="mt-4 flex flex-col gap-2.5">
                                    <Button
                                        type="button"
                                        disabled={
                                            refreshingToken ||
                                            openingSnap ||
                                            !isMidtransConfigured
                                        }
                                        onClick={handlePayNow}
                                        className="w-full bg-espresso text-cream hover:bg-dark-coffee disabled:opacity-60"
                                    >
                                        <CreditCard className="mr-1.5 size-4" />
                                        {openingSnap
                                            ? t(
                                                  'Opening Payment...',
                                                  'Membuka Pembayaran...',
                                              )
                                            : t('Pay Now', 'Bayar Sekarang')}
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={
                                            refreshingToken ||
                                            openingSnap ||
                                            !isMidtransConfigured
                                        }
                                        onClick={() => handleRefreshToken(false)}
                                        className="w-full border-warm-beige text-espresso hover:border-caramel disabled:opacity-60"
                                    >
                                        <RefreshCw
                                            className={`mr-1.5 size-4 ${refreshingToken ? 'animate-spin' : ''}`}
                                        />
                                        {refreshingToken
                                            ? t(
                                                  'Refreshing Token...',
                                                  'Memperbarui Token...',
                                              )
                                            : t(
                                                  'Refresh Payment Token',
                                                  'Perbarui Token Pembayaran',
                                              )}
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={reloadOrderFromServer}
                                        className="w-full text-xs text-muted-foreground hover:text-espresso"
                                    >
                                        {t(
                                            'Check Latest Payment Status',
                                            'Cek Status Pembayaran Terbaru',
                                        )}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </aside>
                </div>
            </section>
        </MainLayout>
    );
}
