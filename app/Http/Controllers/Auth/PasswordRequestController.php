<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\ForgotPasswordRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use App\Models\User;

class PasswordRequestController extends Controller
{
    // Public endpoint from forgot-password page: record a request
    public function store(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email']
        ]);

        ForgotPasswordRequest::create([
            'email' => $validated['email'],
            'status' => 'pending',
        ]);

        return back()->with('status', 'We have recorded your request. An admin will send a reset link.');
    }

    // Admin: list pending requests
    public function index()
    {
        $this->authorizeAdmin();
        return response()->json(ForgotPasswordRequest::orderByDesc('created_at')->get());
    }

    // Admin: send reset link for a request
    public function send(Request $request, ForgotPasswordRequest $forgotPasswordRequest)
    {
        $this->authorizeAdmin();
        $email = $forgotPasswordRequest->email;
        Password::sendResetLink(['email' => $email]);
        $forgotPasswordRequest->update([
            'status' => 'sent',
            'sent_at' => now(),
        ]);
        return response()->json(['message' => 'Reset link sent.']);
    }

    // Admin: set a temporary password and force change on next login
    public function setTemporary(Request $request)
    {
        $this->authorizeAdmin();
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user = User::where('email', $validated['email'])->firstOrFail();
        $user->password = $validated['password']; // hashed by cast
        $user->must_change_password = true;
        $user->save();

        return response()->json(['message' => 'Temporary password set and user will be forced to change it.']);
    }

    private function authorizeAdmin(): void
    {
        $user = auth()->user();
        if (!$user || $user->role !== 'admin') {
            abort(403);
        }
    }
}


