<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ArticleController;

Route::get('/health', function () {
    return ['status' => 'ok'];
});

Route::apiResource('articles', ArticleController::class);
