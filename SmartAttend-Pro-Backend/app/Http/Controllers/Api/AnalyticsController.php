<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\ClassSession;
use App\Models\Enrollment;

class AnalyticsController extends Controller
{
    public function sessionAnalytics($id)
    {
        $session = ClassSession::with('course')
            ->findOrFail($id);

        $present = Attendance::where(
            'class_session_id',
            $id
        )->count();

        $totalStudents = Enrollment::where(
            'course_id',
            $session->course_id
        )->count();

        $absent = $totalStudents - $present;

        $attendanceRate = 0;
          $attendees = Attendance::with('student')
    ->where(
        'class_session_id',
        $id
    )
    ->get()
    ->map(function ($attendance) {

        return [

            'name' => $attendance->student->name,

            'email' => $attendance->student->email,

            'matric_number' => $attendance->student->matric_number,

            'status' => $attendance->status,

            'check_in_time' => $attendance->check_in_time

        ];

    });

        if ($totalStudents > 0) {

            $attendanceRate = round(
                ($present / $totalStudents) * 100,
                2
            );

        }

        return response()->json([

    'course' => $session->course->title,

    'session_code' => $session->session_code,

    'total_students' => $totalStudents,

    'present' => $present,

    'absent' => $absent,

    'attendance_rate' => $attendanceRate,

    'attendees' => $attendees

]);
    }
}