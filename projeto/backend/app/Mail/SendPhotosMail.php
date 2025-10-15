<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SendPhotosMail extends Mailable
{
    use Queueable, SerializesModels;

    public $link;
    public $pedidoId;

    public function __construct($link, $pedidoId)
    {
        $this->link = $link;
        $this->pedidoId = $pedidoId;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
               subject: 'Kerofoto • Pedido #' . $this->pedidoId . ' disponível para download'
        );
    }

    /**
     * Get the message content definition.
     */
    public function build() {
        return $this->subject('Link para Download de Fotos')
            ->html($this->buildHtmlContent());
    }

    private function buildHtmlContent() {
        return '
        <!DOCTYPE html>
        <html lang="pt-br">
        <head>
            <meta charset="UTF-8">
            <title>Link para Download</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f5f5f5;
                    padding: 20px;
                    color: #333;
                }
                .container {
                    background-color: #ffffff;
                    padding: 30px;
                    border-radius: 8px;
                    max-width: 600px;
                    margin: auto;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    text-align: center;
                }
                h1 {
                    color: #2c3e50;
                }
                p {
                    font-size: 16px;
                    margin-bottom: 30px;
                }
                .button {
                    display: inline-block;
                    padding: 12px 25px;
                    font-size: 16px;
                    color: #ffffff;
                    background-color: #3498db;
                    border-radius: 5px;
                    text-decoration: none;
                    font-weight: bold;
                }
                .footer {
                    margin-top: 40px;
                    font-size: 12px;
                    color: #999;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>Suas fotos estão prontas! 📷</h1>
                <p>Clique no botão abaixo para baixar todas as suas fotos em um único arquivo zip:</p>
                <a href="' . $this->link . '" class="button" target="_blank">Baixar Fotos</a>
                <p class="footer">Se você não solicitou este e-mail, apenas ignore.</p>
            </div>
        </body>
        </html>
        ';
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
