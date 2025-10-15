<?php

namespace App\Http\Controllers;


use App\Http\Requests\{CreateAlbumRequest, PhotoDiscounts};
use App\Models\{Album, PhotoQuantityDiscount, AlbumPhotographer, User, Photographer, Folder};
use App\Services\{ActivityService, ImageService };
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AlbumController extends Controller
{
    public function createAlbum(CreateAlbumRequest $request) {
        $user = $request->user();
        try {
            $data = $request->validated();

            if ($request->hasFile('cover')) {
                $file = $request->file('cover');
                $ext = strtolower($file->getClientOriginalExtension());
                if (!in_array($ext, ['jpg','jpeg','png','webp'])) {
                    return response()->json(['message' => 'Formato não permitido'], 422);
                }

                $filename = ($data['owner_photographer_id'] ?? $user->id) . '_' . date('YmdHi') . '.' . $ext;

                $dest = public_path('docs/images/albums/cover');
                if (!is_dir($dest)) {
                    mkdir($dest, 0755, true);
                }

                $file->move($dest, $filename);
                $data['cover'] = $filename;
            }

            $album = Album::createOrUpdate($data);

            ActivityService::createActivity('create_album', [
                'album_title' => $album->title,
                'visibility' => 0,
                'event_location' => $album->city . ', ' . $album->uf,
                'img' => $album->cover ?? null,
                'photographer_id' => $album->owner_photographer_id,
            ]);

            return response()->json(['success' => true, 'message' => 'Álbum criado com sucesso', 'album' =>  $album], 200);
        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao criar um álbum', 'error' => $th->getMessage()], 500);
        }
    }

    public function createAlbumStatus(Request $request) {
        $user = $request->user();
        try {
            $data = $request->all();

            $album = Album::createOrUpdate($data);

            return response()->json(['success' => true, 'message' => 'Álbum criado com sucesso', 'album' =>  $album], 200);
        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao criar um álbum', 'error' => $th->getMessage()], 500);
        }
    }

    public function editAlbum(CreateAlbumRequest $request) {
        $user = $request->user();
        try {
            $data = $request->validated();

            if (!empty($data['img'])) {
                $result = ImageService::saveProfileImage($request, $user, 'docs/images/events/cover/');
                if (isset($result['error'])) {
                    return response()->json(['message' => $result['error']], 400);
                }
                $data['cover'] = $result;
                unset($data['img']);
            }

            Album::where('id', $data['id'])->update($data);

            return response()->json(['message' => 'Álbum editado com sucesso'], 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao editar o álbum', 'error' => $th->getMessage()], 500);
        }
    }

    public function photoPrice(PhotoDiscounts $request) {
        try {
            $hasMultiple = $request->boolean('multiple_discounts');

            Album::whereKey($request->album_id)->update([
                'price' => $request->price,
                'multiple_discounts' => $hasMultiple,
            ]);

            if ($hasMultiple) {
                PhotoQuantityDiscount::syncForAlbum($request->album_id, $request->discounts ?? []);
            } else {
                PhotoQuantityDiscount::where('album_id', $request->album_id)->delete();
            }

            $album = Album::getAlbumById($request->album_id);

            return response()->json([
                'success' => true,
                'message' => 'Preço e descontos salvos com sucesso',
                'album' => $album,
            ], 200);
        } catch (\Throwable $th) {
            return response()->json(['success' => false, 'message' => 'Erro ao aplicar descontos', 'error' => $th->getMessage()], 500);
        }
    }



    public function sendCollaboration(Request $request) {
        try {
            $email = $request->input('email');
            $photoableId = $request->input('photoable_id');
            $photoableType = $request->input('photoable_type');
            $authUserId = auth()->id();

            $user = User::getUserByEmail($email);
            if (!$user) {
                return response()->json(['message' => 'Usuário não encontrado'], 404);
            }

            if ($user->id == $authUserId) {
                return response()->json(['message' => 'Você não pode convidar a si mesmo'], 400);
            }

            $photographer = Photographer::where('user_id', $user->id)->first();
            if (!$photographer) {
                return response()->json(['message' => 'Este usuário não é um fotógrafo'], 400);
            }

            $jaExiste = AlbumPhotographer::where('album_id', $photoableId)
                ->where('photographer_id', $photographer->id)
                ->exists();

            if ($jaExiste) {
                return response()->json(['message' => 'Este fotógrafo já faz parte do álbum'], 400);
            }

            AlbumPhotographer::create([
                'album_id' => $photoableId,
                'photographer_id' => $photographer->id,
            ]);
            Folder::create(['name' => $user->name, 'folderable_id' => $photoableId, 'folderable_type' => $photoableType, 'photographer_id' => $photographer->id]);

            return response()->json(['message' => 'Convite enviado com sucesso'], 200);

        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao enviar colaboração',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function getAlbumCollaborators($albumId)
    {
        $rows = DB::table('album_photographer as ap')
            ->join('photographers as p', 'p.id', '=', 'ap.photographer_id')
            ->join('users as u', 'u.id', '=', 'p.user_id')
            ->leftJoin('folders as f', function ($q) use ($albumId) {
                $q->on('f.photographer_id', '=', 'p.id')
                  ->where('f.folderable_type', '=', Album::class)
                  ->where('f.folderable_id', '=', $albumId);
            })
            ->leftJoin('photos as ph', 'ph.folder_id', '=', 'f.id')
            ->where('ap.album_id', $albumId)
            ->groupBy('ap.photographer_id','u.name','u.email','u.perfile_picture')
            ->selectRaw('
                ap.photographer_id as id,
                u.name,
                u.email,
                u.perfile_picture as avatar,
                COUNT(ph.id) as photos_sent
            ')
            ->get();

        // Se quiser “earnings” e “photos_sold”, substitua por cálculos reais
        $collaborators = $rows->map(function ($r) {
            return [
                'id'          => $r->id,
                'name'        => $r->name,
                'email'       => $r->email,
                'avatar'      => $r->avatar,
                'photosSent'  => (int)$r->photos_sent,
                'earnings'    => 0,     // TODO: calcular de verdade se já tiver lógica
                'photosSold'  => 0,     // TODO: idem
                'status'      => 'confirmed', // pode vir de uma coluna se você tiver
            ];
        });

        return response()->json([
            'success' => true,
            'collaborators' => $collaborators
        ]);
    }



    public function getAlbums() {
        try {
            $albums = Album::getAllPublicAlbums();
            return response()->json($albums, 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar os álbuns', 'error' => $th->getMessage()], 500);
        }
    }
    public function getOneAlbum($id) {
        try {
            $album = Album::getAlbumById($id);
            if (!$album) {
                return response()->json(['success' => false, 'message' => 'Álbum não disponível'], 403);
            }
            unset($album->password);
            return response()->json($album, 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar o álbum', 'error' => $th->getMessage()], 500);
        }
    }

    public function validatePassword(Request $request) {
        $request->validate([
            'album_id' => 'required|integer|exists:albums,id',
            'password' => 'required|string',
        ]);

        $album = Album::find($request->album_id);

        $isValid = $request->password === $album->password;

        return response()->json(['valid' => $isValid]);
    }

    public function getOnePhotographerAlbum($id) {
        try {
            $album = Album::getAlbumById($id);
            if (!$album) {
                return response()->json(['success' => false, 'message' => 'Álbum não disponível'], 403);
            }
            unset($album->password);


            return response()->json(['success' => true, 'album' => $album]);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar o álbum', 'error' => $th->getMessage()], 500);
        }
    }


    public function getPhotosFromFolder($folderId) {
        try {
            $folder = Folder::getOneFolderAlbum($folderId);

            if (!$folder) {
                return response()->json(['success' => false, 'message' => 'Pasta não encontrada', 'folder' => $folder]);
            }

            $folderable = $folder->folderable;

            if ($folderable instanceof Album) {

                $folderable->loadMissing('photographer.user');

                return response()->json([
                    'folder' => [ 'id' => $folder->id, 'name' => $folder->name, 'photoCount' => $folder->photos->count(), ],
                    'photos' => $folder->photos,
                    'album' => $folderable,
                    'success' => true,
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Tipo de conteúdo da pasta não suportado.',
                'album' => $folderable
            ]);

        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao buscar fotos da pasta',
                'error' => $th->getMessage(),
            ], 500);
        }
    }



    public function getAlbumsPhotographer($id) {
        try {
            $ownAlbums = Album::getAlbumsPhotographer($id);
            $sharedAlbums = Album::getSharedAlbumsPhotographer($id);

            $ownAlbums->each(function ($album) {
                $album->is_shared = false;
            });

            $sharedAlbums->each(function ($album) {
                $album->is_shared = true;
            });

            $allAlbums = $ownAlbums->merge($sharedAlbums)->sortByDesc('id')->values();

            return response()->json(['success' => true, 'albums' => $allAlbums], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao buscar os álbuns',
                'error' => $th->getMessage()
            ], 500);
        }
    }


    public function getPublicAlbumsPhotographer($id) {
        try {
            $albums = Album::getPublicAlbumsPhotographer($id);

            return response()->json($albums, 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar os álbuns', 'error' => $th->getMessage()], 500);
        }
    }

    public function searchAlbum(Request $request)  {
        try {
            $query = $request->query('q');
            $city = $request->query('city');
            $date = $request->query('date');

            $albums = Album::searchAlbum($query, $city, $date);

            return response()->json($albums, 200);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Erro ao buscar os álbuns',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function destroy($id) {
        try {
            $userId = auth()->id();
            $photographer = Photographer::where('user_id', $userId)->first();

            if (!$photographer) {
                return response()->json(['message' => 'Usuário não é fotógrafo'], 403);
            }

            $album = Album::with(['photos', 'folders', 'photoQuantityDiscounts', 'photographers'])
                ->find($id);

            if (!$album) {
                return response()->json(['message' => 'Álbum não encontrado'], 404);
            }

            if ((int)$album->owner_photographer_id !== (int)$photographer->id) {
                return response()->json(['message' => 'Sem permissão para excluir este álbum'], 403);
            }

            DB::transaction(function () use ($album) {
                if (!empty($album->cover)) {
                    $path = public_path('docs/images/albums/cover/' . $album->cover);
                    if (file_exists($path)) {
                        @unlink($path);
                    }
                }


                $album->photoQuantityDiscounts()->delete();
                $album->photographers()->detach();
                $album->photos()->delete();
                $album->folders()->delete();


                if ($album->albumPhotographer) {
                    $album->albumPhotographer()->delete();
                }

                $album->delete();
            });

            return response()->json(['success' => true, 'message' => 'Álbum excluído com sucesso']);
        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao excluir o álbum',
                'error'   => $th->getMessage()
            ], 500);
        }
    }

}
