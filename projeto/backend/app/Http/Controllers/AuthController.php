<?php

namespace App\Http\Controllers;


use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Hash, DB, Mail};
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

use App\Http\Requests\{LoginRequest, RegisterRequest};
use App\Models\{User, UserRole, Photographer};
use App\Mail\SendPhotosMail;
use App\Mail\PasswordResetMail;

class AuthController extends Controller
{
    public function login(LoginRequest $request) {
        try {
            $didLogin = Auth::attempt([
                'email'    => $request->email,
                'password' => $request->password
            ]);

            if ($didLogin) {
                /** @var User $user */
                $user = Auth::user();

                if ((int)$user->status === 2) {
                    Auth::logout();
                    return $this->forbidden(['message' => 'Usuário bloqueado. Entre em contato com o suporte.']);
                }

                return $this->ok([
                    'success' => true,
                    'message' => 'Login realizado com sucesso',
                    'token'   => $user->createToken('login')->plainTextToken,
                    'user'    => [
                        'id'             => $user->id,
                        'photographerId' => $user->photographer->id ?? null,
                        'email'          => $user->email,
                        'role'           => $user->role,
                        'status'         => $user->status,
                    ],
                ]);
            }

            return $this->forbidden(['message' => 'Email ou senha incorretos.']);
        } catch (\Throwable $th) {
            report($th);
            return $this->internalError();
        }
    }

    public function loginAdmin(LoginRequest $request) {
        try {
            $didLogin = Auth::attempt([
                'email'    => $request->email,
                'password' => $request->password
            ]);

            if ($didLogin) {
                /** @var User $user */
                $user = Auth::user();

                if ((int)$user->status === 2) {
                    Auth::logout();
                    return $this->forbidden(['message' => 'Usuário bloqueado. Entre em contato com o suporte.']);
                }

                if ((int)$user->role !== 1) {
                    Auth::logout();
                    return $this->forbidden(['message' => 'Email ou senha incorretos.']);
                }

                return $this->ok([
                    'success' => true,
                    'message' => 'Login realizado com sucesso',
                    'token'   => $user->createToken('login')->plainTextToken,
                    'user'    => [
                        'id'             => $user->id,
                        'photographerId' => $user->photographer->id ?? null,
                        'email'          => $user->email,
                        'role'           => $user->role,
                        'status'         => $user->status,
                    ],
                ]);
            }

            return $this->forbidden(['message' => 'Email ou senha incorretos.']);
        } catch (\Throwable $th) {
            report($th);
            return $this->internalError();
        }
    }


    public function register(RegisterRequest $request) {
        DB::beginTransaction();

        try {
            $email = $request->email;
            $password = $request->password;
            $name = $request->name;
            $surname = $request->surname;
            $role = $request->role ?? 2;

            $user = User::create(['email' => $email, 'password' =>  Hash::make($password), 'name' => $name, 'surname' => $surname, 'role' => $role]);

            UserRole::create(['user_id' => $user->id, 'role' => $role]);

            if($request->role == 3) {
                Photographer::create(['user_id' => $user->id]);
            }

            DB::commit();

            Auth::login($user);
           $token = $user->createToken('login')->plainTextToken;

            return $this->created(['success' => true, 'message' => 'Usuário registrado com sucesso', 'token' => $token, 'user' => [
                'id' => $user->id,
                'photographerId' => $user->photographer->id ?? null,
                'email' => $user->email,
                'role' => $user->role,
                'perfile_picture' => $user->perfile_picture,
            ]]);
        } catch (\Throwable $th) {
            report($th);

            return $th->getMessage();

        }
    }

    public function logout() {
        try {
            Auth::user()->tokens()->delete();

            return $this->ok(['success' => 'Logout realizado com sucesso']);
        } catch (\Throwable $th) {
            report($th);

            return $this->internalError();
        }
    }
    public function me() {
        try {
            /** @var User $user * */
            $user = Auth::user();

            return $this->ok([
                'user' => [
                    'email' => $user->email,
                    'name' => $user->name,
                    'surname' => $user->surname,
                    'role' => $user->role,
                    'perfile_picture' => $user->perfile_picture,
                ],
            ]);
        } catch (\Throwable $th) {
            report($th);

            return $this->internalError();
        }
    }

    public function forgotPassword(Request $request) {
        $request->validate(rules: [
            'email' => 'required|email',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json([
                'message' => 'Esse email não está cadastrado.',
                'success' => false,
            ], Response::HTTP_CONFLICT);
        }

        try {
            $token = Str::random(64);


            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $user->email],
                [
                    'token' => $token,
                    'created_at' => now()
                ]
            );

            Mail::to($user->email)->send(new PasswordResetMail($token));
            return response()->json([
                'message' => 'Um email foi enviado para o endereço informado com instruções para redefinir sua senha.',
                'success' => true,
            ]);
        } catch (\Throwable $th) {
            return response()->json([
                'message' => 'Error inesperado',
                'error' => $th->getMessage()
            ], 500);
        }
    }

    public function resetPassword(Request $request) {
        $request->validate(rules: [
            'token' => 'required',
            'password' => 'required|min:6|confirmed',
        ]);

        $tokenData = DB::table('password_reset_tokens')->where('token', $request->token)->first();

        if (!$tokenData) {
            return response()->json(['message' => 'Token inválido ou expirado'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $user = User::where('email', $tokenData->email)->first();

        if (!$user) {
            return response()->json(['message' => 'Usuário não encontrado'], Response::HTTP_NOT_FOUND);
        }

        $user->password = Hash::make($request->password);
        $user->save();

        DB::table('password_reset_tokens')->where('email', $tokenData->email)->delete();

        return response()->json(['success' => true , 'message' => 'Senha redefinida com sucesso'], Response::HTTP_OK);
    }
}
