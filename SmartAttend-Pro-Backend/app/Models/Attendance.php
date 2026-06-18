<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Attendance extends Model
{
    use HasFactory;
protected $fillable = [

    'student_id',

    'class_session_id',

    'check_in_time',

    'device_info',

    'latitude',

    'longitude',

    'status'
];

    protected $casts = [

        'check_in_time' => 'datetime'

    ];

    public function student()
    {
        return $this->belongsTo(
            User::class,
            'student_id'
        );
    }

    public function session()
{
    return $this->belongsTo(
        ClassSession::class,
        'class_session_id'
    );
}
}