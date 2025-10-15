<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Album extends Model
{
    protected $fillable = ['title', 'category', 'date_local', 'initial_time', 'final_time', 'local_address', 'address', 'number', 'neighbor', 'city', 'password', 'uf', 'description', 'cover', 'status', 'owner_photographer_id', 'event_id', 'price', 'multiple_discounts'];

    protected $casts = [
        'multiple_discounts' => 'boolean',
    ];


    public function event(): BelongsTo {
        return $this->belongsTo(Event::class);
    }

    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class, 'owner_photographer_id');
    }

    public function photographers(): BelongsToMany {
        return $this->belongsToMany(Photographer::class)->withTimestamps();
    }

    public function photoQuantityDiscounts(): HasMany {
        return $this->hasMany(PhotoQuantityDiscount::class);
    }

    public function albumPhotographer(): HasOne {
        return $this->hasOne(AlbumPhotographer::class);
    }

    public function photoDiscounts(): HasMany {
        return $this->hasMany(PhotoQuantityDiscount::class);
    }

    public function folders(): MorphMany {
        return $this->morphMany(Folder::class, 'folderable');
    }

    public function photos(): MorphMany {
        return $this->morphMany(Photo::class, 'photoable');
    }


    public static function createOrUpdate(array $data): self {
        $album = self::updateOrCreate(
            ['id' => $data['id'] ?? null],
            $data
        );

        return $album;
    }

    public static function updatePriceOnly($id, $price, $isDiscount) {
        $album = self::findOrFail($id);
        $album->price = $price;
        $album->multiple_discounts = $isDiscount ? '1' : '0';
        $album->save();
        return $album;
    }


    public static function getSharedAlbumsPhotographer($photographerId) {
        return self::whereHas('photographers', function ($query) use ($photographerId) {
            $query->where('photographer_id', $photographerId);
        })
        ->with(['event', 'photographer.user', 'photos.comments', 'photos.likes'])
        ->orderByDesc('id')
        ->get();
    }


    public static function getAllPublicAlbums() {
        return self::with(['event', 'photographer.user', 'photos.comments', 'photos.likes'])->where('status', 1)->get();
    }
    public static function getAlbumById($id) {
        return self::with(['event' , 'photographer.user', 'photographers', 'photoQuantityDiscounts', 'albumPhotographer',
            'folders' => function ($query) {
                $query->withCount('photos');
            },
            'photos' => function ($query) {
                $query->whereNull('folder_id')
                      ->with(['comments', 'likes']);
            }
        ])->find($id);
    }


     public static function getAlbumByIds($ids) {
        return self::whereIn('id', $ids)->get();
    }

    public static function getAlbumByIdsWithPhotoCount($albumIds) {
        return self::withCount('photos')->whereIn('id', $albumIds)->get();
    }

    public static function getAlbumsPhotographer($id) {
        return self::with(['event', 'photographer.user', 'photos.comments', 'photos.likes'])->where('owner_photographer_id', $id)->orderByDesc('id')->get();
    }

    public static function getPublicAlbumsPhotographer($id) {
        return self::with(['event', 'photographer.user', 'photos.comments', 'photos.likes'])->where('owner_photographer_id', $id)->orderByDesc('id')->where('status', 1)->get();
    }
    public static function searchAlbum($query = null, $city = null, $date = null) {
        $albums = self::query()->where('status', 1);

        if ($query) {
            $albums->where(function ($qBuilder) use ($query) {
                $qBuilder->where('title', 'LIKE', "%{$query}%")
                         ->orWhereHas('photographer.user', function ($q2) use ($query) {
                             $q2->where('name', 'LIKE', "%{$query}%");
                         });
            });
        }

        if ($city) {
            $albums->where('city', 'LIKE', "%{$city}%");
        }

        if ($date) {
            $albums->where('date_local', 'LIKE', "%{$date}%");
        }

        return $albums->with(['event', 'photographer.user', 'photos.comments', 'photos.likes'])->get();
    }

}
