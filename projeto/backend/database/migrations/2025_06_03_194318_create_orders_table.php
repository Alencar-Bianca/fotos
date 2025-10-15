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
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->index();
            $table->string('name');
            $table->string('surname');
            $table->string('email');
            $table->string('phone');
            $table->decimal('total_amount', 10, 2);
            $table->enum('payment_method', ['pix', 'credit_card']);
            $table->enum('status', ['pending', 'paid', 'failed'])->default('pending');
            $table->text('pix_payload')->nullable();
            $table->text('pix_qr_code_base64')->nullable();
            $table->dateTime('pix_expiration')->nullable();
            $table->json('payment_data')->nullable();
            $table->string('transaction_id')->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->timestamps();
            $table->index('created_at');
        });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
