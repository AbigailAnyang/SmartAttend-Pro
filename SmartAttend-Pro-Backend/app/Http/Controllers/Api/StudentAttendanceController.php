<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;

class StudentAttendanceController extends Controller
{
    public function index()
    {
        $attendance = Attendance::with([
            'session.course'
        ])
        ->where(
            'student_id',
            auth()->id()
        )
        ->get();

        return response()->json([
            'attendance' => $attendance
        ]);
    }
}