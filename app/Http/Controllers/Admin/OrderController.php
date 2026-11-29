<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Models\Order;
use App\Services\OrderStatusService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        private readonly OrderStatusService $orderStatusService,
    ) {}

    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search'));
        $orderStatus = (string) $request->string('order_status');
        $paymentStatus = (string) $request->string('payment_status');

        $query = Order::query()
            ->with('user:id,name,email')
            ->withCount('items');

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('order_number', 'ilike', "%{$search}%")
                    ->orWhere('shipping_recipient_name', 'ilike', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search): void {
                        $userQuery->where('name', 'ilike', "%{$search}%")
                            ->orWhere('email', 'ilike', "%{$search}%");
                    });
            });
        }

        if (in_array($orderStatus, Order::ORDER_STATUSES, true)) {
            $query->where('order_status', $orderStatus);
        } else {
            $orderStatus = '';
        }

        if (in_array($paymentStatus, Order::PAYMENT_STATUSES, true)) {
            $query->where('payment_status', $paymentStatus);
        } else {
            $paymentStatus = '';
        }

        $orders = $query->latest('id')->paginate(10)->withQueryString();

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'filters' => [
                'search' => $search,
                'order_status' => $orderStatus,
                'payment_status' => $paymentStatus,
            ],
            'orderStatuses' => Order::ORDER_STATUSES,
            'paymentStatuses' => Order::PAYMENT_STATUSES,
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load([
            'user:id,name,email,role',
            'items.product:id,slug,image',
        ]);

        return Inertia::render('Admin/Orders/Show', [
            'order' => $order,
            'orderStatuses' => Order::ORDER_STATUSES,
            'paymentStatuses' => Order::PAYMENT_STATUSES,
        ]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): RedirectResponse
    {
        $validated = $request->validated();

        $this->orderStatusService->updateStatus(
            $order,
            $validated['order_status'] ?? null,
            $validated['payment_status'] ?? null,
        );

        return back()->with('success', 'Order status updated successfully.');
    }
}
