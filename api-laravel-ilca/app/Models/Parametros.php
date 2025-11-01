<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Parametros extends Model
{
    use SoftDeletes;

    protected $table = 'parametros';
    protected $primaryKey = 'id';
    protected $fillable = ['grupo', 'clave', 'valor', 'descripcion'];

    protected $dates = ['deleted_at'];

    protected $softDelete = true;

    //protected $dateFormat = 'Y M j h:i:s';

    // 	public function getDateFormat() {
    //     return getFormatDate();
    // }
}
