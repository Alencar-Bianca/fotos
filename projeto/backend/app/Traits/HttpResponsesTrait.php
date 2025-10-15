<?php

namespace App\Traits;

use Illuminate\Http\Response;

trait HttpResponsesTrait
{
    protected function ok($body)
    {
        return response()->json($body, Response::HTTP_OK);
    }

    protected function badRequest($body)
    {
        return response()->json($body, Response::HTTP_BAD_REQUEST);
    }

    protected function internalError()
    {
        return response()->json(['message' => 'Internal Server Error'], Response::HTTP_INTERNAL_SERVER_ERROR);
    }

    protected function forbidden($body)
    {
        return response()->json($body, Response::HTTP_FORBIDDEN);
    }

    protected function created($body)
    {
        return response()->json($body, Response::HTTP_CREATED);
    }

    protected function notFound($body)
    {
        return response()->json($body, Response::HTTP_NOT_FOUND);
    }

    protected function conflict($body)
    {
        return response()->json($body, Response::HTTP_CONFLICT);
    }

    protected function noContent()
    {
        return response()->noContent();
    }

    protected function unauthorized($body)
    {
        return response()->json($body, Response::HTTP_UNAUTHORIZED);
    }
}
