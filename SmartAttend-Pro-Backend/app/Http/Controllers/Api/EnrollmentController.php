<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Enrollment;
use Illuminate\Support\Facades\Validator;

class EnrollmentController extends Controller
{

    public function store(Request $request)
    {

        $validator = Validator::make($request->all(), [

            'student_id' => 'required|exists:users,id',

            'course_id' => 'required|exists:courses,id',

        ]);

        if ($validator->fails()) {

            return response()->json([
                'errors' => $validator->errors()
            ], 422);
        }

        // prevent duplicate enrollment
        $exists = Enrollment::where('student_id', $request->student_id)
            ->where('course_id', $request->course_id)
            ->first();

        if ($exists) {

            return response()->json([
                'message' => 'Student already enrolled in this course'
            ], 409);
        }

        $enrollment = Enrollment::create([
            'student_id' => $request->student_id,
            'course_id' => $request->course_id
        ]);

        return response()->json([
            'message' => 'Enrollment successful',
            'enrollment' => $enrollment
        ], 201);
    }
    
    public function index()
{
    $enrollments = Enrollment::with(['student', 'course'])->get();

    return response()->json([
        'enrollments' => $enrollments
    ]);
}
}