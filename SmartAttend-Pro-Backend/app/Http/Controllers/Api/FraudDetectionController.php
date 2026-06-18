<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;

class FraudDetectionController extends Controller
{
    public function detectFraud($id)
    {
        $attendances = Attendance::with('student')
            ->where(
                'class_session_id',
                $id
            )
            ->get();

        $grouped = $attendances->groupBy('device_info');

        $fraudCases = [];

        foreach ($grouped as $device => $records) {

            if ($records->count() > 1) {

                $fraudCases[] = [

                    'device' => $device,

                    'students' => $records->pluck(
                        'student.name'
                    ),

                    'count' => $records->count(),

                    'status' => 'Suspicious'

                ];
            }
        }

        return response()->json([

            'fraud_cases' => $fraudCases

        ]);
    }
}