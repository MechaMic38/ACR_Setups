<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ConfirmAccountDeletion extends Notification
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
        $url = route('account-deletion.show', ['token' => $this->token]);

        return (new MailMessage)
            ->subject('Confirm deletion of your ACR Setups account')
            ->greeting('Hello!')
            ->line('We received a request to permanently delete your ACR Setups account.')
            ->line('To continue, confirm that you want to delete your account and its associated data.')
            ->action('Review account deletion', $url)
            ->line('This link expires in 30 minutes and can only be used once.')
            ->line('If you did not request this, you can safely ignore this email. Your account will remain active.');
    }
}
