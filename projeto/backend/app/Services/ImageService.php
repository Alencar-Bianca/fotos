<?php

namespace App\Services;

use App\Models\Photo;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
class ImageService {

    public static function saveProfileImageFile(UploadedFile $imageFile, $user, $path = 'uploads/profile_images/') {
        try {
            $extension = strtolower($imageFile->getClientOriginalExtension());
            $allowedExtensions = ['png', 'jpg', 'jpeg', 'webp'];
            if (!in_array($extension, $allowedExtensions)) {
                throw new \Exception('Formato de imagem não permitido. Use PNG, JPG, JPEG ou WEBP.');
            }

            $imageName = $user->id . '_' . time() . '_' . uniqid() . '.' . $extension;

            $imageFile->move(public_path($path), $imageName);

            return $imageName;

        } catch (\Exception $e) {
            return ['error' => $e->getMessage()];
        }
    }

    public static function saveMultipleProfileImages(array $imageFiles, $user, $path = 'uploads/profile_images/') {
        $savedImages = [];

        foreach ($imageFiles as $imageFile) {
            if (!$imageFile instanceof UploadedFile) {
                $savedImages[] = ['error' => 'Arquivo inválido.'];
                continue;
            }

            $saved = self::saveProfileImageFile($imageFile, $user, $path);

            if (is_array($saved) && isset($saved['error'])) {
                $savedImages[] = ['error' => $saved['error']];
            } else {
                $savedImages[] = $saved;
            }
        }

        return $savedImages;
    }


   public static function savePhotoFile(UploadedFile $file, int $photographerId, int $albumId): string {
        $baseFolder = public_path('docs/images/albuns');
        $folderPrefix = $photographerId . '_' . $albumId;

        $existingFolder = null;
        if (File::exists($baseFolder)) {
            $directories = File::directories($baseFolder);
            foreach ($directories as $dir) {
                if (basename($dir) !== null && str_starts_with(basename($dir), $folderPrefix)) {
                    $existingFolder = $dir;
                    break;
                }
            }
        }

        if ($existingFolder === null) {
            $timestamp = now()->format('Ymd_His');
            $folderName = $folderPrefix . '_' . $timestamp;
            $destinationPath = $baseFolder . '/' . $folderName;
            File::makeDirectory($destinationPath, 0755, true);
        } else {
            $destinationPath = $existingFolder;
        }

        $filename = time() . '_' . Str::random(10) . '.' . $file->getClientOriginalExtension();
        $file->move($destinationPath, $filename);

        $relativePath = 'docs/images/albuns/' . basename($destinationPath) . '/' . $filename;

        return $relativePath;
    }

    public static function savePhotoBase64(array $base64Images, int $photographerId, int $albumId): array {
        $folderName = $photographerId . '_' . $albumId;
        $destinationPath = public_path('docs/images/albuns/' . $folderName);

        if (!File::exists($destinationPath)) {
            File::makeDirectory($destinationPath, 0755, true);
        }

        $savedPaths = [];

        foreach ($base64Images as $base64Image) {
            if (preg_match('/^data:image\/(\w+);base64,/', $base64Image, $matches)) {
                $extension = strtolower($matches[1]);
                $allowedExtensions = ['jpeg', 'jpg', 'png', 'webp'];

                if (!in_array($extension, $allowedExtensions)) {
                    throw new \Exception("Extensão de imagem não permitida: {$extension}");
                }

                $imageData = base64_decode(preg_replace('/^data:image\/\w+;base64,/', '', $base64Image));
                if ($imageData === false) {
                    throw new \Exception("Erro ao decodificar imagem base64.");
                }

                $filename = time() . '_' . Str::random(10) . '.' . $extension;
                $fullPath = $destinationPath . '/' . $filename;

                file_put_contents($fullPath, $imageData);

                $savedPaths[] = 'docs/images/albuns/' . $folderName . '/' . $filename;

            } else {
                throw new \Exception("Imagem base64 em formato inválido.");
            }
        }

        return $savedPaths;
    }

    public static function saveProfileImage(Request $request, $user, $path = 'docs/images/profiles/') {
        $userId = $user->id;
        $img = $request->file('img');
        $imgName = uniqid() . '.' . $img->getClientOriginalExtension();
        $img->move(public_path($path), $imgName);
        return '/' . $path . $imgName;
    }

    public static function saveBase64Image($base64Image, $destination, $filename = null) {
        if (!file_exists($destination)) {
            mkdir($destination, 0755, true);
        }

        $image_parts = explode(";base64,", $base64Image);
        $image_base64 = base64_decode($image_parts[1]);

        $extension = explode('/', mime_content_type($destination)) ?? ['jpeg'];
        $filename = $filename ?: uniqid() . '.jpg';

        file_put_contents($destination . '/' . $filename, $image_base64);

        return $destination . '/' . $filename;
    }




     public static function delete(Photo $photo): void {
        $cloudinary = new CloudinaryPhotoService();

        if ($photo->preview_public_id) {
            $cloudinary->delete($photo->preview_public_id);
        }

        if ($photo->original_public_id) {
            $cloudinary->delete($photo->original_public_id);
        }

        $photo->delete();
    }


}
