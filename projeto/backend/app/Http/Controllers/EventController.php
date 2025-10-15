<?php

namespace App\Http\Controllers;

use App\Services\ActivityService;
use Carbon\Carbon;
use Illuminate\Http\Request;

use App\Http\Requests\{EventRequest, RequestEventRequest};
use App\Models\{Event, Photographer, EventPhotographerRequest, EventPhotoQuantityDiscount, Folder};
use App\Services\ImageService;

class EventController extends Controller
{

    public function eventCreate(EventRequest  $request) {
        $user = $request->user();

        try {
            $data = $request->validated();

            if (!empty($data['cover']) && str_starts_with($data['cover'], 'data:image/')) {
                $filename = $data['photographer_id'] . '_' . date('YmdHi') . '.jpg';
                $path = ImageService::saveBase64Image($data['cover'], 'docs/images/events/cover/', $filename);
                $data['cover'] = $filename ;
            }


            $event = Event::createOrUpdate($data);

            if ($request->multiple_discounts == 1 && is_array($request->discounts)) {
                foreach ($request->discounts as $discount) {
                    EventPhotoQuantityDiscount::createDiscount([
                        'event_id' => $event->id,
                        'photographer_id' => $request->photographer_id,
                        'min_quantity' => $discount['min_quantity'],
                        'discount_percent' => $discount['discount_percent'],
                    ]);
                }
            }

            ActivityService::createActivity('create_event', ['event_title' => $event->title, 'visibility' => 1, 'event_location' => $event->city . ', ' . $event->state,
            'event_date' => Carbon::parse($event->date)->format('d/m/Y'),
            'img' => $event->cover ?? null, 'photographer_id' => $event->photographer_id]);

            return response()->json(['success' => true ,'message' => 'Evento criado com sucesso', 'event' => $event], 200);

        } catch (\Throwable $th) {
            return response()->json(['success' => false , 'message' => 'Erro ao criar o evento' , 'error' => $th->getMessage()], 500);
        }


    }

    public function eventEdit(EventRequest $request) {
        $user = $request->user();

        try {
            $data = $request->validated();

            if ($request->hasFile('img')) {
                $image = $request->file('img');
                $result = ImageService::saveProfileImageFile($image, $user, 'docs/images/events/cover/');
                if (isset($result['error'])) {
                    return response()->json(['message' => $result['error']], 400);
                }
                $data['cover'] = $result;
                unset($data['img']);
            }

            Event::where('id', $data['id'])->update($data);

            return response()->json(['message' => 'Evento editado com sucesso'], 200);

        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao editar o evento', 'error' => $th->getMessage()], 500);
        }
    }

    public function getAllEvents() {
        try {
            $events = Event::allEvents();
            return response()->json($events, 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar eventos', 'error' => $th->getMessage()], 500);
        }
    }

    public function getEventPhotographer($id) {
        try {
            $photographer = Photographer::eventPhotographer($id);
            if (!$photographer) {
                return response()->json(['message' => 'Fotógrafo não encontrado'], 404);
            }
            return response()->json($photographer, 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar eventos do fotógrafo', 'error' => $th->getMessage()], 500);
        }
    }

    public function getOneEvent($id) {
        try {
            $event = Event::getEventById($id);
            if (!$event) {
                return response()->json(['success' => false, 'message' => 'Evento não encontrado'], 404);
            }
            return response()->json(['success' => true, 'event' => $event], 200);
        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao buscar eventos do fotógrafo', 'error' => $th->getMessage()], 500);
        }
    }

    public function getPhotosFromFolder($folderId) {
        try {
            $folder = Folder::getOneFolderEvent($folderId);

            if (!$folder) {
                return response()->json(['success' => false, 'message' => 'Pasta não encontrada']);
            }

            $folderable = $folder->folderable;

            if ($folderable instanceof Event) {


                $folderable->loadMissing('photographer.user');

                return response()->json([
                    'folder' => [ 'id' => $folder->id, 'name' => $folder->name, 'photoCount' => $folder->photos->count(), ],
                    'photos' => $folder->photos,
                    'event' => $folderable,
                    'success' => true,
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Tipo de conteúdo da pasta não suportado.',
                'event' => $folderable
            ]);

        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao buscar fotos da pasta',
                'error' => $th->getMessage(),
            ], 500);
        }
    }


    public function myEvents($id) {
        try {
            $photographerId = Photographer::onePhotographer($id);

            if (!$photographerId) {
                return response()->json(['message' => 'Fotógrafo não encontrado'], 404);
            }
            $photographer = EventPhotographerRequest::myEventsApproved($photographerId->id);

            return response()->json(['events' => $photographer], 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar eventos do fotógrafo', 'error' => $th->getMessage()], 500);
        }
    }

    public function getRequestEventPhotographer($ownerEventPhotographerId, $eventId) {
        try {

            $requests = EventPhotographerRequest::getPendingRequestsForEventOwner($ownerEventPhotographerId, $eventId);

            return response()->json(['requests' => $requests], 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar solicitações', 'error' => $th->getMessage()], 500);
        }
    }

   public function approveRequest($id) {
        try {
            $request = EventPhotographerRequest::findOrFail($id);

            if ($request->status === 'accepted') {
                return response()->json([
                    'success' => false,
                    'message' => 'Esta solicitação já foi aceita anteriormente.'
                ], 400);
            }

            $event = $request->event;

            if (!$event) {
                return response()->json(['message' => 'Evento não encontrado'], 422);
            }

            if ($event->participants_count >= $event->number_vacancies) {
                return response()->json([
                    'success' => false,
                    'message' => 'Número máximo de participantes atingido para este evento.'
                ], 400);
            }

            $user = auth()->user();
            $request->status = 'accepted';
            $request->save();

            $event->participants_count++;

            if ($event->participants_count >= $event->number_vacancies) {
                $event->status = 'full';
            }

            $event->save();

            $photographer = $request->photographer;

            if (!$photographer) {
                return response()->json(['message' => 'Fotógrafo não encontrado'], 422);
            }

            $folder = Folder::create([
                'name' => $user->name,
                'folderable_id' => $event->id,
                'folderable_type' => 'App\\Models\\Event',
                'photographer_id' => $photographer->id,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Solicitação aprovada e pasta criada',
                'folder' => $folder,
            ]);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao aceitar a solicitação', 'error' => $th->getMessage()], 500);
        }
    }




   public function rejectRequest($id) {
        try {
            $request = EventPhotographerRequest::findOrFail($id);

            if (in_array($request->status, ['accepted', 'rejected'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Esta solicitação já foi processada anteriormente.'
                ], 400);
            }

            $request->status = 'rejected';
            $request->save();

            return response()->json([
                'success' => true,
                'message' => 'Solicitação recusada com sucesso.'
            ]);
        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao rejeitar a solicitação.',
                'error' => $th->getMessage()
            ], 500);
        }
    }



    public function RequestEvent(Request $request) {
        try {
            $eventId = $request->input('event_id');
            $photographerId = $request->user()->photographer->id;

            $existing = EventPhotographerRequest::getRequest($eventId, $photographerId);

            if ($existing) {
                return response()->json(['message' => 'Você já solicitou participação neste evento.'], 400);
            }

            EventPhotographerRequest::createRequest($eventId, $photographerId);
            return response()->json(['message' => 'Solicitação enviada com sucesso'], 200);

        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao enviar a solicitação', 'error' => $th->getMessage()], 500);
        }
    }


    public function searchEvents(Request $request) {
        try {
            $events = Event::searchEvents($request);
            return response()->json($events, 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar eventos', 'error' => $th->getMessage()], 500);
        }
    }
}
