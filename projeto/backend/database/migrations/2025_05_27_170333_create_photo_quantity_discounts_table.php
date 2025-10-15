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
        Schema::create('photo_quantity_discounts', function (Blueprint $table) {
            $table->id();

            $table->unsignedInteger('min_quantity')->nullable();
            $table->integer('discount_percent')->nullable();
            $table->foreignId('album_id')->constrained()->onDelete('cascade');
            $table->timestamps();

             $table->unique(['album_id', 'min_quantity']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('photo_quantity_discounts');
    }
};
