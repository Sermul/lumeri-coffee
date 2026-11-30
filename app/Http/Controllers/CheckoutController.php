<?php

namespace App\Http\Controllers;

use App\Http\Requests\CheckoutRequest;
use App\Services\CartService;
use App\Services\CheckoutService;
use App\Services\MidtransService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly CartService $cartService,
        private readonly CheckoutService $checkoutService,
        private readonly MidtransService $midtransService,
    ) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        $summary = $this->cartService->getCartSummary($user);

        if ($summary['items']->isEmpty()) {
            return redirect()
                ->route('cart.index')
                ->with('error', 'Your cart is empty. Add items before checking out.');
        }

        return Inertia::render('Checkout/Index', [
            'summary' => $summary,
            'addresses' => $user->addresses()->latest('id')->get(),
            'paymentMethods' => config('coffee.payment_methods', []),
        ]);
    }

    public function store(CheckoutRequest $request): RedirectResponse
    {
        $order = $this->checkoutService->checkout(
            $request->user(),
            $request->validated(),
        );

        try {
            $this->midtransService->getOrCreateSnapToken($order);
        } catch (\Throwable $exception) {
            Log::warning('Failed to generate Midtrans Snap token after checkout commit.', [
                'order_number' => $order->order_number,
                'error' => $exception->getMessage(),
            ]);

            return redirect()
                ->route('orders.show', $order)
                ->with('error', 'Order created, but payment gateway is temporarily unavailable. Please retry payment below.');
        }

        return redirect()
            ->route('orders.show', $order)
            ->with('success', 'Order placed! Complete your payment via Midtrans Snap below.');
    }
}
