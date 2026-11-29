import { type FormEvent } from 'react';
import { useForm } from '@inertiajs/react';
import {
    ProductForm,
    type ProductFormValues,
} from '@/Components/admin/ProductForm';
import { AdminLayout } from '@/Layouts/AdminLayout';
import type { Category, PageProps, Product } from '@/types';

type AdminProductEditProps = {
    product: Product;
    categories: Category[];
};

export default function AdminProductEdit({
    product,
    categories,
}: PageProps<AdminProductEditProps>) {
    const { data, setData, post, transform, processing, errors } =
        useForm<ProductFormValues>({
            category_id: product.category_id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            price: product.price,
            stock: product.stock,
            image: null,
            model_3d_path: product.model_3d_path ?? '',
            is_featured: product.is_featured,
        });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        transform((formData) => ({
            ...formData,
            _method: 'put',
        }));
        post(`/admin/products/${product.id}`, {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout title={`Edit ${product.name} — LUMÉRI Admin`}>
            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                        Catalog Management
                    </p>
                    <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">
                        Edit Product
                    </h1>
                </div>

                <ProductForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    categories={categories}
                    existingImage={product.image}
                    processing={processing}
                    submitLabel="Update Product"
                    onSubmit={handleSubmit}
                />
            </div>
        </AdminLayout>
    );
}
