<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $ordersByStatus = Order::query()
            ->selectRaw('order_status, COUNT(*) as aggregate_count')
            ->groupBy('order_status')
            ->pluck('aggregate_count', 'order_status');

        $recentOrders = Order::query()
            ->with('user:id,name,email')
            ->latest('id')
            ->take(5)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalUsers' => User::query()->count(),
                'totalProducts' => Product::query()->count(),
                'totalCategories' => Category::query()->count(),
                'totalOrders' => Order::query()->count(),
                'totalRevenue' => number_format(
                    (float) Order::query()
                        ->where('payment_status', Order::PAYMENT_STATUS_PAID)
                        ->sum('total'),
                    2,
                    '.',
                    ''
                ),
            ],
            'ordersByStatus' => $ordersByStatus,
            'recentOrders' => $recentOrders,
        ]);
    }
}
