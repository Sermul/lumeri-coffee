type TranslateFn = (en: string, id: string) => string;

const PAYMENT_MESSAGE_TRANSLATIONS: Record<string, [en: string, id: string]> = {
    'Order created, but payment gateway is temporarily unavailable. Please retry payment below.': [
        'Order created, but payment gateway is temporarily unavailable. Please retry payment below.',
        'Pesanan berhasil dibuat, namun gateway pembayaran sedang tidak tersedia. Silakan coba bayar ulang di bawah.',
    ],
    'Order placed! Complete your payment via Midtrans Snap below.': [
        'Order placed! Complete your payment via Midtrans Snap below.',
        'Pesanan berhasil dibuat! Selesaikan pembayaran Anda melalui Midtrans Snap di bawah.',
    ],
    'Unable to initialize Midtrans payment right now. Please try refreshing the payment token.': [
        'Unable to initialize Midtrans payment right now. Please try refreshing the payment token.',
        'Tidak dapat menginisialisasi pembayaran Midtrans saat ini. Silakan coba perbarui token pembayaran.',
    ],
    'Midtrans payment configuration is not available yet.': [
        'Midtrans payment configuration is not available yet.',
        'Konfigurasi pembayaran Midtrans belum tersedia saat ini.',
    ],
    'A new payment token cannot be generated for this order status.': [
        'A new payment token cannot be generated for this order status.',
        'Token pembayaran baru tidak dapat dibuat untuk status pesanan ini.',
    ],
    'Failed to refresh Midtrans payment token. Please try again.': [
        'Failed to refresh Midtrans payment token. Please try again.',
        'Gagal memperbarui token pembayaran Midtrans. Silakan coba lagi.',
    ],
};

export function translatePaymentMessage(
    message: string,
    t: TranslateFn,
): string {
    const entry = PAYMENT_MESSAGE_TRANSLATIONS[message];

    if (!entry) {
        return message;
    }

    return t(entry[0], entry[1]);
}
