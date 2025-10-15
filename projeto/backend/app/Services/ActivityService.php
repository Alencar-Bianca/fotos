<?php

namespace App\Services;

use App\Models\RecentActivityPhotographer;
class ActivityService
{
    public static function createActivity(string $type, array $data): bool {
        $description = self::buildDescription($type, $data);

        RecentActivityPhotographer::create([
            'description' => $description,
            'img' => $data['img'] ?? null,
            'visibility_home' => $data['visibility_home'] ?? 1,
            'photographer_id' => $data['photographer_id']
        ]);

        return true;
    }

    private static function buildDescription(string $type, array $data): string {
        return match ($type) {
            'add_photos' => "Adicionou {$data['count']} foto" . ($data['count'] > 1 ? 's' : '') . " ao álbum “{$data['album_title']}”.",
            'create_album' => "Criou um novo álbum chamado “{$data['album_title']}”.",
            'create_event' => "Criou um evento chamado “{$data['event_title']}” que acontecerá em {$data['event_location']} no dia {$data['event_date']}.",
            default => 'Realizou uma nova atividade.',
        };
    }




}
