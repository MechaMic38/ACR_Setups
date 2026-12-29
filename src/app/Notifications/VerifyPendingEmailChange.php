<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class VerifyPendingEmailChange extends Notification
{
    use Queueable;

    public function __construct(
        private readonly string $token,
    ) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = route('email-change.show', ['token' => $this->token]);

        return (new MailMessage)
            ->subject('Verify your new ACR Setups email address')
            ->greeting('Hello!')
            ->line('We received a request to change the email address associated with your ACR Setups account.')
            ->line('Your current email address will remain active until you confirm the new one.')
            ->action('Verify new email address', $url)
            ->line('This link expires in 30 minutes and can only be used once.')
            ->line('If you did not request this change, you can safely ignore this email.');
    }
}
