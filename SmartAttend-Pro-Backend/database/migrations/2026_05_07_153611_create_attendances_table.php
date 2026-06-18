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
   Schema::create('attendances', function (Blueprint $table) {

    $table->id();

    $table->foreignId('class_session_id')
          ->constrained('class_sessions')
          ->onDelete('cascade');

    $table->foreignId('student_id')
          ->constrained('users')
          ->onDelete('cascade');

    $table->timestamp('check_in_time');

    $table->string('device_info')->nullable();

    $table->decimal('latitude', 10, 7)->nullable();

    $table->decimal('longitude', 10, 7)->nullable();

    $table->enum('status', [
        'present',
        'suspicious'
    ])->default('present');

    $table->timestamps();
});
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};
