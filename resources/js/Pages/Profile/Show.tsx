import { type FormEvent, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Eye, EyeOff, MapPin } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { MainLayout } from '@/Layouts/MainLayout';
import type { Address, PageProps } from '@/types';

type ProfileShowProps = {
    user: {
        id: number;
        name: string;
        email: string;
        role: string;
    };
    addresses: Address[];
};

export default function ProfileShow({
    user,
    addresses,
}: PageProps<ProfileShowProps>) {
    const { t } = useLanguage();
    const [showPasswords, setShowPasswords] = useState(false);

    const { data, setData, put, processing, errors, reset, recentlySuccessful } =
        useForm({
            name: user.name,
            email: user.email,
            current_password: '',
            password: '',
            password_confirmation: '',
        });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        put('/profile', {
            preserveScroll: true,
            onSuccess: () =>
                reset('current_password', 'password', 'password_confirmation'),
        });
    };

    return (
        <MainLayout title={t('Profile — LUMÉRI Coffee', 'Profil — LUMÉRI Coffee')}>
            <section className="border-b border-warm-beige/60 bg-cream py-12 sm:py-16">
                <div className="lumeri-container">
                    <p className="text-xs font-semibold tracking-[0.24em] text-caramel uppercase">
                        {t('Account Settings', 'Pengaturan Akun')}
                    </p>
                    <h1 className="mt-2 font-serif text-4xl font-medium text-espresso sm:text-5xl">
                        {t('Your Profile', 'Profil Anda')}
                    </h1>
                </div>
            </section>

            <section className="py-12 sm:py-16">
                <div className="lumeri-container grid gap-8 lg:grid-cols-12 lg:items-start">
                    {/* Profile & Password Form */}
                    <div className="rounded-md border border-warm-beige bg-pure-white p-6 sm:p-8 lg:col-span-7">
                        <h2 className="font-serif text-2xl font-medium text-espresso">
                            {t('Personal Details', 'Data Pribadi')}
                        </h2>

                        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                            <div>
                                <label
                                    htmlFor="name"
                                    className="mb-1.5 block text-xs font-medium text-espresso uppercase"
                                >
                                    {t('Full Name', 'Nama Lengkap')}
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    required
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-1.5 block text-xs font-medium text-espresso uppercase"
                                >
                                    {t('Email Address', 'Alamat Email')}
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    value={data.email}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                                />
                                {errors.email && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="border-t border-warm-beige/50 pt-5">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="font-serif text-xl font-medium text-espresso">
                                        {t('Change Password (Optional)', 'Ubah Kata Sandi (Opsional)')}
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPasswords((prev) => !prev)
                                        }
                                        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-espresso"
                                    >
                                        {showPasswords ? (
                                            <>
                                                <EyeOff className="size-3.5" />
                                                {t('Hide', 'Sembunyikan')}
                                            </>
                                        ) : (
                                            <>
                                                <Eye className="size-3.5" />
                                                {t('Show', 'Tampilkan')}
                                            </>
                                        )}
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label
                                            htmlFor="current_password"
                                            className="mb-1.5 block text-xs font-medium text-espresso uppercase"
                                        >
                                            {t('Current Password', 'Kata Sandi Saat Ini')}
                                        </label>
                                        <input
                                            id="current_password"
                                            type={
                                                showPasswords
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            value={data.current_password}
                                            onChange={(e) =>
                                                setData(
                                                    'current_password',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                                        />
                                        {errors.current_password && (
                                            <p className="mt-1 text-xs text-destructive">
                                                {errors.current_password}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="password"
                                            className="mb-1.5 block text-xs font-medium text-espresso uppercase"
                                        >
                                            {t('New Password', 'Kata Sandi Baru')}
                                        </label>
                                        <input
                                            id="password"
                                            type={
                                                showPasswords
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            value={data.password}
                                            onChange={(e) =>
                                                setData(
                                                    'password',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                                        />
                                        {errors.password && (
                                            <p className="mt-1 text-xs text-destructive">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="password_confirmation"
                                            className="mb-1.5 block text-xs font-medium text-espresso uppercase"
                                        >
                                            {t('Confirm New Password', 'Konfirmasi Kata Sandi Baru')}
                                        </label>
                                        <input
                                            id="password_confirmation"
                                            type={
                                                showPasswords
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            value={data.password_confirmation}
                                            onChange={(e) =>
                                                setData(
                                                    'password_confirmation',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 pt-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="h-10 bg-espresso px-6 text-cream hover:bg-dark-coffee disabled:opacity-60"
                                >
                                    {processing ? t('Saving...', 'Menyimpan...') : t('Save Changes', 'Simpan Perubahan')}
                                </Button>
                                {recentlySuccessful && (
                                    <span className="text-xs font-medium text-caramel">
                                        {t('Profile saved.', 'Profil tersimpan.')}
                                    </span>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Saved Addresses (Read-Only from backend) */}
                    <aside className="rounded-md border border-warm-beige bg-pure-white p-6 sm:p-8 lg:col-span-5">
                        <div className="mb-4 flex items-center gap-2">
                            <MapPin className="size-4 text-caramel" />
                            <h2 className="font-serif text-2xl font-medium text-espresso">
                                {t('Saved Addresses', 'Alamat Tersimpan')}
                            </h2>
                        </div>

                        {addresses.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                {t(
                                    'No saved addresses yet. You can save an address during checkout.',
                                    'Belum ada alamat tersimpan. Anda dapat menyimpan alamat saat checkout.',
                                )}
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {addresses.map((addr) => (
                                    <div
                                        key={addr.id}
                                        className="rounded-md border border-warm-beige/60 bg-cream/40 p-4 text-sm"
                                    >
                                        <p className="font-medium text-espresso">
                                            {addr.recipient_name} · {addr.phone}
                                        </p>
                                        <p className="mt-1 text-muted-foreground">
                                            {addr.address}, {addr.city}{' '}
                                            {addr.postal_code}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </aside>
                </div>
            </section>
        </MainLayout>
    );
}
