<?php

namespace App\Http\Controllers;

use App\Http\Requests\RecentActivityRequest;
use App\Models\{RecentActivityPhotographer,RecentActivityLike};
use App\Models\RecentActivityComment;
use App\Services\ImageService;
use Illuminate\Http\Request;

class RecentActivityPhotographerController extends Controller
{

    public function createActivity(RecentActivityRequest $request) {
        try {
            $validated = $request->validated();
            $user = auth()->user();
            if ($request->hasFile('img')) {
                $images = $request->file('img');
                $imagesArray = is_array($images) ? $images : [$images];

                $savedImages = ImageService::saveMultipleProfileImages($imagesArray, $user, 'docs/images/activities/');

                $errors = array_filter($savedImages, fn($i) => is_array($i) && isset($i['error']));
                if (count($errors) > 0) {
                    return response()->json(['message' => 'Erro ao salvar uma ou mais imagens', 'errors' => $errors], 400);
                }

                $validated['img'] = count($savedImages) === 1 ? $savedImages[0] : json_encode($savedImages);
            }

            $validated['approved'] = 0;
            $validated['visibility'] = 0;
            $activity = RecentActivityPhotographer::create($validated);

            return response()->json(['success' => true, 'activity' => $activity], 201);

        } catch (\Throwable $th) {
            return response()->json([
                'success' => false,
                'message' => 'Erro ao criar atividade',
                'error' => $th->getMessage()
            ], 500);
        }
    }
    public function recentActivities() {
        try {

            $recentActivities = RecentActivityPhotographer::getRecentActivities();
            return response()->json(['success'=> true, 'recentActivities' => $recentActivities], 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar atividades recentes', 'error' => $th->getMessage()], 500);
        }
    }

    public function getAllRecentActivities() {
        try {
            $recentActivities = RecentActivityPhotographer::getAllRecentActivities();
            return response()->json(['success'=> true, 'recentActivities' => $recentActivities], 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar todas as atividades recentes', 'error' => $th->getMessage()], 500);
        }
    }

    public function approveActivity(Request $request, $id) {
        try {
            $activity = RecentActivityPhotographer::findOrFail($id);
            $activity->approved = 1;
            $activity->save();

            return response()->json([
                'success' => true,
                'message' => 'Atividade aprovada com sucesso!',
                'activity' => $activity
            ], 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao aprovar atividade', 'error' => $th->getMessage()], 500);
        }
    }

    public function rejectActivity(Request $request, $id) {
        try {
            $activity = RecentActivityPhotographer::findOrFail($id);
            $activity->approved = 2;
            $activity->save();

            return response()->json([
                'success' => true,
                'message' => 'Atividade recusada com sucesso!',
                'activity' => $activity
            ], 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao recusar atividade', 'error' => $th->getMessage()], 500);
        }
    }


    public function recentActivitiesHome() {
        try {

            $recentActivities = RecentActivityPhotographer::getRecentActivitiesHome();
            return response()->json(['success'=> true, 'recentActivities' => $recentActivities], 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar atividades recentes', 'error' => $th->getMessage()], 500);
        }
    }

    public function recentActivitiesByPhotographerId($id) {
        try {
            $recentActivities = RecentActivityPhotographer::getRecentActivitiesByPhotographerId($id);
            return response()->json($recentActivities, 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar atividades recentes', 'error' => $th->getMessage()], 500);
        }
    }

    public function likeActivity(Request $request) {
        try {
            $validator = \Validator::make($request->all(), [
                'activity_id' => 'required|exists:recent_activity_photographers,id'
            ], [
                'activity_id.exists' => 'A atividade não existe.'
            ]);

            if ($validator->fails()) {
                return response()->json(['error' => $validator->errors()], 422);
            }

            $activityId = (int) $request->input('activity_id');
            $userId     = $request->user()->id;

            $liked = RecentActivityLike::toggleLike($userId, $activityId);
            $likesCount = RecentActivityLike::where('recent_activity_photographer_id', $activityId)->count();

            return response()->json([
                'success' => true,
                'message' => $liked ? 'Curtida adicionada.' : 'Curtida removida.',
                'liked' => $liked,
                'likes_count' => $likesCount,
            ], 200);

        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao curtir a atividade', 'error' => $th->getMessage()], 500);
        }
    }


    public function commentActivity(Request $request) {
        try {
            $validator = \Validator::make($request->all(), [
                'activity_id' => 'required|exists:recent_activity_photographers,id',
                'comment' => 'required|string'
            ], [
                'activity_id.exists' => 'A atividade não existe.',
                'comment.required'   => 'O comentário é obrigatório.',
            ]);

            if ($validator->fails()) {
                return response()->json(['error' => $validator->errors()], 422);
            }

            $created = RecentActivityComment::createComment(
                $request->user()->id,
                (int) $request->input('activity_id'),
                $request->input('comment')
            );

            $commentsCount = RecentActivityComment::where('recent_activity_photographer_id', $created->recent_activity_photographer_id)->count();

            return response()->json([
                'success' => true,
                'message' => 'Comentário adicionado com sucesso!',
                'comment' => $created->load('user'),
                'comments_count' => $commentsCount,
            ]);

        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao comentar na atividade', 'error' => $th->getMessage()], 500);
        }
    }

    public function getComments($id) {
        try {
            $comments = RecentActivityComment::getComments((int) $id);
            return response()->json([
                'success' => true,
                'comments' => $comments
            ], 200);
        } catch (\Throwable $th) {
            return response()->json(['message' => 'Erro ao buscar comentários', 'error' => $th->getMessage()], 500);
        }
    }


}
