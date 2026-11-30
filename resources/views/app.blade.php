<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title inertia>{{ config('app.name', 'LUMÉRI Coffee') }}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap"
            rel="stylesheet"
        >
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @if (config('services.midtrans.client_key'))
            <script
                src="{{ config('services.midtrans.is_production') ? 'https://app.midtrans.com/snap/snap.js' : 'https://app.sandbox.midtrans.com/snap/snap.js' }}"
                data-client-key="{{ config('services.midtrans.client_key') }}"
            ></script>
        @endif
        @inertiaHead
    </head>
    <body class="bg-background text-foreground font-sans antialiased selection:bg-caramel/20 selection:text-espresso">
        @inertia
    </body>
</html>
