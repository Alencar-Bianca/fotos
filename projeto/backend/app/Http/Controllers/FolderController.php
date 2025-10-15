<?php

namespace App\Http\Controllers;

use App\Http\Requests\FolderRequest;
use App\Models\{Event, Album, Folder};
use App\Services\ImageService;
use Illuminate\Http\Request;

class FolderController extends Controller
{
   public function createFolder(FolderRequest $request) {
        try {
            $data = $request->validated();

            $data['folderable_id'] = $request->input('folderable_id');
            $data['folderable_type'] = $request->input('folderable_type');

            if (!in_array($data['folderable_type'], [Album::class, Event::class])) {
                return response()->json([
                    'message' => 'Tipo de entidade inválido para a pasta.',
                    'error' => 'folderable_type deve ser Album ou Event'
                ], 400);
            }

            $folder = Folder::create($data);

            return response()->json($folder, 201);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao criar pasta',
                'error' => $th->getMessage()
            ], 500);
        }
    }


    public function deleteFolder($id) {
        try {
            $folder = Folder::with('photos')->findOrFail($id);

            foreach ($folder->photos as $photo) {
                ImageService::delete($photo);
            }

            $folder->delete();

            return response()->json(['message' => 'Pasta deletada com sucesso'], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao deletar pasta',
                'error' => $th->getMessage()
            ], 500);
        }
    }


    public function getAllFolderPhotographer($id) {
        try {
            $folders = Folder::getAllFolderPhotographer( $id);
            return response()->json(['success' => true, 'folders' => $folders]);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao pegar pasta',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function getAlbumByPhotographer($id) {
        try {
            $folders = Folder::getAlbumByPhotographer( $id);
            $album = Album::getAlbumById( $id);
            return response()->json(['success' => true, 'folders' => $folders, 'album' => $album]);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao pegar pasta',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function getOneFolder($id, $photographerId) {
        try {
            $folder = Folder::getOneFolderAlbum($id);

            if (!$folder) {
                return response()->json(['success' => false, 'message' => 'Pasta não encontrada'], 404);
            }

            $album   = $folder->folderable;
            $isAlbumOwner  = (string)($album->owner_photographer_id ?? '') === (string)$photographerId;
            $isFolderOwner = (string)($folder->photographer_id ?? '') === (string)$photographerId;

            if (!$isAlbumOwner && !$isFolderOwner) {
                return response()->json(['success' => false, 'message' => 'Sem permissão'], 403);
            }

            return response()->json([
                'success' => true,
                'folder'  => $folder,
                'album_owner_photographer_id' => $album->owner_photographer_id,
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao pegar pasta',
                'error'   => $th->getMessage()
            ], 500);
        }
    }

    public function getOneFolderEvent($id, $photographerId) {
        try {
            $folder = Folder::getOneFolderEvent($id);

            if (!$folder) {
                return response()->json(['success' => false, 'message' => 'Pasta não encontrada'], 404);
            }

            $event  = $folder->folderable;
            $isEventOwner  = (string)($event->photographer_id ?? '') === (string)$photographerId;
            $isFolderOwner = (string)($folder->photographer_id ?? '') === (string)$photographerId;

            if (!$isEventOwner && !$isFolderOwner) {
                return response()->json(['success' => false, 'message' => 'Sem permissão'], 403);
            }

            return response()->json([
                'success' => true,
                'folder'  => $folder,
                'event_owner_photographer_id' => $event->photographer_id,
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao pegar pasta',
                'error'   => $th->getMessage()
            ], 500);
        }
    }



    public function getEventByPhotographer($id) {
        try {
            $folders = Folder::getEventByPhotographer( $id);
            $event = Event::getEventById( $id);
            return response()->json(['success' => true, 'folders' => $folders, 'event' => $event]);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao pegar pasta',
                'error' => $th->getMessage()
            ], 500);
        }
    }
}
