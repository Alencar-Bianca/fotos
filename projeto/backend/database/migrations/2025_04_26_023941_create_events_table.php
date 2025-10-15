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
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description');
            $table->tinyInteger('category');
            $table->string('cover')->nullable();
            $table->string('city');
            $table->string('state');
            $table->date('date');
            $table->time('initial_time');
            $table->time('final_time');
            $table->integer('number_vacancies');
            $table->unsignedInteger('participants_count')->default(0);
            $table->enum('status', ['open', 'full', 'closed'])->default('open');
            $table->decimal('price', 10, 2)->default(0.00)->nullable();
            $table->enum('multiple_discounts', ['0', '1'])->default('0');
            $table->integer('my_commission')->nullable();
            $table->foreignId('photographer_id')->constrained()->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
