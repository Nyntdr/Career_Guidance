<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import { scoreColor } from '@/lib/format';
import { Head, Link } from '@inertiajs/vue3';

const props = defineProps({
    jobs: Array,
    stats: Object,
});
</script>

<template>
    <Head title="Recommended Jobs" />

    <AuthenticatedLayout>
        <template #header>
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Explore</p>
                <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Recommended jobs</h1>
                <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                    Jobs matched to your skills — {{ stats.skillsAssessed }} skills assessed, {{ stats.totalJobs }} postings open.
                </p>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                <div v-if="stats.skillsAssessed > 0" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div class="ui-card p-5">
                        <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">Skills assessed</p>
                        <p class="mt-2 text-3xl font-bold text-slate-900 dark:text-gray-100">{{ stats.skillsAssessed }}</p>
                    </div>
                    <div class="ui-card p-5">
                        <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">Job postings</p>
                        <p class="mt-2 text-3xl font-bold text-slate-900 dark:text-gray-100">{{ stats.totalJobs }}</p>
                    </div>
                    <div class="ui-card p-5">
                        <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">Matched jobs</p>
                        <p class="mt-2 text-3xl font-bold text-slate-900 dark:text-gray-100">{{ stats.matchedJobs }}</p>
                    </div>
                    <div class="ui-card p-5">
                        <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">Best match</p>
                        <p class="mt-2 text-3xl font-bold text-slate-900 dark:text-gray-100">{{ stats.topScore }}%</p>
                    </div>
                </div>

                <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div v-for="n in 4" :key="n" class="ui-card p-5">
                        <div class="h-3 w-24 animate-pulse rounded bg-slate-200 dark:bg-gray-700" />
                        <div class="mt-2 h-8 w-16 animate-pulse rounded bg-slate-200 dark:bg-gray-700" />
                    </div>
                </div>

                <div v-if="stats.skillsAssessed === 0" class="ui-card p-12 text-center">
                    <h3 class="text-lg font-semibold text-slate-900 dark:text-gray-100">Add skills to your profile to get job matches</h3>
                    <p class="mt-2 text-sm text-slate-500 dark:text-gray-400">Head to your profile to assess your current skills and unlock personalized job recommendations.</p>
                    <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <Link :href="route('profile.edit')" class="ui-btn-primary">
                            Update my profile
                        </Link>
                        <Link :href="route('resume.index')" class="ui-btn-secondary">
                            Upload a resume instead
                        </Link>
                    </div>
                </div>

                <div v-else-if="jobs.length === 0" class="ui-card p-12 text-center">
                    <p class="text-sm text-slate-500 dark:text-gray-400">No job matches found yet. New postings appear here as they come in.</p>
                </div>

                <div v-else class="space-y-4">
                    <div
                        v-for="job in jobs"
                        :key="job.id"
                        class="ui-card p-6"
                    >
                        <div class="flex items-start justify-between gap-4">
                            <div>
                                <h3 class="text-lg font-semibold text-slate-900 dark:text-gray-100">{{ job.title }}</h3>
                                <p class="mt-1 text-sm text-slate-600 dark:text-gray-400">
                                    {{ job.company }}
                                    <span v-if="job.location"> · {{ job.location }}</span>
                                </p>
                            </div>
                            <span
                                class="ui-badge shrink-0 px-3 py-1 text-sm font-bold"
                                :class="scoreColor(job.score)"
                            >
                                {{ job.score }}% match
                            </span>
                        </div>

                        <div class="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-gray-400">
                            <span v-if="job.seniority_level" class="ui-badge bg-slate-100 text-slate-600 dark:bg-gray-700 dark:text-gray-300">{{ job.seniority_level }}</span>
                            <span v-if="job.posted_at" class="ui-badge bg-slate-100 text-slate-600 dark:bg-gray-700 dark:text-gray-300">Posted {{ job.posted_at }}</span>
                        </div>

                        <div v-if="job.matched_skills.length" class="mt-4">
                            <p class="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-gray-500">You match</p>
                            <div class="mt-1.5 flex flex-wrap gap-1.5">
                                <span v-for="skill in job.matched_skills" :key="skill" class="ui-badge bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                    {{ skill }}
                                </span>
                            </div>
                        </div>

                        <div v-if="job.missing_skills.length" class="mt-3">
                            <p class="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-gray-500">Gaps to address</p>
                            <div class="mt-1.5 flex flex-wrap gap-1.5">
                                <span v-for="skill in job.missing_skills" :key="skill" class="ui-badge bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                                    {{ skill }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>