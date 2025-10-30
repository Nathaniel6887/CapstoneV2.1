<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ForgotPasswordRequest extends Model
{
    protected $fillable = [
        'email',
        'status',
        'sent_at',
    ];
}


