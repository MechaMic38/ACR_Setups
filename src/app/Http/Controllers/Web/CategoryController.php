<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function adminIndex(Request $request): Response
    {
        $data = $request->validate([
            'page' => 'integer|min:1',
        ]);

        return Inertia::render('admin/category-index', $data);
    }
}
