<?php

use Illuminate\Support\Facades\Route;
//use App\Http\Controllers\Api\LoginController;
use App\Http\Controllers\Api\AuthController;
// Route::get('/', function () {
//     return view('welcome');
// });
//Route::get('/csrf-token', function () {
//    return response()->json(['token' => csrf_token()]);
//});

//Route::post('/pruebarequest',[LoginController::class, 'pruebarequest']);

Route::post('/login', [AuthController::class, 'login']); //REQUIERE EMAIL PASSWORD Y FLAG INICIO SESION 
Route::post('/loginv2', [AuthController::class, 'loginv2']); //REQUIERE EMAIL PASSWORD Y FLAG INICIO SESION 

Route::post('/logout', [AuthController::class, 'logout']); //REQUIERE ID Y TOKEN

// En routes/web.php

