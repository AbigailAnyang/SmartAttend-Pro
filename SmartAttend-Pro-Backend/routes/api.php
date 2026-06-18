<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\EnrollmentController;
use App\Http\Controllers\Api\ClassSessionController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AttendanceReportController;
use App\Http\Controllers\Api\StudentAttendanceController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\FraudDetectionController;

//AUTH ROUTES

Route::post('/register', [AuthController::class, 'register']);

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

     Route::post('/courses', [CourseController::class, 'store']);

    Route::get('/courses', [CourseController::class, 'index']);

    Route::post('/enroll', [EnrollmentController::class, 'store']);

    Route::get('/enrollments', [EnrollmentController::class, 'index']);

    Route::post(
    '/sessions/start',
    [ClassSessionController::class, 'startSession']
);

Route::put(
    '/sessions/{id}/end',
    [ClassSessionController::class, 'endSession']
);

Route::get(
    '/sessions/active',
    [ClassSessionController::class, 'activeSessions']
);

Route::get(
    '/sessions/{id}/qr',
    [ClassSessionController::class, 'generateQr']
);

Route::post(
    '/attendance/mark',
    [AttendanceController::class, 'markAttendance']
);

Route::get(
    '/sessions/{id}/attendance',
    [AttendanceReportController::class, 'index']
);

Route::get(
    '/my-attendance',
    [StudentAttendanceController::class,'index']
);

Route::get(
    '/analytics/session/{id}',
    [AnalyticsController::class,'sessionAnalytics']
);

Route::get(
    '/fraud/session/{id}',
    [FraudDetectionController::class, 'detectFraud']
);

Route::get(
    '/dashboard/stats',
    [DashboardController::class, 'stats']
);

});





