import { type FormEvent } from 'react';
import { useForm } from '@inertiajs/react';
import {
    ProductForm,
    type ProductFormValues,
} from '@/Components/admin/ProductForm';
import { AdminLayout } from '@/Layouts/AdminLayout';
import type { Category, PageProps } from '@/types';

type AdminProductCreateProps = {
    categories: Category[];
};

export default function AdminProductCreate({
    categories,
}: PageProps<AdminProductCreateProps>) {
    const { data, setData, post, processing, errors } =
        useForm<ProductFormValues>({
            category_id: categories[0]?.id ?? '',
            name: '',
            slug: '',
            description: '',
            price: '',
            stock: 0,
            image: null,
            model_3d_path: '',
            is_featured: false,
        });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/admin/products', {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout title="Create Product — LUMÉRI Admin">
            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                        Catalog Management
                    </p>
                    <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">
                        Add New Product
                    </h1>
                </div>

                <ProductForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    categories={categories}
                    processing={processing}
                    submitLabel="Create Product"
                    onSubmit={handleSubmit}
                />
            </div>
        </AdminLayout>
    );
}
