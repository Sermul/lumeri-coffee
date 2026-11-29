<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    private const ALLOWED_SORTS = [
        'latest',
        'price_asc',
        'price_desc',
        'name_asc',
    ];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search'));
        $categorySlug = trim((string) $request->string('category'));
        $requestedSort = (string) $request->string('sort', 'latest');
        $sort = in_array($requestedSort, self::ALLOWED_SORTS, true) ? $requestedSort : 'latest';

        $query = Product::query()
            ->with('category:id,name,slug');

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhere('description', 'ilike', "%{$search}%");
            });
        }

        if ($categorySlug !== '') {
            $query->whereHas('category', function ($q) use ($categorySlug): void {
                $q->where('slug', $categorySlug);
            });
        }

        match ($sort) {
            'price_asc' => $query->orderBy('price', 'asc')->orderBy('id', 'desc'),
            'price_desc' => $query->orderBy('price', 'desc')->orderBy('id', 'desc'),
            'name_asc' => $query->orderBy('name', 'asc'),
            default => $query->latest('id'),
        };

        $products = $query->paginate(9)->withQueryString();

        $categories = Category::query()
            ->withCount('products')
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Shop/Index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'category' => $categorySlug,
                'sort' => $sort,
            ],
        ]);
    }

    public function show(Product $product): Response
    {
        $product->load('category:id,name,slug,description');

        $relatedProducts = Product::query()
            ->with('category:id,name,slug')
            ->where('category_id', $product->category_id)
            ->whereKeyNot($product->id)
            ->latest('id')
            ->take(4)
            ->get();

        return Inertia::render('Shop/Show', [
            'product' => $product,
            'relatedProducts' => $relatedProducts,
        ]);
    }
}
