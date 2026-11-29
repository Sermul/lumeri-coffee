<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCartItemRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Models\CartItem;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function __construct(
        private readonly CartService $cartService,
    ) {}

    public function index(Request $request): Response
    {
        $summary = $this->cartService->getCartSummary($request->user());

        return Inertia::render('Cart/Index', [
            'summary' => $summary,
        ]);
    }

    public function store(StoreCartItemRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->cartService->addItem(
            $request->user(),
            (int) $validated['product_id'],
            (int) $validated['quantity'],
        );

        return back()->with('success', 'Product added to your cart.');
    }

    public function update(UpdateCartItemRequest $request, CartItem $cartItem): RedirectResponse
    {
        $this->cartService->updateItemQuantity(
            $request->user(),
            $cartItem,
            (int) $request->validated('quantity'),
        );

        return back()->with('success', 'Cart quantity updated.');
    }

    public function destroy(Request $request, CartItem $cartItem): RedirectResponse
    {
        $this->cartService->removeItem($request->user(), $cartItem);

        return back()->with('success', 'Item removed from cart.');
    }
}
