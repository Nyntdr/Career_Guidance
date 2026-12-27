<script setup>
import { Link } from '@inertiajs/vue3';

defineProps({
    paginator: {
        type: Object,
        required: true,
    },
    bordered: {
        type: Boolean,
        default: false,
    },
});

function formatLabel(label) {
    return String(label ?? '')
        .replace(/&laquo;/g, '«')
        .replace(/&raquo;/g, '»')
        .replace(/&amp;/g, '&')
        .trim();
}
</script>

<template>
    <div
        v-if="paginator?.links && paginator.links.length > 3"
        :class="[
            'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
            bordered ? 'border-t border-slate-200 px-4 py-4 dark:border-gray-700' : 'mt-6',
        ]"
    >
        <p class="text-sm text-slate-600 dark:text-gray-400">
            Showing {{ paginator.from }} to {{ paginator.to }} of {{ paginator.total }} results
        </p>
        <nav class="flex flex-wrap gap-1" aria-label="Pagination">
            <Link
                v-for="link in paginator.links"
                :key="link.label"
                :href="link.url || '#'"
                :aria-current="link.active ? 'page' : undefined"
                :aria-disabled="!link.url ? 'true' : undefined"
                :class="[
                    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150',
                    link.active
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-700',
                    !link.url && 'pointer-events-none opacity-50',
                ]"
            >
                {{ formatLabel(link.label) }}
            </Link>
        </nav>
    </div>
</template>
