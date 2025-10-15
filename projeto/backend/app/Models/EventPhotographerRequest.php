<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventPhotographerRequest extends Model
{
    protected $fillable = ['event_id', 'photographer_id', 'status'];

    public function event(): BelongsTo {
        return $this->belongsTo(Event::class);
    }
    public function photographer(): BelongsTo {
        return $this->belongsTo(Photographer::class);
    }

    public static function getAllRequests($photographerId) {
        return self::with('event')->where('photographer_id', $photographerId)->get();
    }
    public static function getRequest($eventId, $photographerId) {
        return self::where('event_id', $eventId)->where('photographer_id', $photographerId)->first();
    }
    public static function getPendingRequestsForEventOwner($ownerEventPhotographerId, $eventId) {
        return self::whereHas('event', function ($query) use ($ownerEventPhotographerId) {
            $query->where('photographer_id', $ownerEventPhotographerId);
        })->where('status', 'pending')->where('event_id', $eventId)->with(['photographer.user', 'event'])->get();
    }


    public static function createRequest($eventId, $photographerId) {
        $event = Event::findOrFail($eventId);

        if ($event->participants_count >= $event->number_vacancies) {
            throw new \Exception('Número máximo de vagas atingido para este evento.');
        }

        return self::create([
            'event_id' => $eventId,
            'photographer_id' => $photographerId,
            'status' => 'pending'
        ]);
    }


    public static function myEventsApproved($photographerId) {
       return self::with(['event.album'])->where('photographer_id', $photographerId)->where('status', 'accepted')->get();

    }
}
