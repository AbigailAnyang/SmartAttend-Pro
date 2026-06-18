<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Attendance;

class AttendanceReportController extends Controller
{
    public function index($id)
    {
        $attendance = Attendance::with([

            'student',

            'session'

        ])
        ->where(
            'class_session_id',
            $id
        )
        ->get();

        return response()->json([

            'attendance' => $attendance

        ]);
    }
}