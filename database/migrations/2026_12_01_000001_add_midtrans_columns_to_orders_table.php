<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('snap_token', 255)->nullable()->after('payment_method');
            $table->string('midtrans_transaction_id', 100)->nullable()->index()->after('snap_token');
            $table->string('midtrans_transaction_status', 40)->nullable()->after('midtrans_transaction_id');
            $table->string('midtrans_payment_type', 40)->nullable()->after('midtrans_transaction_status');
            $table->timestamp('paid_at')->nullable()->after('payment_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropIndex(['midtrans_transaction_id']);
            $table->dropColumn([
                'snap_token',
                'midtrans_transaction_id',
                'midtrans_transaction_status',
                'midtrans_payment_type',
                'paid_at',
            ]);
        });
    }
};
