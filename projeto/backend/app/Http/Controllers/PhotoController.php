<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use App\Models\{Photo, Photographer, PhotoComment, PhotoLike, Album, RecentActivityPhotographer, TemporaryPhotos, Event};
use App\Services\{ActivityService, ImageService};
use App\Services\CloudinaryPhotoService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class PhotoController extends Controller {


    public function addPhotos(Request $request) {
        try {
            $srcs = $request->input('srcs');
            if (empty($srcs) || !is_array($srcs)) {
                return response()->json(['message' => 'Nenhuma imagem enviada'], 400);
            }

            $photographerId = $request->input('photographer_id');
            $titles = $request->input('titles', []);
            $descriptions = $request->input('descriptions', []);
            $prices = $request->input('prices', []);
            $folderIds = $request->input('folder_ids', []);
            $photoableId = $request->input('photoable_id');
            $photoableType = $request->input('photoable_type');

            $photographer = Photographer::findOrFail($photographerId);
            $marcaDaguaPublicId = $photographer->marca_dagua_public_id ?? null;

            $photos = [];

            $album = $photoableType === Album::class ? Album::find($photoableId) : null;
            $albumOwnerId = $album?->owner_photographer_id;

            $isAlbumOwner = (int)$photographerId === (int)$albumOwnerId;

            foreach ($srcs as $index => $srcFileName) {
                $folderId = $folderIds[$index] ?? null;

                if (!$isAlbumOwner && empty($folderId)) {
                    return response()->json(['message' => 'Convidado não pode enviar na raiz do álbum'], 403);
                }

                // convidado tentando enviar em pasta de outro fotógrafo? bloquear
                if (!$isAlbumOwner && !empty($folderId)) {
                    $folder = \App\Models\Folder::find($folderId);
                    if (!$folder || (int)$folder->photographer_id !== (int)$photographerId) {
                        return response()->json(['message' => 'Você só pode enviar na sua própria pasta'], 403);
                    }
                }

                $path = storage_path('app/private/temp/' . $srcFileName);
                if (!file_exists($path)) continue;

                $uploadedFile = new UploadedFile(
                    $path,
                    $srcFileName,
                    mime_content_type($path),
                    null,
                    true
                );

                $photos[] = Photo::createFromUpload($uploadedFile, [
                    'title' => $titles[$index] ?? 'título',
                    'description' => $descriptions[$index] ?? 'descrição',
                    'price' => $prices[$index] ?? 0,
                    'photographer_id' => $photographerId,
                    'photoable_id' => $photoableId,
                    'photoable_type' => $photoableType,
                    'folder_id' => $folderIds[$index] ?? null,
                    'marca_dagua_public_id' => $marcaDaguaPublicId,
                ]);
            }

            $albumTitle = null;

            if ($photoableType === Album::class) {
                $album = Album::find($photoableId);
                $albumTitle = $album?->title;
            } elseif ($photoableType === Event::class) {
                $event = Event::find($photoableId);
                $albumTitle = $event?->title;
            }


            ActivityService::createActivity('add_photos', [
                'count' => count($photos),
                'visibility' => 0,
                'album_title' => $albumTitle ?? 'local desconhecido',
                'img' => $photos[0]->file_path ?? null,
                'photographer_id' => $photographerId
            ]);

            return response()->json(['message' => 'Fotos adicionadas com sucesso', 'success' => true], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao adicionar fotos',
                'success' => false,
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function uploadPhotos(Request $request) {
        try {
            $file = $request->file('img');
            if (empty($file)) {
                return response()->json(['message' => 'Nenhuma foto enviada'], 400);
            }

            $photographerId = $request->input('photographer_id');
            $photographer = Photographer::findOrFail($photographerId);
            $marcaDaguaPublicId = $photographer->marca_dagua_public_id ?? null;

            $photo = TemporaryPhotos::createFromUploadTemporary($file, [
                'title' => $request->input('title') ?? 'título',
                'description' => $request->input('description') ?? 'descrição',
                'price' => $request->input('price') ?? 0,
                'photographer_id' => $photographerId,
                'photoable_id' => $request->input('photoable_id'),
                'photoable_type' => $request->input('photoable_type'),
                'folder_id' => $request->input('folder_id') ?? null,
                'marca_dagua_public_id' => $marcaDaguaPublicId,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Foto enviada com sucesso',
                'photo' => $photo
            ], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao adicionar foto',
                'error' => $th->getMessage()
            ], 500);
        }
    }


    public function show($filename) {
        $path = storage_path("app/private/temp/{$filename}");

        if (!file_exists($path)) {
            abort(404);
        }

        return response()->file($path);
    }


    public function uploadMarcaDagua(Request $request) {
        $request->validate([
            'marcaDagua' => 'required|image',
            'photographer_id' => 'required|exists:photographers,id',
        ]);

        $file = $request->file('marcaDagua');
        $publicId = 'fotografo_' . $request->photographer_id;

        $cloudinaryService = new CloudinaryPhotoService();
        $upload = $cloudinaryService->addMarcaDagua($file, $publicId);


        $photographer = Photographer::findOrFail($request->photographer_id);
        $photographer->marca_dagua_public_id = $upload['public_id'];
        $photographer->save();

        return response()->json([
            'message' => 'Marca d\'água enviada com sucesso!',
            'public_id' => $upload['public_id']
        ]);
    }

    public function getAllPhotos(Request $request) {
        try {
            $photos = Photo::getAllPhotos();
            return response()->json($photos, 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao buscar fotos',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function getPhotoAlbum($id) {
        try {
            $photos = Photo::getPhotosByAlbumId($id);
            return response()->json($photos, 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao buscar fotos do álbum',
                'error' => $th->getMessage()
            ], 500);
        }
    }
    public function getBestPhotos(Request $request) {
        try {
            $photos = RecentActivityPhotographer::getBestPhotos();

            return response()->json(['success' => true , 'photos' => $photos], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao buscar fotos',
                'error' => $th->getMessage()
            ], 500);
        }
    }
    public function getPhotoById($id) {
        try {
            $photo = Photo::getPhotoById($id);
            return response()->json($photo, 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao buscar foto',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function likePhotos(Request $request) {
        try {

            $validator = Validator::make($request->all(),
            ['photo_id' => 'required|integer|exists:photos,id'],
         [ 'photo_id.exists' => 'Foto não encontrada.']);

             if ($validator->fails()) {
                return response()->json(['error' => $validator->errors()], 422);
            }

            $photoId = $request->input('photo_id');
            $userId = $request->user()->id;

            $liked = PhotoLike::toggleLike($userId, $photoId);

            $message = $liked ? 'Foto curtida com sucesso.' : 'Curtida removida com sucesso.';

            return response()->json(['message' =>  $message, 'liked' => $liked ], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao curtir foto',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function commentPhotos(Request $request) {
        try {
            $validator = Validator::make($request->all(), [
                'photo_id' => 'required|integer|exists:photos,id',
                'comment' => 'required|string',
            ],
            [
                'photo_id.exists' => 'Foto não encontrada.',
                'comment.required' => 'Comentário é obrigatório.',
            ]);

            if ($validator->fails()) {
                return response()->json(['error' => $validator->errors()], 422);
            }

            $photoId = $request->input('photo_id');
            $comment = $request->input('comment');
            $userId = $request->user()->id;

             $created = PhotoComment::addComment($photoId, $userId, $comment);

            return response()->json([
                'success' => true,
                'message' => 'Comentário adicionado com sucesso!',
                'comment' => $created->load('user'),
            ]);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao adicionar comentário',
                'error' => $th->getMessage()
            ], 500);
        }
    }


    public function destroy(Request $request, $id) {
        try {
            return DB::transaction(function () use ($request, $id) {
                $photo = Photo::with(['comments', 'likes'])->findOrFail($id);

                $user = $request->user();
                $photographer = Photographer::where('user_id', $user->id)->first();
                if (!$photographer || (int)$photo->photographer_id !== (int)$photographer->id) {
                    return response()->json(['message' => 'Sem permissão para excluir esta foto'], 403);
                }

                $cloud = new \App\Services\CloudinaryPhotoService();
                $cloud->deleteByPublicIds([
                    $photo->preview_public_id ?? null,
                    $photo->original_public_id ?? null,
                ]);
                $photo->comments()->delete();
                $photo->likes()->delete();

                $photo->delete();

                return response()->json(['success' => true, 'message' => 'Foto excluída com sucesso']);
            });
        } catch (\Throwable $th) {
            \Log::error('Erro ao excluir foto: '.$th->getMessage());
            return response()->json(['success' => false, 'message' => 'Erro ao excluir foto', 'error' => $th->getMessage()], 500);
        }
    }

}
