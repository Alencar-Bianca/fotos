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
        Schema::table('withdrawal_requests', function (Blueprint $table) {
            $table->string('transfer_id')->nullable()->after('status');
            $table->enum('transfer_status', ['PENDING','IN_BANK_PROCESSING','BLOCKED','DONE','FAILED','CANCELLED'])->nullable()->after('transfer_id');
            $table->decimal('transfer_fee', 10, 2)->nullable()->after('transfer_status');
            $table->decimal('net_value', 10, 2)->nullable()->after('transfer_fee');
            $table->timestamp('transferred_at')->nullable()->after('net_value');

            $table->index('transfer_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('withdrawal_requests', function (Blueprint $table) {
            $table->dropIndex(['transfer_id']);
            $table->dropColumn(['transfer_id','transfer_status','transfer_fee','net_value','transferred_at']);
        });
    }
};
