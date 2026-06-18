<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Course;

use Illuminate\Support\Facades\Validator;

class CourseController extends Controller
{

    public function store(Request $request)
    {
        if (!auth()->user()->isLecturer()) {

        return response()->json([
          'message' => 'Only lecturers can create courses'
       ], 403);

      }

        $validator = Validator::make($request->all(), [

            'course_name' => 'required|string|max:255',

            'course_code' => 'required|string|unique:courses',

            'lecturer_id' => 'required|exists:users,id'

        ]);

        if ($validator->fails()) {

            return response()->json([
                'errors' => $validator->errors()
            ], 422);
        }

        $course = Course::create([

            'course_name' => $request->course_name,

            'course_code' => $request->course_code,

            'lecturer_id' => $request->lecturer_id

        ]);

        return response()->json([

            'message' => 'Course created successfully',

            'course' => $course

        ], 201);
    }


    public function index()
{
    $courses = Course::with('lecturer')->get();

    return response()->json([
        'courses' => $courses
    ]);
}
}