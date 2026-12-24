<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

// Public API Health Check
Route::get('/health', function () {
    return response()->json([
        'status' => 'success',
        'message' => 'Laravel API is working',
    ]);
});

// Get Users from MySQL Database
Route::get('/users', function () {
    return response()->json([
        'status' => 'success',
        'data' => User::select('id', 'name', 'email')
            ->limit(10)
            ->get()
    ]);
});

// Create a New User
Route::post('/users', function (Request $request) {

    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|email|unique:users,email',
        'password' => 'required|string|min:8',
    ]);

    $user = User::create([
        'name' => $validated['name'],
        'email' => $validated['email'],
        'password' => Hash::make($validated['password']),
    ]);

    return response()->json([
        'status' => 'success',
        'message' => 'User created successfully',
        'data' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
        ],
    ], 201);
});

// Update Existing User
Route::put('/users/{id}', function (Request $request, $id) {

    $user = User::findOrFail($id);

    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|email|unique:users,email,' . $user->id,
    ]);

    $user->update([
        'name' => $validated['name'],
        'email' => $validated['email'],
    ]);

    return response()->json([
        'status' => 'success',
        'message' => 'User updated successfully',
        'data' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
        ],
    ]);
});

// Delete Existing User
Route::delete('/users/{id}', function ($id) {

    $user = User::findOrFail($id);

    $user->delete();

    return response()->json([
        'status' => 'success',
        'message' => 'User deleted successfully',
    ]);
});

// Protected User API
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
