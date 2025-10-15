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
        Schema::create('recent_activity_photographers', function (Blueprint $table) {
            $table->id();
            $table->text('description')->nullable();
            $table->text('img')->nullable();
            $table->boolean('visibility_home')->default(1);
            $table->boolean('approved')->default(0);
            $table->foreignId('photographer_id')->constrained()->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recent_activity_photographers');
    }
};
