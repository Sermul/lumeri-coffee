<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Single Origin Beans',
                'slug' => 'single-origin-beans',
                'description' => 'Traceable micro-lot Arabica beans roasted to highlight terroir, florals, and bright acidity.',
            ],
            [
                'name' => 'Espresso Blends',
                'slug' => 'espresso-blends',
                'description' => 'Balanced, syrupy blends crafted for rich crema, dark chocolate notes, and velvety milk drinks.',
            ],
            [
                'name' => 'Cold Brew & RTD',
                'slug' => 'cold-brew-rtd',
                'description' => 'Slow-steeped 18-hour cold brew concentrates and ready-to-drink specialty bottles.',
            ],
            [
                'name' => 'Brewing Gear',
                'slug' => 'brewing-gear',
                'description' => 'Precision pour-over drippers, kettles, and minimalist vessels for home baristas.',
            ],
        ];

        foreach ($categories as $category) {
            Category::query()->updateOrCreate(
                ['slug' => $category['slug']],
                $category,
            );
        }
    }
}
