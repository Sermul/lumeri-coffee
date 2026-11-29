<?php

namespace Tests\Feature\Storefront;

use App\Models\Category;
use App\Models\NewsletterSubscriber;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StorefrontTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_view_home_page_with_featured_products_and_categories(): void
    {
        $category = Category::factory()->create(['name' => 'Single Origin']);
        $featured = Product::factory()->featured()->count(2)->create(['category_id' => $category->id]);
        Product::factory()->count(2)->create(['category_id' => $category->id, 'is_featured' => false]);

        $response = $this->get(route('home'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Home', false)
            ->has('featuredProducts', 2)
            ->has('categories', 1)
            ->where('featuredProducts.0.id', $featured->last()->id)
        );
    }

    public function test_shop_page_displays_paginated_products_and_filters_by_category_and_sort(): void
    {
        $beans = Category::factory()->create(['name' => 'Beans', 'slug' => 'beans']);
        $gear = Category::factory()->create(['name' => 'Gear', 'slug' => 'gear']);

        Product::factory()->create(['category_id' => $beans->id, 'name' => 'Cheap Bean', 'price' => 15.00]);
        Product::factory()->create(['category_id' => $beans->id, 'name' => 'Expensive Bean', 'price' => 35.00]);
        Product::factory()->create(['category_id' => $gear->id, 'name' => 'Dripper', 'price' => 25.00]);

        $response = $this->get(route('shop.index', [
            'category' => 'beans',
            'sort' => 'price_asc',
        ]));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Shop/Index', false)
            ->has('products.data', 2)
            ->where('products.data.0.name', 'Cheap Bean')
            ->where('products.data.1.name', 'Expensive Bean')
        );
    }

    public function test_shop_page_supports_pagination(): void
    {
        $category = Category::factory()->create();
        Product::factory()->count(12)->create(['category_id' => $category->id]);

        $this->get(route('shop.index'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page->has('products.data', 9));

        $this->get(route('shop.index', ['page' => 2]))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page->has('products.data', 3));
    }

    public function test_shop_page_search_filters_products(): void
    {
        $category = Category::factory()->create();
        Product::factory()->create(['category_id' => $category->id, 'name' => 'Ethiopia Yirgacheffe']);
        Product::factory()->create(['category_id' => $category->id, 'name' => 'Sumatra Mandheling']);

        $response = $this->get(route('shop.index', ['search' => 'Ethiopia']));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Shop/Index', false)
            ->has('products.data', 1)
            ->where('products.data.0.name', 'Ethiopia Yirgacheffe')
        );
    }

    public function test_product_detail_page_can_be_viewed_by_slug(): void
    {
        $category = Category::factory()->create();
        $product = Product::factory()->create([
            'category_id' => $category->id,
            'slug' => 'ethiopia-yirgacheffe',
        ]);

        $response = $this->get(route('products.show', $product));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Shop/Show', false)
            ->where('product.slug', 'ethiopia-yirgacheffe')
        );
    }

    public function test_missing_product_slug_returns_404(): void
    {
        $this->get('/products/non-existent-coffee-slug')->assertNotFound();
    }

    public function test_about_and_contact_pages_are_accessible(): void
    {
        $this->get(route('about'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page->component('About', false));

        $this->get(route('contact'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page->component('Contact', false));
    }

    public function test_newsletter_accepts_valid_email_and_rejects_duplicate_and_invalid_emails(): void
    {
        $this->from(route('home'))
            ->post(route('newsletter.store'), ['email' => 'reader@lumeri.test'])
            ->assertRedirect(route('home'))
            ->assertSessionHas('success');

        $this->assertDatabaseHas('newsletter_subscribers', [
            'email' => 'reader@lumeri.test',
        ]);

        $this->from(route('home'))
            ->post(route('newsletter.store'), ['email' => 'reader@lumeri.test'])
            ->assertRedirect(route('home'))
            ->assertSessionHasErrors('email');

        $this->from(route('home'))
            ->post(route('newsletter.store'), ['email' => 'invalid-email'])
            ->assertRedirect(route('home'))
            ->assertSessionHasErrors('email');

        $this->assertSame(1, NewsletterSubscriber::query()->count());
    }
}
