<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import { Head, Link } from '@inertiajs/vue3';

defineProps({
    inDemandSkills: Array,
    onboardingStats: Object,
    roleSkillsCount: Array,
});
</script>

<template>
    <Head title="Reports" />

    <AuthenticatedLayout>
        <template #header>
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Overview</p>
                <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Reports</h1>
                <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">System analytics and insights.</p>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
                <!-- Onboarding Funnel -->
                <div class="ui-card p-6">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <h3 class="text-base font-semibold text-slate-900 dark:text-gray-100">Onboarding funnel</h3>
                        <span class="ui-badge bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">{{ onboardingStats.profile_rate }}% profile rate</span>
                    </div>
                    <div class="mb-5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-gray-700">
                        <div class="h-2 rounded-full bg-indigo-600 transition-all" :style="{ width: onboardingStats.profile_rate + '%' }"></div>
                    </div>
                    <div class="grid gap-6 grid-cols-2 sm:grid-cols-5">
                        <div>
                            <p class="text-2xl font-bold text-slate-900 dark:text-gray-100">{{ onboardingStats.total_candidates }}</p>
                            <p class="text-sm text-slate-500 dark:text-gray-400">Users</p>
                        </div>
                        <div>
                            <p class="text-2xl font-bold text-slate-900 dark:text-gray-100">{{ onboardingStats.has_profile }}</p>
                            <p class="text-sm text-slate-500 dark:text-gray-400">Has profile</p>
                        </div>
                        <div>
                            <p class="text-2xl font-bold text-slate-900 dark:text-gray-100">{{ onboardingStats.has_education }}</p>
                            <p class="text-sm text-slate-500 dark:text-gray-400">Added education</p>
                        </div>
                        <div>
                            <p class="text-2xl font-bold text-slate-900 dark:text-gray-100">{{ onboardingStats.has_experience }}</p>
                            <p class="text-sm text-slate-500 dark:text-gray-400">Added experience</p>
                        </div>
                        <div>
                            <p class="text-2xl font-bold text-slate-900 dark:text-gray-100">{{ onboardingStats.has_skills }}</p>
                            <p class="text-sm text-slate-500 dark:text-gray-400">Added skills</p>
                        </div>
                    </div>
                </div>

                <div class="grid gap-8 lg:grid-cols-2">
                    <!-- In-Demand Skills -->
                    <div class="ui-card overflow-hidden">
                        <div class="border-b border-slate-200 px-5 py-4 dark:border-gray-700">
                            <h3 class="text-base font-semibold text-slate-900 dark:text-gray-100">Top in-demand skills</h3>
                            <p class="mt-1 text-xs text-slate-500 dark:text-gray-400">Skills required by the most career roles</p>
                        </div>
                        <div class="divide-y divide-slate-200 dark:divide-gray-700">
                            <div v-for="(skill, i) in inDemandSkills" :key="skill.id" class="flex items-center justify-between px-5 py-3 transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-gray-700/40">
                                <div class="flex items-center gap-3">
                                    <span class="w-6 text-sm font-medium text-slate-400 dark:text-gray-500">{{ i + 1 }}.</span>
                                    <span class="text-sm font-medium text-slate-900 dark:text-gray-100">{{ skill.name }}</span>
                                </div>
                                <span class="ui-badge bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">{{ skill.role_count }} roles</span>
                            </div>
                            <div v-if="!inDemandSkills.length" class="px-5 py-8 text-center text-sm text-slate-500 dark:text-gray-400">No skill data yet.</div>
                        </div>
                    </div>

                    <!-- Career Roles by Skill Count -->
                    <div class="ui-card overflow-hidden">
                        <div class="border-b border-slate-200 px-5 py-4 dark:border-gray-700">
                            <h3 class="text-base font-semibold text-slate-900 dark:text-gray-100">Career roles by skill count</h3>
                            <p class="mt-1 text-xs text-slate-500 dark:text-gray-400">Roles with the most skill requirements</p>
                        </div>
                        <div class="divide-y divide-slate-200 dark:divide-gray-700">
                            <div v-for="role in roleSkillsCount" :key="role.id" class="flex items-center justify-between px-5 py-3 transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-gray-700/40">
                                <span class="text-sm font-medium text-slate-900 dark:text-gray-100">{{ role.title }}</span>
                                <span class="ui-badge bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">{{ role.skills_count }} skills</span>
                            </div>
                            <div v-if="!roleSkillsCount.length" class="px-5 py-8 text-center text-sm text-slate-500 dark:text-gray-400">No role data yet.</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
