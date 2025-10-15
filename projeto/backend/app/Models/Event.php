<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Event extends Model
{
    protected $fillable = ['title', 'cover', 'city', 'state', 'date', 'initial_time', 'final_time', 'number_vacancies', 'participants_count', 'status', 'description', 'category', 'price', 'multiple_discounts', 'my_commission', 'photographer_id'];

    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }

    public function requests(): HasMany {
        return $this->hasMany(EventPhotographerRequest::class);
    }

    public function eventPhotoQuantityDiscount() {
        return $this->hasMany(EventPhotoQuantityDiscount::class);
    }

    public function folders(): MorphMany {
        return $this->morphMany(Folder::class, 'folderable');
    }

    public function photos(): MorphMany {
        return $this->morphMany(Photo::class, 'photoable');
    }

    public function acceptedRequests(): HasMany {
        return $this->hasMany(EventPhotographerRequest::class)->where('status', 'accepted');
    }


    public static function allEvents(): Collection {
        return self::with('photographer')->get();
    }


    public function getCoverUrlAttribute(): string {
        return $this->cover ? asset('storage/' . $this->cover) : '';
    }

    public static function getEventById($id): self {
        return self::with(['photographer.user', 'folders', 'photos', 'eventPhotoQuantityDiscount', 'acceptedRequests.photographer.user',
        'folders' => function ($query) {
            $query->withCount('photos');
        },
        'photos' => function ($query) {
            $query->whereNull('folder_id')
                  ->with(['comments', 'likes']);
        }
        ])->findOrFail($id);
    }

    public static function getEventsByPhotographerId($id): Collection {
        return self::with(['photographer.user', 'folders', 'photos'])
            ->where('photographer_id', $id)->get();
    }

   public static function searchEvents($request): Collection {
        $city = $request->query('city');
        $date = $request->query('date');
        $search = $request->query('search');
        $category = $request->query('category');

        $query = self::with(['photographer.user', 'folders', 'photos']);

        if ($city) {
            $query->where('city', 'like', "%{$city}%");
        }

        if ($date) {
            $query->where('date', 'like', "%{$date}%");
        }

        if ($search) {
            $query->where('title', 'like', "%{$search}%");
        }

        if ($category) {
            $query->whereHas('album', function ($q) use ($category) {
                $q->where('category', 'like', "%{$category}%");
            });
        }

        return $query->get();
    }

    public static function createOrUpdate(array $data): self {
        $album = self::updateOrCreate(
            ['id' => $data['id'] ?? null],
            $data
        );

        return $album;
    }


}
