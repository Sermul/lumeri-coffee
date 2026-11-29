<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $categories = Category::query()->pluck('id', 'slug');

        $products = [
            [
                'category_slug' => 'single-origin-beans',
                'name' => 'Ethiopia Yirgacheffe Kochere',
                'slug' => 'ethiopia-yirgacheffe-kochere',
                'description' => 'Washed heirloom lot from 2,050m elevation with jasmine blossom, bergamot, and white peach clarity.',
                'price' => 185000.00,
                'stock' => 45,
                'image' => 'products/ethiopia-yirgacheffe-kochere.jpg',
                'is_featured' => true,
            ],
            [
                'category_slug' => 'single-origin-beans',
                'name' => 'Aceh Gayo Pantan Musara',
                'slug' => 'aceh-gayo-pantan-musara',
                'description' => 'Honey-processed Indonesian Highland Arabica offering dark cacao, tamarind sweetness, and a clean cedar finish.',
                'price' => 165000.00,
                'stock' => 38,
                'image' => 'products/aceh-gayo-pantan-musara.jpg',
                'is_featured' => true,
            ],
            [
                'category_slug' => 'single-origin-beans',
                'name' => 'Colombia Huila Pink Bourbon',
                'slug' => 'colombia-huila-pink-bourbon',
                'description' => 'Vibrant medium-light roast bursting with blood orange, cane sugar, and silky caramel sweetness.',
                'price' => 210000.00,
                'stock' => 28,
                'image' => 'products/colombia-huila-pink-bourbon.jpg',
                'is_featured' => false,
            ],
            [
                'category_slug' => 'espresso-blends',
                'name' => 'Noir Velvet Espresso',
                'slug' => 'noir-velvet-espresso',
                'description' => 'Our flagship 60% Brazil Cerrado and 40% Sumatra Mandheling blend with roasted hazelnut and 70% dark chocolate body.',
                'price' => 155000.00,
                'stock' => 60,
                'image' => 'products/noir-velvet-espresso.jpg',
                'is_featured' => true,
            ],
            [
                'category_slug' => 'espresso-blends',
                'name' => 'Caramel Crema House Blend',
                'slug' => 'caramel-crema-house-blend',
                'description' => 'Designed for flat whites and cortados; rich burnt sugar, toasted almond, and low-bitterness balance.',
                'price' => 145000.00,
                'stock' => 52,
                'image' => 'products/caramel-crema-house-blend.jpg',
                'is_featured' => false,
            ],
            [
                'category_slug' => 'cold-brew-rtd',
                'name' => 'Kyoto Slow-Drip Reserve (500ml)',
                'slug' => 'kyoto-slow-drip-reserve',
                'description' => 'Cold-extracted drop by drop over 16 hours using single-origin Ethiopian beans for liqueur-like smoothness.',
                'price' => 115000.00,
                'stock' => 30,
                'image' => 'products/kyoto-slow-drip-reserve.jpg',
                'is_featured' => true,
            ],
            [
                'category_slug' => 'cold-brew-rtd',
                'name' => 'Oat Milk Espresso Tonic Pack',
                'slug' => 'oat-milk-espresso-tonic-pack',
                'description' => 'Four-pack of chilled specialty espresso crafted with barista oat blend and natural Madagascar vanilla.',
                'price' => 128000.00,
                'stock' => 24,
                'image' => 'products/oat-milk-espresso-tonic-pack.jpg',
                'is_featured' => false,
            ],
            [
                'category_slug' => 'brewing-gear',
                'name' => 'Matte Espresso Ceramic Dripper',
                'slug' => 'matte-espresso-ceramic-dripper',
                'description' => 'Hand-glazed stoneware V-cone dripper engineered for thermal stability and even pour-over extraction.',
                'price' => 295000.00,
                'stock' => 18,
                'image' => 'products/matte-espresso-ceramic-dripper.jpg',
                'is_featured' => false,
            ],
        ];

        foreach ($products as $item) {
            $categoryId = $categories[$item['category_slug']] ?? null;
            if (! $categoryId) {
                continue;
            }

            Product::query()->updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'category_id' => $categoryId,
                    'name' => $item['name'],
                    'slug' => $item['slug'],
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'stock' => $item['stock'],
                    'image' => $item['image'],
                    'model_3d_path' => null,
                    'is_featured' => $item['is_featured'],
                ],
            );
        }
    }
}
