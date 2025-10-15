<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Enums\UserRolesEnum;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'surname',
        'email',
        'password',
        'role',
        'perfile_picture',
        'status',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    public function scopeNotAdmins($q) {
        return $q->where('role', '!=', UserRolesEnum::ADMIN->value);
    }

    public function scopeOnlyPhotographers($q) {
        return $q->where('role', UserRolesEnum::PHOTOGRAPHER->value);
    }

    public function role(): HasOne {
        return $this->hasOne(UserRole::class, 'user_id');
    }

    public function photographer(): HasOne {
        return $this->hasOne(Photographer::class, 'user_id');
    }

    public function followingPhotographers(): BelongsToMany {
        return $this->belongsToMany(Photographer::class, 'followers')->withTimestamps();
    }

    public static function searchHome(string $term) {
        $tokens = collect(explode(' ', $term))
            ->filter(fn($t) => mb_strlen($t) >= 2)
            ->values();

        if ($tokens->isEmpty()) {
            return collect([]);
        }

        $photographers = Photographer::query()
            ->select(['id', 'city', 'state', 'user_id'])
            ->with(['user:id,name,surname,perfile_picture'])
            ->whereHas('user', function($q) {
                $q->notAdmins();
            })
            ->where(function ($q) use ($tokens) {
                $q->whereHas('user', function ($uq) use ($tokens) {
                    $uq->where(function ($nq) use ($tokens) {
                        foreach ($tokens as $t) {
                            $nq->orWhere('name', 'like', "%{$t}%")
                               ->orWhere('surname', 'like', "%{$t}%");
                        }
                    });
                })
                ->orWhere(function ($cq) use ($tokens) {
                    foreach ($tokens as $t) {
                        $cq->orWhere('city', 'like', "%{$t}%")
                           ->orWhere('state', 'like', "%{$t}%");
                    }
                });
            })
            ->orderByDesc('rating')
            ->limit(8)
            ->get()
            ->map(function ($p) {
                $name = trim(($p->user->name ?? '').' '.($p->user->surname ?? ''));
                return [
                    'type'        => 'photographer',
                    'id'          => $p->id,
                    'user_id'     => $p->user_id,
                    'label'       => "👤 {$name}",
                    'sublabel'    => $p->city && $p->state ? "{$p->city} - {$p->state}" : ($p->city ?? $p->state ?? ''),
                    'navigate_to' => "/sobre/{$p->user_id}",
                ];
            });

        $events = Event::query()
            ->select(['id', 'title', 'city', 'state', 'category'])
            ->where(function ($q) use ($tokens) {
                foreach ($tokens as $t) {
                    $q->orWhere('title', 'like', "%{$t}%")
                      ->orWhere('city', 'like', "%{$t}%")
                      ->orWhere('state', 'like', "%{$t}%")
                      ->orWhere('category', 'like', "%{$t}%");
                }
            })
            ->orderByDesc('date')
            ->limit(8)
            ->get()
            ->map(function ($e) {
                $where = trim(($e->city ?? '').($e->state ? " - {$e->state}" : ''));
                return [
                    'type'        => 'event',
                    'id'          => $e->id,
                    'label'       => "🎉 {$e->title}",
                    'sublabel'    => $where ?: ($e->category ?? ''),
                    'navigate_to' => "/eventos/{$e->id}",
                ];
            });

        $albums = Album::query()
            ->select(['id', 'title', 'city', 'uf', 'category', 'owner_photographer_id'])
            ->with(['photographer.user:id,name'])
            ->where(function ($q) use ($tokens) {
                foreach ($tokens as $t) {
                    $q->orWhere('title', 'like', "%{$t}%")
                      ->orWhere('city', 'like', "%{$t}%")
                      ->orWhere('uf', 'like', "%{$t}%")
                      ->orWhere('category', 'like', "%{$t}%");
                }
            })
            ->orWhereHas('photographer.user', function ($uq) use ($tokens) {
                foreach ($tokens as $t) {
                    $uq->orWhere('name', 'like', "%{$t}%")
                       ->orWhere('surname', 'like', "%{$t}%");
                }
            })
            ->orderByDesc('id')
            ->limit(8)
            ->get()
            ->map(function ($a) {
                $who   = $a->photographer && $a->photographer->user ? $a->photographer->user->name : null;
                $place = trim(($a->city ?? '').($a->uf ? " - {$a->uf}" : ''));
                $sub   = $who ? "por {$who}" : $place;
                return [
                    'type'        => 'album',
                    'id'          => $a->id,
                    'label'       => "📷 {$a->title}",
                    'sublabel'    => $sub ?: ($a->category ?? ''),
                    'navigate_to' => "/album/{$a->id}",
                ];
            });

        return $photographers->concat($events)->concat($albums)->take(20)->values();
    }


    public static function getUserByEmail($email) {
        return self::where('email', $email)->first();
    }

    public static function getAllUsers() {
        return self::with(['role', 'photographer', 'followingPhotographers'])->notAdmins()->withCount(['followingPhotographers'])->orderByDesc('created_at')->get();
    }

}
