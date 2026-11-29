import { type FormEvent } from 'react';
import { useForm } from '@inertiajs/react';
import {
    CategoryForm,
    type CategoryFormValues,
} from '@/Components/admin/CategoryForm';
import { AdminLayout } from '@/Layouts/AdminLayout';

export default function AdminCategoryCreate() {
    const { data, setData, post, processing, errors } =
        useForm<CategoryFormValues>({
            name: '',
            slug: '',
            description: '',
        });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/admin/categories');
    };

    return (
        <AdminLayout title="Create Category — LUMÉRI Admin">
            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold tracking-[0.22em] text-caramel uppercase">
                        Catalog Management
                    </p>
                    <h1 className="mt-1 font-serif text-3xl font-medium text-espresso">
                        Add New Category
                    </h1>
                </div>

                <CategoryForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    submitLabel="Create Category"
                    onSubmit={handleSubmit}
                />
            </div>
        </AdminLayout>
    );
}
