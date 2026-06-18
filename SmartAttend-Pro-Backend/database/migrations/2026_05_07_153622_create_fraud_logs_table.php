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
    Schema::create('fraud_logs', function (Blueprint $table) {

        $table->id();

        $table->foreignId('student_id')
              ->constrained('users')
              ->onDelete('cascade');

        $table->foreignId('class_session_id')
              ->constrained()
              ->onDelete('cascade');

        $table->text('reason');

        $table->integer('risk_score');

        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fraud_logs');
    }
};
