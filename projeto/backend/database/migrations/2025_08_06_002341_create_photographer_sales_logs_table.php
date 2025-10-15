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
        Schema::create('photographer_sales_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('photographer_id')->constrained()->onDelete('cascade');
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->enum('entry_type', ['sale', 'commission'])->comment('');
            $table->string('product_description')->comment('Ex: "📸 2 fotos", "💰 comissão evento"');
            $table->string('name_client')->default('Desconhecido')->comment('Nome do usuario que fez a compra');
            $table->enum('product_origin', ['event', 'album'])->nullable()->comment('De onde vem event ou album');
            $table->decimal('amount', 10, 2);
            $table->timestamp('entry_date');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('photographer_sales_logs');
    }
};
