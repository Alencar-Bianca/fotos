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
        Schema::create('albums', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->tinyInteger('category');
            $table->dateTime('date_local');
            $table->time('initial_time');
            $table->time('final_time');
            $table->string('local_address');
            $table->string('address');
            $table->string('number');
            $table->string('neighbor');
            $table->string('city');
            $table->string('uf');
            $table->text('description');
            $table->string('cover')->nullable();
            $table->enum('status', [1, 2, 3])->default(1)->comment('1 = Público, 2 = Privado, 3 = Não listado');
            $table->string(column: 'password')->nullable();
            $table->decimal('price', 10, 2)->default(0.00)->nullable();
            $table->boolean('multiple_discounts')->default(false);
            $table->foreignId('owner_photographer_id')->constrained('photographers')->onDelete('cascade');
            $table->foreignId('event_id')->nullable()->constrained()->onDelete('set null');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('albums');
    }
};
