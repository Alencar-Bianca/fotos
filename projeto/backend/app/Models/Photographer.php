<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Arr;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Photographer extends Model
{
    protected $fillable = ['about', 'state', 'city', 'rating', 'cover', 'marca_dagua_public_id', 'user_id'];


    public function user(): BelongsTo  {
        return $this->belongsTo(User::class);
    }

    public function followers(): hasMany {
        return $this->hasMany(User::class, 'followers')->withTimestamps();
    }

    public function event(): HasOne {
        return $this->hasOne(Event::class);
    }
    public function events(): HasMany {
        return $this->hasMany(Event::class);
    }

    public function albums(): hasMany {
        return $this->hasMany(Album::class)->withTimestamps();
    }

    public function photos(): hasMany {
        return $this->hasMany(Photo::class);
    }

    public function recentActivities(): HasMany {
        return $this->hasMany(RecentActivityPhotographer::class);
    }

    public function withdrawalRequests(): HasMany {
        return $this->hasMany(WithdrawalRequest::class);
    }

    public function socialLinks(): HasMany {
        return $this->hasMany(SocialLink::class);
    }

    public function photoLikes(): HasManyThrough {
        return $this->hasManyThrough(PhotoLike::class, Photo::class, 'photographer_id', 'photo_id');
    }



    public static function eventPhotographer($id) {
        return self::with('events')->find($id);
    }

    public static function getPhotographer($id) {
        return self::with('user')->whereHas('user', function($q) {
                $q->notAdmins();
            })->find($id);
    }
    public static function getPhotographers() {
        return self::with('user')->whereHas('user', function($q) {
                $q->notAdmins();
            })->get();
    }

    public static function getPhotographersFilter($search = null) {
        $query = self::with(['user' => function($query) {
            $query->select('id', 'name', 'email', 'perfile_picture');
        }])->whereHas('user', function($q) {
                $q->notAdmins();
            });

        if ($search) {
            $query->whereHas('user', function($userQuery) use ($search) {
                $userQuery->where('name', 'LIKE', '%' . $search . '%');
            })
            ->orWhere('city', 'LIKE', '%' . $search . '%')
            ->orWhere('state', 'LIKE', '%' . $search . '%');
        }

        return $query->orderBy('rating', 'desc')
                     ->orderBy('created_at', 'desc')
                     ->get();
    }

    public static function onePhotographer($id) {
        return self::with(['user', 'socialLinks'])->withCount('photoLikes')->whereHas('user', function($q) {
                $q->notAdmins();
            })->where('user_id', $id)->first();

    }

    public static function onePhotographerById($id) {
        return self::with(['user', 'socialLinks'])->withCount(['photos as total_likes' => function ($query) {
            $query->withCount('likes');
        }])->whereHas('user', function($q) {
                $q->notAdmins();
            })->where('id', $id)->first();
    }

   public function syncSocialLinks(array|string|null $links): void {
        if (is_string($links)) {
            $links = json_decode($links, true);
        }

        if (!is_array($links)) {
            return;
        }

        $platformsInRequest = [];

        foreach ($links as $link) {
            if (!Arr::has($link, ['platform', 'url'])) {
                continue;
            }

            SocialLink::updateOrCreate(
                [
                    'photographer_id' => $this->id,
                    'platform' => $link['platform'],
                ],
                [
                    'url' => $link['url'],
                ]
            );

            $platformsInRequest[] = $link['platform'];
        }

        SocialLink::where('photographer_id', $this->id)
            ->whereNotIn('platform', $platformsInRequest)
            ->delete();
    }

}
