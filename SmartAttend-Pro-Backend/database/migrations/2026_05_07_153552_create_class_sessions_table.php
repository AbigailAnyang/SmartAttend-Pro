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
    Schema::create('class_sessions', function (Blueprint $table) {

        $table->id();

        $table->foreignId('course_id')
              ->constrained()
              ->onDelete('cascade');

        $table->foreignId('lecturer_id')
              ->constrained('users')
              ->onDelete('cascade');

        $table->string('session_code');

         $table->timestamp('start_time')->nullable();
         $table->timestamp('end_time')->nullable();

        $table->decimal('latitude', 10, 7);
        $table->decimal('longitude', 10, 7);

        $table->boolean('is_active')->default(true);

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('class_sessions');
    }
};
