<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function adminIndex(Request $request)
    {
        $data = $request->validate([
            'page' => 'integer|min:1',
            'role' => 'string',
        ]);

        return Inertia::render('admin/user-index', $data);
    }
}
