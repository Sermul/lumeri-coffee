import { type FormEvent, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { MainLayout } from '@/Layouts/MainLayout';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post('/register', {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <MainLayout title="Register — LUMÉRI Coffee">
            <section className="py-14 sm:py-20">
                <div className="lumeri-container">
                    <div className="mx-auto max-w-md rounded-md border border-warm-beige bg-pure-white p-8 sm:p-10">
                        <div className="mb-8 text-center">
                            <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                                Join LUMÉRI
                            </p>
                            <h1 className="mt-2 font-serif text-3xl font-medium text-espresso">
                                Create Your Account
                            </h1>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Enjoy seamless ordering, saved addresses, and
                                order tracking.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label
                                    htmlFor="name"
                                    className="mb-1.5 block text-xs font-medium tracking-wide text-espresso uppercase"
                                >
                                    Full Name
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    autoComplete="name"
                                    required
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="Elena Vance"
                                    className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso placeholder:text-muted-foreground/70 focus:border-caramel focus:outline-none"
                                />
                                {errors.name && (
                                    <p className="mt-1.5 text-xs text-destructive">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-1.5 block text-xs font-medium tracking-wide text-espresso uppercase"
                                >
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={data.email}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    placeholder="you@example.com"
                                    className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso placeholder:text-muted-foreground/70 focus:border-caramel focus:outline-none"
                                />
                                {errors.email && (
                                    <p className="mt-1.5 text-xs text-destructive">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-1.5 block text-xs font-medium tracking-wide text-espresso uppercase"
                                >
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={
                                            showPassword ? 'text' : 'password'
                                        }
                                        autoComplete="new-password"
                                        required
                                        value={data.password}
                                        onChange={(e) =>
                                            setData('password', e.target.value)
                                        }
                                        className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 pr-10 pl-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((prev) => !prev)
                                        }
                                        aria-label={
                                            showPassword
                                                ? 'Hide password'
                                                : 'Show password'
                                        }
                                        className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-muted-foreground hover:text-espresso"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="size-4" />
                                        ) : (
                                            <Eye className="size-4" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-1.5 text-xs text-destructive">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password_confirmation"
                                    className="mb-1.5 block text-xs font-medium tracking-wide text-espresso uppercase"
                                >
                                    Confirm Password
                                </label>
                                <input
                                    id="password_confirmation"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    required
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

                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-10 w-full bg-espresso text-cream hover:bg-dark-coffee disabled:opacity-60"
                            >
                                {processing
                                    ? 'Creating account...'
                                    : 'Create Account'}
                            </Button>
                        </form>

                        <p className="mt-6 text-center text-sm text-muted-foreground">
                            Already have an account?{' '}
                            <Link
                                href="/login"
                                className="font-medium text-espresso underline decoration-caramel/60 underline-offset-4 hover:text-caramel"
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </section>
        </MainLayout>
    );
}
