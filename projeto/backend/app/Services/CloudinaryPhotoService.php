<?php

namespace App\Services;

use Cloudinary\Cloudinary;
use Cloudinary\Transformation\Quality;
use Cloudinary\Transformation\Resize;
use Cloudinary\Transformation\Transformation;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Request;
use Cloudinary\Utils;
class CloudinaryPhotoService
{
    protected Cloudinary $cloudinary;

    public function __construct()
    {
        $this->cloudinary = new Cloudinary(env('CLOUDINARY_URL'));

    }

     public function generateZipUrl(array $ids) {
        return $this->cloudinary->uploadApi()->downloadZipUrl([
            'public_ids' => $ids,
            'resource_type' => 'image',
            'expires_at' => time() + 3600,
        ]);
    }


    public function uploadWithPreview(UploadedFile $file, string $publicIdBase, ?string $marcaDaguaPublicId = null): array {
        $certPath = base_path('cacert.pem');

        $originalUpload = $this->cloudinary->uploadApi()->upload($file->getRealPath(), [
            'public_id' => $publicIdBase . '_original',
            'folder' => 'photos/originals',
            'use_filename' => true,
            'unique_filename' => false,
            'curl' => [
                CURLOPT_CAINFO => $certPath
            ]
        ]);

        $transformations = [
            ['quality' => 12, 'width' => 800, 'crop' => 'scale']
        ];

        if ($marcaDaguaPublicId) {
            $transformations[] = [
                'overlay' => $marcaDaguaPublicId,
                'gravity' => 'center',
                'width' => 1.0,
                'flags' => ['relative', 'layer_apply'],
                'opacity' => 40
            ];
        }

        $previewUpload = $this->cloudinary->uploadApi()->upload($file->getRealPath(), [
            'public_id' => $publicIdBase . '_preview',
            'folder' => 'photos/previews',
            'transformation' => $transformations,
            'curl' => [
                CURLOPT_CAINFO => $certPath
            ]
        ]);

        return [
            'original_url' => $originalUpload['secure_url'],
            'preview_url' => $previewUpload['secure_url'],
            'original_public_id' => $originalUpload['public_id'],
            'preview_public_id' => $previewUpload['public_id'],
        ];
    }

    public function delete(string $publicId): void {
        try {
            $this->cloudinary->uploadApi()->destroy($publicId, [
                'invalidate' => true
            ]);
        } catch (\Exception $e) {
            \Log::error('Erro ao deletar imagem do Cloudinary: ' . $e->getMessage());
        }
    }

    public function addMarcaDagua(UploadedFile $file, string $publicId) {
        $certPath = base_path('cacert.pem');

        return $this->cloudinary->uploadApi()->upload($file->getRealPath(), [
            'public_id' => $publicId,
            'folder' => 'marcas',
            'overwrite' => true,
            'use_filename' => true,
            'unique_filename' => false,
            'curl' => [
                CURLOPT_CAINFO => $certPath
            ]
        ]);


    }


    public function deleteByPublicIds(array $publicIds): void {
        foreach ($publicIds as $pid) {
            if (!$pid) continue;
            try {
                $this->cloudinary->uploadApi()->destroy($pid, ['invalidate' => true]);
            } catch (\Throwable $e) {
                \Log::warning('Falha ao deletar public_id '.$pid.': '.$e->getMessage());
            }
        }
    }


}
