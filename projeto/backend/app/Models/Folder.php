<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Folder extends Model
{
    protected $fillable = ['name', 'path', 'photographer_id', 'folderable_id',  'folderable_type'];


    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }

    public function photos(): HasMany {
        return $this->hasMany(Photo::class);
    }

    public function folderable(): MorphTo {
        return $this->morphTo();
    }


    public static function getAllFolderPhotographer($id) {
        return self::with('folderable')->where('photographer_id', $id)->get();
    }


    public static function getAlbumByPhotographer($id) {
        return self::with('folderable')->where('folderable_type', Album::class)->withCount('photos')->where('folderable_id', $id)->get();
    }

    public static function getEventByPhotographer($id) {
        return self::with('folderable')->where('folderable_type', Event::class)->withCount('photos')->where('folderable_id', $id)->get();
    }

    public static function getOneFolderAlbumByPhotographerId($id, $photographerId) {
        return self::with(['folderable', 'photos'])->where('id', $id)->where('photographer_id', $photographerId)->where('folderable_type', Album::class)->withCount('photos')->first();
    }

    public static function getOneFolderEventPhotographerId($id, $photographerId) {
        return self::with(['folderable', 'photos'])->where('id', $id)->where('photographer_id', $photographerId)->where('folderable_type', Event::class)->withCount('photos')->first();
    }

     public static function getOneFolderAlbum($id) {
        return self::with(['folderable', 'photos'])->where('id', $id)->where('folderable_type', Album::class)->withCount('photos')->first();
    }

    public static function getOneFolderEvent($id) {
        return self::with(['folderable', 'photos'])->where('id', $id)->where('folderable_type', Event::class)->withCount('photos')->first();
    }
}
