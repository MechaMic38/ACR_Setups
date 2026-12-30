<?php

namespace App\Providers;

use App\Models\PersonalAccessToken;
use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Laravel\Sanctum\Sanctum;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // $this->app->singleton(UserService::class, function ($app) {
        //     return new UserService();
        // });

        // $this->app->singleton(SetupService::class, function ($app) {
        //     return new SetupService();
        // });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureRateLimiting();
        Sanctum::usePersonalAccessTokenModel(PersonalAccessToken::class);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    protected function configureRateLimiting(): void
    {
        RateLimiter::for('api', function (Request $request) {
            $key = $request->user()
                ? 'user:'.$request->user()->getAuthIdentifier()
                : 'ip:'.$request->ip();

            return Limit::perMinute(120)->by($key);
        });

        RateLimiter::for('api-login', function (Request $request) {
            $email = mb_strtolower(trim((string) $request->input('email')));

            return [
                // Five attempts per minute per email/IP combination.
                Limit::perMinute(5)->by(
                    'login:'.$request->ip().':'.$email
                ),

                // Additional protection against bursts from one IP.
                Limit::perHour(30)->by(
                    'login-ip:'.$request->ip()
                ),
            ];
        });

        RateLimiter::for('register', function (Request $request) {
            return Limit::perHour(5)->by(
                'register:'.$request->ip()
            );
        });
    }
}
