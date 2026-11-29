import { type FormEvent } from 'react';
import { useForm } from '@inertiajs/react';
import {
    CategoryForm,
    type CategoryFormValues,
} from '@/Components/admin/CategoryForm';
import { AdminLayout } from '@/Layouts/AdminLayout';
import type { Category, PageProps } from '@/types';

type AdminCategoryEditProps = {
    category: Category;
};

export default function AdminCategoryEdit({
    category,
}: PageProps<AdminCategoryEditProps>) {
    const { data, setData, put, processing, errors } =
        useForm<CategoryFormValues>({
            name: category.name,
            slug: category.slug,
            description: category.description ?? '',
        });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(`/admin/categories/${category.id}`);
    };

    return (
        <AdminLayout title={`Edit ${category.name} — LUMÉRI Admin`}>
            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                        Catalog Management
                    </p>
                    <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">
                        Edit Category
                    </h1>
                </div>

                <CategoryForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    submitLabel="Update Category"
                    onSubmit={handleSubmit}
                />
            </div>
        </AdminLayout>
    );
}
