import type { PropsWithChildren } from 'react';
import { Head } from '@inertiajs/react';
import { Footer } from '@/Components/layout/Footer';
import { Navbar } from '@/Components/layout/Navbar';
import { FlashMessage } from '@/Components/shared/FlashMessage';

interface MainLayoutProps extends PropsWithChildren {
    title?: string;
}

export function MainLayout({ title, children }: MainLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            {title && <Head title={title} />}

            <Navbar />

            <FlashMessage />

            <main className="flex-1">{children}</main>

            <Footer />
        </div>
    );
}
