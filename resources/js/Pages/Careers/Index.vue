<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import SearchInput from '@/Components/SearchInput.vue';
import Pagination from '@/Components/Pagination.vue';
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import { ref, watch } from 'vue';
import { formatMoney, growthColors, scoreColor, seniorityColors } from '@/lib/format';

const settings = usePage().props.settings ?? {};

const props = defineProps({
    roles: Object,
    filters: Object,
});

const search = ref(props.filters.search ?? '');

let searchTimer;
watch(search, (val) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        router.get(route('careers.index'), { search: val || '' }, { preserveState: true, replace: true });
    }, 300);
});

function formatSalary(range) {
    if (!range) return '—';
    const fmt = (n) => (n ? formatMoney(n, settings.currency_symbol, settings.currency_position) : '—');
    return `${fmt(range.min)}${range.max ? ` – ${fmt(range.max)}` : ''}`;
}
</script>

<template>
    <Head title="Careers" />

    <AuthenticatedLayout>
        <template #header>
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Career discovery</p>
                <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Explore careers</h1>
                <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                    Browse career roles and see the skills each one requires, so you can choose a direction with confidence.
                </p>
            </div>
        </template>

        <div class="bg-slate-50 dark:bg-gray-900 py-8 sm:py-10">
            <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div class="mb-6 max-w-md">
                    <SearchInput v-model="search" placeholder="Search careers..." />
                </div>

                <div v-if="roles.data.length" class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <Link
                        v-for="role in roles.data"
                        :key="role.id"
                        :href="route('careers.show', role.id)"
                        class="ui-card-interactive group p-6"
                    >
                        <div class="flex items-start justify-between gap-3">
                            <h3 class="text-lg font-semibold text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-gray-100 dark:group-hover:text-indigo-400">
                                {{ role.title }}
                            </h3>
                            <div class="flex shrink-0 items-center gap-1.5">
                                <span
                                    v-if="role.user_match_score !== null && role.user_match_score !== undefined"
                                    class="ui-badge font-semibold"
                                    :class="scoreColor(role.user_match_score)"
                                >
                                    {{ role.user_match_score }}% Match
                                </span>
                                <span
                                    class="ui-badge"
                                    :class="seniorityColors[role.typical_seniority] ?? 'bg-slate-100 text-slate-600 dark:bg-gray-700 dark:text-gray-300'"
                                >
                                    {{ role.typical_seniority }}
                                </span>
                            </div>
                        </div>

                        <p class="mt-2 line-clamp-3 text-sm text-slate-500 dark:text-gray-400">
                            {{ role.description }}
                        </p>

                        <div class="mt-4 space-y-2 text-sm">
                            <div class="flex items-center justify-between">
                                <span class="text-slate-500 dark:text-gray-400">Salary range</span>
                                <span class="font-medium text-slate-800 dark:text-gray-100">{{ formatSalary(role.avg_salary_range) }}</span>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-slate-500 dark:text-gray-400">Skills required</span>
                                <span class="font-medium text-slate-800 dark:text-gray-100">{{ role.skills_count }}</span>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-slate-500 dark:text-gray-400">Growth outlook</span>
                                <span
                                    class="ui-badge"
                                    :class="growthColors[role.growth_outlook] ?? 'bg-slate-100 text-slate-600 dark:bg-gray-700 dark:text-gray-300'"
                                >
                                    {{ role.growth_outlook }}
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>

                <div v-else class="ui-card p-12 text-center">
                    <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-gray-700/60 dark:text-gray-400">
                        <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M21 21l-4.35-4.35m1.1-5.4a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0Z" />
                        </svg>
                    </div>
                    <p class="mt-3 text-sm font-medium text-slate-900 dark:text-gray-100">No career roles found</p>
                    <p class="mt-1 text-sm text-slate-500 dark:text-gray-400">Try adjusting your search query.</p>
                </div>

                <Pagination :paginator="roles" />
            </div>
        </div>
    </AuthenticatedLayout>
</template>