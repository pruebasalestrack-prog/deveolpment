<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller ;
use DB;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
//namespace App\Http\Controllers;



class LoginController extends Controller
{
    /**
     * Login and return an API token (if token system is available) or session.
     */

    public function pruebarequest(Request $request){
        response()->json([
            'mensaje' => 'Funciona correctamente'
        ]);
    }


}