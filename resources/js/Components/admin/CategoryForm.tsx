import { type FormEvent } from 'react';
import { Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';

export interface CategoryFormValues {
    name: string;
    slug: string;
    description: string;
}

interface CategoryFormProps {
    data: CategoryFormValues;
    setData: <K extends keyof CategoryFormValues>(
        key: K,
        value: CategoryFormValues[K],
    ) => void;
    errors: Partial<Record<keyof CategoryFormValues, string>>;
    processing: boolean;
    submitLabel: string;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function CategoryForm({
    data,
    setData,
    errors,
    processing,
    submitLabel,
    onSubmit,
}: CategoryFormProps) {
    return (
        <form
            onSubmit={onSubmit}
            className="max-w-2xl space-y-5 rounded-md border border-warm-beige bg-pure-white p-6 sm:p-8"
        >
            <div>
                <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                    Category Name
                </label>
                <input
                    type="text"
                    required
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                />
                {errors.name && (
                    <p className="mt-1 text-xs text-destructive">
                        {errors.name}
                    </p>
                )}
            </div>

            <div>
                <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                    Slug (Optional)
                </label>
                <input
                    type="text"
                    value={data.slug}
                    onChange={(e) => setData('slug', e.target.value)}
                    placeholder="auto-generated-from-name"
                    className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                />
                {errors.slug && (
                    <p className="mt-1 text-xs text-destructive">
                        {errors.slug}
                    </p>
                )}
            </div>

            <div>
                <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                    Description
                </label>
                <textarea
                    rows={3}
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    className="w-full rounded-md border border-warm-beige bg-cream/40 p-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                />
                {errors.description && (
                    <p className="mt-1 text-xs text-destructive">
                        {errors.description}
                    </p>
                )}
            </div>

            <div className="flex items-center gap-3 border-t border-warm-beige/50 pt-5">
                <Button
                    type="submit"
                    disabled={processing}
                    className="bg-espresso px-6 text-cream hover:bg-dark-coffee disabled:opacity-60"
                >
                    {processing ? 'Saving...' : submitLabel}
                </Button>
                <Link href="/admin/categories">
                    <Button
                        type="button"
                        variant="outline"
                        className="border-warm-beige text-espresso"
                    >
                        Cancel
                    </Button>
                </Link>
            </div>
        </form>
    );
}
