<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import SearchInput from '@/Components/SearchInput.vue';
import Pagination from '@/Components/Pagination.vue';
import { Head, router, usePage } from '@inertiajs/vue3';
import { ref, watch } from 'vue';
import { formatMoney } from '@/lib/format';

const settings = usePage().props.settings ?? {};

const props = defineProps({
    resources: Object,
    types: Array,
    filters: Object,
});

const search = ref(props.filters.search ?? '');
const type = ref(props.filters.type ?? '');

const typeColors = {
    course: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
    article: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    video: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
    book: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    certification: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
    other: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
};

let searchTimer;
watch(search, (val) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        router.get(route('learning.index'), { search: val || '', type: type.value || '' }, { preserveState: true, replace: true });
    }, 300);
});

watch(type, (val) => {
    router.get(route('learning.index'), { type: val || '', search: search.value || '' }, { preserveState: true, replace: true });
});

function formatCost(cost) {
    if (cost === null || cost === undefined) return 'Free';
    const n = Number(cost);
    return n === 0 ? 'Free' : formatMoney(n, settings.currency_symbol, settings.currency_position);
}
</script>

<template>
    <Head title="Learning" />

    <AuthenticatedLayout>
        <template #header>
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Explore</p>
                <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Learning</h1>
                <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                    Courses, articles, books and more to build your skills.
                </p>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div class="w-full max-w-md">
                        <SearchInput v-model="search" placeholder="Search resources..." />
                    </div>

                    <div v-if="types.length" class="flex flex-wrap gap-2">
                        <button
                            type="button"
                            @click="type = ''"
                            class="rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
                            :class="type === ''
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'"
                        >
                            All
                        </button>
                        <button
                            v-for="t in types"
                            :key="t"
                            type="button"
                            @click="type = type === t ? '' : t"
                            class="rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition-colors"
                            :class="type === t
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'"
                        >
                            {{ t }}
                        </button>
                    </div>
                </div>

                <div v-if="resources.data.length" class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <div
                        v-for="resource in resources.data"
                        :key="resource.id"
                        class="ui-card flex flex-col p-6"
                    >
                        <div class="flex items-start justify-between gap-3">
                            <span
                                class="ui-badge capitalize"
                                :class="typeColors[resource.resource_type] ?? 'bg-slate-100 text-slate-600 dark:bg-gray-700 dark:text-gray-300'"
                            >
                                {{ resource.resource_type }}
                            </span>
                            <span class="ui-badge shrink-0 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                {{ formatCost(resource.cost) }}
                            </span>
                        </div>

                        <h3 class="mt-3 text-lg font-semibold text-slate-900 dark:text-gray-100">
                            {{ resource.title }}
                        </h3>
                        <p v-if="resource.provider" class="mt-1 text-sm text-slate-500 dark:text-gray-400">{{ resource.provider }}</p>

                        <p v-if="resource.duration_hours" class="mt-1 text-xs text-slate-400 dark:text-gray-500">
                            {{ resource.duration_hours }} hrs
                        </p>

                        <div v-if="resource.skills?.length" class="mt-4 flex flex-wrap gap-1.5">
                            <span
                                v-for="skill in resource.skills"
                                :key="skill.id"
                                class="ui-badge bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                            >
                                {{ skill.name }}
                            </span>
                        </div>

                        <div class="mt-auto pt-5">
                            <a
                                v-if="resource.url"
                                :href="resource.url"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                            >
                                Open resource
                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </a>
                            <span v-else class="text-sm text-slate-400 dark:text-gray-500">No external link</span>
                        </div>
                    </div>
                </div>

                <div v-else class="ui-card p-12 text-center">
                    <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-gray-700/60 dark:text-gray-400">
                        <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M21 21l-4.35-4.35m1.1-5.4a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0Z" />
                        </svg>
                    </div>
                    <p class="mt-3 text-sm font-medium text-slate-900 dark:text-gray-100">No learning resources found</p>
                    <p class="mt-1 text-sm text-slate-500 dark:text-gray-400">Try adjusting your search or type filter.</p>
                </div>

                <Pagination :paginator="resources" />
            </div>
        </div>
    </AuthenticatedLayout>
</template>