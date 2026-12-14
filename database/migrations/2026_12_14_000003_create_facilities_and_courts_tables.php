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
        Schema::create('facilities', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('slug')->unique();
            $table->string('icon', 50)->default('sparkles');
            $table->string('description')->nullable();
            $table->timestamps();
        });

        Schema::create('courts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('venue_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug');
            $table->string('surface_type', 60)->default('BWF Pro Mat');
            $table->boolean('is_indoor')->default(true);
            $table->unsignedInteger('hourly_rate_cents');
            $table->text('description')->nullable();
            $table->text('rules')->nullable();
            $table->string('status', 20)->default('active')->index(); // active, maintenance, inactive
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['venue_id', 'slug']);
        });

        Schema::create('court_facility', function (Blueprint $table) {
            $table->foreignId('court_id')->constrained()->cascadeOnDelete();
            $table->foreignId('facility_id')->constrained()->cascadeOnDelete();

            $table->primary(['court_id', 'facility_id']);
        });

        Schema::create('court_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('court_id')->constrained()->cascadeOnDelete();
            $table->string('url');
            $table->string('caption')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_primary')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('court_photos');
        Schema::dropIfExists('court_facility');
        Schema::dropIfExists('courts');
        Schema::dropIfExists('facilities');
    }
};
