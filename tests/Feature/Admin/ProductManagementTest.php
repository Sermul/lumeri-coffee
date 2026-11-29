<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProductManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_create_update_and_delete_products(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $category = Category::factory()->create();

        // Create
        $this->actingAs($admin)
            ->post(route('admin.products.store'), [
                'category_id' => $category->id,
                'name' => 'Gayo Reserve',
                'slug' => 'gayo-reserve',
                'description' => 'Rich specialty beans from Aceh Gayo.',
                'price' => 28.50,
                'stock' => 25,
                'image' => UploadedFile::fake()->image('gayo.jpg'),
                'is_featured' => true,
            ])
            ->assertRedirect(route('admin.products.index'))
            ->assertSessionHas('success');

        $product = Product::query()->where('slug', 'gayo-reserve')->firstOrFail();
        Storage::disk('public')->assertExists($product->image);

        // Index
        $this->actingAs($admin)
            ->get(route('admin.products.index'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Products/Index', false)
                ->has('products.data', 1)
            );

        // Update
        $oldImage = $product->image;
        $this->actingAs($admin)
            ->put(route('admin.products.update', $product), [
                'category_id' => $category->id,
                'name' => 'Gayo Reserve Updated',
                'slug' => 'gayo-reserve',
                'description' => 'Updated description.',
                'price' => 31.00,
                'stock' => 15,
                'image' => UploadedFile::fake()->image('gayo-v2.jpg'),
                'is_featured' => false,
            ])
            ->assertRedirect(route('admin.products.index'));

        $product->refresh();
        $this->assertSame('Gayo Reserve Updated', $product->name);
        $this->assertSame('31.00', $product->price);
        Storage::disk('public')->assertMissing($oldImage);
        Storage::disk('public')->assertExists($product->image);

        // Delete
        $currentImage = $product->image;
        $this->actingAs($admin)
            ->delete(route('admin.products.destroy', $product))
            ->assertRedirect(route('admin.products.index'));

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
        Storage::disk('public')->assertMissing($currentImage);
    }

    public function test_deleting_product_with_order_history_preserves_order_snapshots(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $product = Product::factory()->create(['name' => 'Snapshot Bean', 'price' => 24.00]);
        $order = Order::factory()->create(['user_id' => $customer->id]);

        $orderItem = OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => 'Snapshot Bean',
            'price' => 24.00,
            'quantity' => 2,
            'subtotal' => 48.00,
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.products.destroy', $product))
            ->assertRedirect(route('admin.products.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
        $this->assertDatabaseHas('order_items', [
            'id' => $orderItem->id,
            'product_id' => null,
            'product_name' => 'Snapshot Bean',
            'price' => '24.00',
        ]);
    }

    public function test_product_validation_rejects_invalid_price_stock_category_and_duplicate_slug(): void
    {
        $admin = User::factory()->admin()->create();
        $category = Category::factory()->create();
        Product::factory()->create(['category_id' => $category->id, 'slug' => 'taken-slug']);

        $this->actingAs($admin)
            ->from(route('admin.products.create'))
            ->post(route('admin.products.store'), [
                'category_id' => 999999,
                'name' => 'Invalid Coffee',
                'slug' => 'taken-slug',
                'description' => 'Desc',
                'price' => -5,
                'stock' => -1,
            ])
            ->assertSessionHasErrors(['category_id', 'slug', 'price', 'stock']);
    }
}
