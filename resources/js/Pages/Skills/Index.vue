<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import SearchInput from '@/Components/SearchInput.vue';
import { Head } from '@inertiajs/vue3';
import { computed, ref } from 'vue';

const props = defineProps({
    skills: Array,
    categories: Array,
    skillCount: Number,
});

const search = ref('');
const activeCategory = ref('');

const groupedSkills = computed(() => {
    const map = {};
    const q = search.value.trim().toLowerCase();

    for (const cat of props.categories) {
        map[cat.name] = [];
    }

    for (const s of props.skills) {
        if (!q || s.name.toLowerCase().includes(q)) {
            const catName = s.category?.name ?? 'Uncategorized';
            if (!map[catName]) map[catName] = [];
            map[catName].push(s);
        }
    }

    return Object.fromEntries(
        Object.entries(map)
            .filter(([cat, list]) =>
                !activeCategory.value || cat === activeCategory.value
            )
            .filter(([, list]) => list.length),
    );
});

const visibleCount = computed(() => Object.values(groupedSkills.value).flat().length);
</script>

<template>
    <Head title="Skills" />

    <AuthenticatedLayout>
        <template #header>
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Explore</p>
                <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Skills</h1>
                <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                    {{ visibleCount }} of {{ skillCount }} skills, grouped by category.
                </p>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div class="w-full max-w-md">
                        <SearchInput v-model="search" placeholder="Search skills..." />
                    </div>

                    <div class="flex flex-wrap gap-2">
                        <button
                            type="button"
                            @click="activeCategory = ''"
                            class="rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
                            :class="activeCategory === ''
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'"
                        >
                            All
                        </button>
                        <button
                            v-for="cat in categories"
                            :key="cat.id"
                            type="button"
                            @click="activeCategory = activeCategory === cat.name ? '' : cat.name"
                            class="rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
                            :class="activeCategory === cat.name
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'"
                        >
                            {{ cat.name }}
                        </button>
                    </div>
                </div>

                <div v-if="Object.keys(groupedSkills).length" class="space-y-8">
                    <div v-for="(list, cat) in groupedSkills" :key="cat">
                        <h3 class="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-gray-100">
                            {{ cat }}
                            <span class="ml-2 text-xs font-normal text-slate-400 dark:text-gray-500">{{ list.length }}</span>
                        </h3>
                        <div class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            <div
                                v-for="skill in list"
                                :key="skill.id"
                                class="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                            >
                                <p class="text-sm font-medium text-slate-900 dark:text-gray-100">{{ skill.name }}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else class="ui-card p-12 text-center">
                    <p class="text-sm text-slate-500 dark:text-gray-400">No skills match your search.</p>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>