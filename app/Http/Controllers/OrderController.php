<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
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

        return Inertia::render('Orders/Show', [
            'order' => $order,
            'isSimulatedPayment' => true,
        ]);
    }

    /**
     * Simulate payment outcome for testing/demo purposes only.
     * No real payment gateway is connected.
     *
     * @throws ValidationException
     */
    public function simulatePayment(Request $request, Order $order): RedirectResponse
    {
        if ((int) $order->user_id !== (int) $request->user()->id) {
            abort(403, 'Unauthorized order access.');
        }

        $validated = $request->validate([
            'result' => [
                'required',
                'string',
                Rule::in([Order::PAYMENT_STATUS_PAID, Order::PAYMENT_STATUS_FAILED]),
            ],
        ]);

        $updatedOrder = DB::transaction(function () use ($request, $order, $validated): Order {
            $lockedOrder = Order::query()
                ->whereKey($order->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ((int) $lockedOrder->user_id !== (int) $request->user()->id) {
                abort(403, 'Unauthorized order access.');
            }

            if (in_array($lockedOrder->order_status, [Order::ORDER_STATUS_CANCELLED, Order::ORDER_STATUS_COMPLETED], true)) {
                throw ValidationException::withMessages([
                    'payment' => 'Payment cannot be simulated for a cancelled or completed order.',
                ]);
            }

            $eligiblePaymentStatuses = [
                Order::PAYMENT_STATUS_PENDING,
                Order::PAYMENT_STATUS_FAILED,
            ];

            if (! in_array($lockedOrder->payment_status, $eligiblePaymentStatuses, true)) {
                throw ValidationException::withMessages([
                    'payment' => "Payment cannot be simulated when payment status is '{$lockedOrder->payment_status}'.",
                ]);
            }

            $lockedOrder->payment_status = $validated['result'];
            $lockedOrder->save();

            return $lockedOrder;
        });

        if ($updatedOrder->payment_status === Order::PAYMENT_STATUS_PAID) {
            return back()->with(
                'success',
                'Simulated payment marked as PAID (demo/testing only — no real payment processed).'
            );
        }

        return back()->with(
            'error',
            'Simulated payment marked as FAILED (demo/testing only — no real payment processed).'
        );
    }
}
