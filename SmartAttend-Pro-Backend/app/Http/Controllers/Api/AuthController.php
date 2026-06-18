<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\User;

use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{

    public function register(Request $request)
    {

        $validator = Validator::make($request->all(), [

            'name' => 'required|string|max:255',

            'email' => 'required|email|unique:users',

            'password' => 'required|min:6',

            'role' => 'required|in:admin,lecturer,student',

            'matric_number' => 'nullable|string|unique:users'

        ]);

        if ($validator->fails()) {

            return response()->json([
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::create([

            'name' => $request->name,

            'email' => $request->email,

            'password' => Hash::make($request->password),

            'role' => $request->role,

            'matric_number' => $request->matric_number

        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([

            'message' => 'User registered successfully',

            'token' => $token,

            'user' => $user

        ], 201);
    }


    public function login(Request $request)
{

    $validator = Validator::make($request->all(), [

        'email' => 'required|email',

        'password' => 'required'

    ]);

    if ($validator->fails()) {

        return response()->json([
            'errors' => $validator->errors()
        ], 422);
    }

    $user = User::where('email', $request->email)->first();

    if (!$user || !Hash::check($request->password, $user->password)) {

        return response()->json([
            'message' => 'Invalid credentials'
        ], 401);
    }

    $token = $user->createToken('auth_token')->plainTextToken;

    return response()->json([

        'message' => 'Login successful',

        'token' => $token,

        'user' => $user

    ]);
}

public function logout(Request $request)
{

    $request->user()->currentAccessToken()->delete();

    return response()->json([
        'message' => 'Logged out successfully'
    ]);
}
}