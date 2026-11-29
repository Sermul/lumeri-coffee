<?php

namespace App\Http\Controllers;

use App\Http\Requests\CheckoutRequest;
use App\Services\CartService;
use App\Services\CheckoutService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly CartService $cartService,
        private readonly CheckoutService $checkoutService,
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

        return redirect()
            ->route('orders.show', $order)
            ->with('success', 'Order placed! Complete the simulated payment below (testing only).');
    }
}
