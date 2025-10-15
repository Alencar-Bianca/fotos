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
        Schema::create('photographer_balances', function (Blueprint $table) {
            $table->id();
            $table->decimal('total_geral', 10, 2)->default(0)->comment('Total acumulado histórico (não decresce)');
            $table->foreignId('photographer_id')->constrained()->onDelete('cascade');
            $table->decimal('total_acumulado', 10, 2)->default(0)->comment('tudo que já entrou');
            $table->decimal('valor_liberado', 10, 2)->default(0)->comment('pode ser sacado');
            $table->decimal('valor_retenido', 10, 2)->default(0)->comment('aguardando liberação');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('photographer_balances');
    }
};
