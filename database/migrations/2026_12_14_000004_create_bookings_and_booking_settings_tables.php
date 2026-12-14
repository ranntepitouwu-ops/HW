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
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 24)->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('court_id')->constrained()->cascadeOnDelete();
            $table->date('booking_date');
            $table->string('start_time', 5);
            $table->string('end_time', 5);
            $table->unsignedSmallInteger('duration_minutes')->default(60);
            $table->unsignedInteger('hourly_rate_cents');
            $table->unsignedInteger('total_price_cents');
            $table->string('status', 20)->default('confirmed')->index(); // pending, confirmed, cancelled, completed
            $table->text('notes')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->foreignId('cancelled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['court_id', 'booking_date', 'status']);
            $table->index(['user_id', 'booking_date']);
        });

        Schema::create('booking_settings', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('slot_duration_minutes')->default(60);
            $table->unsignedSmallInteger('min_advance_hours')->default(1);
            $table->unsignedSmallInteger('max_advance_days')->default(30);
            $table->unsignedSmallInteger('max_bookings_per_day')->default(3);
            $table->unsignedSmallInteger('cancellation_cutoff_hours')->default(12);
            $table->boolean('allow_customer_cancellation')->default(true);
            $table->boolean('auto_confirm_bookings')->default(true);
            $table->string('currency', 3)->default('USD');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('booking_settings');
        Schema::dropIfExists('bookings');
    }
};
