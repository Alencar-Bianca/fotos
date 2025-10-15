<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordResetMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct(
        public readonly string $token
        ) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Redefinição de senha',
        );
    }

    public function build() {
        $frontendUrl = env('FRONTEND_URL', 'https://kerofoto.com.br');
        $resetUrl = "{$frontendUrl}/resetar-senha/{$this->token}";
        $year = date('Y');
        $html = <<<HTML
            <!DOCTYPE html>
            <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <title>Recuperação de Senha</title>
            </head>
            <body style="margin:0; padding:0; font-family: Arial, sans-serif;">
                <div style="display: flex; min-height: 100vh;">
                    <div style="flex: 1; background-color: #FFD700; display: flex; justify-content: center; align-items: center;">
                        <div style="width: 80%; height: 80%; background: radial-gradient(circle at top left, #FFF200 10%, transparent 10.01%), radial-gradient(circle at bottom left, #FFF200 10%, transparent 10.01%); background-repeat: no-repeat;">
                        </div>
                    </div>

                    <div style="flex: 1; background-color: #ffffff; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 40px;">
                        <h1 style="color: #333333; font-size: 2em; margin-bottom: 20px;">Recuperar Senha</h1>
                        <p style="color: #666666; font-size: 1em; text-align: center; max-width: 300px;">
                            Recebemos uma solicitação para redefinir sua senha. Clique no botão abaixo para continuar:
                        </p>

                        <div style="margin: 30px 0;">
                            <a href="{$resetUrl}" style="background-color: #0056b3; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: bold;">
                                Redefinir Senha
                            </a>
                        </div>

                        <p style="color: #999999; font-size: 0.9em; text-align: center; max-width: 300px;">
                            Se você não solicitou esta ação, apenas ignore este e-mail.
                        </p>

                        <hr style="border: none; border-top: 1px solid #eeeeee; width: 100%; margin: 30px 0;">

                        <p style="font-size: 0.8em; color: #aaaaaa; text-align: center;">
                        &copy; {$year} - KeroFoto. Todos os direitos reservados.

                        </p>
                    </div>
                </div>
            </body>
            </html>
            HTML;

        return $this->subject('Recuperação de Senha')->html($html);
    }


    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
