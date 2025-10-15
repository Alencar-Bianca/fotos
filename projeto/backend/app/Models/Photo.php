<?php

namespace App\Models;

use \App\Services\CloudinaryPhotoService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Intervention\Image\Facades\Image;

class Photo extends Model
{
    protected $fillable = ['public_id', 'file_path', 'title', 'description', 'price', 'photographer_id', 'photoable_id', 'photoable_type' , 'folder_id', 'width', 'height', 'size', 'original_url', 'preview_url', 'original_public_id', 'preview_public_id'];


    public function album(): BelongsTo {
        return $this->belongsTo(Album::class);
    }
    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }
    public function folder(): BelongsTo {
        return $this->belongsTo(Folder::class);
    }

    public function comments(): HasMany {
        return $this->hasMany(PhotoComment::class);
    }

    public function likes(): HasMany {
        return $this->hasMany(PhotoLike::class);
    }

    public function photoable(): MorphTo {
        return $this->morphTo();
    }


    public static function getAllPhotos() {
        return self::with(['album', 'photographer.user', 'comments.user', 'likes'])->get();
    }

    public static function getBestPhotos() {
        return self::with(['album', 'photographer.user', 'comments.user', 'likes'])
            ->withCount(['likes', 'comments'])->orderByDesc('likes_count')->orderByDesc('comments_count')->take(10)->get();
    }

    public static function getPhotoById($id) {
        return self::with(['album', 'photographer.user', 'comments.user', 'likes'])->withCount(['likes', 'comments'])->findOrFail($id);
    }

    public static function getPhotosByAlbumId($id) {
        return self::with(['album', 'photographer.user', 'comments.user', 'likes'])
            ->withCount(['likes', 'comments'])->where('photoable_id', $id)->get();
    }

    public static function getPhotosByIds($ids) {
        return self::whereIn('id', $ids)->get();
    }


    public static function createFromUpload(UploadedFile $file, array $data): self {
        $imageInfo = getimagesize($file->getRealPath());

        $width = $imageInfo[0] ?? null;
        $height = $imageInfo[1] ?? null;
        $size = $file->getSize();

        $photographerId = $data['photographer_id'];
        $photographer = Photographer::findOrFail($photographerId);
        $marcaDaguaPublicId = $photographer->marca_dagua_public_id ?? 'default_marcadagua';

        $publicId = 'p_' . Str::random(10);
        $cloudinaryService = new CloudinaryPhotoService;
        $upload = $cloudinaryService->uploadWithPreview($file, $publicId, $marcaDaguaPublicId);

        $album = Album::find($data['photoable_id']);


        return self::create([
            'public_id' => $publicId,
            'file_path' => $upload['preview_url'],
            'preview_url' => $upload['preview_url'],
            'original_url' => $upload['original_url'],
            'preview_public_id' => $upload['preview_public_id'],
            'original_public_id' => $upload['original_public_id'],
            'title' => $data['title'] ?? null,
            'description' => $data['description'] ?? null,
            'price' => $data['price'] ?? 0,
            'photographer_id' => $data['photographer_id'],
            'photoable_id' => $data['photoable_id'],
            'photoable_type' => $data['photoable_type'],
            'folder_id' => $data['folder_id'] ?? null,
            'width' => $width,
            'height' => $height,
            'size' => $size,
        ]);

    }







}
