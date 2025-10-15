<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;


class TemporaryPhotos extends Model
{
    protected $fillable = ['file_path', 'title', 'description', 'price', 'public_id', 'width', 'height', 'size', 'original_url', 'preview_url', 'original_public_id', 'preview_public_id', 'photographer_id', 'photoable_id', 'photoable_type' , 'folder_id'];


    public function photoable(): MorphTo {
        return $this->morphTo();
    }
    public function folder(): BelongsTo  {
        return $this->belongsTo(Folder::class);
    }

    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }


    public static function createFromUploadTemporary(UploadedFile $file, array $data): self {
        $imageInfo = getimagesize($file->getRealPath());
        $width = $imageInfo[0] ?? null;
        $height = $imageInfo[1] ?? null;
        $size = $file->getSize();

        $photographerId = $data['photographer_id'];

        $extension = $file->getClientOriginalExtension();
        $now = now();
        $formattedName = $photographerId . '_' . $now->format('Ymd_His') . '_' . uniqid() . '.' . $extension;


        $tempPath = $file->storeAs('temp', $formattedName);
        $absolutePath = storage_path('app/' . $tempPath);
        $fileNameOnly = pathinfo($absolutePath, PATHINFO_BASENAME);

        return self::create([
            'public_id' => 'p_' . Str::random(10),
            'file_path' => $fileNameOnly,
            'preview_url' => $fileNameOnly,
            'original_url' => $fileNameOnly,
            'preview_public_id' => null,
            'original_public_id' => null,
            'title' => $data['title'] ?? null,
            'description' => $data['description'] ?? null,
            'price' => $data['price'] ?? null,
            'photographer_id' => $photographerId,
            'photoable_id' => $data['photoable_id'],
            'photoable_type' => $data['photoable_type'],
            'folder_id' => $data['folder_id'] ?? null,
            'width' => $width,
            'height' => $height,
            'size' => $size,
        ]);
    }


}
