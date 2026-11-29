import { type ChangeEvent, type FormEvent, useState } from 'react';
import { Link } from '@inertiajs/react';
import { Coffee } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import type { Category } from '@/types';

export interface ProductFormValues {
    category_id: string | number;
    name: string;
    slug: string;
    description: string;
    price: string | number;
    stock: string | number;
    image: File | null;
    model_3d_path: string;
    is_featured: boolean;
}

interface ProductFormProps {
    data: ProductFormValues;
    setData: <K extends keyof ProductFormValues>(
        key: K,
        value: ProductFormValues[K],
    ) => void;
    errors: Partial<Record<keyof ProductFormValues, string>>;
    categories: Category[];
    existingImage?: string | null;
    processing: boolean;
    submitLabel: string;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function ProductForm({
    data,
    setData,
    errors,
    categories,
    existingImage,
    processing,
    submitLabel,
    onSubmit,
}: ProductFormProps) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        setData('image', file);

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        setPreviewUrl(file ? URL.createObjectURL(file) : null);
    };

    const displayedImage =
        previewUrl ?? (existingImage ? `/storage/${existingImage}` : null);

    return (
        <form
            onSubmit={onSubmit}
            className="space-y-6 rounded-md border border-warm-beige bg-pure-white p-6 sm:p-8"
        >
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                        Product Name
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
                        Category
                    </label>
                    <select
                        required
                        value={data.category_id}
                        onChange={(e) => setData('category_id', e.target.value)}
                        className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3 text-sm text-espresso focus:border-caramel focus:outline-none"
                    >
                        <option value="">Select category</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                    {errors.category_id && (
                        <p className="mt-1 text-xs text-destructive">
                            {errors.category_id}
                        </p>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                            Price (IDR)
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            value={data.price}
                            onChange={(e) => setData('price', e.target.value)}
                            className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                        />
                        {errors.price && (
                            <p className="mt-1 text-xs text-destructive">
                                {errors.price}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                            Stock
                        </label>
                        <input
                            type="number"
                            min="0"
                            required
                            value={data.stock}
                            onChange={(e) => setData('stock', e.target.value)}
                            className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                        />
                        {errors.stock && (
                            <p className="mt-1 text-xs text-destructive">
                                {errors.stock}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <div>
                <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                    Description
                </label>
                <textarea
                    rows={4}
                    required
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

            <div className="grid gap-6 sm:grid-cols-2">
                <div>
                    <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                        Product Image (JPG, PNG, WEBP · Max 2MB)
                    </label>
                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-md file:border file:border-warm-beige file:bg-cream file:px-3 file:py-2 file:text-xs file:font-medium file:text-espresso hover:file:bg-warm-beige/40"
                    />
                    {errors.image && (
                        <p className="mt-1 text-xs text-destructive">
                            {errors.image}
                        </p>
                    )}

                    <div className="mt-3 flex h-32 w-44 items-center justify-center overflow-hidden rounded-md border border-warm-beige/70 bg-cream/50">
                        {displayedImage ? (
                            <img
                                src={displayedImage}
                                alt="Product preview"
                                className="size-full object-cover"
                            />
                        ) : (
                            <div className="flex flex-col items-center gap-1 text-muted-foreground">
                                <Coffee className="size-6 text-caramel" />
                                <span className="text-[11px]">No image</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-espresso uppercase">
                            3D Model Path (Optional)
                        </label>
                        <input
                            type="text"
                            value={data.model_3d_path}
                            onChange={(e) =>
                                setData('model_3d_path', e.target.value)
                            }
                            placeholder="/models/coffee-bag.glb"
                            className="h-10 w-full rounded-md border border-warm-beige bg-cream/40 px-3.5 text-sm text-espresso focus:border-caramel focus:outline-none"
                        />
                        {errors.model_3d_path && (
                            <p className="mt-1 text-xs text-destructive">
                                {errors.model_3d_path}
                            </p>
                        )}
                    </div>

                    <label className="flex items-center gap-2.5 pt-2 text-sm text-espresso">
                        <input
                            type="checkbox"
                            checked={data.is_featured}
                            onChange={(e) =>
                                setData('is_featured', e.target.checked)
                            }
                            className="size-4 accent-espresso"
                        />
                        <span>Feature this product on the Home page</span>
                    </label>
                </div>
            </div>

            <div className="flex items-center gap-3 border-t border-warm-beige/50 pt-5">
                <Button
                    type="submit"
                    disabled={processing}
                    className="bg-espresso px-6 text-cream hover:bg-dark-coffee disabled:opacity-60"
                >
                    {processing ? 'Saving...' : submitLabel}
                </Button>
                <Link href="/admin/products">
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
