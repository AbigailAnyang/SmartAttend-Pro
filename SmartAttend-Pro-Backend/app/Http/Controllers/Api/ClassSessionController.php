<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ClassSession;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Validator;
use Endroid\QrCode\Builder\Builder;
use Endroid\QrCode\Writer\PngWriter;


class ClassSessionController extends Controller
{
    public function startSession(Request $request)
    {
        if (!auth()->user()->isLecturer()) {

        return response()->json([
          'message' => 'Only lecturers can start sessions'
        ], 403);

      }
        $validator = Validator::make($request->all(), [

            'course_id' => 'required|exists:courses,id',

            'latitude' => 'required|numeric',

            'longitude' => 'required|numeric'

        ]);

        if ($validator->fails()) {

            return response()->json([
                'errors' => $validator->errors()
            ], 422);
        }

        $session = ClassSession::create([

            'course_id' => $request->course_id,

            'lecturer_id' => auth()->id(),

            'session_code' => 'ATT-' . strtoupper(Str::random(6)),

            'start_time' => now(),

            'latitude' => $request->latitude,

            'longitude' => $request->longitude,

            'is_active' => true

        ]);

        return response()->json([

            'message' => 'Session started successfully',

            'session' => $session

        ], 201);
    }

    public function endSession($id)
{
    if (!auth()->user()->isLecturer()) {

    return response()->json([
        'message' => 'Only lecturers can end sessions'
    ], 403);

}
    $session = ClassSession::findOrFail($id);

    $session->update([

        'is_active' => false,

        'end_time' => now()

    ]);

    return response()->json([

        'message' => 'Session ended successfully'

    ]);
}

public function activeSessions()
{
    $sessions = ClassSession::with([
        'course',
        'lecturer'
    ])
    ->where('is_active', true)
    ->get();

    return response()->json([
        'sessions' => $sessions
    ]);
}

// public function generateQr($id)
// {
//     $session = ClassSession::findOrFail($id);

//     if (!$session->is_active) {

//         return response()->json([
//             'message' => 'Session is not active'
//         ], 400);
//     }

//     $qrData = json_encode([
//         'session_id' => $session->id,
//         'session_code' => $session->session_code
//     ]);

//     $result = Builder::create()
//         ->writer(new PngWriter())
//         ->data($qrData)
//         ->size(300)
//         ->build();

//     return response()->json([
//         'session_id' => $session->id,
//         'session_code' => $session->session_code,
//         'qr_code' => base64_encode($result->getString())
//     ]);
// }
public function generateQr($id)
{
    try {

        $session = ClassSession::findOrFail($id);

        if (!$session->is_active) {

            return response()->json([
                'message' => 'Session is not active'
            ], 400);
        }

        $qrData = json_encode([
            'session_id' => $session->id,
            'session_code' => $session->session_code
        ]);

        $builder = new Builder();

        $result = $builder->build(
            writer: new PngWriter(),
            data: $qrData,
            size: 300
        );

        return response()->json([
            'session_id' => $session->id,
            'session_code' => $session->session_code,
            'qr_code' => base64_encode($result->getString())
        ]);

    } catch (\Throwable $e) {

        return response()->json([
            'error' => $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine()
        ], 500);

    }
}


}