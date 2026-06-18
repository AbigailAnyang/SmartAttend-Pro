<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Attendance;
use App\Models\ClassSession;
use Illuminate\Support\Facades\Validator;

class AttendanceController extends Controller
{
    public function markAttendance(Request $request)
    {
        $validator = Validator::make($request->all(), [

            'session_id' => 'required|exists:class_sessions,id',

            'latitude' => 'required|numeric',

            'longitude' => 'required|numeric'

        ]);

        if ($validator->fails()) {

            return response()->json([
                'errors' => $validator->errors()
            ], 422);
        }

        $session = ClassSession::findOrFail(
            $request->session_id
        );

        // Check if session is active
        if (!$session->is_active) {

            return response()->json([
                'message' => 'Session is not active'
            ], 400);
        }

        // Calculate distance between lecturer and student
        $distance = $this->calculateDistance(

            $session->latitude,
            $session->longitude,

            $request->latitude,
            $request->longitude
        );

        // Reject if student is too far away
        if ($distance > 50) {

            return response()->json([

                'message' => 'You are too far from the class location',

                'distance_meters' => round($distance, 2)

            ], 400);
        }

        // Check if attendance already exists
        $alreadyMarked = Attendance::where(
            'student_id',
            auth()->id()
        )
        ->where(
            'class_session_id',
            $session->id
        )
        ->exists();

        if ($alreadyMarked) {

            return response()->json([
                'message' => 'Attendance already marked'
            ], 400);
        }

        // Save attendance
        $attendance = Attendance::create([

            'student_id' => auth()->id(),

            'class_session_id' => $session->id,

            'check_in_time' => now(),

            'device_info' => $request->userAgent(),

            'latitude' => $request->latitude,

            'longitude' => $request->longitude,

            'status' => 'present'

        ]);

        return response()->json([

            'message' => 'Attendance marked successfully',

            'distance_from_class' => round($distance, 2) . ' meters',

            'attendance' => $attendance

        ], 201);
    }

    /**
     * Calculate distance between two coordinates
     * using the Haversine Formula
     */
    private function calculateDistance(
        $lat1,
        $lon1,
        $lat2,
        $lon2
    ) {

        $earthRadius = 6371000;

        $dLat = deg2rad($lat2 - $lat1);

        $dLon = deg2rad($lon2 - $lon1);

        $a =
            sin($dLat / 2) *
            sin($dLat / 2)
            +
            cos(deg2rad($lat1))
            *
            cos(deg2rad($lat2))
            *
            sin($dLon / 2)
            *
            sin($dLon / 2);

        $c = 2 * atan2(
            sqrt($a),
            sqrt(1 - $a)
        );

        return $earthRadius * $c;
    }
}