<?php

namespace App\Http\Controllers;

use App\Http\Requests\EditUserRequest;
use Illuminate\Validation\Rule;
use App\Models\{Follower, Photographer, User};
use App\Services\ImageService;
use Auth;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{

    public function updatePassword(EditUserRequest $request) {
        try {
            $validator = Validator::make($request->all(), [
                'current_password' => 'required|string',
                'password' => 'required|string|min:8|confirmed',
            ]);

            if ($validator->fails()) {
                return response()->json(['error' => $validator->errors()], 422);
            }

            $user = $request->user();

             if (!\Hash::check($request->input('current_password'), $user->password)) {
                return response()->json(['error' => 'A senha atual está incorreta.'], 403);
            }

            $user->password = bcrypt($request->input('password'));
            $user->save();

            return response()->json(['message' => 'Senha atualizada com sucesso!']);

        } catch (\Exception $e) {
            return response()->json(['error' => 'Erro ao validar os dados: ' . $e->getMessage()], 500);
        }

    }

    public function EditUser(EditUserRequest $request) {
        try {
            $user = $request->user();

            $data = $request->only(['name', 'surname', 'img']);

            if ($request->hasFile('img')) {
                $image = $request->file('img');
                $result = ImageService::saveProfileImageFile($image, $user, 'docs/images/user/perfil');
                if (isset($result['error'])) {
                    return response()->json(['message' => $result['error']], 400);
                }
                $data['perfile_picture'] = $result;

                unset($data['img']);
            }

            $user->update($data);

            return response()->json(['message' => 'Usuário atualizado com sucesso!']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erro ao atualizar o usuário: ' . $e->getMessage()], 500);
        }
    }

    public function followPhotographer(Request $request) {
        try {
            $validator = Validator::make($request->all(), [
                'photographer_id' => 'required|integer|exists:photographers,id',
            ]);

            if ($validator->fails()) {
                return response()->json(['error' => $validator->errors()], 422);
            }

            $user = $request->user();
            $userId = $user->id;
            $photographerId = $request->input('photographer_id');

            $photographer = Photographer::find($photographerId);
            if (!$photographer) {
                return response()->json(['error' => 'Fotógrafo não encontrado.'], 404);
            }

            if ($photographer->user_id == $userId) {
                return response()->json(['error' => 'Você não pode seguir a si mesmo.'], 403);
            }

            $alreadyFollowing = Follower::where('user_id', $userId)->where('photographer_id', $photographerId)->exists();

            if ($alreadyFollowing) {
                return response()->json(['error' => 'Você já está seguindo este fotógrafo.'], 409);
            }

            Follower::followPhotographer($userId, $photographerId);

            return response()->json(['message' => 'Fotógrafo seguido com sucesso!']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erro ao seguir o fotógrafo: ' . $e->getMessage()], 500);
        }
    }

    public function unfollowPhotographer(Request $request) {
        try {
            $validator = Validator::make($request->all(), [
                'photographer_id' => 'required|integer|exists:photographers,id',
            ]);

            if ($validator->fails()) {
                return response()->json(['error' => $validator->errors()], 422);
            }

            $user = $request->user();
            $userId = $user->id;
            $photographerId = $request->input('photographer_id');

            $photographer = Photographer::find($photographerId);
            if (!$photographer) {
                return response()->json(['error' => 'Fotógrafo não encontrado.'], 404);
            }

            if ($photographer->user_id == $userId) {
                return response()->json(['error' => 'Você não pode deixar de seguir a si mesmo.'], 403);
            }

            $follower = Follower::where('user_id', $userId)->where('photographer_id', $photographerId)->first();

            if (!$follower) {
                return response()->json(['error' => 'Você não está seguindo este fotógrafo.'], 409);
            }

            $follower->delete();

            return response()->json(['message' => 'Fotógrafo deixado de seguir com sucesso!']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erro ao deixar de seguir o fotógrafo: ' . $e->getMessage()], 500);
        }
    }

    public function myFollowerPhotographer(Request $request) {
        try {
            $user = $request->user();
            $userId = $user->id;

            $followers = Follower::where('user_id', $userId)->with('photographer')->get();

            return response()->json(['followers' => $followers]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erro ao obter fotógrafos seguidos: ' . $e->getMessage()], 500);
        }
    }

    public function EventsMyPhotographer(Request $request) {
        try {
            $user = $request->user();
            $userId = $user->id;

            $photographers = Follower::EventsMyPhotographer($userId);

            return response()->json(['photographers' => $photographers]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erro ao obter eventos dos fotógrafos seguidos: ' . $e->getMessage()], 500);
        }
    }

    public function searchHome(Request $request) {
        try {
            $term = (string) $request->input('term', '');
            $term = trim(preg_replace('/\s+/', ' ', $term));

            if (mb_strlen($term) < 2) {
                return response()->json(['results' => []]);
            }

            $results = User::searchHome($term);

            return response()->json(['results' => $results]);
        } catch (\Throwable $e) {
            return response()->json(['error' => 'Erro ao pesquisar: '.$e->getMessage()], 500);
        }
    }


    public function aboutMe() {
        try {
            $userId = Auth::id();
            $user = User::with(['role', 'photographer', 'followingPhotographers'])->withCount(['followingPhotographers'])->findOrFail($userId);

            return response()->json(['user' => $user]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Erro ao obter informações do usuário: ' . $e->getMessage()], 500);
        }
    }

    public function getAllUsers() {
        try {
            $users = User::getAllUsers();
            $counts = [
                'total'      => $users->count(),
                'inativos'   => $users->where('status', 0)->count(),
                'ativos'     => $users->where('status', 1)->count(),
                'bloqueados' => $users->where('status', 2)->count(),
            ];
            return response()->json(['success' => true, 'users' => $users, 'counts'  => $counts]);
        } catch (\Throwable $e) {
             return response()->json(['success' => false, 'error' => 'Erro ao obter informações dos usuários: ' . $e->getMessage()], 500);
        }
    }

    public function setStatus(Request $request) {
        try {
            $data = $request->validate([
                'user_id' => ['required','integer','exists:users,id'],
                'status'  => ['required', Rule::in([0,1,2])],
            ]);

            $user = User::findOrFail($data['user_id']);
            $user->status = $data['status'];
            $user->save();

            $users  = User::select('id','status')->get();
            $counts = [
                'total'      => $users->count(),
                'inativos'   => $users->where('status', 0)->count(),
                'ativos'     => $users->where('status', 1)->count(),
                'bloqueados' => $users->where('status', 2)->count(),
            ];

            return response()->json([
                'success' => true,
                'message' => 'Status atualizado com sucesso.',
                'user'    => $user,
                'counts'  => $counts,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'error'   => 'Erro ao atualizar status: '.$e->getMessage()
            ], 500);
        }
    }
}
