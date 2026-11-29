<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreNewsletterRequest;
use App\Models\NewsletterSubscriber;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;

class NewsletterController extends Controller
{
    public function store(StoreNewsletterRequest $request): RedirectResponse
    {
        try {
            NewsletterSubscriber::query()->create([
                'email' => $request->validated('email'),
            ]);
        } catch (UniqueConstraintViolationException $exception) {
            if (! $this->isEmailDuplicateException($exception)) {
                throw $exception;
            }

            return back()
                ->withErrors(['email' => 'This email is already subscribed.'])
                ->withInput();
        }

        return back()->with('success', 'Thank you for subscribing to the LUMÉRI Coffee journal.');
    }

    private function isEmailDuplicateException(UniqueConstraintViolationException $exception): bool
    {
        $message = $exception->getMessage();

        return str_contains($message, 'newsletter_subscribers_email_unique')
            || str_contains($message, 'Key (email)=');
    }
}
