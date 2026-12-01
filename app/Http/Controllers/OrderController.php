<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        private readonly MidtransService $midtransService,
    ) {}

    public function index(Request $request): Response
    {
        $orders = $request->user()
            ->orders()
            ->with('items')
            ->latest('id')
            ->paginate(10);

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
        ]);
    }

    public function show(Request $request, Order $order): Response
    {
        if ((int) $order->user_id !== (int) $request->user()->id) {
            abort(403, 'Unauthorized order access.');
        }

        $order->load('items.product:id,slug,image');

        $clientKey = (string) config('services.midtrans.client_key', '');
        $serverKey = (string) config('services.midtrans.server_key', '');
        $midtransConfigured = $clientKey !== '' && $serverKey !== '';

        $canPay = $this->isOrderPayable($order);
        $snapToken = null;
        $paymentError = null;

        if ($canPay) {
            try {
                $snapToken = $this->midtransService->getOrCreateSnapToken($order);
            } catch (\Throwable $exception) {
                Log::warning('Unable to load Midtrans Snap token for order detail.', [
                    'order_number' => $order->order_number,
                    'error' => $exception->getMessage(),
                ]);
                $paymentError = $midtransConfigured
                    ? 'Unable to initialize Midtrans payment right now. Please try refreshing the payment token.'
                    : 'Midtrans payment configuration is not available yet.';
            }
        }

        return Inertia::render('Orders/Show', [
            'order' => $order,
            'canPay' => $canPay,
            'snapToken' => $snapToken,
            'midtransClientKey' => $clientKey,
            'midtransConfigured' => $midtransConfigured,
            'midtransIsProduction' => (bool) config('services.midtrans.is_production', false),
            'paymentError' => $paymentError,
        ]);
    }

    /**
     * Generate a fresh Midtrans Snap token for an unpaid pending order
     * (e.g., when a previous Snap token expired) without creating a new order.
     *
     * @throws ValidationException
     */
    public function refreshSnapToken(Request $request, Order $order): RedirectResponse|JsonResponse
    {
        if ((int) $order->user_id !== (int) $request->user()->id) {
            abort(403, 'Unauthorized order access.');
        }

        if (! $this->isOrderPayable($order)) {
            throw ValidationException::withMessages([
                'payment' => 'A new payment token cannot be generated for this order status.',
            ]);
        }

        try {
            $snapToken = $this->midtransService->getOrCreateSnapToken($order, forceRefresh: true);
        } catch (\Throwable $exception) {
            Log::warning('Failed to refresh Midtrans Snap token.', [
                'order_number' => $order->order_number,
                'error' => $exception->getMessage(),
            ]);

            throw ValidationException::withMessages([
                'payment' => 'Failed to refresh Midtrans payment token. Please try again.',
            ]);
        }

        if ($request->expectsJson()) {
            return response()->json(['snapToken' => $snapToken]);
        }

        return back()->with('success', 'Payment token refreshed. You can now proceed with payment.');
    }

    private function isOrderPayable(Order $order): bool
    {
        return $order->order_status === Order::ORDER_STATUS_PENDING
            && $order->payment_status === Order::PAYMENT_STATUS_PENDING;
    }
}
