import { usePage } from '@inertiajs/react';
import type { PageProps } from '@/types';

export function useSharedProps<
    T extends Record<string, unknown> = Record<string, unknown>,
>() {
    return usePage<PageProps<T>>().props;
}
