<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClassSession;
use App\Models\User;
use App\Models\Attendance;

class DashboardController extends Controller
{

    public function stats()
    {

        $totalSessions = ClassSession::count();


        $activeSessions = ClassSession::where(
            'is_active',
            true
        )->count();


        $totalStudents = User::where(
            'role',
            'student'
        )->count();



        $totalAttendance = Attendance::count();


        $attendanceRate = 0;


        if($totalStudents > 0 && $totalSessions > 0)
        {

            $attendanceRate =
            round(
                ($totalAttendance /
                ($totalStudents * $totalSessions))
                * 100
            );

        }



        return response()->json([

            "total_sessions" => $totalSessions,

            "active_sessions" => $activeSessions,

            "total_students" => $totalStudents,

            "attendance_rate" => $attendanceRate

        ]);

    }

}