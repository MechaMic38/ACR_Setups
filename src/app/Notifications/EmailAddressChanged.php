<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class EmailAddressChanged extends Notification
{
    use Queueable;

    public function __construct(
        private readonly string $newEmail,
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
        return (new MailMessage)
            ->subject('Your ACR Setups email address was changed')
            ->greeting('Hello!')
            ->line('The email address associated with your ACR Setups account has been changed.')
            ->line("New email address: {$this->newEmail}")
            ->line('If you did not make this change, take steps to secure your account immediately.');
    }
}
