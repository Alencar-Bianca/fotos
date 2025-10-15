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
        Schema::create('temporary_photos', function (Blueprint $table) {
            $table->id();
            $table->string('file_path');
            $table->string('title')->nullable();
            $table->text('description')->nullable();
            $table->decimal('price', 10, 2)->nullable();
            $table->string('public_id')->unique();
            $table->integer('width')->nullable();
            $table->integer('height')->nullable();
            $table->integer('size')->nullable();
            $table->string('original_url')->nullable();
            $table->string('preview_url')->nullable();
            $table->string('original_public_id')->nullable();
            $table->string('preview_public_id')->nullable();
            $table->foreignId('photographer_id')->constrained()->onDelete('cascade')->comment('quem fez o upload');
            $table->morphs('photoable');
            $table->foreignId('folder_id')->nullable()->constrained()->onDelete('set null');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('temporary_photos');
    }
};
